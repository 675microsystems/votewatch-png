-- Run once in Supabase > SQL Editor
create extension if not exists pgcrypto;
create table teams(
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references auth.users on delete cascade,
  candidate text not null, team_name text not null unique, electorate text,
  code text not null default upper(substr(md5(random()::text),1,8)),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz default now());
create table team_members(
  team_id uuid references teams on delete cascade, user_id uuid references auth.users on delete cascade,
  email text, role text not null default 'scrutineer' check (role in ('leader','scrutineer')),
  primary key(team_id,user_id));
create table entries(
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references teams on delete cascade,
  user_id uuid not null default auth.uid() references auth.users,
  province text not null, polling_place text not null,
  my_votes int not null check (my_votes>=0), total_votes int not null check (total_votes>=my_votes),
  created_at timestamptz default now());
create index on entries(team_id,created_at desc);

create function is_member(t uuid) returns boolean language sql security definer stable set search_path=public as
$$ select exists(select 1 from team_members where team_id=t and user_id=auth.uid()) $$;
create function team_ok(t uuid) returns boolean language sql security definer stable set search_path=public as
$$ select exists(select 1 from teams where id=t and status='approved') $$;

alter table teams enable row level security; alter table team_members enable row level security; alter table entries enable row level security;
create policy "team read" on teams for select using (is_member(id));
create policy "members read" on team_members for select using (is_member(team_id));
create policy "entries read" on entries for select using (is_member(team_id) and team_ok(team_id));
create policy "entries add" on entries for insert with check (is_member(team_id) and team_ok(team_id) and user_id=auth.uid());
create policy "entries delete own" on entries for delete using (user_id=auth.uid() and is_member(team_id));

-- Candidate registration: "John Smith" becomes "Team Smith" (pending admin approval)
create function register_candidate(p_name text, p_electorate text) returns void language plpgsql security definer set search_path=public as $$
declare t uuid; ln text := regexp_replace(trim(p_name),'^.*\s','');
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  insert into teams(owner,candidate,team_name,electorate) values (auth.uid(),trim(p_name),'Team '||ln,p_electorate) returning id into t;
  insert into team_members(team_id,user_id,email,role) values (t,auth.uid(),(select email from auth.users where id=auth.uid()),'leader');
end $$;
-- Scrutineer joins with team name + the team's single code
create function join_team(p_team text, p_code text) returns void language plpgsql security definer set search_path=public as $$
declare t uuid;
begin
  select id into t from teams where lower(team_name)=lower(trim(p_team)) and code=upper(trim(p_code)) and status='approved';
  if t is null then raise exception 'Team name or code is not valid'; end if;
  insert into team_members(team_id,user_id,email) values (t,auth.uid(),(select email from auth.users where id=auth.uid())) on conflict do nothing;
end $$;
grant execute on function register_candidate(text,text), join_team(text,text) to authenticated;
-- Approve a team (admin, SQL editor):  update teams set status='approved' where team_name='Team Smith';
