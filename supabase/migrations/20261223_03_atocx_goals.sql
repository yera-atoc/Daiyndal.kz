-- AtoC English: емтихан мақсаты және күнделікті жоспардың орындалуы
create table if not exists public.atocx_goals (
  student_id text primary key,
  group_id   text not null,
  exam       text not null check (exam in ('ielts', 'toefl', 'det')),
  target     numeric not null,
  exam_date  date,
  updated_at timestamptz not null default now()
);
alter table public.atocx_goals enable row level security;  -- тек сервер (service role)

create table if not exists public.atocx_plan (
  student_id text not null,
  day        date not null,
  done       text[] not null default '{}',
  primary key (student_id, day)
);
alter table public.atocx_plan enable row level security;  -- тек сервер (service role)
