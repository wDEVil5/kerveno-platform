-- Límite de peticiones compartido entre instancias (el contador en memoria no sirve en serverless).
-- La clave es un hash (nunca la IP en claro). Solo la ejecuta el servidor (service_role).
create table public.rate_limits (
  key          text primary key,
  window_start timestamptz not null default now(),
  hits         int not null default 1
);
create index rate_limits_window_idx on public.rate_limits (window_start);
alter table public.rate_limits enable row level security; -- sin políticas: nadie la lee ni escribe por la API
revoke all on public.rate_limits from anon, authenticated;

-- true = la petición cabe dentro del límite; false = excedido.
create function public.check_rate_limit(p_key text, p_max int, p_window interval)
returns boolean
language plpgsql security definer set search_path = '' as $$
declare v_hits int;
begin
  delete from public.rate_limits where window_start < now() - interval '1 day'; -- tabla pequeña: limpieza barata

  insert into public.rate_limits as r (key, window_start, hits)
  values (p_key, now(), 1)
  on conflict (key) do update set
    hits         = case when r.window_start < now() - p_window then 1 else r.hits + 1 end,
    window_start = case when r.window_start < now() - p_window then now() else r.window_start end
  returning r.hits into v_hits;

  return v_hits <= p_max;
end $$;
revoke execute on function public.check_rate_limit(text, int, interval) from public, anon, authenticated;
grant execute on function public.check_rate_limit(text, int, interval) to service_role;
