-- Row level security for every table + storage buckets.

do $$
declare t text;
begin
  foreach t in array array[
    'profiles','batches','mentors','fellows','journey_stages','audit_log',
    'applications','application_events','application_reviews','interviews',
    'modules','module_completions','events','event_registrations','attendance',
    'assignments','assignment_targets','submissions',
    'projects','project_milestones','project_updates','project_documents',
    'resources','mentor_sessions','mentor_questions','announcements','messages','feedback',
    'credentials','alumni','alumni_updates','site_settings','faqs','posts','gallery_items',
    'media_coverage','social_posts','contact_messages'
  ] loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- ---------------------------------------------------------------- profiles
create policy "profiles: read own, team, community" on public.profiles for select to authenticated
  using (
    id = auth.uid()
    or public.is_team()
    or (public.has_role(array['fellow','alumni']::public.app_role[]) and role in ('fellow','alumni','mentor'))
  );
create policy "profiles: update own" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
create policy "profiles: admins manage" on public.profiles for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------- reference data
create policy "batches: read" on public.batches for select using (true);
create policy "batches: admin write" on public.batches for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "journey: read" on public.journey_stages for select using (true);
create policy "journey: admin write" on public.journey_stages for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "mentors: read" on public.mentors for select to authenticated using (true);
create policy "mentors: admin write" on public.mentors for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "mentors: self update" on public.mentors for update to authenticated
  using (profile_id = auth.uid()) with check (profile_id = auth.uid());

-- ---------------------------------------------------------------- fellows
create policy "fellows: read" on public.fellows for select to authenticated
  using (
    profile_id = auth.uid()
    or public.is_team()
    or public.has_role(array['fellow','alumni']::public.app_role[])
  );
create policy "fellows: admin write" on public.fellows for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "audit: admin read" on public.audit_log for select to authenticated using (public.is_admin());
create policy "audit: team insert" on public.audit_log for insert to authenticated
  with check (actor_id = auth.uid());

-- ---------------------------------------------------------------- applications
create policy "applications: anyone can apply" on public.applications for insert to anon, authenticated
  with check (status = 'submitted' and assigned_reviewer is null and admin_notes is null
              and (user_id is null or user_id = auth.uid()));
create policy "applications: read" on public.applications for select to authenticated
  using (
    user_id = auth.uid()
    or public.is_admin()
    or (public.my_role() = 'reviewer')
  );
create policy "applications: admin update" on public.applications for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "applications: admin delete" on public.applications for delete to authenticated
  using (public.my_role() = 'super_admin');

create policy "app events: read" on public.application_events for select to authenticated
  using (public.is_admin() or public.my_role() = 'reviewer'
         or exists (select 1 from public.applications a where a.id = application_id and a.user_id = auth.uid()));
create policy "app events: admin note" on public.application_events for insert to authenticated
  with check (public.is_admin());

create policy "reviews: read" on public.application_reviews for select to authenticated
  using (public.is_admin() or reviewer_id = auth.uid());
create policy "reviews: reviewer write" on public.application_reviews for insert to authenticated
  with check (reviewer_id = auth.uid() and public.has_role(array['reviewer','super_admin','fellowship_admin']::public.app_role[]));
create policy "reviews: reviewer edit" on public.application_reviews for update to authenticated
  using (reviewer_id = auth.uid()) with check (reviewer_id = auth.uid());

create policy "interviews: read" on public.interviews for select to authenticated
  using (public.is_admin() or public.my_role() = 'reviewer');
create policy "interviews: admin write" on public.interviews for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "interviews: reviewer score" on public.interviews for update to authenticated
  using (public.my_role() = 'reviewer') with check (public.my_role() = 'reviewer');

-- ---------------------------------------------------------------- curriculum
create policy "modules: read" on public.modules for select to authenticated
  using (public.is_team() or (is_published and (batch_id is null or batch_id = public.my_batch_id())));
create policy "modules: admin write" on public.modules for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "completions: own" on public.module_completions for all to authenticated
  using (fellow_id = public.my_fellow_id() or public.is_admin())
  with check (fellow_id = public.my_fellow_id() or public.is_admin());

-- ---------------------------------------------------------------- events
create policy "events: read" on public.events for select
  using (
    is_public
    or public.is_team()
    or (auth.uid() is not null and (batch_id is null or batch_id = public.my_batch_id()))
  );
