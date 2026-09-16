-- MP LEAD core schema: roles, people, programme structure.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- enums
create type public.app_role as enum (
  'super_admin', 'fellowship_admin', 'pr_admin', 'mentor', 'reviewer', 'fellow', 'alumni', 'applicant'
);
create type public.batch_status as enum ('planned', 'active', 'completed');
create type public.application_status as enum (
  'submitted', 'screening', 'shortlisted', 'on_hold', 'interview', 'selected', 'rejected', 'withdrawn'
);
create type public.fellow_status as enum ('active', 'on_leave', 'completed', 'withdrawn');
create type public.event_kind as enum (
  'orientation', 'workshop', 'training', 'parliament_visit', 'field_visit', 'guest_lecture',
  'mentor_meeting', 'fellowship_event', 'deadline', 'graduation'
);
create type public.attendance_status as enum ('present', 'late', 'absent', 'excused');
create type public.submission_status as enum ('submitted', 'approved', 'changes_requested', 'rejected');
create type public.project_status as enum ('proposed', 'approved', 'in_progress', 'submitted', 'completed', 'rejected');
create type public.module_kind as enum ('module', 'workshop', 'reading', 'video', 'assignment', 'quiz', 'expert_session');
create type public.resource_category as enum ('policy', 'research_paper', 'gov_report', 'parliamentary', 'reading', 'template');
create type public.mentor_session_status as enum ('requested', 'confirmed', 'completed', 'cancelled');
create type public.announcement_category as enum ('notice', 'update', 'deadline', 'event', 'communication');
create type public.feedback_kind as enum ('session', 'mentor', 'fellowship', 'exit');
create type public.credential_kind as enum ('certificate', 'lor');
create type public.credential_status as enum ('pending', 'eligible', 'approved', 'issued', 'revoked');
create type public.post_kind as enum ('news', 'story', 'press_release');
create type public.publish_status as enum ('draft', 'scheduled', 'published', 'archived');
create type public.media_medium as enum ('newspaper', 'tv', 'digital');

-- ------------------------------------------------------------- helpers
create or replace function public.touch_updated_at() returns trigger
language plpgsql set search_path = public as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ------------------------------------------------------------- profiles
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null default '',
  role public.app_role not null default 'applicant',
  avatar_url text,
  phone text,
  state text,
  education text,
  skills text[] not null default '{}',
  bio text,
  cv_path text,
  linkedin_url text,
  portfolio_url text,
  must_change_password boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index profiles_role_idx on public.profiles(role);
create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

-- role helpers (security definer so they can be used inside RLS without recursion)
create or replace function public.my_role() returns public.app_role
language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid()
$$;

create or replace function public.has_role(roles public.app_role[]) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select role = any(roles) from public.profiles where id = auth.uid()), false)
$$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select public.has_role(array['super_admin','fellowship_admin']::public.app_role[])
$$;

create or replace function public.is_pr() returns boolean
language sql stable security definer set search_path = public as $$
  select public.has_role(array['super_admin','pr_admin']::public.app_role[])
$$;

-- anyone on the programme team (not fellows / applicants)
create or replace function public.is_team() returns boolean
language sql stable security definer set search_path = public as $$
  select public.has_role(array['super_admin','fellowship_admin','pr_admin','mentor','reviewer']::public.app_role[])
$$;

-- new auth user -> profile
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    'applicant'  -- never trust client-supplied metadata for roles
  )
  on conflict (id) do nothing;
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- only super admins may change a role
create or replace function public.guard_profile_role() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.role is distinct from old.role
     and auth.uid() is not null
     and not public.has_role(array['super_admin','fellowship_admin']::public.app_role[]) then
    raise exception 'Only administrators can change roles';
  end if;
  if new.role = 'super_admin' and old.role <> 'super_admin'
     and auth.uid() is not null and public.my_role() <> 'super_admin' then
    raise exception 'Only a super admin can grant super admin';
  end if;
  return new;
end $$;
create trigger profiles_guard_role before update on public.profiles
  for each row execute function public.guard_profile_role();

-- ------------------------------------------------------------- batches
create table public.batches (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,            -- "B05"
  name text not null,                   -- "Batch 05"
  status public.batch_status not null default 'planned',
  applications_open boolean not null default false,
  starts_on date,
  ends_on date,
  description text,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------- mentors
create table public.mentors (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid unique references public.profiles(id) on delete set null,
  full_name text not null,
  email text,
  designation text,
  organisation text,
  expertise text[] not null default '{}',
  bio text,
  photo_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------- fellows
create table public.fellows (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null unique references public.profiles(id) on delete cascade,
  batch_id uuid references public.batches(id) on delete set null,
  mentor_id uuid references public.mentors(id) on delete set null,
  status public.fellow_status not null default 'active',
  current_stage int not null default 1 check (current_stage between 1 and 9),
  joined_on date default current_date,
  notes text,
  created_at timestamptz not null default now()
);
create index fellows_batch_idx on public.fellows(batch_id);
create index fellows_mentor_idx on public.fellows(mentor_id);

create or replace function public.my_fellow_id() returns uuid
language sql stable security definer set search_path = public as $$
  select id from public.fellows where profile_id = auth.uid()
$$;

create or replace function public.my_batch_id() returns uuid
language sql stable security definer set search_path = public as $$
  select batch_id from public.fellows where profile_id = auth.uid()
$$;

create or replace function public.my_mentor_id() returns uuid
language sql stable security definer set search_path = public as $$
  select id from public.mentors where profile_id = auth.uid()
$$;

create or replace function public.mentors_fellow(f uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.fellows fe
    join public.mentors m on m.id = fe.mentor_id
    where fe.id = f and m.profile_id = auth.uid()
  )
$$;

-- ------------------------------------------------------------- journey
create table public.journey_stages (
  id uuid primary key default gen_random_uuid(),
  stage_no int not null unique check (stage_no between 1 and 9),
  key text not null unique,
  title text not null,
  week_label text not null,
  description text not null
);

-- ------------------------------------------------------------- audit
create table public.audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity text not null,
  entity_id text,
  meta jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create index audit_log_created_idx on public.audit_log(created_at desc);
