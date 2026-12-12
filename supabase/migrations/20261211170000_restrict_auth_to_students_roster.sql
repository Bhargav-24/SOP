create or replace function public.hook_restrict_unlisted_signup(event jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  user_email text;
begin
  user_email := lower(btrim(event #>> '{user,email}'));

  if user_email is null or not exists (
    select 1
    from public.students as student
    where lower(btrim(student.email)) = user_email
  ) then
    return pg_catalog.jsonb_build_object(
      'error',
      pg_catalog.jsonb_build_object(
        'http_code', 403,
        'message', 'This Google account is not on the CampusCare student roster.'
      )
    );
  end if;

  return '{}'::jsonb;
end;
$$;

create or replace function public.hook_restrict_unlisted_access_token(event jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  user_email text;
begin
  user_email := lower(btrim(event #>> '{claims,email}'));

  if user_email is null or not exists (
    select 1
    from public.students as student
    where lower(btrim(student.email)) = user_email
  ) then
    return pg_catalog.jsonb_build_object(
      'error',
      pg_catalog.jsonb_build_object(
        'http_code', 403,
        'message', 'This Google account is not on the CampusCare student roster.'
      )
    );
  end if;

  return event;
end;
$$;

grant usage on schema public to supabase_auth_admin;
grant select on table public.students to supabase_auth_admin;

alter table public.students enable row level security;

drop policy if exists "supabase_auth_admin_can_read_student_roster"
  on public.students;
create policy "supabase_auth_admin_can_read_student_roster"
  on public.students
  for select
  to supabase_auth_admin
  using (true);

revoke all on table public.students from anon, authenticated;

grant execute on function public.hook_restrict_unlisted_signup(jsonb)
  to supabase_auth_admin;
grant execute on function public.hook_restrict_unlisted_access_token(jsonb)
  to supabase_auth_admin;

revoke execute on function public.hook_restrict_unlisted_signup(jsonb)
  from public, anon, authenticated;
revoke execute on function public.hook_restrict_unlisted_access_token(jsonb)
  from public, anon, authenticated;
