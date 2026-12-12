create or replace function public.broadcast_case_queue_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform realtime.send(
    payload => jsonb_build_object(
      'case_id',
      coalesce(new.case_id, old.case_id)
    ),
    event => 'case_changed',
    topic => 'campuscare-case-queue',
    private => true
  );

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

revoke all on function public.broadcast_case_queue_change()
  from public, anon, authenticated;

drop trigger if exists cases_broadcast_queue_change on public.cases;
create trigger cases_broadcast_queue_change
  after insert or update or delete on public.cases
  for each row execute function public.broadcast_case_queue_change();

drop policy if exists "committee_can_receive_case_queue_broadcasts"
  on realtime.messages;
create policy "committee_can_receive_case_queue_broadcasts"
  on realtime.messages
  for select
  to authenticated
  using (
    extension = 'broadcast'
    and (select realtime.topic()) = 'campuscare-case-queue'
    and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'committee'
  );
