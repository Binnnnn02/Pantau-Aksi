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
alter publication supabase_realtime add table public.incidents;

-- =========================================================
-- SELESAI
-- Langkah berikutnya:
-- 1. Buat user admin: Supabase Dashboard > Authentication > Users > Add user
-- 2. Salin Project URL & anon public key: Settings > API
-- 3. Isi ke file .env (lihat .env.example)
-- =========================================================
