begin;
select plan(7);

set local role anon;
select throws_ok($$select * from public.site_settings$$, '42501', null, 'anon no lee los ajustes');
select throws_ok($$select public.set_portfolio_visibility(true)$$, '42501', null, 'anon no los cambia');

-- usuario autenticado sin perfil de administrador
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000ff","role":"authenticated"}', true);
select throws_ok($$select public.set_portfolio_visibility(true)$$, '42501', null, 'un no administrador no los cambia');
select throws_ok($$update public.site_settings set show_portfolio = true$$, '42501', null, 'no hay escritura directa');

-- admin del seed
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000ad01","role":"authenticated"}', true);
select lives_ok($$select public.set_portfolio_visibility(true)$$, 'el admin muestra la sección');
select results_eq($$select show_portfolio, updated_by from public.site_settings$$,
  $$values (true, '00000000-0000-0000-0000-00000000ad01'::uuid)$$, 'queda guardado con su autor');
select lives_ok($$select public.set_portfolio_visibility(false)$$, 'el admin la oculta');

select * from finish();
rollback;
