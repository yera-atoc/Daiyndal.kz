-- Дайындық сұрақтарының видео-түсіндірмелері (сценарий). Бір рет жасалып, барлық оқушыға ортақ. Қайта іске қосуға болады.
create table if not exists bt_solutions (
  exam_id text not null,
  subject text not null,
  n int not null,
  data jsonb not null,
  created_at timestamptz not null default now(),
  primary key (exam_id, subject, n)
);
alter table bt_solutions enable row level security;
