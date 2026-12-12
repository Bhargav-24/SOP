create or replace function public.hook_restrict_unlisted_access_token(event jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  user_email text;
  is_committee boolean;
  roster_name text;
  claims jsonb;
begin
  user_email := lower(btrim(event #>> '{claims,email}'));

  select
    coalesce(student.committee, false),
    nullif(btrim(student.name), '')
  into is_committee, roster_name
  from public.students as student
  where lower(btrim(student.email)) = user_email;

  if not found then
    return pg_catalog.jsonb_build_object(
      'error',
      pg_catalog.jsonb_build_object(
        'http_code', 403,
        'message', 'This Google account is not on the CampusCare student roster.'
      )
    );
  end if;

  claims := event->'claims';

  if pg_catalog.jsonb_typeof(claims->'app_metadata') is null then
    claims := pg_catalog.jsonb_set(claims, '{app_metadata}', '{}'::jsonb);
  end if;

  claims := pg_catalog.jsonb_set(
    claims,
    '{app_metadata,role}',
    pg_catalog.to_jsonb(
      case when is_committee then 'committee' else 'student' end
    )
  );

  claims := pg_catalog.jsonb_set(
    claims,
    '{app_metadata,name}',
    pg_catalog.to_jsonb(roster_name)
  );

  return pg_catalog.jsonb_set(event, '{claims}', claims);
end;
$$;

grant execute on function public.hook_restrict_unlisted_access_token(jsonb)
  to supabase_auth_admin;

revoke execute on function public.hook_restrict_unlisted_access_token(jsonb)
  from public, anon, authenticated;
