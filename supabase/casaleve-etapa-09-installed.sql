-- CASALEVE | Etapa 09A: fundação PostgreSQL para PROJETO NOVO E VAZIO.
-- Projeto de destino informado: mwbuwkuttcwgeynngkkl (CasaLeve).
-- Execute somente nesse projeto. Não execute no OrçaJá.
-- Transação única: se uma tabela já existir, a instalação inteira será revertida.
-- Não concede privilégios administrativos ou de pagamentos ao aplicativo.
BEGIN;

CREATE TABLE public.casaleve_profiles (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL CHECK (char_length(display_name) BETWEEN 1 AND 100),
  market text NOT NULL DEFAULT 'br' CHECK (market IN ('br','de','es','mx','us')),
  timezone text NOT NULL DEFAULT 'America/Sao_Paulo',
  ranking_opt_in boolean NOT NULL DEFAULT false,
  onboarding_completed boolean NOT NULL DEFAULT false,
  preferences jsonb NOT NULL DEFAULT '{}' CHECK (jsonb_typeof(preferences) = 'object' AND octet_length(preferences::text) <= 16000),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.casaleve_residences (
  user_id uuid PRIMARY KEY REFERENCES public.casaleve_profiles(user_id) ON DELETE CASCADE,
  config jsonb NOT NULL CHECK (jsonb_typeof(config) = 'object' AND octet_length(config::text) <= 32000),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.casaleve_rooms (
  user_id uuid NOT NULL REFERENCES public.casaleve_profiles(user_id) ON DELETE CASCADE,
  id text NOT NULL CHECK (char_length(id) BETWEEN 1 AND 200),
  room_type text NOT NULL CHECK (room_type IN ('kitchen','bathroom','bedroom','living_room','laundry','office','garage','outdoor','custom')),
  details jsonb NOT NULL DEFAULT '{}' CHECK (jsonb_typeof(details) = 'object' AND octet_length(details::text) <= 16000),
  PRIMARY KEY (user_id,id)
);
-- Famílias locais pertencem ao dono. Convites remotos e compartilhamento
-- entre contas deverão ser implementados em etapa própria; não liberar acesso antecipado.
CREATE TABLE public.casaleve_families (
  user_id uuid NOT NULL REFERENCES public.casaleve_profiles(user_id) ON DELETE CASCADE,
  id text NOT NULL CHECK (char_length(id) BETWEEN 1 AND 200),
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 100),
  weekly_goal_tasks integer NOT NULL DEFAULT 12 CHECK (weekly_goal_tasks BETWEEN 1 AND 1000),
  collective_reward text NOT NULL DEFAULT '' CHECK (char_length(collective_reward) <= 500),
  PRIMARY KEY (user_id,id)
);
CREATE TABLE public.casaleve_family_members (
  user_id uuid NOT NULL,
  id text NOT NULL CHECK (char_length(id) BETWEEN 1 AND 200),
  family_id text NOT NULL,
  display_name text NOT NULL CHECK (char_length(display_name) BETWEEN 1 AND 100),
  role text NOT NULL CHECK (role IN ('admin','member','child')),
  details jsonb NOT NULL DEFAULT '{}' CHECK (jsonb_typeof(details) = 'object' AND octet_length(details::text) <= 16000),
  PRIMARY KEY (user_id,id),
  FOREIGN KEY (user_id,family_id) REFERENCES public.casaleve_families(user_id,id) ON DELETE CASCADE
);
CREATE TABLE public.casaleve_tasks (
  user_id uuid NOT NULL,
  id text NOT NULL CHECK (char_length(id) BETWEEN 1 AND 200),
  room_id text NOT NULL,
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 300),
  frequency text NOT NULL CHECK (frequency IN ('daily','weekly','deep','organization')),
  recurrence text NOT NULL CHECK (recurrence IN ('daily','weekly','biweekly','monthly','once')),
  priority text NOT NULL DEFAULT 'medium' CHECK (priority IN ('low','medium','high')),
  estimated_minutes integer NOT NULL CHECK (estimated_minutes BETWEEN 1 AND 1440),
  scheduled_date date NOT NULL,
  assigned_member_id text,
  details jsonb NOT NULL DEFAULT '{}' CHECK (jsonb_typeof(details) = 'object' AND octet_length(details::text) <= 16000),
  PRIMARY KEY (user_id,id),
  FOREIGN KEY (user_id,room_id) REFERENCES public.casaleve_rooms(user_id,id) ON DELETE CASCADE,
  FOREIGN KEY (user_id,assigned_member_id) REFERENCES public.casaleve_family_members(user_id,id)
);
-- Conclusões autodeclaradas: NÃO são evidência antifraude nem concedem XP competitivo.
CREATE TABLE public.casaleve_task_completions (
  user_id uuid NOT NULL,
  task_id text NOT NULL,
  completed_date date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id,task_id,completed_date),
  FOREIGN KEY (user_id,task_id) REFERENCES public.casaleve_tasks(user_id,id) ON DELETE CASCADE
);
CREATE TABLE public.casaleve_supplies (
  user_id uuid NOT NULL REFERENCES public.casaleve_profiles(user_id) ON DELETE CASCADE,
  id text NOT NULL CHECK (char_length(id) BETWEEN 1 AND 200),
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 200),
  category text NOT NULL CHECK (category IN ('kitchen','bathroom','laundry','general')),
  stock_level text NOT NULL DEFAULT 'ok' CHECK (stock_level IN ('ok','low','out')),
  quantity_text text NOT NULL DEFAULT '' CHECK (char_length(quantity_text) <= 100),
  in_shopping_list boolean NOT NULL DEFAULT false,
  purchased boolean NOT NULL DEFAULT false,
  PRIMARY KEY (user_id,id)
);
CREATE TABLE public.casaleve_challenge_templates (
  id text PRIMARY KEY,
  version integer NOT NULL CHECK (version > 0),
  payload jsonb NOT NULL CHECK (jsonb_typeof(payload) = 'object'),
  is_active boolean NOT NULL DEFAULT true,
  is_demo_only boolean NOT NULL DEFAULT false
);
CREATE TABLE public.casaleve_challenge_participations (
  user_id uuid NOT NULL REFERENCES public.casaleve_profiles(user_id) ON DELETE CASCADE,
  id text NOT NULL,
  template_id text NOT NULL REFERENCES public.casaleve_challenge_templates(id),
  template_version integer NOT NULL CHECK (template_version > 0),
  status text NOT NULL CHECK (status IN ('active','paused','completed')),
  started_date date NOT NULL,
  progress jsonb NOT NULL DEFAULT '{}' CHECK (jsonb_typeof(progress) = 'object' AND octet_length(progress::text) <= 1000000),
  PRIMARY KEY (user_id,id)
);
CREATE TABLE public.casaleve_xp_transactions (
  user_id uuid NOT NULL REFERENCES public.casaleve_profiles(user_id) ON DELETE CASCADE,
  reason text NOT NULL,
  reference_id text NOT NULL,
  date_key date NOT NULL,
  amount integer NOT NULL CHECK (amount >= 0),
  competitive_amount integer NOT NULL DEFAULT 0 CHECK (competitive_amount >= 0 AND competitive_amount <= amount),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id,reason,reference_id,date_key)
);
CREATE TABLE public.casaleve_coin_transactions (
  user_id uuid NOT NULL REFERENCES public.casaleve_profiles(user_id) ON DELETE CASCADE,
  reason text NOT NULL,
  reference_id text NOT NULL,
  date_key date NOT NULL,
  amount integer NOT NULL CHECK (amount <> 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id,reason,reference_id,date_key)
);
CREATE TABLE public.casaleve_badge_catalog (
  id text PRIMARY KEY,
  payload jsonb NOT NULL CHECK (jsonb_typeof(payload) = 'object')
);
CREATE TABLE public.casaleve_user_badges (
  user_id uuid NOT NULL REFERENCES public.casaleve_profiles(user_id) ON DELETE CASCADE,
  badge_id text NOT NULL REFERENCES public.casaleve_badge_catalog(id),
  unlocked_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id,badge_id)
);
-- Ranking real: leitura individual nesta fase. O servidor deverá calcular e publicar
-- somente apelidos de adultos opt-in, em uma interface segura (não emails/perfis privados).
CREATE TABLE public.casaleve_ranking_entries (
  user_id uuid NOT NULL REFERENCES public.casaleve_profiles(user_id) ON DELETE CASCADE,
  week_start date NOT NULL,
  market text NOT NULL CHECK (market IN ('br','de','es','mx','us')),
  league text NOT NULL CHECK (league IN ('bronze','silver','gold','platinum','diamond','master')),
  weekly_xp integer NOT NULL DEFAULT 0 CHECK (weekly_xp >= 0),
  PRIMARY KEY (user_id,week_start)
);
CREATE TABLE public.casaleve_market_prices (
  market text PRIMARY KEY CHECK (market IN ('br','de','es','mx','us')),
  currency text NOT NULL CHECK (currency IN ('BRL','EUR','MXN','USD')),
  amount_minor integer NOT NULL CHECK (amount_minor > 0),
  gateway text NOT NULL CHECK (gateway IN ('Mercado Pago','Cakto')),
  sales_enabled boolean NOT NULL DEFAULT false
);
CREATE TABLE public.casaleve_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.casaleve_profiles(user_id) ON DELETE CASCADE,
  market text NOT NULL REFERENCES public.casaleve_market_prices(market),
  amount_minor integer NOT NULL CHECK (amount_minor > 0),
  currency text NOT NULL CHECK (currency IN ('BRL','EUR','MXN','USD')),
  gateway text NOT NULL CHECK (gateway IN ('Mercado Pago','Cakto')),
  external_reference text,
  status text NOT NULL DEFAULT 'pending_payment' CHECK (status IN ('pending_payment','approved','refunded','cancelled','failed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(gateway,external_reference)
);
CREATE TABLE public.casaleve_entitlements (
  user_id uuid PRIMARY KEY REFERENCES public.casaleve_profiles(user_id) ON DELETE CASCADE,
  active boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.casaleve_notifications (
  user_id uuid NOT NULL REFERENCES public.casaleve_profiles(user_id) ON DELETE CASCADE,
  id text NOT NULL,
  payload jsonb NOT NULL CHECK (jsonb_typeof(payload) = 'object' AND octet_length(payload::text) <= 16000),
  read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id,id)
);
CREATE TABLE public.casaleve_admin_roles (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  granted_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.casaleve_profiles ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.casaleve_profiles FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.casaleve_profiles TO service_role;
GRANT SELECT, INSERT, UPDATE ON TABLE public.casaleve_profiles TO authenticated;
CREATE POLICY owner_access ON public.casaleve_profiles FOR ALL TO authenticated USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);

ALTER TABLE public.casaleve_residences ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.casaleve_residences FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.casaleve_residences TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.casaleve_residences TO authenticated;
CREATE POLICY owner_access ON public.casaleve_residences FOR ALL TO authenticated USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);

