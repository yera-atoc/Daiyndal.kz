-- AtoC English: күнделікті жоспардағы Writing / Speaking (ИИ бағалайды) — нәтиже болжамға кіреді
create table if not exists public.atocx_ai (
  id         uuid primary key default gen_random_uuid(),
  student_id text not null,
  group_id   text not null,
  exam       text not null,
  kind       text not null check (kind in ('writing', 'speaking')),
  task       text not null,
  topic_id   text,
  prompt     text not null,
  answer     text not null,
  seconds    int,
  band       numeric,
  idx        numeric,
  result     jsonb,
  created_at timestamptz not null default now()
);
create index if not exists atocx_ai_student_idx on public.atocx_ai (student_id, created_at desc);
alter table public.atocx_ai enable row level security;  -- тек сервер (service role)
