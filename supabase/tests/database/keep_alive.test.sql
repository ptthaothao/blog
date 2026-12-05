-- Keep-alive counter: closed table, one increment per day through the function.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;

select plan(5);

update public.keep_alive set count = 0, last_counted_on = null;

set local role anon;

select is((select count(*) from keep_alive), 0::bigint, 'anon cannot read the table');
select is(bump_keep_alive(), 1, 'the first call of the day adds one');
select is(bump_keep_alive(), 1, 'later calls the same day add nothing');

reset role;
update public.keep_alive set last_counted_on = last_counted_on - 1;
set local role anon;

select is(bump_keep_alive(), 2, 'the next day adds one again');

set local role authenticated;

select throws_ok('select public.bump_keep_alive()', '42501', null, 'only anon may call it');

select * from finish();
rollback;
