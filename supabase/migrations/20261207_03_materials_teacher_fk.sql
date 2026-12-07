-- Сайт мұғалімдерді teachers кестесінде сақтайды; materials.teacher_id бұрын ескі profiles кестесіне сілтейтін еді
alter table materials drop constraint if exists materials_teacher_id_fkey;
alter table materials add constraint materials_teacher_id_fkey foreign key (teacher_id) references teachers(id) on delete set null;
