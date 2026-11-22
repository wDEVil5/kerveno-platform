-- Alta atómica de lead + consentimientos. Solo la ejecuta el servidor (service_role); nunca anon/authenticated.
create function public.create_lead(
  p_name text, p_email text, p_phone text, p_organization_name text,
  p_need text, p_objective text, p_timeline text, p_budget_range text,
  p_source text, p_policy_version text, p_marketing boolean
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  insert into public.leads (name, email, phone, organization_name, need, objective, timeline, budget_range, source)
  values (p_name, p_email, p_phone, p_organization_name, p_need, p_objective, p_timeline, p_budget_range, p_source)
  returning id into v_id;

  insert into public.contact_consents (lead_id, purpose, version, source)
  values (v_id, 'contacto', p_policy_version, p_source);

  if p_marketing then
    insert into public.contact_consents (lead_id, purpose, version, source)
    values (v_id, 'marketing', p_policy_version, p_source);
  end if;

  return v_id;
end $$;
revoke execute on function public.create_lead(text,text,text,text,text,text,text,text,text,text,boolean)
  from public, anon, authenticated;
grant execute on function public.create_lead(text,text,text,text,text,text,text,text,text,text,boolean)
  to service_role;
