-- =========================================================
-- PantauAksi — Supabase Schema
-- Jalankan file ini di: Supabase Dashboard > SQL Editor > New query > Run
-- =========================================================

-- Pastikan pgcrypto aktif (untuk gen_random_uuid())
create extension if not exists pgcrypto;

-- ---------------------------------------------------------
-- 1. Tabel REPORTS
--    Laporan mentah yang dibuat admin (sumber data internal)
-- ---------------------------------------------------------
create table if not exists public.reports (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  description  text not null,
  latitude     double precision not null,
  longitude    double precision not null,
  status       text not null check (status in ('Hijau', 'Kuning', 'Oranye', 'Merah', 'Hitam')),
  source_id    text not null,
  is_verified  boolean not null default false,
  created_at   timestamptz not null default now()
);

-- ---------------------------------------------------------
-- 2. Tabel INCIDENTS
--    Titik yang tampil di peta publik
-- ---------------------------------------------------------
create table if not exists public.incidents (
  id                uuid primary key default gen_random_uuid(),
  report_id         uuid references public.reports(id) on delete set null,
  title             text not null,
  description       text not null,
  latitude          double precision not null,
  longitude         double precision not null,
  status            text not null check (status in ('Hijau', 'Kuning', 'Oranye', 'Merah', 'Hitam')),
  confidence_level  text not null check (confidence_level in ('Tinggi', 'Sedang', 'Rendah')),
  is_active         boolean not null default true,
  last_updated      timestamptz not null default now(),
  created_at        timestamptz not null default now()
);

-- ---------------------------------------------------------
-- 3. Tabel INCIDENT_UPDATES
--    Riwayat perubahan status tiap incident
-- ---------------------------------------------------------
create table if not exists public.incident_updates (
  id               uuid primary key default gen_random_uuid(),
  incident_id      uuid not null references public.incidents(id) on delete cascade,
  previous_status  text,
  new_status       text not null check (new_status in ('Hijau', 'Kuning', 'Oranye', 'Merah', 'Hitam')),
  changed_by       uuid references auth.users(id),
  notes            text,
  created_at       timestamptz not null default now()
);

-- Index bantu untuk query yang sering dipakai
create index if not exists idx_incidents_is_active on public.incidents (is_active);
create index if not exists idx_incidents_last_updated on public.incidents (last_updated desc);
create index if not exists idx_incident_updates_incident_id on public.incident_updates (incident_id);

-- =========================================================
-- ROW LEVEL SECURITY
-- =========================================================
alter table public.reports enable row level security;
alter table public.incidents enable row level security;
alter table public.incident_updates enable row level security;

-- ---- INCIDENTS ----
-- Publik (siapa saja, tanpa login) hanya boleh baca incident yang aktif
drop policy if exists "public read active incidents" on public.incidents;
create policy "public read active incidents"
  on public.incidents for select
  to anon
  using (is_active = true);

-- Admin (sudah login) boleh baca semua incident, termasuk yang non-aktif
drop policy if exists "authenticated read all incidents" on public.incidents;
create policy "authenticated read all incidents"
  on public.incidents for select
  to authenticated
  using (true);

-- Admin boleh insert / update / delete incident
drop policy if exists "authenticated manage incidents" on public.incidents;
create policy "authenticated manage incidents"
  on public.incidents for all
  to authenticated
  using (true)
  with check (true);

-- ---- REPORTS ----
-- Hanya admin yang boleh baca & kelola laporan mentah
drop policy if exists "authenticated manage reports" on public.reports;
create policy "authenticated manage reports"
  on public.reports for all
  to authenticated
  using (true)
  with check (true);

-- ---- INCIDENT_UPDATES ----
-- Hanya admin yang boleh baca & tulis riwayat perubahan
drop policy if exists "authenticated manage incident_updates" on public.incident_updates;
create policy "authenticated manage incident_updates"
  on public.incident_updates for all
  to authenticated
  using (true)
  with check (true);

-- =========================================================
-- REALTIME
-- Wajib supaya peta publik auto-update (dipakai di useIncidents.js)
-- =========================================================
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'incidents'
  ) then
    alter publication supabase_realtime add table public.incidents;
  end if;
end $$;

-- =========================================================
-- SELESAI (schema dasar)
-- =========================================================

-- =========================================================
-- MIGRASI: lifecycle, riwayat lengkap, & rute alternatif
-- Aman dijalankan berkali-kali (idempotent).
-- =========================================================

-- ---- 1. Kolom LIFECYCLE di incidents ----
-- Menggantikan is_active (boolean) dengan status siklus yang lebih deskriptif.
alter table public.incidents
  add column if not exists lifecycle text not null default 'AKTIF';

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'incidents_lifecycle_check'
  ) then
    alter table public.incidents
      add constraint incidents_lifecycle_check
      check (lifecycle in ('AKTIF', 'TERKENDALI', 'SELESAI', 'DIARSIPKAN'));
  end if;
end $$;

-- Backfill data lama berdasarkan is_active
update public.incidents set lifecycle = 'AKTIF' where is_active = true and lifecycle is null;
update public.incidents set lifecycle = 'DIARSIPKAN' where is_active = false and lifecycle = 'AKTIF';

create index if not exists idx_incidents_lifecycle on public.incidents (lifecycle);

-- ---- 2. Kolom RUTE ALTERNATIF ----
alter table public.incidents add column if not exists alternative_route text;

-- ---- 3. Perluas incident_updates untuk riwayat lengkap ----
alter table public.incident_updates add column if not exists previous_lifecycle text;
alter table public.incident_updates add column if not exists new_lifecycle text;
alter table public.incident_updates add column if not exists changed_by_email text;

-- ---- 4. Perbarui RLS: publik baca berdasarkan lifecycle, bukan is_active ----
drop policy if exists "public read active incidents" on public.incidents;
create policy "public read active incidents"
  on public.incidents for select
  to anon
  using (lifecycle in ('AKTIF', 'TERKENDALI'));

-- ---- 5. View publik untuk riwayat (tanpa data admin/email) ----
create or replace view public.incident_updates_public as
  select
    id,
    incident_id,
    previous_status,
    new_status,
    previous_lifecycle,
    new_lifecycle,
    notes,
    created_at
  from public.incident_updates
  order by created_at desc;

grant select on public.incident_updates_public to anon, authenticated;

-- =========================================================
-- SELESAI MIGRASI
-- =========================================================