create policy "events: admin write" on public.events for all to authenticated
  using (public.has_role(array['super_admin','fellowship_admin','pr_admin']::public.app_role[]))
  with check (public.has_role(array['super_admin','fellowship_admin','pr_admin']::public.app_role[]));

create policy "registrations: read" on public.event_registrations for select to authenticated
  using (fellow_id = public.my_fellow_id() or public.is_team());
create policy "registrations: self" on public.event_registrations for insert to authenticated
  with check (fellow_id = public.my_fellow_id() or public.is_admin());
create policy "registrations: cancel" on public.event_registrations for delete to authenticated
  using (fellow_id = public.my_fellow_id() or public.is_admin());

create policy "attendance: read" on public.attendance for select to authenticated
  using (fellow_id = public.my_fellow_id() or public.is_admin() or public.mentors_fellow(fellow_id));
create policy "attendance: admin write" on public.attendance for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------- tasks
create policy "assignments: read" on public.assignments for select to authenticated
  using (public.is_team() or public.assignment_visible_to_me(id, batch_id, is_individual));
create policy "assignments: admin write" on public.assignments for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "targets: read" on public.assignment_targets for select to authenticated
  using (fellow_id = public.my_fellow_id() or public.is_team());
create policy "targets: admin write" on public.assignment_targets for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "submissions: read" on public.submissions for select to authenticated
  using (fellow_id = public.my_fellow_id() or public.is_admin() or public.mentors_fellow(fellow_id)
         or public.my_role() = 'reviewer');
create policy "submissions: fellow submit" on public.submissions for insert to authenticated
  with check (fellow_id = public.my_fellow_id() and status = 'submitted' and score is null and reviewed_by is null);
create policy "submissions: fellow resubmit" on public.submissions for update to authenticated
  using (fellow_id = public.my_fellow_id() and status in ('submitted','changes_requested'))
  with check (fellow_id = public.my_fellow_id() and status = 'submitted' and score is null);
create policy "submissions: review" on public.submissions for update to authenticated
  using (public.is_admin() or public.mentors_fellow(fellow_id) or public.my_role() = 'reviewer')
  with check (public.is_admin() or public.mentors_fellow(fellow_id) or public.my_role() = 'reviewer');

-- ---------------------------------------------------------------- projects
create policy "projects: public published" on public.projects for select
  using (is_published or public.can_access_project(id) or public.is_team());
create policy "projects: fellow propose" on public.projects for insert to authenticated
  with check ((fellow_id = public.my_fellow_id() and status = 'proposed' and not is_published) or public.is_admin());
create policy "projects: fellow edit" on public.projects for update to authenticated
  using (fellow_id = public.my_fellow_id() and status in ('proposed','approved','in_progress'))
  with check (fellow_id = public.my_fellow_id() and not is_published and status in ('proposed','approved','in_progress','submitted'));
create policy "projects: mentor edit" on public.projects for update to authenticated
  using (mentor_id = public.my_mentor_id()) with check (mentor_id = public.my_mentor_id() and not is_published);
create policy "projects: admin all" on public.projects for all to authenticated
  using (public.is_admin() or public.is_pr()) with check (public.is_admin() or public.is_pr());

create policy "milestones: read" on public.project_milestones for select to authenticated
  using (public.can_access_project(project_id));
create policy "milestones: write" on public.project_milestones for all to authenticated
  using (public.can_access_project(project_id)) with check (public.can_access_project(project_id));

create policy "updates: read" on public.project_updates for select to authenticated
  using (public.can_access_project(project_id));
create policy "updates: write" on public.project_updates for insert to authenticated
  with check (public.can_access_project(project_id) and author_id = auth.uid());

create policy "project docs: read" on public.project_documents for select to authenticated
  using (public.can_access_project(project_id));
create policy "project docs: write" on public.project_documents for insert to authenticated
  with check (public.can_access_project(project_id) and uploaded_by = auth.uid());
create policy "project docs: delete" on public.project_documents for delete to authenticated
  using (uploaded_by = auth.uid() or public.is_admin());

