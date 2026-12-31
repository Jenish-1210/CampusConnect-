-- Apply once in the Supabase SQL editor. The event row lock serializes seat
-- claims, and the unique index protects against duplicate user/event pairs.
create unique index if not exists registrations_user_event_unique
  on public.registrations (user_id, event_id);

create or replace function public.register_for_event(p_user_id uuid, p_event_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_event public.events%rowtype;
  current_count bigint;
  registration public.registrations%rowtype;
begin
  select * into current_event from public.events where id = p_event_id for update;
  if not found then raise exception using errcode = 'P0002', message = 'Event not found'; end if;
  if coalesce(current_event.status, 'open') <> 'open' then
    raise exception using errcode = 'P0001', message = 'Event is closed';
  end if;
  if exists(select 1 from public.registrations where user_id = p_user_id and event_id = p_event_id) then
    raise exception using errcode = '23505', message = 'User is already registered for this event';
  end if;
  select count(*) into current_count from public.registrations where event_id = p_event_id;
  if current_event.capacity is not null and current_count >= current_event.capacity then
    raise exception using errcode = 'P0001', message = 'Event is at capacity';
  end if;
  insert into public.registrations(user_id, event_id) values (p_user_id, p_event_id)
    returning * into registration;
  return pg_catalog.to_jsonb(registration);
end;
$$;

create or replace function public.deregister_from_event(p_user_id uuid, p_event_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  deleted_id uuid;
begin
  delete from public.registrations
   where user_id = p_user_id and event_id = p_event_id
   returning id into deleted_id;
  if not found then
    raise exception using errcode = 'P0002', message = 'Registration not found';
  end if;
  return pg_catalog.jsonb_build_object('deleted', true);
end;
$$;

create or replace function public.create_campus_event(
  p_title text,
  p_organizer_id uuid,
  p_capacity integer
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  created public.events%rowtype;
begin
  if pg_catalog.length(pg_catalog.btrim(p_title)) = 0 then
    raise exception using errcode = 'P0001', message = 'Event title is required';
  end if;
  if p_capacity is null or p_capacity < 1 then
    raise exception using errcode = 'P0001', message = 'Capacity must be at least one';
  end if;
  if not exists (
    select 1 from public.users where id = p_organizer_id and role = 'organizer'
  ) then
    raise exception using errcode = 'P0001', message = 'Choose an existing organizer user';
  end if;
  insert into public.events (title, organizer_id, capacity, status)
  values (pg_catalog.btrim(p_title), p_organizer_id, p_capacity, 'open')
  returning * into created;
  return pg_catalog.to_jsonb(created);
end;
$$;

create or replace function public.update_campus_event(
  p_event_id uuid,
  p_title text default null,
  p_capacity integer default null,
  p_status text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_event public.events%rowtype;
  updated public.events%rowtype;
  current_count bigint;
begin
  select * into current_event from public.events where id = p_event_id for update;
  if not found then
    raise exception using errcode = 'P0002', message = 'Event not found';
  end if;
  if p_capacity is not null then
    if p_capacity < 1 then
      raise exception using errcode = 'P0001', message = 'Capacity must be at least one';
    end if;
    select pg_catalog.count(*) into current_count
      from public.registrations where event_id = p_event_id;
    if p_capacity < current_count then
      raise exception using errcode = 'P0001', message = 'Capacity cannot be lower than the current registration count';
    end if;
  end if;
  if p_status is not null and p_status not in ('open', 'closed') then
    raise exception using errcode = 'P0001', message = 'Status must be open or closed';
  end if;
  if p_title is not null and pg_catalog.length(pg_catalog.btrim(p_title)) = 0 then
    raise exception using errcode = 'P0001', message = 'Event title cannot be empty';
  end if;
  update public.events set
    title = coalesce(pg_catalog.btrim(p_title), current_event.title),
    capacity = coalesce(p_capacity, current_event.capacity),
    status = coalesce(p_status, current_event.status)
  where id = p_event_id
  returning * into updated;
  return pg_catalog.to_jsonb(updated);
end;
$$;

create or replace function public.delete_campus_event(p_event_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (select 1 from public.events where id = p_event_id) then
    raise exception using errcode = 'P0002', message = 'Event not found';
  end if;
  delete from public.registrations where event_id = p_event_id;
  delete from public.events where id = p_event_id;
  return pg_catalog.jsonb_build_object('deleted', true);
end;
$$;
