-- Clientes, cotizaciones versionadas y partidas. PRD §9.2, §15, RN-04, RN-10.
-- Escritura SOLO vía funciones (security definer + is_admin); los admin solo tienen SELECT directo.

create function public.assert_admin() returns void
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then
    raise exception 'No autorizado' using errcode = '42501';
  end if;
end $$;
revoke execute on function public.assert_admin() from public, anon;
grant execute on function public.assert_admin() to authenticated;

-- ───────── clients ─────────
create table public.clients (
  id           uuid primary key default gen_random_uuid(),
  name         text not null check (length(btrim(name)) between 1 and 200),
  company_name text check (length(company_name) <= 200),
  main_contact text check (length(main_contact) <= 200),
  email        text check (email is null or (length(email) <= 320 and email like '%_@_%')),
  phone        text check (length(phone) <= 40),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create trigger clients_set_updated_at before update on public.clients
  for each row execute function public.set_updated_at();

-- Un cliente puede tener varias oportunidades (RN-09): el lead referencia al cliente.
alter table public.leads add column client_id uuid references public.clients (id) on delete set null;
create index leads_client_idx on public.leads (client_id);

-- ───────── quotes ─────────
create table public.quotes (
  id          uuid primary key default gen_random_uuid(),
  group_id    uuid not null default gen_random_uuid(),      -- agrupa las revisiones de una misma cotización
  revision    int  not null default 1 check (revision >= 1),
  is_current  boolean not null default true,
  client_id   uuid not null references public.clients (id) on delete restrict,
  lead_id     uuid references public.leads (id) on delete set null,
  title       text not null check (length(btrim(title)) between 1 and 200),
  status      text not null default 'borrador'
              check (status in ('borrador','enviada','aceptada','rechazada','vencida')),
  currency    text not null default 'CLP' check (currency in ('CLP','USD')),
  tax_rate    numeric(5,2)  not null default 19 check (tax_rate between 0 and 100),
  subtotal    numeric(14,2) not null default 0 check (subtotal >= 0),
  taxes       numeric(14,2) not null default 0 check (taxes >= 0),
  total       numeric(14,2) not null default 0 check (total >= 0),
  valid_until date,
  scope       text check (length(scope) <= 8000),
  exclusions  text check (length(exclusions) <= 4000),
  sent_at     timestamptz,
  decided_at  timestamptz,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (group_id, revision)
);
create unique index quotes_one_current_per_group on public.quotes (group_id) where is_current; -- RN-04
create index quotes_client_idx on public.quotes (client_id);
create index quotes_status_idx on public.quotes (status, created_at desc);
create trigger quotes_set_updated_at before update on public.quotes
  for each row execute function public.set_updated_at();

create table public.quote_items (
  id          uuid primary key default gen_random_uuid(),
  quote_id    uuid not null references public.quotes (id) on delete cascade,
  position    int  not null default 0,
  description text not null check (length(btrim(description)) between 1 and 500),
  quantity    numeric(12,2) not null check (quantity > 0),
  unit_price  numeric(14,2) not null check (unit_price >= 0)
);
create index quote_items_quote_idx on public.quote_items (quote_id, position);

-- Inmutabilidad: una cotización enviada no se modifica en silencio (RN-10).
-- lead_id queda fuera: es solo un vínculo y debe poder anularse al borrar un lead (retención/privacidad).
create function public.quotes_guard_update() returns trigger
language plpgsql set search_path = '' as $$
begin
  if old.status <> 'borrador' and (
       (new.group_id, new.revision, new.client_id, new.title, new.currency, new.tax_rate,
        new.subtotal, new.taxes, new.total, new.valid_until, new.scope, new.exclusions)
       is distinct from
       (old.group_id, old.revision, old.client_id, old.title, old.currency, old.tax_rate,
        old.subtotal, old.taxes, old.total, old.valid_until, old.scope, old.exclusions)) then
    raise exception 'Una cotización enviada no se puede modificar; crea una nueva revisión' using errcode = '22023';
  end if;
  return new;
end $$;
create trigger quotes_guard_update before update on public.quotes
  for each row execute function public.quotes_guard_update();

create function public.quote_items_guard() returns trigger
language plpgsql set search_path = '' as $$
declare v_status text;
begin
  select status into v_status from public.quotes where id = coalesce(new.quote_id, old.quote_id);
  if v_status is not null and v_status <> 'borrador' then
    raise exception 'Las partidas de una cotización enviada no se pueden modificar' using errcode = '22023';
  end if;
  return coalesce(new, old);
end $$;
create trigger quote_items_guard before insert or update or delete on public.quote_items
  for each row execute function public.quote_items_guard();

-- ───────── RLS: solo lectura directa para admins ─────────
alter table public.clients     enable row level security;
alter table public.quotes      enable row level security;
alter table public.quote_items enable row level security;
revoke all on public.clients, public.quotes, public.quote_items from anon, authenticated;
grant select on public.clients, public.quotes, public.quote_items to authenticated;
create policy clients_select     on public.clients     for select to authenticated using ((select public.is_admin()));
create policy quotes_select      on public.quotes      for select to authenticated using ((select public.is_admin()));
create policy quote_items_select on public.quote_items for select to authenticated using ((select public.is_admin()));

-- ───────── Funciones internas ─────────
create function public._quote_replace_items(p_quote uuid, p_items jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.quote_items where quote_id = p_quote;
  insert into public.quote_items (quote_id, position, description, quantity, unit_price)
  select p_quote, (e.ord - 1)::int, btrim(e.value->>'description'),
         (e.value->>'quantity')::numeric, (e.value->>'unit_price')::numeric
  from jsonb_array_elements(coalesce(p_items, '[]'::jsonb)) with ordinality as e(value, ord);

  update public.quotes q set
    subtotal = s.sub,
    taxes    = round(s.sub * q.tax_rate / 100, 2),
    total    = s.sub + round(s.sub * q.tax_rate / 100, 2)
  from (select coalesce(sum(round(quantity * unit_price, 2)), 0) as sub
        from public.quote_items where quote_id = p_quote) s
  where q.id = p_quote;
end $$;
revoke execute on function public._quote_replace_items(uuid, jsonb) from public, anon, authenticated;

-- ───────── API (security definer, solo admin) ─────────
create function public.create_client(p_name text, p_company text, p_contact text, p_email text, p_phone text)
returns public.clients
language plpgsql security definer set search_path = '' as $$
declare v public.clients;
begin
  perform public.assert_admin();
  insert into public.clients (name, company_name, main_contact, email, phone)
  values (p_name, p_company, p_contact, p_email, p_phone) returning * into v;
  return v;
end $$;

create function public.create_client_from_lead(p_lead_id uuid)
returns public.clients
language plpgsql security definer set search_path = '' as $$
declare l public.leads; v public.clients;
begin
  perform public.assert_admin();
  select * into l from public.leads where id = p_lead_id for update;
  if not found then raise exception 'Lead no encontrado' using errcode = 'P0002'; end if;
  if l.client_id is not null then
    select * into v from public.clients where id = l.client_id;
    return v; -- idempotente
  end if;
  insert into public.clients (name, company_name, main_contact, email, phone)
  values (coalesce(l.organization_name, l.name), l.organization_name, l.name, l.email, l.phone)
  returning * into v;
  update public.leads set client_id = v.id where id = p_lead_id;
  return v;
end $$;

create function public.create_quote(
  p_client_id uuid, p_lead_id uuid, p_title text, p_currency text, p_tax_rate numeric,
  p_valid_until date, p_scope text, p_exclusions text, p_items jsonb
) returns public.quotes
language plpgsql security definer set search_path = '' as $$
declare v public.quotes;
begin
  perform public.assert_admin();
  insert into public.quotes (client_id, lead_id, title, currency, tax_rate, valid_until, scope, exclusions)
  values (p_client_id, p_lead_id, p_title, p_currency, p_tax_rate, p_valid_until, p_scope, p_exclusions)
  returning * into v;
  perform public._quote_replace_items(v.id, p_items);
  select * into v from public.quotes where id = v.id;
  return v;
end $$;

create function public.save_quote(
  p_id uuid, p_title text, p_currency text, p_tax_rate numeric,
  p_valid_until date, p_scope text, p_exclusions text, p_items jsonb
) returns public.quotes
language plpgsql security definer set search_path = '' as $$
declare v public.quotes;
begin
  perform public.assert_admin();
  select * into v from public.quotes where id = p_id for update;
  if not found then raise exception 'Cotización no encontrada' using errcode = 'P0002'; end if;
  if v.status <> 'borrador' then
    raise exception 'Solo se puede editar un borrador' using errcode = '22023';
  end if;
  update public.quotes set title = p_title, currency = p_currency, tax_rate = p_tax_rate,
    valid_until = p_valid_until, scope = p_scope, exclusions = p_exclusions where id = p_id;
  perform public._quote_replace_items(p_id, p_items);
  select * into v from public.quotes where id = p_id;
  return v;
end $$;

create function public.set_quote_status(p_id uuid, p_new_status text)
returns public.quotes
language plpgsql security definer set search_path = '' as $$
declare v public.quotes;
begin
  perform public.assert_admin();
  select * into v from public.quotes where id = p_id for update;
  if not found then raise exception 'Cotización no encontrada' using errcode = 'P0002'; end if;
  if not v.is_current then
    raise exception 'Esta revisión ya fue reemplazada' using errcode = '22023';
  end if;

  if v.status = 'borrador' and p_new_status = 'enviada' then
    if v.valid_until is null or v.valid_until < current_date then
      raise exception 'Indica una vigencia válida antes de enviar' using errcode = '22023';
    end if;
    if coalesce(btrim(v.scope), '') = '' then
      raise exception 'Describe el alcance antes de enviar' using errcode = '22023';
    end if;
    if v.total <= 0 or not exists (select 1 from public.quote_items where quote_id = p_id) then
      raise exception 'Agrega al menos una partida con valor antes de enviar' using errcode = '22023';
    end if;
    update public.quotes set status = 'enviada', sent_at = now() where id = p_id;
  elsif v.status = 'enviada' and p_new_status in ('aceptada','rechazada','vencida') then
    update public.quotes set status = p_new_status, decided_at = now() where id = p_id;
  else
    raise exception 'Transición no permitida: % → %', v.status, p_new_status using errcode = '22023';
  end if;

  select * into v from public.quotes where id = p_id;
  return v;
end $$;

create function public.revise_quote(p_id uuid)
returns public.quotes
language plpgsql security definer set search_path = '' as $$
declare old public.quotes; v public.quotes;
begin
  perform public.assert_admin();
  select * into old from public.quotes where id = p_id for update;
  if not found then raise exception 'Cotización no encontrada' using errcode = 'P0002'; end if;
  if old.status = 'borrador' or not old.is_current then
    raise exception 'Solo se revisa la versión vigente ya enviada' using errcode = '22023';
  end if;

  update public.quotes set is_current = false where id = p_id;
  insert into public.quotes (group_id, revision, client_id, lead_id, title, currency, tax_rate, valid_until, scope, exclusions)
  values (old.group_id, old.revision + 1, old.client_id, old.lead_id, old.title, old.currency, old.tax_rate,
          null, old.scope, old.exclusions)
  returning * into v;
  perform public._quote_replace_items(v.id, (
    select coalesce(jsonb_agg(jsonb_build_object('description', description, 'quantity', quantity, 'unit_price', unit_price)
                              order by position), '[]'::jsonb)
    from public.quote_items where quote_id = p_id));
  select * into v from public.quotes where id = v.id;
  return v;
end $$;

do $$
declare f text;
begin
  foreach f in array array[
    'create_client(text,text,text,text,text)',
    'create_client_from_lead(uuid)',
    'create_quote(uuid,uuid,text,text,numeric,date,text,text,jsonb)',
    'save_quote(uuid,text,text,numeric,date,text,text,jsonb)',
    'set_quote_status(uuid,text)',
    'revise_quote(uuid)'] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
