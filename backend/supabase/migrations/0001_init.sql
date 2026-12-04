create extension if not exists pgcrypto;
create table profiles(id uuid primary key references auth.users on delete cascade, full_name text, avatar_url text, phone text, city text,
 account_role text not null default 'citizen' check(account_role in('citizen','authority','coordinator','organisation','admin')), suspended boolean default false,
 created_at timestamptz default now(), updated_at timestamptz default now());
create table organisations(id uuid primary key default gen_random_uuid(), owner_id uuid references profiles on delete cascade, name text not null, description text,
 city text, supported_categories text[], verification_status text not null default 'pending' check(verification_status in('pending','verified','rejected','more_info')), created_at timestamptz default now());
create table communities(id uuid primary key default gen_random_uuid(), name text not null, city text, neighbourhood text, created_by uuid references profiles, created_at timestamptz default now());
create table reports(id uuid primary key default gen_random_uuid(), tracking_id text unique not null, user_id uuid not null references profiles on delete cascade,
 title text not null, description text not null, category text not null, city text, neighbourhood text, address text, latitude double precision, longitude double precision,
 status text not null default 'analysis_pending', evidence_urls text[] default '{}', ai_analysis jsonb,
 formal_letter text, authority_status text not null default 'Pending Ward Inspection', authority_remarks text,
 created_at timestamptz default now());
create table report_audit_logs(id uuid primary key default gen_random_uuid(), actor_id uuid, action text, target_type text, target_id text, metadata jsonb, created_at timestamptz default now());
create index on reports(user_id); create index on reports(category, city);
create function handle_new_user() returns trigger language plpgsql security definer as $$
begin insert into profiles(id,full_name) values(new.id,new.raw_user_meta_data->>'full_name'); return new; end $$;
create trigger on_signup after insert on auth.users for each row execute function handle_new_user();
create function is_admin() returns boolean language sql security definer as $$ select exists(select 1 from profiles where id=auth.uid() and account_role='admin') $$;
alter table profiles enable row level security; alter table organisations enable row level security; alter table communities enable row level security;
alter table reports enable row level security; alter table report_audit_logs enable row level security;
create policy p_sel on profiles for select using(id=auth.uid() or is_admin());
create policy p_upd on profiles for update using(id=auth.uid()) with check(id=auth.uid() and account_role=(select account_role from profiles where id=auth.uid()));
create policy r_sel on reports for select using(user_id=auth.uid() or is_admin() or exists(select 1 from profiles where id=auth.uid() and account_role='authority'));
create policy r_ins on reports for insert with check(user_id=auth.uid());
create policy o_pub on organisations for select using(verification_status='verified' or owner_id=auth.uid() or is_admin());
create policy o_ins on organisations for insert with check(owner_id=auth.uid() and verification_status='pending');
create policy c_pub on communities for select using(true);
create policy a_sel on report_audit_logs for select using(is_admin());
insert into storage.buckets(id,name,public) values('evidence','evidence',false) on conflict do nothing;
-- Make an admin (trusted, SQL editor only): update profiles set account_role='admin' where id='<uuid>';
