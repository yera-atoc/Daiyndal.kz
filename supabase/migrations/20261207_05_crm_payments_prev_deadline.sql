-- Төлемді болдырмау үшін: төлемге дейінгі төлем күні
alter table crm_payments add column if not exists prev_deadline date;
