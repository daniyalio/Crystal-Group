create extension if not exists pgcrypto;

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  employee_id text not null,
  employee_name text not null,
  review_month date not null,
  output_quality integer not null check (output_quality between 1 and 5),
  attendance integer not null check (attendance between 1 and 5),
  teamwork integer not null check (teamwork between 1 and 5),
  comment text not null,
  created_at timestamptz not null default now(),
  unique(employee_id, review_month)
);

alter table public.reviews enable row level security;
grant usage on schema public to anon, authenticated;
grant select, insert, update on table public.reviews to anon, authenticated;
drop policy if exists "prototype reviews are readable" on public.reviews;
drop policy if exists "prototype reviews are insertable" on public.reviews;
drop policy if exists "prototype reviews are updateable" on public.reviews;
create policy "prototype reviews are readable" on public.reviews for select using (true);
create policy "prototype reviews are insertable" on public.reviews for insert with check (true);
create policy "prototype reviews are updateable" on public.reviews for update using (true) with check (true);
