-- Ajustes del sitio (una sola fila). Por ahora solo decide si la sección Portafolio se muestra.
-- Escritura SOLO vía función (security definer + assert_admin); la web pública lee desde el servidor.

create table public.site_settings (
  id             boolean primary key default true check (id),
  show_portfolio boolean not null default false,
  updated_by     uuid references auth.users (id) on delete set null,
  updated_at     timestamptz not null default now()
);
insert into public.site_settings default values;

alter table public.site_settings enable row level security;
revoke all on public.site_settings from anon, authenticated;
grant select on public.site_settings to authenticated;
create policy site_settings_select on public.site_settings for select to authenticated using ((select public.is_admin()));

create function public.set_portfolio_visibility(p_visible boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.assert_admin();
  update public.site_settings set show_portfolio = p_visible, updated_by = auth.uid(), updated_at = now() where id;
end $$;

revoke execute on function public.set_portfolio_visibility(boolean) from public, anon;
grant execute on function public.set_portfolio_visibility(boolean) to authenticated;
