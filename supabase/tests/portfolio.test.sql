begin;
select plan(9);

set local role anon;
select throws_ok($$select * from public.portfolio_projects$$, '42501', null, 'anon no lee la tabla');
select throws_ok($$select public.save_portfolio_project(null,'x','y','',null,'concept',null,null,'','',null,null,null,'','light',false,'borrador',0)$$, '42501', null, 'anon no escribe');

-- admin del seed
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000ad01","role":"authenticated"}', true);

select lives_ok($$select public.save_portfolio_project('00000000-0000-0000-0000-0000000000a1','Nexo','Resumen','Web app',array['software'],'concept',null,null,'','',null,null,null,'','light',false,'borrador',0)$$, 'admin guarda un borrador');
select throws_ok($$select public.save_portfolio_project('00000000-0000-0000-0000-0000000000a1','Nexo','Resumen','',array['software'],'concept',null,null,'','',null,null,null,'','light',false,'publicado',0)$$, '23514', null, 'no se publica sin imagen');
select throws_ok($$select public.save_portfolio_project('00000000-0000-0000-0000-0000000000a2','Caso','Resumen','',array['web'],'client','Cliente',2026,'','',null,null,'a/b.webp','','light',false,'publicado',0)$$, '23514', null, 'un caso de cliente exige autorización');
select throws_ok($$select public.save_portfolio_project(null,'Caso','Resumen','',array['otra'],'concept',null,null,'','',null,null,null,'','light',false,'borrador',0)$$, '23514', null, 'categoría inválida');
select throws_ok($$select public.save_portfolio_project(null,'Caso','Resumen','',array['web'],'concept',null,null,'','',null,'http://x.cl',null,'','light',false,'borrador',0)$$, '23514', null, 'el enlace debe ser https');
select is((select status from public.save_portfolio_project('00000000-0000-0000-0000-0000000000a1','Nexo','Resumen','',array['software'],'concept',null,null,'','',null,null,'a/b.webp','','light',false,'publicado',0)), 'publicado', 'concepto con imagen se publica');
select is((select public.delete_portfolio_project('00000000-0000-0000-0000-0000000000a1')), 'a/b.webp', 'borrar devuelve la ruta de la imagen');

select * from finish();
rollback;
