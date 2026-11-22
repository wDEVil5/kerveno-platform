-- SOLO DESARROLLO LOCAL (se aplica con `supabase db reset`).
-- Crea el usuario admin@kerveno.test SIN contraseña: no puede ingresar hasta que le pongas una con
--   supabase/set-admin-password.sh '<tu-contraseña>'
do $$
declare uid uuid := '00000000-0000-0000-0000-00000000ad01';
begin
  insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, email_change, email_change_token_new, recovery_token)
  values ('00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated', 'admin@kerveno.test',
    null, now(), '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', '');
  insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (gen_random_uuid(), uid, uid::text, jsonb_build_object('sub', uid::text, 'email', 'admin@kerveno.test'), 'email', now(), now(), now());
  insert into public.admin_profiles (user_id, display_name) values (uid, 'Admin Kerveno');
end $$;

-- Leads de demostración (solo local, datos ficticios)
do $$
declare s text := 'seed:demo'; v text := 'borrador-2026-11'; id uuid;
begin
  perform public.create_lead('Camila Rojas', 'camila@ejemplo.test', '+56 9 1111 1111', 'Panadería Sol', 'Quiero una web con pedidos en línea', 'Vender más', 'Entre 1 y 3 meses', null, s, v, true);
  perform public.create_lead('Diego Pérez', 'diego@ejemplo.test', null, 'Taller DP', 'Automatizar el control de inventario', null, 'Lo antes posible', 'Aún no lo sé', s, v, false);
  perform public.create_lead('Fernanda Soto', 'fernanda@ejemplo.test', null, null, 'Rediseñar el sitio actual', 'Verse más profesional', null, null, s, v, false);
  perform public.create_lead('Ignacio Vera', 'ignacio@ejemplo.test', '+56 9 2222 2222', 'Vera & Cía', 'Sistema a medida para agendar visitas', 'Dejar de usar planillas', 'Más de 3 meses', null, s, v, true);
  perform public.create_lead('Contacto Dudoso', 'spam@ejemplo.test', null, null, 'Compre seguidores baratos', null, null, null, s, v, false);

  update public.leads set status = 'contactado',     created_at = now() - interval '5 days' where email = 'diego@ejemplo.test';
  update public.leads set status = 'cotizado',       created_at = now() - interval '3 days' where email = 'ignacio@ejemplo.test';
  update public.leads set status = 'descartado_spam', created_at = now() - interval '2 days' where email = 'spam@ejemplo.test';
  update public.leads set created_at = now() - interval '1 day' where email = 'camila@ejemplo.test';

  select l.id into id from public.leads l where email = 'diego@ejemplo.test';
  insert into public.lead_events (lead_id, actor_id, type, old_status, new_status, note)
  values (id, '00000000-0000-0000-0000-00000000ad01', 'status_change', 'nuevo', 'contactado', 'Se llamó por teléfono');
end $$;

-- Cliente y cotizaciones de demostración (solo local)
do $$
declare cid uuid; qid uuid; lid uuid;
begin
  select id into lid from public.leads where email = 'ignacio@ejemplo.test';
  insert into public.clients (name, company_name, main_contact, email, phone)
  values ('Vera & Cía', 'Vera & Cía', 'Ignacio Vera', 'ignacio@ejemplo.test', '+56 9 2222 2222') returning id into cid;
  update public.leads set client_id = cid where id = lid;

  insert into public.quotes (client_id, lead_id, title, valid_until, scope)
  values (cid, lid, 'Sistema de agenda de visitas', current_date + 20, 'Aplicación web para agendar y gestionar visitas, con panel interno.')
  returning id into qid;
  perform public._quote_replace_items(qid,
    '[{"description":"Levantamiento y diseño","quantity":1,"unit_price":450000},{"description":"Desarrollo","quantity":1,"unit_price":1800000}]'::jsonb);
  update public.quotes set status = 'enviada', sent_at = now() - interval '2 days' where id = qid;
end $$;

-- Proyecto de demostración desde la cotización de Vera & Cía (solo local)
do $$
declare qid uuid; cid uuid; pid uuid;
begin
  select id, client_id into qid, cid from public.quotes where title = 'Sistema de agenda de visitas';
  update public.quotes set status = 'aceptada', decided_at = now() - interval '1 day' where id = qid;
  insert into public.projects (client_id, quote_id, name, status, started_at, due_at)
  values (cid, qid, 'Sistema de agenda de visitas', 'en_desarrollo', now() - interval '1 day', current_date + 45)
  returning id into pid;
  insert into public.project_events (project_id, actor_id, event_type, old_status, new_status, note) values
    (pid, '00000000-0000-0000-0000-00000000ad01', 'status_change', null, 'pendiente_inicio', 'Proyecto creado desde cotización aceptada'),
    (pid, '00000000-0000-0000-0000-00000000ad01', 'status_change', 'pendiente_inicio', 'en_desarrollo', 'Alcance confirmado con el cliente');
end $$;
