begin;
set local session_replication_role = replica;
delete from public.project_events; delete from public.projects;
delete from public.quote_items; delete from public.quotes; delete from public.lead_events;
delete from public.contact_consents; delete from public.leads; delete from public.clients;
set local session_replication_role = origin;
select plan(16);

insert into auth.users (id, aud, role, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'authenticated', 'authenticated', 'admin@test.cl'),
  ('00000000-0000-0000-0000-0000000000b2', 'authenticated', 'authenticated', 'otro@test.cl');
insert into public.admin_profiles (user_id, display_name) values ('00000000-0000-0000-0000-0000000000a1', 'Admin');

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000b2","role":"authenticated"}';
select throws_ok($$select public.create_project(null,null,'X',null,'motivo')$$, '42501', null, 'no-admin no crea proyectos');

set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}';
create temp table ctx as select
  (public.create_client('Cliente', null, null, null, null)).id as client_id;
grant select on ctx to authenticated;
create temp table qs as select (public.create_quote((select client_id from ctx), null, 'Web', 'CLP', 19,
  current_date + 10, 'Alcance', null, '[{"description":"A","quantity":1,"unit_price":1000}]'::jsonb)).id as id;
grant select on qs to authenticated;

select throws_ok($$select public.create_project(null,(select id from qs),'P',null,null)$$, '22023', null,
  'no se crea desde una cotización sin aceptar');
select public.set_quote_status((select id from qs), 'enviada');
select public.set_quote_status((select id from qs), 'aceptada');

select throws_ok($$select public.create_project((select client_id from ctx),null,'P',null,'  ')$$, '22023', null,
  'sin cotización exige excepción documentada');
select throws_ok($$insert into public.projects (client_id,name) values ((select client_id from ctx),'x')$$, '42501', null,
  'sin escritura directa');

create temp table pr as select (public.create_project(null,(select id from qs),'Sitio web',current_date + 30,null)).id as id;
grant select on pr to authenticated;
select is((select status from public.projects where id = (select id from pr)), 'pendiente_inicio', 'nace en pendiente_inicio');
select is((select count(*)::int from public.project_events where project_id = (select id from pr)), 1, 'registra evento de creación');
select throws_ok($$select public.create_project(null,(select id from qs),'Otro',null,null)$$, '22023', null,
  'un solo proyecto por cotización');

select throws_ok($$select public.set_project_status((select id from pr),'en_desarrollo')$$, '22023', null, 'no se salta etapas');
select lives_ok($$select public.set_project_status((select id from pr),'en_descubrimiento')$$, 'avanza una etapa');
select isnt((select started_at from public.projects where id = (select id from pr)), null, 'registra started_at');
select throws_ok($$select public.set_project_status((select id from pr),'bloqueado')$$, '22023', null, 'bloquear exige motivo');
select lives_ok($$select public.set_project_status((select id from pr),'bloqueado','Esperando contenidos')$$, 'bloquea con motivo');
select lives_ok($$select public.set_project_status((select id from pr),'en_descubrimiento')$$, 'se desbloquea');
select lives_ok($$select public.set_project_status((select id from pr),'cancelado','Cliente desiste')$$, 'cancela con motivo');
select throws_ok($$select public.set_project_status((select id from pr),'en_descubrimiento')$$, '22023', null, 'cancelado es terminal');
select is((select actor_id from public.project_events where event_type = 'status_change' order by created_at desc limit 1),
  '00000000-0000-0000-0000-0000000000a1'::uuid, 'el evento guarda el actor');

select * from finish();
rollback;
