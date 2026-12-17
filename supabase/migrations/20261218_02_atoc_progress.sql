-- AtoC · Pre-IELTS (daiyndal-kz.vercel.app/atoc/): Белес оқушыларының прогресі
create table if not exists public.atoc_progress (
  student_id   text primary key,
  group_id     text,
  name         text,
  data         jsonb not null default '{}'::jsonb,
  lessons      int[] not null default '{}',
  lessons_done int not null default 0,
  solved       int not null default 0,
  mocks        jsonb not null default '[]'::jsonb,
  updated_at   timestamptz not null default now()
);
create index if not exists atoc_progress_group_idx on public.atoc_progress (group_id);
alter table public.atoc_progress enable row level security;  -- тек сервер (service role) оқиды/жазады
