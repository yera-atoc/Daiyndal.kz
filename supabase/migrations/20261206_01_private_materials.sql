-- Жабық материалдар: материал тек мұғалім таңдаған топтарға көрінеді.
-- bt_group_ids = null → ашық (бұрынғыдай), [] немесе топтар тізімі → жабық.
alter table materials add column if not exists bt_group_ids text[];
create index if not exists materials_bt_group_ids_idx on materials using gin (bt_group_ids);
