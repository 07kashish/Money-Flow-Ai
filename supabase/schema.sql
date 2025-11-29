-- MoneyFlow AI Supabase schema (tables + RLS skeleton)

create table if not exists public.users (
  id uuid primary key references auth.users on delete cascade,
  role text default 'user',
  income_type text,
  currency text,
  region text,
  plan text default 'free',
  created_at timestamptz default now()
);

create table if not exists public.income_streams (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  name text,
  type text,
  reliability numeric,
  created_at timestamptz default now()
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  source text, -- sms/gmail/manual
  stream_id uuid references public.income_streams(id),
  amount numeric,
  currency text,
  category text,
  merchant text,
  transaction_type text, -- CREDIT/DEBIT
  volatility_label text,
  occurred_at timestamptz,
  raw_payload jsonb,
  created_at timestamptz default now()
);

create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  name text,
  type text, -- savings/debt/emergency
  target_amount numeric,
  current_amount numeric,
  deadline date,
  created_at timestamptz default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  kind text,
  payload jsonb,
  created_at timestamptz default now()
);

create table if not exists public.risk_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  event_type text,
  severity text,
  payload jsonb,
  created_at timestamptz default now()
);

create table if not exists public.feature_flags (
  key text primary key,
  plan text,
  enabled boolean default false
);

-- RLS
alter table public.users enable row level security;
alter table public.income_streams enable row level security;
alter table public.transactions enable row level security;
alter table public.goals enable row level security;
alter table public.notifications enable row level security;
alter table public.risk_events enable row level security;

-- example policy: owner-only
create policy "users_is_self" on public.users for select using (auth.uid() = id);
create policy "streams_owner" on public.income_streams for all using (auth.uid() = user_id);
create policy "tx_owner" on public.transactions for all using (auth.uid() = user_id);
create policy "goals_owner" on public.goals for all using (auth.uid() = user_id);
create policy "notifications_owner" on public.notifications for all using (auth.uid() = user_id);
create policy "risk_owner" on public.risk_events for all using (auth.uid() = user_id);

-- Edge functions to host:
--  sms_parser()
--  gmail_parser()
--  categorize_transaction()
--  predict_cashflow()
