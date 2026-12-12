grant select on table public.students to authenticated;

drop policy if exists "committee_can_read_student_roster_names"
  on public.students;
create policy "committee_can_read_student_roster_names"
  on public.students
  for select
  to authenticated
  using (
    auth.jwt() -> 'app_metadata' ->> 'role' = 'committee'
  );
