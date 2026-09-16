-- Tighten function execution grants (Supabase security advisor).

-- trigger functions are never called directly
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.guard_profile_role() from public, anon, authenticated;
revoke execute on function public.guard_project_update() from public, anon, authenticated;
revoke execute on function public.log_application_status() from public, anon, authenticated;

-- admin RPCs: signed-in only (each also checks the caller's role)
revoke execute on function public.admin_overview() from public, anon;
revoke execute on function public.admin_graduate_fellow(uuid) from public, anon;
revoke execute on function public.admin_create_user(text, text, text, public.app_role) from public, anon;
revoke execute on function public.admin_enrol_applicant(uuid, text) from public, anon;

-- applications must go through submit_application(), which picks the open batch
drop policy if exists "applications: anyone can apply" on public.applications;
