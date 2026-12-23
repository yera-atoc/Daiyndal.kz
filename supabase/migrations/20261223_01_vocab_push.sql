-- Daily Vocabulary: оқушылардың телефонына 19:00-де еске салу (Web Push)
-- Оқушы «Еске салуды қосу» басқанда браузердің push-жазылымы сақталады.
create table if not exists public.bt_push_subs (
  endpoint   text primary key,
  student_id text not null,
  group_id   text not null,
  name       text not null,
  keys       jsonb not null,
  created_at timestamptz not null default now(),
  last_sent  timestamptz
);
create index if not exists bt_push_subs_student_idx on public.bt_push_subs (student_id);
alter table public.bt_push_subs enable row level security;  -- тек сервер (service role)

-- VAPID кілттері: алғаш қажет болғанда сервер өзі жасап сақтайды (сырттан ешкім оқи алмайды)
create table if not exists public.bt_push_config (
  id   text primary key,
  data jsonb not null
);
alter table public.bt_push_config enable row level security;  -- тек сервер (service role)
