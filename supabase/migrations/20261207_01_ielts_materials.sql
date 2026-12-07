-- IELTS бөлімі: мұғалім материалды (PDF т.б.) жеке оқушыларға ашады. Оқушы оны /ielts кабинетінде көреді.
create table if not exists ielts_material_access (
  material_id uuid not null references materials(id) on delete cascade,
  student_id uuid not null references students(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (material_id, student_id)
);
create index if not exists ielts_material_access_student on ielts_material_access (student_id);
alter table ielts_material_access enable row level security;
