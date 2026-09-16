-- Certificates & LORs, alumni, CMS, media & PR, contact.

create table public.credentials (
  id uuid primary key default gen_random_uuid(),
  fellow_id uuid not null references public.fellows(id) on delete cascade,
  kind public.credential_kind not null,
  serial text not null unique,
  status public.credential_status not null default 'pending',
  title text not null,
  body text,
  signatory_name text,
  signatory_title text,
  eligibility jsonb not null default '{}',
  approved_by uuid references public.profiles(id) on delete set null,
  approved_at timestamptz,
  issued_at timestamptz,
  revoked_reason text,
  created_at timestamptz not null default now(),
  unique (fellow_id, kind)
);

-- public verification (serial or fellow-facing id)
create or replace function public.verify_credential(p_serial text)
returns table (serial text, kind public.credential_kind, status public.credential_status, holder text,
               batch_name text, title text, issued_at timestamptz, signatory_name text, signatory_title text)
language sql stable security definer set search_path = public as $$
  select c.serial, c.kind, c.status, p.full_name, b.name, c.title, c.issued_at, c.signatory_name, c.signatory_title
  from public.credentials c
  join public.fellows f on f.id = c.fellow_id
  join public.profiles p on p.id = f.profile_id
  left join public.batches b on b.id = f.batch_id
  where upper(c.serial) = upper(trim(p_serial)) and c.status in ('issued','revoked')
$$;
grant execute on function public.verify_credential(text) to anon, authenticated;

-- ------------------------------------------------------------- alumni
create table public.alumni (
  id uuid primary key default gen_random_uuid(),
  fellow_id uuid unique references public.fellows(id) on delete set null,
  full_name text not null,
  batch_id uuid references public.batches(id) on delete set null,
  state text,
  current_position text,
  organisation text,
  sector text,
  bio text,
  linkedin_url text,
  photo_url text,
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger alumni_touch before update on public.alumni
  for each row execute function public.touch_updated_at();

create table public.alumni_updates (
  id uuid primary key default gen_random_uuid(),
  alumni_id uuid not null references public.alumni(id) on delete cascade,
  kind text not null default 'career' check (kind in ('career','achievement','project','event')),
  title text not null,
  body text,
  happened_on date,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------- CMS
create table public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles(id) on delete set null
);

create table public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  category text not null default 'General',
  sort int not null default 0,
  is_published boolean not null default true
);

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  kind public.post_kind not null default 'news',
  title text not null,
  slug text not null unique,
  excerpt text,
  body text not null default '',
  cover_url text,
  author_name text,
  category text,
  read_minutes int not null default 3,
  status public.publish_status not null default 'draft',
  publish_at timestamptz,
  attachment_url text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index posts_pub_idx on public.posts(kind, status, publish_at desc);
create trigger posts_touch before update on public.posts
  for each row execute function public.touch_updated_at();

create table public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'photo' check (kind in ('photo','video')),
  title text not null,
  caption text,
  url text not null,
  event_id uuid references public.events(id) on delete set null,
  album text not null default 'Programme',
  sort int not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.media_coverage (
  id uuid primary key default gen_random_uuid(),
  outlet text not null,
  medium public.media_medium not null,
  headline text not null,
  url text,
  published_on date not null,
  summary text,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.social_posts (
  id uuid primary key default gen_random_uuid(),
  platform text not null check (platform in ('x','linkedin','instagram','facebook','youtube')),
  content text not null,
  asset_url text,
  campaign text,
  scheduled_for timestamptz,
  status text not null default 'draft' check (status in ('draft','scheduled','posted')),
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 2 and 120),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  topic text not null default 'General',
  message text not null check (length(message) between 10 and 4000),
  is_resolved boolean not null default false,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------- public impact numbers
create or replace function public.public_stats() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'applications', (select count(*) from public.applications),
    'fellows', (select count(*) from public.fellows),
    'states', (select count(distinct p.state) from public.fellows f join public.profiles p on p.id = f.profile_id where p.state is not null),
    'projects', (select count(*) from public.projects),
    'published_projects', (select count(*) from public.projects where is_published),
    'field_engagements', (select count(*) from public.events where kind = 'field_visit'),
    'research_outputs', (select count(*) from public.projects where status = 'completed'),
    'alumni', (select count(*) from public.alumni),
    'batches', (select count(*) from public.batches)
  )
$$;
grant execute on function public.public_stats() to anon, authenticated;
