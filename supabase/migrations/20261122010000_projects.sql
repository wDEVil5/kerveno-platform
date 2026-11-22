-- Proyectos y su historial. PRD §9.3, §15, RN-03, RN-05.
-- Escritura SOLO vía funciones (security definer + is_admin); los admin tienen SELECT directo.

create table public.projects (
  id               uuid primary key default gen_random_uuid(),
  client_id        uuid not null references public.clients (id) on delete restrict,
  quote_id         uuid references public.quotes (id) on delete set null,
  name             text not null check (length(btrim(name)) between 1 and 200),
  status           text not null default 'pendiente_inicio' check (status in (
                     'pendiente_inicio','en_descubrimiento','en_diseno','en_desarrollo',
                     'en_revision','entregado','cerrado','bloqueado','cancelado')),
  exception_reason text check (length(exception_reason) <= 2000),
  started_at       timestamptz,
  due_at           date,
  completed_at     timestamptz,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  -- sin cotización aceptada solo se admite una excepción documentada
  constraint projects_origin_check check (quote_id is not null or length(btrim(coalesce(exception_reason, ''))) > 0)
);
create unique index projects_one_per_quote on public.projects (quote_id) where quote_id is not null;
create index projects_status_idx on public.projects (status, created_at desc);
create index projects_client_idx on public.projects (client_id);
create trigger projects_set_updated_at before update on public.projects
  for each row execute function public.set_updated_at();

create table public.project_events (
  id         uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete restrict,
  actor_id   uuid references auth.users (id) on delete set null,
  event_type text not null check (event_type in ('status_change','note')),
  old_status text,
  new_status text,
  note       text check (length(note) <= 4000),
  created_at timestamptz not null default now()
);
create index project_events_project_idx on public.project_events (project_id, created_at desc);

alter table public.projects        enable row level security;
alter table public.project_events  enable row level security;
revoke all on public.projects, public.project_events from anon, authenticated;
grant select on public.projects, public.project_events to authenticated;
create policy projects_select       on public.projects       for select to authenticated using ((select public.is_admin()));
create policy project_events_select on public.project_events for select to authenticated using ((select public.is_admin()));

-- ───────── API ─────────
create function public.create_project(
  p_client_id uuid, p_quote_id uuid, p_name text, p_due_at date, p_exception_reason text
) returns public.projects
language plpgsql security definer set search_path = '' as $$
declare q public.quotes; v public.projects; v_client uuid := p_client_id;
begin
  perform public.assert_admin();

  if p_quote_id is not null then
    select * into q from public.quotes where id = p_quote_id;
    if not found then raise exception 'Cotización no encontrada' using errcode = 'P0002'; end if;
    if q.status <> 'aceptada' then
      raise exception 'Solo se crea un proyecto desde una cotización aceptada' using errcode = '22023';
    end if;
    if exists (select 1 from public.projects where quote_id = p_quote_id) then
      raise exception 'Ya existe un proyecto para esta cotización' using errcode = '22023';
    end if;
    v_client := q.client_id;
  elsif coalesce(btrim(p_exception_reason), '') = '' then
    raise exception 'Sin cotización aceptada debes documentar el motivo de la excepción' using errcode = '22023';
  end if;
  if v_client is null then raise exception 'Selecciona un cliente' using errcode = '22023'; end if;

  insert into public.projects (client_id, quote_id, name, due_at, exception_reason)
  values (v_client, p_quote_id, p_name, p_due_at, nullif(btrim(p_exception_reason), ''))
  returning * into v;
  insert into public.project_events (project_id, actor_id, event_type, new_status, note)
  values (v.id, (select auth.uid()), 'status_change', v.status,
          case when p_quote_id is null then 'Proyecto creado por excepción: ' || btrim(p_exception_reason)
               else 'Proyecto creado desde cotización aceptada' end);
  return v;
end $$;

create function public.update_project(p_id uuid, p_name text, p_due_at date)
returns public.projects
language plpgsql security definer set search_path = '' as $$
declare v public.projects;
begin
  perform public.assert_admin();
  select * into v from public.projects where id = p_id for update;
  if not found then raise exception 'Proyecto no encontrado' using errcode = 'P0002'; end if;
  if v.status in ('cerrado','cancelado') then
    raise exception 'Un proyecto cerrado o cancelado no se edita' using errcode = '22023';
  end if;
  update public.projects set name = p_name, due_at = p_due_at where id = p_id returning * into v;
  return v;
end $$;

create function public.set_project_status(p_id uuid, p_new_status text, p_note text default null)
returns public.projects
language plpgsql security definer set search_path = '' as $$
declare
  v public.projects;
  v_old text;
  v_active text[] := array['pendiente_inicio','en_descubrimiento','en_diseno','en_desarrollo','en_revision'];
  i_old int; i_new int; ok boolean;
begin
  perform public.assert_admin();
  select * into v from public.projects where id = p_id for update;
  if not found then raise exception 'Proyecto no encontrado' using errcode = 'P0002'; end if;
  v_old := v.status;
  if v_old = p_new_status then
    raise exception 'El proyecto ya está en ese estado' using errcode = '22023';
  end if;

  i_old := array_position(v_active, v_old);
  i_new := array_position(v_active, p_new_status);
  if v_old in ('cerrado','cancelado') then ok := false;
  elsif p_new_status = 'cancelado' then ok := true;
  elsif p_new_status = 'bloqueado' then ok := i_old is not null;
  elsif v_old = 'bloqueado' then ok := i_new is not null;
  elsif i_old is not null and i_new is not null then ok := (i_new = i_old + 1) or (i_new < i_old);
  elsif p_new_status = 'entregado' then ok := v_old = 'en_revision';
  elsif v_old = 'entregado' then ok := p_new_status in ('en_revision','cerrado');
  else ok := false;
  end if;
  if not ok then
    raise exception 'Transición no permitida: % → %', v_old, p_new_status using errcode = '22023';
  end if;
  if p_new_status in ('bloqueado','cancelado') and coalesce(btrim(p_note), '') = '' then
    raise exception 'Indica un motivo para pasar a %', p_new_status using errcode = '22023';
  end if;

  update public.projects set
    status       = p_new_status,
    started_at   = case when started_at is null and i_new is not null and p_new_status <> 'pendiente_inicio'
                        then now() else started_at end,
    completed_at = case when p_new_status = 'entregado' then now()
                        when v_old = 'entregado' and p_new_status = 'en_revision' then null
                        else completed_at end
  where id = p_id returning * into v;
  insert into public.project_events (project_id, actor_id, event_type, old_status, new_status, note)
  values (p_id, (select auth.uid()), 'status_change', v_old, p_new_status, nullif(btrim(p_note), ''));
  return v;
end $$;

create function public.add_project_note(p_id uuid, p_note text)
returns public.project_events
language plpgsql security definer set search_path = '' as $$
declare e public.project_events;
begin
  perform public.assert_admin();
  if not exists (select 1 from public.projects where id = p_id) then
    raise exception 'Proyecto no encontrado' using errcode = 'P0002';
  end if;
  if coalesce(btrim(p_note), '') = '' then raise exception 'Escribe una nota' using errcode = '22023'; end if;
  insert into public.project_events (project_id, actor_id, event_type, note)
  values (p_id, (select auth.uid()), 'note', btrim(p_note)) returning * into e;
  return e;
end $$;

do $$
declare f text;
begin
  foreach f in array array[
    'create_project(uuid,uuid,text,date,text)',
    'update_project(uuid,text,date)',
    'set_project_status(uuid,text,text)',
    'add_project_note(uuid,text)'] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
