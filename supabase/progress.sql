-- ============================================================
-- Nihongo Notebook — penyimpanan progres belajar pengguna (Tahap 3)
-- Jalankan seluruh file ini di Supabase Dashboard > SQL Editor
-- setelah supabase/schema.sql. Aman dijalankan ulang (idempoten).
-- ============================================================

create table if not exists public.user_progress (
    user_id uuid primary key references auth.users(id) on delete cascade,
    data jsonb not null default '{}'::jsonb,
    updated_at timestamptz not null default now()
);

comment on table public.user_progress is
    'Salinan cloud progres belajar Nihongo Notebook per pengguna. Satu baris per akun; data adalah snapshot JSON berversi (v: 1) untuk level N5, N4, streak, dan pengaturan.';
comment on column public.user_progress.user_id is
    'Pemilik progres; mengacu ke auth.users dan ikut terhapus saat akun dihapus.';
comment on column public.user_progress.data is
    'Snapshot JSON berversi: levels.n5, levels.n4, streak, settings, settingsAt, serta resetAt per bagian. Bukan sumber kebenaran leaderboard.';
comment on column public.user_progress.updated_at is
    'Waktu perubahan terakhir yang diisi server oleh trigger; dipakai client sebagai penjaga optimistik saat UPDATE.';

-- Batas ukuran payload (500 KB) mencegah penyalahgunaan penyimpanan.
-- Riwayat tantangan harian tidak dipangkas oleh aplikasi.
alter table public.user_progress drop constraint if exists user_progress_data_size;
alter table public.user_progress
    add constraint user_progress_data_size
    check (octet_length(data::text) <= 500000);

-- ============================================================
-- TRIGGER updated_at (waktu server, bukan waktu client)
-- ============================================================
create or replace function public.set_user_progress_updated_at()
returns trigger
language plpgsql
set search_path = pg_catalog
as $$
begin
    new.updated_at = now();
    return new;
end;
$$;

comment on function public.set_user_progress_updated_at() is
    'Mengisi updated_at dengan now() setiap UPDATE pada public.user_progress.';

drop trigger if exists user_progress_set_updated_at on public.user_progress;
create trigger user_progress_set_updated_at
before update on public.user_progress
for each row
execute function public.set_user_progress_updated_at();

-- Fungsi trigger tidak dipanggil langsung oleh client.
revoke all on function public.set_user_progress_updated_at() from public, anon, authenticated;

-- ============================================================
-- ROW LEVEL SECURITY (WAJIB AKTIF)
-- ============================================================
alter table public.user_progress enable row level security;

-- ============================================================
-- HAK AKSES KOLOM UNTUK CLIENT
-- Hanya role authenticated yang diberi akses; anon tidak sama sekali.
-- - SELECT: user_id, data, updated_at
-- - INSERT: user_id, data (updated_at diisi default server)
-- - UPDATE: data saja (updated_at diisi trigger server)
-- - DELETE: tidak diperbolehkan untuk client
-- ============================================================
revoke all on table public.user_progress from public, anon, authenticated;
grant select (user_id, data, updated_at) on table public.user_progress to authenticated;
grant insert (user_id, data) on table public.user_progress to authenticated;
grant update (data) on table public.user_progress to authenticated;

-- ============================================================
-- POLICY SELECT: pengguna hanya bisa membaca progres miliknya sendiri.
-- ============================================================
drop policy if exists user_progress_select_own on public.user_progress;
create policy user_progress_select_own
on public.user_progress
for select
to authenticated
using (auth.uid() = user_id);

-- ============================================================
-- POLICY INSERT: pengguna hanya bisa membuat baris untuk dirinya sendiri.
-- ============================================================
drop policy if exists user_progress_insert_own on public.user_progress;
create policy user_progress_insert_own
on public.user_progress
for insert
to authenticated
with check (auth.uid() = user_id);

-- ============================================================
-- POLICY UPDATE: pengguna hanya bisa mengubah baris miliknya sendiri dan
-- tidak bisa memindahkan user_id ke akun lain.
-- ============================================================
drop policy if exists user_progress_update_own on public.user_progress;
create policy user_progress_update_own
on public.user_progress
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- ============================================================
-- POLICY DELETE: sengaja TIDAK ADA untuk anon/authenticated.
-- RLS default-deny sehingga penghapusan dari client ditolak; baris
-- terhapus otomatis lewat ON DELETE CASCADE saat akun auth dihapus.
-- ============================================================