-- ---------------------------------------------------------------- resources
create policy "resources: read" on public.resources for select to authenticated using (true);
create policy "resources: admin write" on public.resources for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------- mentorship
create policy "sessions: read" on public.mentor_sessions for select to authenticated
  using (fellow_id = public.my_fellow_id() or mentor_id = public.my_mentor_id() or public.is_admin());
create policy "sessions: request" on public.mentor_sessions for insert to authenticated
  with check ((fellow_id = public.my_fellow_id() and status = 'requested') or mentor_id = public.my_mentor_id() or public.is_admin());
create policy "sessions: update" on public.mentor_sessions for update to authenticated
  using (fellow_id = public.my_fellow_id() or mentor_id = public.my_mentor_id() or public.is_admin())
  with check (fellow_id = public.my_fellow_id() or mentor_id = public.my_mentor_id() or public.is_admin());

create policy "questions: read" on public.mentor_questions for select to authenticated
  using (fellow_id = public.my_fellow_id() or mentor_id = public.my_mentor_id() or public.is_admin());
create policy "questions: ask" on public.mentor_questions for insert to authenticated
  with check (fellow_id = public.my_fellow_id() and answer is null);
create policy "questions: answer" on public.mentor_questions for update to authenticated
  using (mentor_id = public.my_mentor_id() or public.is_admin())
  with check (mentor_id = public.my_mentor_id() or public.is_admin());

-- ---------------------------------------------------------------- comms
create policy "announcements: read" on public.announcements for select
  using (
    show_on_website
    or public.is_team()
    or (auth.uid() is not null and (batch_id is null or batch_id = public.my_batch_id()))
  );
create policy "announcements: staff write" on public.announcements for all to authenticated
  using (public.is_admin() or public.is_pr()) with check (public.is_admin() or public.is_pr());

create policy "messages: read" on public.messages for select to authenticated
  using (
    recipient_id = auth.uid()
    or sender_id = auth.uid()
    or public.is_admin()
    or (audience = 'batch' and batch_id = public.my_batch_id())
    or (audience = 'all_fellows' and public.has_role(array['fellow']::public.app_role[]))
    or (audience = 'mentors' and public.has_role(array['mentor']::public.app_role[]))
  );
create policy "messages: send" on public.messages for insert to authenticated
  with check (
    sender_id = auth.uid() and (
      public.is_admin()
      or (audience = 'individual' and recipient_id is not null)
    )
  );
create policy "messages: mark read" on public.messages for update to authenticated
  using (recipient_id = auth.uid() or public.is_admin())
  with check (recipient_id = auth.uid() or public.is_admin());

create policy "feedback: read" on public.feedback for select to authenticated
  using (fellow_id = public.my_fellow_id() or public.is_admin()
         or (mentor_id is not null and mentor_id = public.my_mentor_id() and not is_anonymous));
create policy "feedback: give" on public.feedback for insert to authenticated
  with check (fellow_id = public.my_fellow_id());

-- ---------------------------------------------------------------- credentials
create policy "credentials: read" on public.credentials for select to authenticated
  using (fellow_id = public.my_fellow_id() or public.is_admin());
create policy "credentials: admin write" on public.credentials for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------- alumni
create policy "alumni: read" on public.alumni for select
  using (is_public or public.is_team() or public.has_role(array['fellow','alumni']::public.app_role[]));
create policy "alumni: admin write" on public.alumni for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "alumni: self update" on public.alumni for update to authenticated
  using (fellow_id = public.my_fellow_id()) with check (fellow_id = public.my_fellow_id());

create policy "alumni updates: read" on public.alumni_updates for select
  using (exists (select 1 from public.alumni a where a.id = alumni_id
                 and (a.is_public or public.is_team() or public.has_role(array['fellow','alumni']::public.app_role[]))));
create policy "alumni updates: write" on public.alumni_updates for all to authenticated
  using (public.is_admin() or exists (select 1 from public.alumni a where a.id = alumni_id and a.fellow_id = public.my_fellow_id()))
  with check (public.is_admin() or exists (select 1 from public.alumni a where a.id = alumni_id and a.fellow_id = public.my_fellow_id()));

-- ---------------------------------------------------------------- CMS + PR
create policy "settings: read" on public.site_settings for select using (true);
create policy "settings: write" on public.site_settings for all to authenticated
  using (public.is_pr() or public.is_admin()) with check (public.is_pr() or public.is_admin());

