-- AtoC English: Duolingo English Test форматындағы толық сынақ (mock)
create table if not exists public.atocx_detmock (
  id          uuid primary key default gen_random_uuid(),
  student_id  text not null,
  group_id    text not null,
  items       jsonb not null,
  result      jsonb,
  started_at  timestamptz not null default now(),
  finished_at timestamptz
);
create index if not exists atocx_detmock_student_idx on public.atocx_detmock (student_id, started_at desc);
alter table public.atocx_detmock enable row level security;  -- тек сервер (service role)
