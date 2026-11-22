begin;
select plan(8);
delete from public.rate_limits;

set local role anon;
select throws_ok($$select public.check_rate_limit('k', 3, interval '1 hour')$$, '42501', null, 'anon no puede usar el límite');
select throws_ok($$select * from public.rate_limits$$, '42501', null, 'anon no lee la tabla');
set local role authenticated;
select throws_ok($$select public.check_rate_limit('k', 3, interval '1 hour')$$, '42501', null, 'authenticated tampoco');

set local role service_role;
select is((select public.check_rate_limit('a', 3, interval '1 hour')), true, '1.ª petición dentro del límite');
select public.check_rate_limit('a', 3, interval '1 hour');
select is((select public.check_rate_limit('a', 3, interval '1 hour')), true, '3.ª petición aún dentro');
select is((select public.check_rate_limit('a', 3, interval '1 hour')), false, '4.ª petición excede el límite');
select is((select public.check_rate_limit('b', 3, interval '1 hour')), true, 'otra clave tiene su propio contador');

update public.rate_limits set window_start = now() - interval '2 hours' where key = 'a';
select is((select public.check_rate_limit('a', 3, interval '1 hour')), true, 'una ventana vencida reinicia el contador');

select * from finish();
rollback;