create policy "faqs: read" on public.faqs for select using (is_published or public.is_team());
create policy "faqs: write" on public.faqs for all to authenticated
  using (public.is_pr() or public.is_admin()) with check (public.is_pr() or public.is_admin());

create policy "posts: read" on public.posts for select
  using ((status = 'published' and (publish_at is null or publish_at <= now()))
         or (status = 'scheduled' and publish_at <= now())
         or public.is_team());
create policy "posts: write" on public.posts for all to authenticated
  using (public.is_pr()) with check (public.is_pr());

create policy "gallery: read" on public.gallery_items for select using (is_published or public.is_team());
create policy "gallery: write" on public.gallery_items for all to authenticated
  using (public.is_pr()) with check (public.is_pr());

create policy "coverage: read" on public.media_coverage for select using (is_published or public.is_team());
create policy "coverage: write" on public.media_coverage for all to authenticated
  using (public.is_pr()) with check (public.is_pr());

create policy "social: team" on public.social_posts for all to authenticated
  using (public.is_pr()) with check (public.is_pr());

create policy "contact: anyone send" on public.contact_messages for insert to anon, authenticated
  with check (not is_resolved);
create policy "contact: staff read" on public.contact_messages for select to authenticated
  using (public.is_admin() or public.is_pr());
create policy "contact: staff update" on public.contact_messages for update to authenticated
  using (public.is_admin() or public.is_pr()) with check (public.is_admin() or public.is_pr());

-- ---------------------------------------------------------------- storage
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('avatars', 'avatars', true, 2097152, array['image/jpeg','image/png','image/webp']),
  ('media', 'media', true, 52428800, array['image/jpeg','image/png','image/webp','image/avif','video/mp4','video/webm','application/pdf']),
  ('documents', 'documents', false, 10485760, null),
  ('applications', 'applications', false, 5242880, array['application/pdf'])
on conflict (id) do nothing;

-- avatars: public read, users write inside their own folder
create policy "avatars: public read" on storage.objects for select using (bucket_id = 'avatars');
create policy "avatars: own write" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatars: own update" on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

-- media: public read, PR / admins write
create policy "media: public read" on storage.objects for select using (bucket_id = 'media');
create policy "media: staff write" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (public.is_pr() or public.is_admin()));
create policy "media: staff delete" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and (public.is_pr() or public.is_admin()));

-- documents: owner folder + team; shared/ folder writable by admins, readable by signed-in users
create policy "documents: read" on storage.objects for select to authenticated
  using (bucket_id = 'documents' and (
    (storage.foldername(name))[1] = auth.uid()::text
    or (storage.foldername(name))[1] = 'shared'
    or public.is_team()
  ));
create policy "documents: write" on storage.objects for insert to authenticated
  with check (bucket_id = 'documents' and (
    (storage.foldername(name))[1] = auth.uid()::text
    or public.is_admin()
  ));
create policy "documents: delete" on storage.objects for delete to authenticated
  using (bucket_id = 'documents' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));

-- applications: anyone may upload a CV into incoming/, only admins/reviewers read
create policy "applications: upload cv" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'applications' and (storage.foldername(name))[1] = 'incoming');
create policy "applications: staff read" on storage.objects for select to authenticated
  using (bucket_id = 'applications' and (public.is_admin() or public.my_role() = 'reviewer'));

-- fellows may only move their own project forward (approved -> in_progress -> submitted)
create or replace function public.guard_project_update() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or public.is_admin() or public.is_pr() or (old.mentor_id is not null and old.mentor_id = public.my_mentor_id()) then
    return new;
  end if;
  if new.fellow_id is distinct from old.fellow_id or new.mentor_id is distinct from old.mentor_id
     or new.batch_id is distinct from old.batch_id or new.is_published is distinct from old.is_published then
    raise exception 'You cannot change the project owner, mentor, batch or publishing state';
  end if;
  if new.status is distinct from old.status and not (
       (old.status = 'approved' and new.status = 'in_progress') or
       (old.status = 'in_progress' and new.status = 'submitted')) then
    raise exception 'Project status can only be changed by the programme team';
  end if;
  return new;
end $$;
create trigger projects_guard before update on public.projects
  for each row execute function public.guard_project_update();
