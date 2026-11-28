-- Already applied on CasaLeve. Do not run a second time.
create table public.casaleve_personal_workspace (
 user_id uuid primary key references auth.users(id) on delete cascade,
 revision bigint not null default 1 check(revision > 0),
 state jsonb not null check(jsonb_typeof(state)='object' and octet_length(state::text)<=1048576),
 updated_at timestamptz not null default now()
);
alter table public.casaleve_personal_workspace enable row level security;
revoke all on public.casaleve_personal_workspace from public,anon,authenticated;
grant select,insert on public.casaleve_personal_workspace to authenticated;
grant update (revision,state,updated_at) on public.casaleve_personal_workspace to authenticated;
grant all on public.casaleve_personal_workspace to service_role;
create policy workspace_read on public.casaleve_personal_workspace for select to authenticated using ((select auth.uid())=user_id);
create policy workspace_create on public.casaleve_personal_workspace for insert to authenticated with check ((select auth.uid())=user_id);
create policy workspace_update on public.casaleve_personal_workspace for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