ALTER TABLE public.casaleve_rooms ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.casaleve_rooms FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.casaleve_rooms TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.casaleve_rooms TO authenticated;
CREATE POLICY owner_access ON public.casaleve_rooms FOR ALL TO authenticated USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);

ALTER TABLE public.casaleve_families ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.casaleve_families FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.casaleve_families TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.casaleve_families TO authenticated;
CREATE POLICY owner_access ON public.casaleve_families FOR ALL TO authenticated USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);

ALTER TABLE public.casaleve_family_members ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.casaleve_family_members FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.casaleve_family_members TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.casaleve_family_members TO authenticated;
CREATE POLICY owner_access ON public.casaleve_family_members FOR ALL TO authenticated USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);

ALTER TABLE public.casaleve_tasks ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.casaleve_tasks FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.casaleve_tasks TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.casaleve_tasks TO authenticated;
CREATE POLICY owner_access ON public.casaleve_tasks FOR ALL TO authenticated USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);

ALTER TABLE public.casaleve_task_completions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.casaleve_task_completions FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.casaleve_task_completions TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.casaleve_task_completions TO authenticated;
CREATE POLICY owner_access ON public.casaleve_task_completions FOR ALL TO authenticated USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);

ALTER TABLE public.casaleve_supplies ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.casaleve_supplies FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.casaleve_supplies TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.casaleve_supplies TO authenticated;
CREATE POLICY owner_access ON public.casaleve_supplies FOR ALL TO authenticated USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);

