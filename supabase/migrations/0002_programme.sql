-- Applications, selection, curriculum, events, attendance, tasks, projects, mentorship.

-- ------------------------------------------------------------- applications
create table public.applications (
  id uuid primary key default gen_random_uuid(),
  ref_code text not null unique default upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
  batch_id uuid references public.batches(id) on delete set null,
  user_id uuid references public.profiles(id) on delete set null,
  full_name text not null check (length(full_name) between 2 and 120),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone text,
  date_of_birth date,
  gender text,
  state text not null,
  district text,
  education_level text not null,
  institution text,
  field_of_study text,
  experience_level text not null,
  occupation text,
  focus_area text,
  motivation text not null check (length(motivation) between 100 and 4000),
  policy_idea text,
  linkedin_url text,
  cv_path text,
  status public.application_status not null default 'submitted',
  assigned_reviewer uuid references public.profiles(id) on delete set null,
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index applications_status_idx on public.applications(status);
create index applications_state_idx on public.applications(state);
create index applications_batch_idx on public.applications(batch_id);
create index applications_created_idx on public.applications(created_at desc);
create trigger applications_touch before update on public.applications
  for each row execute function public.touch_updated_at();

create table public.application_events (
  id bigint generated always as identity primary key,
  application_id uuid not null references public.applications(id) on delete cascade,
  from_status public.application_status,
  to_status public.application_status not null,
  note text,
  actor_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index application_events_app_idx on public.application_events(application_id, created_at);

create or replace function public.log_application_status() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    insert into public.application_events(application_id, from_status, to_status, note, actor_id)
    values (new.id, null, new.status, 'Application received', auth.uid());
  elsif new.status is distinct from old.status then
    insert into public.application_events(application_id, from_status, to_status, actor_id)
    values (new.id, old.status, new.status, auth.uid());
  end if;
  return new;
end $$;
create trigger applications_status_log after insert or update of status on public.applications
  for each row execute function public.log_application_status();

create table public.application_reviews (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications(id) on delete cascade,
  reviewer_id uuid not null references public.profiles(id) on delete cascade,
  score_motivation int not null check (score_motivation between 1 and 5),
  score_experience int not null check (score_experience between 1 and 5),
  score_communication int not null check (score_communication between 1 and 5),
  score_fit int not null check (score_fit between 1 and 5),
  total int generated always as (score_motivation + score_experience + score_communication + score_fit) stored,
  recommendation text not null check (recommendation in ('strong_yes','yes','maybe','no')),
  notes text,
  created_at timestamptz not null default now(),
  unique (application_id, reviewer_id)
);

create table public.interviews (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications(id) on delete cascade,
  scheduled_at timestamptz not null,
  mode text not null default 'online' check (mode in ('online','in_person','phone')),
  location text,
  panel text,
  status text not null default 'scheduled' check (status in ('scheduled','completed','no_show','cancelled')),
  score int check (score between 0 and 100),
  notes text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index interviews_app_idx on public.interviews(application_id);

-- public status lookup by reference + email (no login needed)
create or replace function public.track_application(p_ref text, p_email text)
returns table (ref_code text, full_name text, status public.application_status, batch_name text,
               submitted_at timestamptz, timeline jsonb, interview_at timestamptz)
language sql stable security definer set search_path = public as $$
  select a.ref_code, a.full_name, a.status, b.name, a.created_at,
    coalesce((select jsonb_agg(jsonb_build_object('status', e.to_status, 'at', e.created_at) order by e.created_at)
              from public.application_events e where e.application_id = a.id), '[]'::jsonb),
    (select i.scheduled_at from public.interviews i
      where i.application_id = a.id and i.status = 'scheduled' order by i.scheduled_at limit 1)
  from public.applications a
  left join public.batches b on b.id = a.batch_id
  where a.ref_code = upper(trim(p_ref)) and lower(a.email) = lower(trim(p_email))
$$;
grant execute on function public.track_application(text, text) to anon, authenticated;

-- ------------------------------------------------------------- curriculum
create table public.modules (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid references public.batches(id) on delete cascade,
  stage_no int references public.journey_stages(stage_no),
  kind public.module_kind not null default 'module',
  title text not null,
  description text,
  content_url text,
  file_path text,
  facilitator text,
  week int,
  sort int not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);
create index modules_batch_idx on public.modules(batch_id, sort);

create table public.module_completions (
  module_id uuid not null references public.modules(id) on delete cascade,
  fellow_id uuid not null references public.fellows(id) on delete cascade,
  completed_at timestamptz not null default now(),
  primary key (module_id, fellow_id)
);

-- ------------------------------------------------------------- events
create table public.events (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid references public.batches(id) on delete cascade,
  kind public.event_kind not null,
  title text not null,
  description text,
  starts_at timestamptz not null,
  ends_at timestamptz,
  venue text,
  speaker text,
  capacity int,
  registration_required boolean not null default false,
  is_public boolean not null default false,
  cover_url text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index events_starts_idx on public.events(starts_at);
create index events_batch_idx on public.events(batch_id);

create table public.event_registrations (
  event_id uuid not null references public.events(id) on delete cascade,
  fellow_id uuid not null references public.fellows(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (event_id, fellow_id)
);

create table public.attendance (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  fellow_id uuid not null references public.fellows(id) on delete cascade,
  status public.attendance_status not null,
  note text,
  marked_by uuid references public.profiles(id) on delete set null,
  marked_at timestamptz not null default now(),
  unique (event_id, fellow_id)
);
create index attendance_fellow_idx on public.attendance(fellow_id);

-- ------------------------------------------------------------- tasks
create table public.assignments (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid references public.batches(id) on delete cascade,
  module_id uuid references public.modules(id) on delete set null,
  title text not null,
  instructions text not null,
  due_at timestamptz not null,
  attachment_path text,
  max_score int not null default 10,
  is_individual boolean not null default false,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index assignments_batch_idx on public.assignments(batch_id, due_at);

create table public.assignment_targets (
  assignment_id uuid not null references public.assignments(id) on delete cascade,
  fellow_id uuid not null references public.fellows(id) on delete cascade,
  primary key (assignment_id, fellow_id)
);

create or replace function public.assignment_visible_to_me(a_id uuid, a_batch uuid, a_individual boolean) returns boolean
language sql stable security definer set search_path = public as $$
  select case
    when a_individual then exists (
      select 1 from public.assignment_targets t where t.assignment_id = a_id and t.fellow_id = public.my_fellow_id())
    else a_batch is not null and a_batch = public.my_batch_id()
  end
$$;

create table public.submissions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments(id) on delete cascade,
  fellow_id uuid not null references public.fellows(id) on delete cascade,
  body text,
  link_url text,
  file_path text,
  status public.submission_status not null default 'submitted',
  score int,
  feedback text,
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  submitted_at timestamptz not null default now(),
  unique (assignment_id, fellow_id)
);

-- ------------------------------------------------------------- projects
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  fellow_id uuid references public.fellows(id) on delete set null,
  batch_id uuid references public.batches(id) on delete set null,
  mentor_id uuid references public.mentors(id) on delete set null,
  title text not null,
  slug text not null unique,
  category text not null,
  state text,
  district text,
  summary text,
  objectives text[] not null default '{}',
  methodology text,
  outcomes text,
  status public.project_status not null default 'proposed',
  progress int not null default 0 check (progress between 0 and 100),
  final_report_path text,
  presentation_path text,
  cover_url text,
  metrics jsonb not null default '[]',
  is_published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index projects_fellow_idx on public.projects(fellow_id);
create trigger projects_touch before update on public.projects
  for each row execute function public.touch_updated_at();

create table public.project_milestones (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  title text not null,
  due_on date,
  is_done boolean not null default false,
  done_at timestamptz,
  sort int not null default 0
);

create table public.project_updates (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  author_id uuid references public.profiles(id) on delete set null,
  kind text not null default 'update' check (kind in ('update','comment','review')),
  body text not null,
  progress int check (progress between 0 and 100),
  created_at timestamptz not null default now()
);
create index project_updates_idx on public.project_updates(project_id, created_at desc);

create table public.project_documents (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  name text not null,
  kind text not null default 'other' check (kind in ('research','fieldwork','report','presentation','other')),
  file_path text not null,
  uploaded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create or replace function public.can_access_project(p uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.projects pr
    where pr.id = p and (
      pr.fellow_id = public.my_fellow_id()
      or pr.mentor_id = public.my_mentor_id()
      or public.has_role(array['super_admin','fellowship_admin','reviewer']::public.app_role[])
    )
  )
$$;

-- ------------------------------------------------------------- resources
create table public.resources (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category public.resource_category not null,
  description text,
  author text,
  url text,
  file_path text,
  published_on date,
  tags text[] not null default '{}',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------- mentorship
create table public.mentor_sessions (
  id uuid primary key default gen_random_uuid(),
  mentor_id uuid not null references public.mentors(id) on delete cascade,
  fellow_id uuid not null references public.fellows(id) on delete cascade,
  scheduled_at timestamptz not null,
  duration_min int not null default 30,
  agenda text,
  meeting_link text,
  status public.mentor_session_status not null default 'requested',
  mentor_notes text,
  created_at timestamptz not null default now()
);
create index mentor_sessions_idx on public.mentor_sessions(mentor_id, scheduled_at);

create table public.mentor_questions (
  id uuid primary key default gen_random_uuid(),
  fellow_id uuid not null references public.fellows(id) on delete cascade,
  mentor_id uuid not null references public.mentors(id) on delete cascade,
  question text not null,
  answer text,
  answered_at timestamptz,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------- comms
create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid references public.batches(id) on delete cascade,
  category public.announcement_category not null default 'notice',
  title text not null,
  body text not null,
  is_pinned boolean not null default false,
  show_on_website boolean not null default false,
  published_at timestamptz not null default now(),
  created_by uuid references public.profiles(id) on delete set null
);
create index announcements_pub_idx on public.announcements(published_at desc);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid references public.profiles(id) on delete set null,
  recipient_id uuid references public.profiles(id) on delete cascade,
  batch_id uuid references public.batches(id) on delete cascade,
  audience text not null default 'individual' check (audience in ('individual','batch','all_fellows','mentors')),
  kind text not null default 'message' check (kind in ('message','event_reminder','assignment_reminder','notice')),
  subject text not null,
  body text not null,
  send_email boolean not null default false,
  email_status text not null default 'not_requested' check (email_status in ('not_requested','queued','sent','failed','not_configured')),
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index messages_recipient_idx on public.messages(recipient_id, created_at desc);

create table public.feedback (
  id uuid primary key default gen_random_uuid(),
  fellow_id uuid not null references public.fellows(id) on delete cascade,
  kind public.feedback_kind not null,
  event_id uuid references public.events(id) on delete set null,
  mentor_id uuid references public.mentors(id) on delete set null,
  rating int not null check (rating between 1 and 5),
  comments text,
  is_anonymous boolean not null default false,
  created_at timestamptz not null default now()
);
