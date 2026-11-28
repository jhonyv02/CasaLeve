begin;
create table public.casaleve_cakto_orders (
 order_id text primary key check(length(order_id) between 1 and 128),
 buyer_email text not null check(length(buyer_email) between 3 and 320),
 product_id text not null,
 amount_minor integer not null check(amount_minor>0),
 currency text not null check(currency='USD'),
 status text not null check(status in ('approved','refunded','cancelled')),
 user_id uuid references auth.users(id) on delete set null,
 updated_at timestamptz not null default now()
);
alter table public.casaleve_cakto_orders enable row level security;
revoke all on public.casaleve_cakto_orders from public,anon,authenticated;
grant select,insert,update on public.casaleve_cakto_orders to service_role;
create index casaleve_cakto_orders_email_idx on public.casaleve_cakto_orders(buyer_email);
create function public.casaleve_sync_cakto_access(p_user uuid) returns boolean
language plpgsql security invoker set search_path='' as $$
declare e text; has_order boolean; paid boolean; active_access boolean;
begin
 select lower(trim(email)) into e from auth.users where id=p_user and email_confirmed_at is not null;
 if e is null then return false; end if;
 perform pg_advisory_xact_lock(hashtextextended(e,0));
 if exists(select 1 from public.casaleve_admin_roles where user_id=p_user) then return true; end if;
 update public.casaleve_cakto_orders set user_id=p_user where buyer_email=e and user_id is null;
 select exists(select 1 from public.casaleve_cakto_orders where user_id=p_user), exists(select 1 from public.casaleve_cakto_orders where user_id=p_user and status='approved') into has_order,paid;
 if has_order then
   insert into public.casaleve_profiles(user_id,display_name,market,timezone) values(p_user,'CasaLeve','de','Europe/Berlin') on conflict(user_id) do nothing;
   insert into public.casaleve_payments(user_id,market,amount_minor,currency,gateway,external_reference,status)
   select p_user,'de',amount_minor,currency,'Cakto',order_id,status from public.casaleve_cakto_orders where user_id=p_user
   on conflict(gateway,external_reference) do update set status=excluded.status where public.casaleve_payments.user_id=excluded.user_id;
   paid:=paid or exists(select 1 from public.casaleve_payments where user_id=p_user and status='approved');
   insert into public.casaleve_entitlements(user_id,active,updated_at) values(p_user,paid,now()) on conflict(user_id) do update set active=excluded.active,updated_at=now();
 end if;
 select active into active_access from public.casaleve_entitlements where user_id=p_user;
 return coalesce(active_access,false);
end $$;
revoke all on function public.casaleve_sync_cakto_access(uuid) from public,anon,authenticated;
grant execute on function public.casaleve_sync_cakto_access(uuid) to service_role;
create function public.casaleve_record_cakto_order(p_order text,p_email text,p_product text,p_amount integer,p_currency text,p_status text) returns void
language plpgsql security invoker set search_path='' as $$
declare e text:=lower(trim(p_email)); existing public.casaleve_cakto_orders%rowtype; uid uuid;
begin
 if p_currency is distinct from 'USD' or p_amount is null or p_amount<=0 or p_status not in ('approved','refunded','cancelled') then raise exception 'invalid order'; end if;
 perform pg_advisory_xact_lock(hashtextextended(e,0));
 insert into public.casaleve_cakto_orders(order_id,buyer_email,product_id,amount_minor,currency,status) values(p_order,e,p_product,p_amount,p_currency,p_status)
 on conflict(order_id) do nothing;
 select * into existing from public.casaleve_cakto_orders where order_id=p_order for update;
 if existing.buyer_email<>e or existing.product_id<>p_product or existing.currency<>p_currency then raise exception 'order identity mismatch'; end if;
 if existing.status='approved' and p_status<>'approved' then update public.casaleve_cakto_orders set status=p_status,updated_at=now() where order_id=p_order; end if;
 uid:=existing.user_id;
 if uid is null then select id into uid from auth.users where lower(trim(email))=e and email_confirmed_at is not null order by created_at limit 1; end if;
 if uid is not null then perform public.casaleve_sync_cakto_access(uid); end if;
end $$;
revoke all on function public.casaleve_record_cakto_order(text,text,text,integer,text,text) from public,anon,authenticated;
grant execute on function public.casaleve_record_cakto_order(text,text,text,integer,text,text) to service_role;
commit;