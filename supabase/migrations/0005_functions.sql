-- RPCs used by the app.

-- Submit an application (works for anonymous visitors) and return its reference.
create or replace function public.submit_application(p jsonb)
returns text
language plpgsql security definer set search_path = public as $$
declare
  v_ref text;
  v_batch uuid;
begin
  select id into v_batch from public.batches where applications_open order by starts_on desc nulls last limit 1;
  if v_batch is null then
    raise exception 'Applications are closed right now';
  end if;
  if exists (select 1 from public.applications
             where batch_id = v_batch and lower(email) = lower(p->>'email')) then
    raise exception 'An application with this email already exists for this batch';
  end if;

  insert into public.applications (
    batch_id, user_id, full_name, email, phone, date_of_birth, gender, state, district,
    education_level, institution, field_of_study, experience_level, occupation, focus_area,
    motivation, policy_idea, linkedin_url, cv_path
  ) values (
    v_batch, auth.uid(), trim(p->>'full_name'), lower(trim(p->>'email')), nullif(p->>'phone',''),
    nullif(p->>'date_of_birth','')::date, nullif(p->>'gender',''), p->>'state', nullif(p->>'district',''),
    p->>'education_level', nullif(p->>'institution',''), nullif(p->>'field_of_study',''),
    p->>'experience_level', nullif(p->>'occupation',''), nullif(p->>'focus_area',''),
    p->>'motivation', nullif(p->>'policy_idea',''), nullif(p->>'linkedin_url',''),
    case when (p->>'cv_path') like 'incoming/%' then p->>'cv_path' end
  ) returning ref_code into v_ref;
  return v_ref;
end $$;
grant execute on function public.submit_application(jsonb) to anon, authenticated;

-- Admin creates a login for a person (fellow, mentor, staff). Returns the new user id.
create or replace function public.admin_create_user(
  p_email text, p_password text, p_full_name text, p_role public.app_role
) returns uuid
language plpgsql security definer set search_path = public, auth, extensions as $$
declare
  v_id uuid := gen_random_uuid();
  v_email text := lower(trim(p_email));
