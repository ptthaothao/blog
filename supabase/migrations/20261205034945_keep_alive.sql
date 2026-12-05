-- Daily counter that a scheduled GitHub Actions job bumps through the REST API,
-- so the free project keeps receiving requests and is not paused.

create table public.keep_alive (
  -- Single-row table.
  id boolean primary key default true check (id),
  count int not null default 0 check (count >= 0),
  last_counted_on date
);

-- No policies: the table is only reachable through bump_keep_alive().
alter table public.keep_alive enable row level security;

insert into public.keep_alive default values;

-- Callable with the publishable key, so it adds at most 1 per UTC day no matter
-- how often it is called.
create function public.bump_keep_alive()
returns int
language sql
security definer
set search_path = ''
as $$
  update public.keep_alive
  set count = count + 1,
      last_counted_on = (now() at time zone 'utc')::date
  where id
    and last_counted_on is distinct from (now() at time zone 'utc')::date;

  select count from public.keep_alive where id;
$$;

revoke execute on function public.bump_keep_alive() from public, authenticated;
grant execute on function public.bump_keep_alive() to anon;
