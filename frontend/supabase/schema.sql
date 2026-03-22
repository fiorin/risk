create extension if not exists pgcrypto;

create table if not exists months (
  id uuid primary key default gen_random_uuid(),
  year integer not null,
  month integer not null check (month between 1 and 12),
  is_closed boolean not null default false,
  notes text,
  created_at timestamptz not null default now(),
  unique (year, month)
);

create table if not exists entries (
  id uuid primary key default gen_random_uuid(),
  month_id uuid not null references months(id) on delete cascade,
  category text not null check (category in ('energia','internet','condominio','faxineira','plano_saude','aluguel','financiamento','nao_recorrentes')),
  amount numeric(12,2) not null check (amount >= 0),
  description text,
  incurred_at date not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_entries_month on entries(month_id);
create index if not exists idx_entries_category on entries(category);
create index if not exists idx_months_year_month on months(year, month);
