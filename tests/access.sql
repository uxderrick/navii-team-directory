-- Test fixture for a disposable local PostgreSQL cluster only.
create role anon; create role authenticated;
create schema auth; create schema storage;
create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz);
create function auth.uid() returns uuid language sql as $$ select current_setting('test.uid')::uuid $$;
create function auth.jwt() returns jsonb language sql as $$ select jsonb_build_object('email',email) from auth.users where id=auth.uid() $$;
create table storage.buckets(id text,name text,public boolean,file_size_limit integer,allowed_mime_types text[]);
create table storage.objects(bucket_id text,name text);
alter table storage.objects enable row level security;
grant usage on schema auth,storage to authenticated;
grant select,insert on storage.objects to authenticated;
\ir ../supabase/setup.sql
insert into auth.users select ('00000000-0000-4000-8000-00000000000'||i)::uuid,i||'@example.com',now() from generate_series(1,3)i;
set role authenticated;
set test.uid='00000000-0000-4000-8000-000000000001';
select public.start_workspace('First','Owner');
do $$ begin assert (select jsonb_array_length(sample_people) from workspaces)=12; end $$;
select public.new_invite() as invite \gset
select set_config('test.code',:'invite',false);
insert into storage.objects values('portraits',auth.uid()::text||'/face.jpg');
update profiles set photo=auth.uid()::text||'/face.jpg';
set test.uid='00000000-0000-4000-8000-000000000003';
do $$ begin
 begin
 perform public.accept_invite(gen_random_uuid(),'Other');
 raise exception 'invalid link accepted';
 exception when raise_exception then if sqlerrm not like 'This invite%' then raise; end if; end;
 perform public.start_workspace('Second','Other');
 assert (select count(*) from profiles)=1;
 assert (select count(*) from storage.objects)=0;
end $$;
set test.uid='00000000-0000-4000-8000-000000000002';
select public.accept_invite(:'invite','Member');
do $$ begin
 assert (select count(*) from profiles)=2;
 assert (select count(*) from workspaces)=1;
 assert (select count(*) from storage.objects)=1;
 update profiles set name='Other' where id<>auth.uid();
 assert not found;
 begin perform public.new_invite(); raise exception 'non owner invited'; exception when not_null_violation then null; end;
end $$;
reset role;
do $$ begin assert (select count(*) from public.invitations)=0; end $$;
