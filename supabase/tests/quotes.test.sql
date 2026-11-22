begin;
set local session_replication_role = replica; -- sin triggers: los sellos de cotizaciones enviadas bloquearían la limpieza
delete from public.project_events; delete from public.projects;
delete from public.quote_items; delete from public.quotes; delete from public.lead_events;
delete from public.contact_consents; delete from public.leads; delete from public.clients;
set local session_replication_role = origin;
select plan(14);

insert into auth.users (id, aud, role, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'authenticated', 'authenticated', 'admin@test.cl'),
  ('00000000-0000-0000-0000-0000000000b2', 'authenticated', 'authenticated', 'otro@test.cl');
insert into public.admin_profiles (user_id, display_name) values ('00000000-0000-0000-0000-0000000000a1', 'Admin');
insert into public.leads (id, name, email, organization_name, need)
  values ('11111111-1111-1111-1111-111111111111', 'Ana', 'ana@test.cl', 'Panadería Sol', 'Web');

-- no-admin
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000b2","role":"authenticated"}';
select throws_ok($$select public.create_client('X',null,null,null,null)$$, '42501', null, 'no-admin no crea clientes');
select is((select count(*)::int from public.clients), 0, 'no-admin no ve clientes');

-- admin
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}';
select throws_ok($$insert into public.clients (name) values ('directo')$$, '42501', null, 'sin escritura directa');

create temp table ctx as select (public.create_client_from_lead('11111111-1111-1111-1111-111111111111')).id as client_id;
grant select on ctx to authenticated;
select is((select (public.create_client_from_lead('11111111-1111-1111-1111-111111111111')).id), (select client_id from ctx),
  'crear cliente desde lead es idempotente');

create temp table q1 as select (public.create_quote(
  (select client_id from ctx), '11111111-1111-1111-1111-111111111111', 'Sitio web', 'CLP', 19,
  current_date + 15, 'Sitio de 5 páginas', null,
  '[{"description":"Diseño","quantity":1,"unit_price":100000},{"description":"Desarrollo","quantity":2,"unit_price":50000}]'::jsonb)).id as id;
grant select on q1 to authenticated;
select is((select total from public.quotes where id = (select id from q1)), 238000.00::numeric,
  'totales: 200000 + 19% IVA');

select throws_ok($$select public.set_quote_status((select id from q1), 'aceptada')$$, '22023', null, 'borrador no salta a aceptada');
select lives_ok($$select public.set_quote_status((select id from q1), 'enviada')$$, 'borrador → enviada');
select throws_ok($$update public.quotes set title = 'otro'$$, '42501', null, 'tampoco hay update directo');
select throws_ok($$select public.save_quote((select id from q1), 'x', 'CLP', 19, current_date + 1, 'a', null, '[]'::jsonb)$$,
  '22023', null, 'enviada no se edita');

select lives_ok($$select public.set_quote_status((select id from q1), 'rechazada')$$, 'enviada → rechazada');

create temp table q2 as select (public.revise_quote((select id from q1))).id as id;
grant select on q2 to authenticated;
select is((select count(*)::int from public.quotes where is_current and group_id = (select group_id from public.quotes where id = (select id from q1))),
  1, 'solo una revisión vigente (RN-04)');
select is((select revision from public.quotes where id = (select id from q2)), 2, 'la revisión sube a 2');
select is((select count(*)::int from public.quote_items where quote_id = (select id from q2)), 2, 'la revisión copia las partidas');

-- borrar un lead no debe bloquearse por cotizaciones enviadas (privacidad/retención)
reset role;
select lives_ok($$delete from public.leads where id = '11111111-1111-1111-1111-111111111111'$$,
  'borrar un lead no bloquea cotizaciones enviadas');

select * from finish();
rollback;