begin
  if not public.is_admin() then
    raise exception 'Only administrators can create accounts';
  end if;
  if p_role = 'super_admin' and public.my_role() <> 'super_admin' then
    raise exception 'Only a super admin can create a super admin';
  end if;
  if length(p_password) < 8 then
    raise exception 'Temporary password must be at least 8 characters';
  end if;
  if exists (select 1 from auth.users where email = v_email) then
    raise exception 'An account with this email already exists';
  end if;

  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change_token_new, email_change
  ) values (
    '00000000-0000-0000-0000-000000000000', v_id, 'authenticated', 'authenticated', v_email,
    extensions.crypt(p_password, extensions.gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    jsonb_build_object('full_name', p_full_name),
    now(), now(), '', '', '', ''
  );
  insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (gen_random_uuid(), v_id, v_id::text,
          jsonb_build_object('sub', v_id::text, 'email', v_email, 'email_verified', true),
          'email', now(), now(), now());

  update public.profiles set must_change_password = true, full_name = p_full_name, role = p_role
  where id = v_id;

  insert into public.audit_log(actor_id, action, entity, entity_id, meta)
  values (auth.uid(), 'create_account', 'profile', v_id::text, jsonb_build_object('email', v_email, 'role', p_role));
  return v_id;
end $$;
revoke execute on function public.admin_create_user(text, text, text, public.app_role) from anon, public;
grant execute on function public.admin_create_user(text, text, text, public.app_role) to authenticated;

-- Selected applicant -> fellow account in one step.
create or replace function public.admin_enrol_applicant(p_application uuid, p_password text)
returns uuid
language plpgsql security definer set search_path = public as $$
declare
  a public.applications;
  v_user uuid;
  v_fellow uuid;
begin
  if not public.is_admin() then raise exception 'Only administrators can enrol fellows'; end if;
  select * into a from public.applications where id = p_application;
  if a.id is null then raise exception 'Application not found'; end if;
  if a.status <> 'selected' then raise exception 'Only selected applicants can be enrolled'; end if;

  select id into v_user from public.profiles where lower(email) = lower(a.email);
  if v_user is null then
    v_user := public.admin_create_user(a.email, p_password, a.full_name, 'fellow');
  else
    update public.profiles set role = 'fellow' where id = v_user;
  end if;

  update public.profiles set
    phone = coalesce(phone, a.phone), state = coalesce(state, a.state),
    education = coalesce(education, concat_ws(', ', a.education_level, a.field_of_study, a.institution)),
    linkedin_url = coalesce(linkedin_url, a.linkedin_url), cv_path = coalesce(cv_path, a.cv_path)
  where id = v_user;

  insert into public.fellows (profile_id, batch_id)
  values (v_user, a.batch_id)
  on conflict (profile_id) do update set batch_id = excluded.batch_id
  returning id into v_fellow;

  update public.applications set user_id = v_user where id = a.id;
  return v_fellow;
end $$;
revoke execute on function public.admin_enrol_applicant(uuid, text) from anon, public;
grant execute on function public.admin_enrol_applicant(uuid, text) to authenticated;

-- Attendance % per fellow (only counted sessions: present/late count as attended)
create or replace view public.fellow_attendance_summary with (security_invoker = true) as
select
  f.id as fellow_id,
  count(a.*) as sessions_marked,
  count(a.*) filter (where a.status in ('present','late')) as attended,
  count(a.*) filter (where e.kind = 'field_visit') as field_marked,
  count(a.*) filter (where e.kind = 'field_visit' and a.status in ('present','late')) as field_attended,
  case when count(a.*) = 0 then null
       else round(100.0 * count(a.*) filter (where a.status in ('present','late')) / count(a.*))::int end as percent
from public.fellows f
left join public.attendance a on a.fellow_id = f.id
left join public.events e on e.id = a.event_id
group by f.id;

-- Admin command centre numbers in one round trip.
create or replace function public.admin_overview() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare r jsonb;
begin
  if not public.is_team() then raise exception 'Not allowed'; end if;
  select jsonb_build_object(
    'fellows_total', (select count(*) from public.fellows),
    'fellows_active', (select count(*) from public.fellows where status = 'active'),
    'applications_total', (select count(*) from public.applications),
    'applications_new', (select count(*) from public.applications where status = 'submitted'),
    'applications_by_status', (select coalesce(jsonb_object_agg(status, n), '{}') from
        (select status, count(*) n from public.applications group by status) s),
    'selected', (select count(*) from public.applications where status = 'selected'),
    'attendance_percent', (select round(avg(percent))::int from public.fellow_attendance_summary where percent is not null),
    'low_attendance', (select count(*) from public.fellow_attendance_summary where percent < 85),
    'pending_submissions', (select count(*) from public.submissions where status = 'submitted'),
    'projects_total', (select count(*) from public.projects),
    'projects_by_status', (select coalesce(jsonb_object_agg(status, n), '{}') from
        (select status, count(*) n from public.projects group by status) s),
    'upcoming_events', (select count(*) from public.events where starts_at >= now()),
    'next_event', (select jsonb_build_object('title', title, 'starts_at', starts_at, 'venue', venue)
                   from public.events where starts_at >= now() order by starts_at limit 1),
    'credentials_pending', (select count(*) from public.credentials where status in ('pending','eligible','approved')),
    'credentials_issued', (select count(*) from public.credentials where status = 'issued'),
    'unassigned_applications', (select count(*) from public.applications where assigned_reviewer is null and status in ('submitted','screening')),
    'fellows_without_mentor', (select count(*) from public.fellows where mentor_id is null and status = 'active'),
    'overdue_assignments', (select count(*) from public.assignments a where a.due_at < now()
        and exists (select 1 from public.fellows f where f.batch_id = a.batch_id and f.status = 'active'
                    and not exists (select 1 from public.submissions s where s.assignment_id = a.id and s.fellow_id = f.id))),
    'unread_contact', (select count(*) from public.contact_messages where not is_resolved),
    'applications_by_state', (select coalesce(jsonb_agg(jsonb_build_object('state', state, 'n', n) order by n desc), '[]') from
        (select state, count(*) n from public.applications group by state) s),
    'applications_by_day', (select coalesce(jsonb_agg(jsonb_build_object('day', d, 'n', n) order by d), '[]') from
        (select date_trunc('day', created_at)::date d, count(*) n from public.applications
         where created_at > now() - interval '30 days' group by 1) s)
  ) into r;
  return r;
end $$;
grant execute on function public.admin_overview() to authenticated;

-- Promote a completed fellow into the alumni network.
create or replace function public.admin_graduate_fellow(p_fellow uuid)
returns uuid
language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  if not public.is_admin() then raise exception 'Only administrators can graduate fellows'; end if;
  update public.fellows set status = 'completed', current_stage = 9 where id = p_fellow;
  update public.profiles set role = 'alumni'
   where id = (select profile_id from public.fellows where id = p_fellow);
  insert into public.alumni (fellow_id, full_name, batch_id, state, linkedin_url, photo_url, bio)
  select f.id, p.full_name, f.batch_id, p.state, p.linkedin_url, p.avatar_url, p.bio
  from public.fellows f join public.profiles p on p.id = f.profile_id where f.id = p_fellow
  on conflict (fellow_id) do update set full_name = excluded.full_name
  returning id into v_id;
  return v_id;
end $$;
grant execute on function public.admin_graduate_fellow(uuid) to authenticated;
