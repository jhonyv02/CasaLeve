-- Already applied on CasaLeve.
update public.casaleve_market_prices set gateway='Cakto' where market='br' and gateway='Mercado Pago' and sales_enabled=false;
