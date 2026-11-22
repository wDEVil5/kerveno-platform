-- Leads (oportunidades), historial, consentimientos y perfiles admin. PRD §9.1, §15.
-- Las altas de leads las hace SOLO el servidor con la secret key (bypasea RLS);
-- anon y authenticated nunca insertan en estas tablas (RN-01, RN-02).

create function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ───────── admin_profiles ─────────
create table public.admin_profiles (
  user_id      uuid primary key references auth.users (id) on delete cascade,
  role         text not null default 'admin' check (role in ('admin')),
  display_name text not null check (length(display_name) between 1 and 120),
  active       boolean not null default true
);

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.admin_profiles
    where user_id = (select auth.uid()) and active
  )
$$;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- ───────── leads ─────────
create table public.leads (
  id                uuid primary key default gen_random_uuid(),
  name              text not null check (length(btrim(name)) between 1 and 200),
  email             text not null check (length(email) <= 320 and email like '%_@_%'),
  phone             text check (length(phone) <= 40),
  organization_name text check (length(organization_name) <= 200),
  need              text not null check (length(btrim(need)) between 1 and 4000),
  objective         text check (length(objective) <= 2000),
  timeline          text check (length(timeline) <= 200),
  budget_range      text check (length(budget_range) <= 200), -- orientativo, no precio (RN-07)
  source            text check (length(source) <= 200),
  status            text not null default 'nuevo' check (status in (
                      'nuevo','contactado','diagnosticado','cotizado',
                      'ganado','perdido','en_espera','descartado_spam')),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create index leads_status_created_idx on public.leads (status, created_at desc);
create index leads_email_idx on public.leads (lower(email)); -- duplicados se identifican, no se borran (RN-09)
create trigger leads_set_updated_at before update on public.leads
  for each row execute function public.set_updated_at();

-- ───────── lead_events (append-only) ─────────
create table public.lead_events (
  id         uuid primary key default gen_random_uuid(),
  lead_id    uuid not null references public.leads (id) on delete restrict,
  actor_id   uuid references auth.users (id) on delete set null,
  type       text not null check (type in ('status_change','note')),
  old_status text,
  new_status text,
  note       text check (length(note) <= 4000),
  created_at timestamptz not null default now()
);
create index lead_events_lead_idx on public.lead_events (lead_id, created_at desc);

-- ───────── contact_consents ─────────
create table public.contact_consents (
  id           uuid primary key default gen_random_uuid(),
  lead_id      uuid not null references public.leads (id) on delete restrict,
  purpose      text not null check (purpose in ('contacto','marketing')), -- separados (RN-06)
  version      text not null,
  consented_at timestamptz not null default now(),
  source       text
);
create index contact_consents_lead_idx on public.contact_consents (lead_id);

-- ───────── RLS y privilegios ─────────
alter table public.admin_profiles   enable row level security;
alter table public.leads            enable row level security;
alter table public.lead_events      enable row level security;
alter table public.contact_consents enable row level security;

revoke all on public.admin_profiles, public.leads, public.lead_events, public.contact_consents
  from anon, authenticated;

grant select on public.admin_profiles   to authenticated;
grant select, update on public.leads    to authenticated;
grant select, insert on public.lead_events to authenticated;
grant select on public.contact_consents to authenticated;

create policy admin_profiles_select_own on public.admin_profiles
  for select to authenticated using (user_id = (select auth.uid()));

create policy leads_select on public.leads
  for select to authenticated using ((select public.is_admin()));
create policy leads_update on public.leads
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy lead_events_select on public.lead_events
  for select to authenticated using ((select public.is_admin()));
create policy lead_events_insert on public.lead_events
  for insert to authenticated
  with check ((select public.is_admin()) and actor_id = (select auth.uid()));

create policy contact_consents_select on public.contact_consents
  for select to authenticated using ((select public.is_admin()));

-- ───────── Cambio de estado atómico (RN-03) ─────────
-- shortcut: no valida un grafo de transiciones, solo el motivo obligatorio; endurecer si el flujo lo exige.
create function public.set_lead_status(p_lead_id uuid, p_new_status text, p_note text default null)
returns public.leads
language plpgsql security invoker set search_path = '' as $$
declare
  v_old  text;
  v_lead public.leads;
begin
  if p_new_status in ('perdido','descartado_spam') and coalesce(btrim(p_note), '') = '' then
    raise exception 'Se requiere un motivo para pasar a %', p_new_status using errcode = '22023';
  end if;

  select status into v_old from public.leads where id = p_lead_id for update;
  if not found then
    raise exception 'Lead no encontrado' using errcode = 'P0002';
  end if;

  update public.leads set status = p_new_status where id = p_lead_id returning * into v_lead;

  if v_old is distinct from p_new_status then
    insert into public.lead_events (lead_id, actor_id, type, old_status, new_status, note)
    values (p_lead_id, (select auth.uid()), 'status_change', v_old, p_new_status, p_note);
  end if;
  return v_lead;
end $$;
revoke execute on function public.set_lead_status(uuid, text, text) from public, anon;
grant execute on function public.set_lead_status(uuid, text, text) to authenticated;
