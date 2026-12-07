-- Сайт коды materials.url бағанын қолданады, ескі жазбаларда file_url бар: екеуін синхрондаймыз
alter table materials add column if not exists url text;
update materials set url = file_url where url is null and file_url is not null;
create or replace function materials_sync_url() returns trigger language plpgsql as $$
begin
  if new.url is null and new.file_url is not null then new.url := new.file_url; end if;
  if new.file_url is null and new.url is not null then new.file_url := new.url; end if;
  if tg_op = 'UPDATE' and new.url is distinct from old.url and new.file_url is not distinct from old.file_url then new.file_url := new.url; end if;
  if tg_op = 'UPDATE' and new.file_url is distinct from old.file_url and new.url is not distinct from old.url then new.url := new.file_url; end if;
  return new;
end $$;
drop trigger if exists materials_sync_url on materials;
create trigger materials_sync_url before insert or update on materials for each row execute function materials_sync_url();
