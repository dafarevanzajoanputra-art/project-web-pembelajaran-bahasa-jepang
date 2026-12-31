-- ============================================================
-- Nihongo Notebook — skema profil pengguna (Tahap 2)
-- Jalankan seluruh file ini di Supabase Dashboard > SQL Editor.
-- Aman dijalankan ulang (idempoten).
-- ============================================================

create table if not exists public.profiles (
    id uuid primary key references auth.users(id) on delete cascade,
    username text not null unique,
    avatar_id text not null default 'default',
    show_google_avatar boolean not null default false,
    created_at timestamptz not null default now(),
    constraint profiles_username_format check (username ~ '^[a-z0-9_]{3,20}$')
);

-- Jika tabel profiles sudah dibuat sebelumnya (Tahap 2), tambahkan kolom
-- izin foto Google secara idempoten (juga didefinisikan di economy.sql).
alter table public.profiles
    add column if not exists show_google_avatar boolean not null default false;

comment on table public.profiles is
    'Profil publik pengguna Nihongo Notebook. Hanya berisi username dan avatar_id; tidak menyimpan nama asli atau email.';
comment on column public.profiles.username is
    'Username unik 3-20 karakter: huruf kecil, angka, atau underscore.';
comment on column public.profiles.avatar_id is
    'ID preset avatar dari frontend (default: default). Tidak ada fitur upload foto.';
comment on column public.profiles.show_google_avatar is
    'Izin menampilkan foto Google di leaderboard (default false). URL diambil server dari auth.identities provider google, bukan dari client.';

-- ============================================================
-- ROW LEVEL SECURITY (WAJIB AKTIF)
-- ============================================================
alter table public.profiles enable row level security;

-- ============================================================
-- HAK AKSES KOLOM UNTUK CLIENT
-- Client hanya diberi akses ke kolom yang memang dibutuhkan:
-- - SELECT: id, username, avatar_id, show_google_avatar (created_at tidak perlu dibaca client)
-- - INSERT: id, username, avatar_id (show_google_avatar memakai default false)
-- - UPDATE: username, avatar_id, show_google_avatar (id dan created_at tidak bisa diubah)
-- - DELETE: tidak diberikan sama sekali ke anon/authenticated
-- ============================================================
revoke all on table public.profiles from public, anon, authenticated;
grant select (id, username, avatar_id, show_google_avatar) on table public.profiles to authenticated;
grant insert (id, username, avatar_id) on table public.profiles to authenticated;
grant update (username, avatar_id, show_google_avatar) on table public.profiles to authenticated;

-- ============================================================
-- POLICY SELECT
-- Semua pengguna yang sudah login (authenticated) boleh membaca
-- baris profil untuk kebutuhan tampilan/leaderboard. Kolom yang
-- boleh dibaca dibatasi oleh GRANT SELECT di atas (hanya id,
-- username, avatar_id), sehingga email/nama asli auth.users tidak
-- pernah ikut terbaca. Pengguna anon tidak mendapat policy ini.
-- ============================================================
drop policy if exists profiles_select_authenticated on public.profiles;
create policy profiles_select_authenticated
on public.profiles
for select
to authenticated
using (true);

-- ============================================================
-- POLICY INSERT
-- Pengguna hanya boleh membuat SATU baris profil untuk dirinya
-- sendiri: nilai kolom id pada baris baru wajib sama dengan
-- auth.uid() (user dari JWT sesi login). Upaya membuat profil
-- dengan id milik user lain ditolak.
-- ============================================================
drop policy if exists profiles_insert_own on public.profiles;
create policy profiles_insert_own
on public.profiles
for insert
to authenticated
with check (auth.uid() = id);

-- ============================================================
-- POLICY UPDATE
-- Pengguna hanya boleh mengubah baris profil miliknya sendiri.
-- USING membatasi baris lama yang boleh disentuh (id = auth.uid()),
-- sedangkan WITH CHECK memastikan baris hasil update tetap milik
-- user yang sama (mencegah id diganti ke user lain). Mencoba
-- mengubah profil user lain akan mengenai 0 baris / ditolak RLS.
-- ============================================================
drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own
on public.profiles
for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

-- ============================================================
-- POLICY DELETE: sengaja TIDAK ADA untuk anon/authenticated.
-- RLS bersifat default-deny, sehingga tanpa policy DELETE semua
-- penghapusan dari client ditolak. Hak DELETE juga sudah dicabut
-- lewat REVOKE di atas. Baris profil hanya terhapus otomatis saat
-- akun auth.users-nya dihapus (ON DELETE CASCADE) atau lewat
-- service_role di server.
-- ============================================================
