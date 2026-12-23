-- AtoC English: деңгей тесті және қателермен жұмыс (аралықпен қайталау)
create table if not exists public.atocx_attempts (
  id          uuid primary key default gen_random_uuid(),
  student_id  text not null,
  group_id    text not null,
  name        text not null,
  blocks      jsonb not null default '[]'::jsonb,
  result      jsonb,
  started_at  timestamptz not null default now(),
  finished_at timestamptz
);
create index if not exists atocx_attempts_student_idx on public.atocx_attempts (student_id, started_at desc);
alter table public.atocx_attempts enable row level security;  -- тек сервер (service role)

create table if not exists public.atocx_srs (
  student_id text not null,
  item_id    text not null,
  group_id   text not null,
  skill      text not null,
  level      text not null,
  topic      text not null,
  box        int not null default 0,
  due        date not null,
  mastered   boolean not null default false,
  wrong      int not null default 1,
  seen       int not null default 0,
  created_at timestamptz not null default now(),
  last_at    timestamptz,
  primary key (student_id, item_id)
);
create index if not exists atocx_srs_due_idx on public.atocx_srs (student_id, mastered, due);
alter table public.atocx_srs enable row level security;  -- тек сервер (service role)
