-- Already applied on CasaLeve; sales remain disabled.
alter table public.casaleve_market_prices add column if not exists checkout_url text check (checkout_url is null or checkout_url ~ '^https://pay[.]cakto[.]com[.]br/[A-Za-z0-9_-]+$');
update public.casaleve_market_prices set currency='USD',amount_minor=1490,checkout_url='https://pay.cakto.com.br/382c8zv_1383071' where market in ('de','es','mx','us') and gateway='Cakto' and not sales_enabled;