ALTER TABLE public.casaleve_challenge_participations ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.casaleve_challenge_participations FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.casaleve_challenge_participations TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.casaleve_challenge_participations TO authenticated;
CREATE POLICY owner_access ON public.casaleve_challenge_participations FOR ALL TO authenticated USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);

ALTER TABLE public.casaleve_xp_transactions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.casaleve_xp_transactions FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.casaleve_xp_transactions TO service_role;
GRANT SELECT ON TABLE public.casaleve_xp_transactions TO authenticated;
CREATE POLICY owner_read ON public.casaleve_xp_transactions FOR SELECT TO authenticated USING ((SELECT auth.uid()) = user_id);

ALTER TABLE public.casaleve_coin_transactions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.casaleve_coin_transactions FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.casaleve_coin_transactions TO service_role;
GRANT SELECT ON TABLE public.casaleve_coin_transactions TO authenticated;
CREATE POLICY owner_read ON public.casaleve_coin_transactions FOR SELECT TO authenticated USING ((SELECT auth.uid()) = user_id);

ALTER TABLE public.casaleve_user_badges ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.casaleve_user_badges FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.casaleve_user_badges TO service_role;
GRANT SELECT ON TABLE public.casaleve_user_badges TO authenticated;
CREATE POLICY owner_read ON public.casaleve_user_badges FOR SELECT TO authenticated USING ((SELECT auth.uid()) = user_id);

