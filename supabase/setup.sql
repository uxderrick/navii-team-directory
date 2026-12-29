-- Run once in a fresh Supabase project with anonymous sign-in enabled.
begin;
create table public.workspaces (
 id uuid primary key default gen_random_uuid(),
 owner uuid unique not null references auth.users on delete cascade,
 title text not null check(length(trim(title)) between 1 and 60)
);
create table public.profiles (
 id uuid primary key references auth.users on delete cascade,
 workspace uuid not null references public.workspaces on delete cascade,
 name text not null check(length(trim(name)) between 1 and 150),
 role text default '' not null, team text default '' not null, location text default '' not null,
 pack text default 'Profession' not null,
 photo text not null default '' check(photo='' or split_part(photo,'/',1)=id::text)
);
create table public.invitations (
 token uuid primary key default gen_random_uuid(),
 workspace uuid not null references public.workspaces on delete cascade,
 expires timestamptz not null default now()+interval '7 days'
);
alter table public.profiles enable row level security;
alter table public.invitations enable row level security;
alter table public.workspaces enable row level security;
revoke all on public.workspaces, public.profiles, public.invitations from anon,authenticated;
grant select on public.workspaces, public.profiles to authenticated;
grant update(name,role,team,location,pack,photo) on public.profiles to authenticated;
create function public.my_workspace() returns uuid language sql stable security definer set search_path='' as $$
 select workspace from public.profiles where id=auth.uid()
$$;
create policy members on public.profiles for select to authenticated using(workspace=public.my_workspace());
create policy current_space on public.workspaces for select to authenticated using(id=public.my_workspace());
create policy own_profile on public.profiles for update to authenticated using(id=auth.uid()) with check(id=auth.uid());
create function public.start_workspace(title text, display_name text) returns void language plpgsql security definer set search_path='' as $$
declare wid uuid;
begin
 insert into public.workspaces(owner,title) values(auth.uid(),trim($1)) returning id into wid;
 insert into public.profiles(id,workspace,name) values(auth.uid(),wid,trim(display_name));
end $$;
create function public.new_invite() returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid;
begin
 insert into public.invitations(workspace) values(
 (select id from public.workspaces where owner=auth.uid())) returning token into result;
 return result;
end $$;
create function public.accept_invite(code uuid,display_name text) returns void language plpgsql security definer set search_path='' as $$
declare wid uuid;
begin
 delete from public.invitations where token=code and expires>now() returning workspace into wid;
 if wid is null then raise exception 'This invite is invalid, expired or already used.'; end if;
 insert into public.profiles(id,workspace,name) values(auth.uid(),wid,trim(display_name));
end $$;
revoke all on function public.start_workspace(text,text),public.new_invite(),public.accept_invite(uuid,text),public.my_workspace() from public,anon;
grant execute on function public.start_workspace(text,text),public.new_invite(),public.accept_invite(uuid,text),public.my_workspace() to authenticated;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
 values('portraits','portraits',false,1048576,array['image/jpeg']);
create policy own_upload on storage.objects for insert to authenticated with check(
 bucket_id='portraits' and split_part(name,'/',1)=auth.uid()::text and public.my_workspace() is not null
);
create policy visible_photo on storage.objects for select to authenticated using(
 bucket_id='portraits' and exists(select 1 from public.profiles p where p.photo=storage.objects.name and p.workspace=public.my_workspace())
);
alter table public.workspaces add column sample_people jsonb not null default '[{"id": "ama", "name": "Ama Mensah", "role": "Product Designer", "team": "Design", "location": "Accra, Ghana", "photo": "", "pack": "Profession"}, {"id": "leo", "name": "Leo Martin", "role": "Software Developer", "team": "Engineering", "location": "Paris, France", "photo": "", "pack": "Profession"}, {"id": "zara", "name": "Zara Ali", "role": "Photographer", "team": "Creative", "location": "London, UK", "photo": "", "pack": "Profession"}, {"id": "eli", "name": "Eli Davis", "role": "Customer Support", "team": "Operations", "location": "Brooklyn, USA", "photo": "", "pack": "Profession"}, {"id": "noah", "name": "Noah Okafor", "role": "Product Manager", "team": "Product", "location": "Lagos, Nigeria", "photo": "", "pack": "Profession"}, {"id": "mei", "name": "Mei Chen", "role": "Data Analyst", "team": "Product", "location": "Singapore", "photo": "", "pack": "Profession"}, {"id": "nia", "name": "Nia Jones", "role": "Artist", "team": "Creative", "location": "Toronto, Canada", "photo": "", "pack": "Profession"}, {"id": "theo", "name": "Theo Silva", "role": "Filmmaker", "team": "Creative", "location": "Lisbon, Portugal", "photo": "", "pack": "Profession"}, {"id": "ayo", "name": "Ayo Bello", "role": "Musician", "team": "Creative", "location": "Lagos, Nigeria", "photo": "", "pack": "Profession"}, {"id": "lina", "name": "Lina Patel", "role": "Accountant", "team": "Operations", "location": "Mumbai, India", "photo": "", "pack": "Profession"}, {"id": "sam", "name": "Sam Kim", "role": "IT Technician", "team": "Engineering", "location": "Seoul, Korea", "photo": "", "pack": "Profession"}, {"id": "mia", "name": "Mia Cruz", "role": "Writer", "team": "Creative", "location": "Madrid, Spain", "photo": "", "pack": "Profession"}]'::jsonb;
commit;
