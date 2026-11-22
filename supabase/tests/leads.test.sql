begin;
-- el seed trae datos demo: cada test parte de tablas vacías (se revierte al final)
set local session_replication_role = replica; -- sin triggers: los sellos de cotizaciones enviadas bloquearían la limpieza
delete from public.project_events; delete from public.projects;
delete from public.quote_items; delete from public.quotes; delete from public.lead_events;
delete from public.contact_consents; delete from public.leads; delete from public.clients;
set local session_replication_role = origin;
select plan(9);

insert into auth.users (id, aud, role, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'authenticated', 'authenticated', 'admin@test.cl'),
  ('00000000-0000-0000-0000-0000000000b2', 'authenticated', 'authenticated', 'otro@test.cl');
insert into public.admin_profiles (user_id, display_name)
  values ('00000000-0000-0000-0000-0000000000a1', 'Admin');
insert into public.leads (id, name, email, need)
  values ('11111111-1111-1111-1111-111111111111', 'Ana', 'ana@test.cl', 'Quiero una web');

-- anon: sin acceso
set local role anon;
select throws_ok($$select * from public.leads$$, '42501', null, 'anon no lee leads');

-- usuario autenticado que no es admin
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000b2","role":"authenticated"}';
select is((select count(*)::int from public.leads), 0, 'no-admin no ve leads');

-- admin
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}';
select is((select count(*)::int from public.leads), 1, 'admin ve leads');
select throws_ok($$delete from public.leads$$, '42501', null, 'admin no borra leads');
select throws_ok($$update public.lead_events set note = 'x'$$, '42501', null, 'eventos son append-only');
select throws_ok($$select public.set_lead_status('11111111-1111-1111-1111-111111111111', 'perdido')$$,
  '22023', null, 'perdido exige motivo');
select throws_ok($$update public.leads set status = 'inventado'$$, '23514', null, 'estado inválido rechazado');

select lives_ok($$select public.set_lead_status('11111111-1111-1111-1111-111111111111', 'perdido', 'Sin presupuesto')$$,
  'cambio de estado con motivo');
select is((select actor_id from public.lead_events limit 1),
  '00000000-0000-0000-0000-0000000000a1'::uuid, 'evento guarda el actor');

select * from finish();
rollback;