ALTER TABLE public.casaleve_ranking_entries ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.casaleve_ranking_entries FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.casaleve_ranking_entries TO service_role;
GRANT SELECT ON TABLE public.casaleve_ranking_entries TO authenticated;
CREATE POLICY owner_read ON public.casaleve_ranking_entries FOR SELECT TO authenticated USING ((SELECT auth.uid()) = user_id);

ALTER TABLE public.casaleve_payments ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.casaleve_payments FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.casaleve_payments TO service_role;
GRANT SELECT ON TABLE public.casaleve_payments TO authenticated;
CREATE POLICY owner_read ON public.casaleve_payments FOR SELECT TO authenticated USING ((SELECT auth.uid()) = user_id);

ALTER TABLE public.casaleve_entitlements ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.casaleve_entitlements FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.casaleve_entitlements TO service_role;
GRANT SELECT ON TABLE public.casaleve_entitlements TO authenticated;
CREATE POLICY owner_read ON public.casaleve_entitlements FOR SELECT TO authenticated USING ((SELECT auth.uid()) = user_id);

ALTER TABLE public.casaleve_notifications ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.casaleve_notifications FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.casaleve_notifications TO service_role;
GRANT SELECT ON TABLE public.casaleve_notifications TO authenticated;
CREATE POLICY owner_read ON public.casaleve_notifications FOR SELECT TO authenticated USING ((SELECT auth.uid()) = user_id);
GRANT UPDATE (read) ON public.casaleve_notifications TO authenticated;
CREATE POLICY owner_mark_read ON public.casaleve_notifications FOR UPDATE TO authenticated USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);

ALTER TABLE public.casaleve_challenge_templates ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.casaleve_challenge_templates FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.casaleve_challenge_templates TO service_role;
GRANT SELECT ON TABLE public.casaleve_challenge_templates TO authenticated;
CREATE POLICY catalog_read ON public.casaleve_challenge_templates FOR SELECT TO authenticated USING (is_active AND NOT is_demo_only);

ALTER TABLE public.casaleve_badge_catalog ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.casaleve_badge_catalog FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.casaleve_badge_catalog TO service_role;
GRANT SELECT ON TABLE public.casaleve_badge_catalog TO authenticated;
CREATE POLICY catalog_read ON public.casaleve_badge_catalog FOR SELECT TO authenticated USING (true);

ALTER TABLE public.casaleve_market_prices ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.casaleve_market_prices FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.casaleve_market_prices TO service_role;
GRANT SELECT ON TABLE public.casaleve_market_prices TO anon, authenticated;
CREATE POLICY catalog_read ON public.casaleve_market_prices FOR SELECT TO anon, authenticated USING (true);

ALTER TABLE public.casaleve_admin_roles ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.casaleve_admin_roles FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.casaleve_admin_roles TO service_role;

-- Perfis de admin: nenhum usuário comum consegue conceder papel a si mesmo.
-- Não há administrador inicial, nem triggers ou funções privilegiadas expostas.
INSERT INTO public.casaleve_market_prices (market,currency,amount_minor,gateway,sales_enabled) VALUES
 ('br','BRL',2990,'Mercado Pago',false),
 ('de','EUR',1990,'Cakto',false),
 ('es','EUR',1490,'Cakto',false),
 ('mx','MXN',24900,'Cakto',false),
 ('us','USD',1990,'Cakto',false);
CREATE INDEX casaleve_tasks_room_idx ON public.casaleve_tasks(user_id,room_id);
CREATE INDEX casaleve_tasks_schedule_idx ON public.casaleve_tasks(user_id,scheduled_date);
CREATE INDEX casaleve_tasks_member_idx ON public.casaleve_tasks(user_id,assigned_member_id);
CREATE INDEX casaleve_members_family_idx ON public.casaleve_family_members(user_id,family_id);
CREATE INDEX casaleve_payments_user_idx ON public.casaleve_payments(user_id);
CREATE INDEX casaleve_xp_date_idx ON public.casaleve_xp_transactions(user_id,date_key);
CREATE INDEX casaleve_challenge_template_idx ON public.casaleve_challenge_participations(template_id);
COMMIT;

-- Verificação após instalação: deve retornar 20 tabelas com rls=true.
SELECT tablename, rowsecurity AS rls FROM pg_tables
 WHERE schemaname='public' AND tablename LIKE 'casaleve\_%' ESCAPE '\' ORDER BY tablename;
