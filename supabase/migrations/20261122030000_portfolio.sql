-- Portafolio público administrable. Se publica solo lo que el panel marca como «publicado».
-- Escritura SOLO vía funciones (security definer + assert_admin); los admin tienen SELECT directo.
-- La web pública lee desde el servidor (secret key) filtrando por estado; anon no accede a la tabla.

create table public.portfolio_projects (
  id                uuid primary key default gen_random_uuid(),
  name              text not null check (length(btrim(name)) between 1 and 120),
  summary           text not null check (length(btrim(summary)) between 1 and 240),
  category_label    text not null default '' check (length(category_label) <= 80),
  categories        text[] not null default '{}'
                      check (categories <@ array['web','software','diseno','automatizacion']),
  kind              text not null default 'concept' check (kind in ('client','concept')),
  client_name       text check (length(client_name) <= 120),
  year              integer check (year between 2000 and 2100),
  challenge         text not null default '' check (length(challenge) <= 1200),
  solution          text not null default '' check (length(solution) <= 1200),
  outcome           text check (length(outcome) <= 1200),
  website_url       text check (website_url ~ '^https://[^\s]+$' and length(website_url) <= 300),
  image_path        text check (length(image_path) <= 300),
  image_alt         text not null default '' check (length(image_alt) <= 200),
  tone              text not null default 'light' check (tone in ('light','dark')),
  publish_authorized boolean not null default false,  -- el cliente autorizó mostrar el caso (CLAUDE.md: no inventar casos)
  status            text not null default 'borrador' check (status in ('borrador','publicado')),
  sort_order        integer not null default 0,
  published_at      timestamptz,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  constraint portfolio_publish_needs_image check (status <> 'publicado' or image_path is not null),
  constraint portfolio_client_needs_authorization check (status <> 'publicado' or kind <> 'client' or publish_authorized)
);
create index portfolio_projects_public_idx on public.portfolio_projects (status, sort_order, published_at desc);
create trigger portfolio_projects_set_updated_at before update on public.portfolio_projects
  for each row execute function public.set_updated_at();

alter table public.portfolio_projects enable row level security;
revoke all on public.portfolio_projects from anon, authenticated;
grant select on public.portfolio_projects to authenticated;
create policy portfolio_projects_select on public.portfolio_projects for select to authenticated using ((select public.is_admin()));

-- ───────── API ─────────
create function public.save_portfolio_project(
  p_id uuid, p_name text, p_summary text, p_category_label text, p_categories text[], p_kind text,
  p_client_name text, p_year integer, p_challenge text, p_solution text, p_outcome text,
  p_website_url text, p_image_path text, p_image_alt text, p_tone text, p_authorized boolean,
  p_status text, p_sort_order integer
) returns public.portfolio_projects
language plpgsql security definer set search_path = '' as $$
declare v public.portfolio_projects;
begin
  perform public.assert_admin();
  insert into public.portfolio_projects as t (
    id, name, summary, category_label, categories, kind, client_name, year, challenge, solution, outcome,
    website_url, image_path, image_alt, tone, publish_authorized, status, sort_order, published_at)
  values (
    coalesce(p_id, gen_random_uuid()), btrim(p_name), btrim(p_summary), coalesce(btrim(p_category_label), ''),
    coalesce(p_categories, '{}'), p_kind, nullif(btrim(p_client_name), ''), p_year,
    coalesce(btrim(p_challenge), ''), coalesce(btrim(p_solution), ''), nullif(btrim(p_outcome), ''),
    nullif(btrim(p_website_url), ''), nullif(btrim(p_image_path), ''), coalesce(btrim(p_image_alt), ''),
    p_tone, coalesce(p_authorized, false), p_status, coalesce(p_sort_order, 0),
    case when p_status = 'publicado' then now() end)
  on conflict (id) do update set
    name = excluded.name, summary = excluded.summary, category_label = excluded.category_label,
    categories = excluded.categories, kind = excluded.kind, client_name = excluded.client_name,
    year = excluded.year, challenge = excluded.challenge, solution = excluded.solution,
    outcome = excluded.outcome, website_url = excluded.website_url, image_path = excluded.image_path,
    image_alt = excluded.image_alt, tone = excluded.tone, publish_authorized = excluded.publish_authorized,
    status = excluded.status, sort_order = excluded.sort_order,
    published_at = case when excluded.status = 'publicado' then coalesce(t.published_at, now()) else null end
  returning * into v;
  return v;
end $$;

-- Devuelve la ruta de la imagen para que la aplicación la borre del almacenamiento.
create function public.delete_portfolio_project(p_id uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare v_path text;
begin
  perform public.assert_admin();
  delete from public.portfolio_projects where id = p_id returning image_path into v_path;
  if not found then raise exception 'Proyecto no encontrado' using errcode = 'P0002'; end if;
  return v_path;
end $$;

revoke execute on function public.save_portfolio_project(uuid, text, text, text, text[], text, text, integer, text, text, text, text, text, text, text, boolean, text, integer) from public, anon;
revoke execute on function public.delete_portfolio_project(uuid) from public, anon;
grant execute on function public.save_portfolio_project(uuid, text, text, text, text[], text, text, integer, text, text, text, text, text, text, text, boolean, text, integer) to authenticated;
grant execute on function public.delete_portfolio_project(uuid) to authenticated;

-- ───────── imágenes ─────────
-- Bucket de lectura pública (las imágenes publicadas se muestran en el sitio). Sin políticas de escritura:
-- solo la aplicación, con la secret key y tras validar la sesión admin, sube o borra archivos.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio', 'portfolio', true, 2097152, array['image/webp'])
on conflict (id) do nothing;
