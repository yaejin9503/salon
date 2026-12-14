-- 미용실 관리 프로그램 스키마
-- Supabase SQL Editor에서 실행하세요.

-- 1. 손님 (customers)
create table if not exists customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text,
  birth_date date,
  gender text, -- 'F' | 'M' | null
  hair_memo text,           -- 모발 특성 (예: 염색 자극 심함, 파마 잘 안 나옴)
  personal_notes text,      -- 대화 메모 (가족, 관심사)
  photo_url text,
  is_favorite boolean not null default false,
  first_visit_date date,
  last_visit_date date,
  visit_count integer not null default 0,
  total_spent integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_customers_name on customers (name);
create index if not exists idx_customers_phone on customers (phone);
create index if not exists idx_customers_last_visit on customers (last_visit_date desc);

-- 2. 방문/시술 기록 (visits)
create table if not exists visits (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references customers(id) on delete cascade,
  visit_date date not null default current_date,
  services text[] not null default '{}',     -- ['커트','염색','펌']
  price integer not null default 0,
  notes text,                                -- 시술 메모
  photo_urls text[] not null default '{}',   -- 스타일 사진들
  next_visit_estimated date,                 -- 다음 방문 예상일
  created_at timestamptz not null default now()
);

create index if not exists idx_visits_customer on visits (customer_id, visit_date desc);
create index if not exists idx_visits_date on visits (visit_date desc);

-- 3. 예약 (appointments)
create table if not exists appointments (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references customers(id) on delete set null,
  customer_name text,          -- 비회원 예약용
  customer_phone text,
  appointment_at timestamptz not null,
  services text[] not null default '{}',
  memo text,
  status text not null default 'scheduled',   -- scheduled | completed | cancelled | no_show
  created_at timestamptz not null default now()
);

create index if not exists idx_appointments_at on appointments (appointment_at);
create index if not exists idx_appointments_customer on appointments (customer_id);

-- updated_at 자동 갱신
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_customers_updated_at on customers;
create trigger trg_customers_updated_at
  before update on customers
  for each row execute function set_updated_at();

-- 방문 저장 시 손님 집계 자동 업데이트
create or replace function update_customer_aggregates()
returns trigger as $$
begin
  update customers
  set
    last_visit_date = (select max(visit_date) from visits where customer_id = new.customer_id),
    first_visit_date = coalesce(first_visit_date, (select min(visit_date) from visits where customer_id = new.customer_id)),
    visit_count = (select count(*) from visits where customer_id = new.customer_id),
    total_spent = (select coalesce(sum(price), 0) from visits where customer_id = new.customer_id)
  where id = new.customer_id;
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_visits_aggregate on visits;
create trigger trg_visits_aggregate
  after insert or update or delete on visits
  for each row execute function update_customer_aggregates();

-- RLS (MVP는 열어둠. 추후 auth 붙이면 정책 추가)
alter table customers enable row level security;
alter table visits enable row level security;
alter table appointments enable row level security;

-- ========================================
-- RLS 정책: 로그인한 사용자(authenticated)만 접근
-- ========================================
-- 과거 "allow all" 정책 정리
drop policy if exists "allow all customers" on customers;
drop policy if exists "allow all visits" on visits;
drop policy if exists "allow all appointments" on appointments;

drop policy if exists "auth customers" on customers;
create policy "auth customers" on customers for all to authenticated
  using (true) with check (true);

drop policy if exists "auth visits" on visits;
create policy "auth visits" on visits for all to authenticated
  using (true) with check (true);

drop policy if exists "auth appointments" on appointments;
create policy "auth appointments" on appointments for all to authenticated
  using (true) with check (true);

-- ========================================
-- Storage: 방문 사진 버킷
-- ========================================
insert into storage.buckets (id, name, public)
values ('visit-photos', 'visit-photos', true)
on conflict (id) do nothing;

-- 과거 anon 정책 정리
drop policy if exists "visit photos: public read" on storage.objects;
drop policy if exists "visit photos: anon insert" on storage.objects;
drop policy if exists "visit photos: anon delete" on storage.objects;

-- 읽기는 공개 유지 (img src로 바로 로드되게). 쓰기/삭제는 로그인한 사용자만.
drop policy if exists "visit photos: public read" on storage.objects;
create policy "visit photos: public read" on storage.objects
  for select using (bucket_id = 'visit-photos');

drop policy if exists "visit photos: auth insert" on storage.objects;
create policy "visit photos: auth insert" on storage.objects
  for insert to authenticated with check (bucket_id = 'visit-photos');

drop policy if exists "visit photos: auth update" on storage.objects;
create policy "visit photos: auth update" on storage.objects
  for update to authenticated using (bucket_id = 'visit-photos');

drop policy if exists "visit photos: auth delete" on storage.objects;
create policy "visit photos: auth delete" on storage.objects
  for delete to authenticated using (bucket_id = 'visit-photos');
