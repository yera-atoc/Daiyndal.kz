-- Daiyndal.English (nis-english.vercel.app): Белес оқушыларының прогресі
create table if not exists public.ne_progress (
  student_id   text primary key,
  group_id     text,
  name         text,
  data         jsonb not null default '{}'::jsonb,   -- толық күй (басқа құрылғыда қалпына келтіру үшін)
  lessons      int[] not null default '{}',          -- өтілген сабақ нөмірлері
  lessons_done int not null default 0,
  solved       int not null default 0,
  mocks        jsonb not null default '[]'::jsonb,   -- [{v, score, d}]
  updated_at   timestamptz not null default now()
);
create index if not exists ne_progress_group_idx on public.ne_progress (group_id);
alter table public.ne_progress enable row level security;  -- тек сервер (service role) оқиды/жазады
