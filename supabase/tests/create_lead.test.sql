begin;
-- el seed trae datos demo: cada test parte de tablas vacías (se revierte al final)
set local session_replication_role = replica; -- sin triggers: los sellos de cotizaciones enviadas bloquearían la limpieza
delete from public.project_events; delete from public.projects;
delete from public.quote_items; delete from public.quotes; delete from public.lead_events;
delete from public.contact_consents; delete from public.leads; delete from public.clients;
set local session_replication_role = origin;
select plan(6);

set local role anon;
select throws_ok($$select public.create_lead('A','a@b.cl',null,null,'n',null,null,null,'t','v1',false)$$,
  '42501', null, 'anon no puede crear leads por RPC');
set local role authenticated;
select throws_ok($$select public.create_lead('A','a@b.cl',null,null,'n',null,null,null,'t','v1',false)$$,
  '42501', null, 'authenticated tampoco');

set local role service_role;
select lives_ok($$select public.create_lead('Ana','ana@b.cl',null,null,'Quiero una web',null,null,null,'web:contacto','v1',false)$$,
  'servidor crea lead sin marketing');
select is((select count(*)::int from public.contact_consents where purpose = 'contacto'), 1, 'consentimiento de contacto');
select is((select count(*)::int from public.contact_consents where purpose = 'marketing'), 0, 'sin marketing si no se marcó');

select public.create_lead('Beto','beto@b.cl',null,null,'Automatizar',null,null,null,'web:contacto','v1',true);
select is((select count(*)::int from public.contact_consents where purpose = 'marketing'), 1, 'marketing solo si se marcó');

select * from finish();
rollback;
