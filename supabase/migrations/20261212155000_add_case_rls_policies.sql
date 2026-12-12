alter table public.cases enable row level security;
alter table public.case_tags enable row level security;

grant select, insert, update on table public.cases to authenticated;
grant select, insert on table public.case_tags to authenticated;

drop policy if exists "students_can_insert_own_cases" on public.cases;
create policy "students_can_insert_own_cases"
  on public.cases
  for insert
  to authenticated
  with check (
    auth.jwt() -> 'app_metadata' ->> 'role' = 'student'
    and auth.jwt() ->> 'email' = student_email
  );

drop policy if exists "students_can_read_own_cases" on public.cases;
create policy "students_can_read_own_cases"
  on public.cases
  for select
  to authenticated
  using (
    auth.jwt() -> 'app_metadata' ->> 'role' = 'student'
    and auth.jwt() ->> 'email' = student_email
  );

drop policy if exists "committee_can_read_queue_and_assigned_cases" on public.cases;
create policy "committee_can_read_queue_and_assigned_cases"
  on public.cases
  for select
  to authenticated
  using (
    auth.jwt() -> 'app_metadata' ->> 'role' = 'committee'
    and (
      status = 'queued'
      or committee_email = auth.jwt() ->> 'email'
    )
  );

drop policy if exists "students_can_resolve_own_cases" on public.cases;
create policy "students_can_resolve_own_cases"
  on public.cases
  for update
  to authenticated
  using (
    auth.jwt() -> 'app_metadata' ->> 'role' = 'student'
    and auth.jwt() ->> 'email' = student_email
    and status in ('queued', 'active')
  )
  with check (
    auth.jwt() -> 'app_metadata' ->> 'role' = 'student'
    and auth.jwt() ->> 'email' = student_email
    and status = 'resolved'
  );

drop policy if exists "committee_can_open_queued_cases" on public.cases;
create policy "committee_can_open_queued_cases"
  on public.cases
  for update
  to authenticated
  using (
    auth.jwt() -> 'app_metadata' ->> 'role' = 'committee'
    and status = 'queued'
    and committee_email is null
  )
  with check (
    auth.jwt() -> 'app_metadata' ->> 'role' = 'committee'
    and auth.jwt() ->> 'email' = committee_email
    and status = 'active'
  );

drop policy if exists "committee_can_resolve_assigned_cases" on public.cases;
create policy "committee_can_resolve_assigned_cases"
  on public.cases
  for update
  to authenticated
  using (
    auth.jwt() -> 'app_metadata' ->> 'role' = 'committee'
    and auth.jwt() ->> 'email' = committee_email
    and status = 'active'
  )
  with check (
    auth.jwt() -> 'app_metadata' ->> 'role' = 'committee'
    and auth.jwt() ->> 'email' = committee_email
    and status = 'resolved'
  );

drop policy if exists "students_can_insert_own_case_tags" on public.case_tags;
create policy "students_can_insert_own_case_tags"
  on public.case_tags
  for insert
  to authenticated
  with check (
    auth.jwt() -> 'app_metadata' ->> 'role' = 'student'
    and exists (
      select 1
      from public.cases as case_row
      where case_row.case_id = case_tags.case_id
        and case_row.student_email = auth.jwt() ->> 'email'
    )
  );

drop policy if exists "students_can_read_own_case_tags" on public.case_tags;
create policy "students_can_read_own_case_tags"
  on public.case_tags
  for select
  to authenticated
  using (
    auth.jwt() -> 'app_metadata' ->> 'role' = 'student'
    and exists (
      select 1
      from public.cases as case_row
      where case_row.case_id = case_tags.case_id
        and case_row.student_email = auth.jwt() ->> 'email'
    )
  );

drop policy if exists "committee_can_read_queue_and_assigned_case_tags" on public.case_tags;
create policy "committee_can_read_queue_and_assigned_case_tags"
  on public.case_tags
  for select
  to authenticated
  using (
    auth.jwt() -> 'app_metadata' ->> 'role' = 'committee'
    and exists (
      select 1
      from public.cases as case_row
      where case_row.case_id = case_tags.case_id
        and (
          case_row.status = 'queued'
          or case_row.committee_email = auth.jwt() ->> 'email'
        )
    )
  );
