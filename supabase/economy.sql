-- ============================================================
-- Nihongo Notebook - Ekonomi: Koin + Toko Perk (Tahap 5)
-- Jalankan seluruh file ini di Supabase Dashboard > SQL Editor
-- SETELAH supabase/schema.sql, supabase/progress.sql, dan
-- supabase/ranked-xp.sql. Aman dijalankan ulang (idempoten).
-- ============================================================
--
-- PRINSIP:
-- - XP Peringkat dan Koin terpisah. XP hanya untuk ranking/tier;
--   Koin hanya untuk belanja.
-- - Koin hanya didapat dari belajar (lewat award_quiz_xp dan
--   award_material_xp) dan TIDAK PERNAH bisa dibeli dengan uang.
-- - Tidak ada item/perk yang menambah, melipatgandakan, atau
--   membeli XP Peringkat maupun mengubah hasil kuis.
-- - Semua penulisan koin, inventory, perlengkapan, dan pemakaian
--   Streak Freeze hanya lewat RPC SECURITY DEFINER di file ini.
--   Client hanya boleh membaca barisnya sendiri.
-- - Saldo di localStorage hanyalah cache tampilan, bukan sumber
--   kebenaran, dan tidak masuk user_progress (Tahap 3).
-- ============================================================

-- ============================================================
-- 1. KOLOM PROFIL: IZIN FOTO AKUN GOOGLE
-- - Disimpan di profiles agar bisa dibaca leaderboard lewat RPC.
-- - Default false: foto Google tidak terlihat orang lain sebelum
--   pengguna mengaktifkannya sendiri.
-- ============================================================

alter table public.profiles
    add column if not exists show_google_avatar boolean not null default false;

comment on column public.profiles.show_google_avatar is
    'Jika true, leaderboard boleh menampilkan foto profil Google pengguna ini (URL tetap diambil server dari auth.identities, bukan dari client).';

grant select (show_google_avatar) on table public.profiles to authenticated;
grant update (show_google_avatar) on table public.profiles to authenticated;

-- ============================================================
-- 2. TABEL EKONOMI
-- ============================================================

create table if not exists public.shop_items (
    id text primary key,
    nama text not null,
    deskripsi text not null,
    harga int not null,
    tipe text not null,
    kategori text not null,
    maks_dimiliki int not null default 1,
    aktif boolean not null default true,
    constraint shop_items_harga_check check (harga > 0),
    constraint shop_items_tipe_check check (tipe in ('consumable', 'cosmetic')),
    constraint shop_items_kategori_check check (kategori in ('streak', 'frame', 'tema')),
    constraint shop_items_maks_check check (maks_dimiliki >= 1)
);

comment on table public.shop_items is
    'Katalog item Toko Koin (Tahap 5). Harga, nama, dan status aktif adalah data; client hanya bisa membaca item aktif.';
comment on column public.shop_items.harga is
    'Harga dalam koin (selalu > 0).';
comment on column public.shop_items.tipe is
    'consumable = jumlahnya bisa lebih dari satu dan berkurang saat dipakai; cosmetic = dimiliki sekali (frame/tema).';
comment on column public.shop_items.kategori is
    'streak (Streak Freeze), frame (bingkai avatar), tema (tema suasana).';
comment on column public.shop_items.aktif is
    'Item dengan aktif = false tidak bisa dibeli; tema yang belum selesai tetap false sampai lolos tes.';

create table if not exists public.coin_ledger (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references auth.users(id) on delete cascade,
    delta int not null,
    alasan text not null,
    ref_key text not null,
    created_at timestamptz not null default now(),
    constraint coin_ledger_delta_check check (delta <> 0),
    constraint coin_ledger_alasan_check check (alasan in ('quiz', 'kanji_quiz', 'daily_challenge', 'material_read', 'purchase')),
    constraint coin_ledger_delta_sign_check check (
        (alasan = 'purchase' and delta < 0)
        or (alasan <> 'purchase' and delta > 0)
    ),
    constraint coin_ledger_user_ref_key unique (user_id, ref_key)
);

comment on table public.coin_ledger is
    'Buku besar koin (Tahap 5). Satu-satunya sumber kebenaran saldo = SUM(delta) per pengguna. Hanya ditulis fungsi SECURITY DEFINER.';
comment on column public.coin_ledger.delta is
    'Perubahan koin: positif = perolehan dari belajar, negatif = belanja.';
comment on column public.coin_ledger.alasan is
    'quiz, kanji_quiz, daily_challenge, material_read, atau purchase.';
comment on column public.coin_ledger.ref_key is
    'Kunci idempoten: session:<id sesi>, material:<level>:<bab>, atau purchase:<uuid>. Klaim ulang tidak menambah koin.';

create index if not exists coin_ledger_user_created_at_idx
    on public.coin_ledger (user_id, created_at desc);

create table if not exists public.inventory (
    user_id uuid not null references auth.users(id) on delete cascade,
    item_id text not null references public.shop_items(id),
    jumlah int not null,
    primary key (user_id, item_id),
    constraint inventory_jumlah_check check (jumlah >= 0)
);

comment on table public.inventory is
    'Jumlah item yang dimiliki tiap pengguna (Tahap 5). Hanya berubah lewat buy_item dan use_streak_freeze.';

create table if not exists public.user_equipment (
    user_id uuid primary key references auth.users(id) on delete cascade,
    frame_item_id text references public.shop_items(id),
    tema_item_id text references public.shop_items(id)
);

comment on table public.user_equipment is
    'Kosmetik yang sedang dipakai (frame avatar dan tema suasana). Dipisah dari profiles agar client tidak bisa memasang item yang belum dibeli; hanya diubah equip_item/unequip_item.';

create table if not exists public.streak_freeze_uses (
    user_id uuid not null references auth.users(id) on delete cascade,
    freeze_date date not null,
    created_at timestamptz not null default now(),
    primary key (user_id, freeze_date)
);

comment on table public.streak_freeze_uses is
    'Catatan tanggal (Asia/Jakarta) yang dilindungi Streak Freeze. Primary key (user_id, freeze_date) membuat pemakaian untuk tanggal yang sama idempoten.';

-- ============================================================
-- 3. ISI KATALOG (SEED) - SATU TEMPAT UNTUK HARGA
-- ============================================================
-- Streak Freeze 120 koin (maks 2).
-- Frame 200-500 koin; total semua frame 3.100 koin.
-- Tema 500-700 koin; tema yang belum selesai aktif = false.

insert into public.shop_items (id, nama, deskripsi, harga, tipe, kategori, maks_dimiliki, aktif) values
    ('streak_freeze', 'Streak Freeze', 'Melindungi streak sekali saat kamu melewatkan tepat 1 hari belajar. Dipakai otomatis saat streak akan putus.', 120, 'consumable', 'streak', 2, true),

    ('frame_sakura', 'Frame Sakura', 'Kelopak sakura melingkar lembut di sekeliling avatar.', 200, 'cosmetic', 'frame', 1, true),
    ('frame_bambu', 'Frame Bambu', 'Batang dan daun bambu hijau mengapit avatar.', 200, 'cosmetic', 'frame', 1, true),
    ('frame_ombak', 'Frame Ombak', 'Gelombang bergaya lukisan Jepang mengalir di tepi avatar.', 250, 'cosmetic', 'frame', 1, true),
    ('frame_daruma', 'Frame Daruma', 'Lingkaran merah dengan ornamen emas keberuntungan.', 250, 'cosmetic', 'frame', 1, true),
    ('frame_torii', 'Frame Torii', 'Gerbang torii merah mengunci sudut avatar.', 300, 'cosmetic', 'frame', 1, true),
    ('frame_lampion', 'Frame Lampion', 'Lampion festival merah keemasan menggantung di tepi avatar.', 300, 'cosmetic', 'frame', 1, true),
    ('frame_bangau', 'Frame Bangau', 'Origami bangau putih terlipat rapi di sekeliling avatar.', 350, 'cosmetic', 'frame', 1, true),
    ('frame_koi', 'Frame Koi', 'Dua ikan koi berenang berputar mengelilingi avatar.', 350, 'cosmetic', 'frame', 1, true),
    ('frame_usagi', 'Frame Usagi', 'Kelinci bulan melompat di antara bulan purnama keemasan.', 400, 'cosmetic', 'frame', 1, true),
    ('frame_fuji', 'Frame Fuji', 'Bingkai emas dengan siluet Gunung Fuji dan matahari terbit.', 500, 'cosmetic', 'frame', 1, true),

    ('theme_sakura', 'Tema Sakura', 'Langit pagi, kartu membulat merah muda, kelopak jatuh, cap bunga, dan lonceng lembut.', 500, 'cosmetic', 'tema', 1, false),
    ('theme_gakkou', 'Tema Gakkou', 'Papan tulis hijau, judul gaya kapur, debu kapur tipis, cap hanamaru, dan bel sekolah pendek.', 500, 'cosmetic', 'tema', 1, false),
    ('theme_washitsu', 'Tema Washitsu', 'Tatami, kertas washi, menu gulungan, daun bambu, cap hanko, dan ketukan bambu.', 600, 'cosmetic', 'tema', 1, false),
    ('theme_matsuri', 'Tema Matsuri', 'Langit malam, lampion, tombol papan kios, kembang api sesekali, dan taiko.', 600, 'cosmetic', 'tema', 1, false),
    ('theme_suizokukan', 'Tema Suizokukan', 'Biru laut dalam, kartu seperti kaca, ikan dan gelembung, cap ikan, dan bunyi gelembung.', 700, 'cosmetic', 'tema', 1, false)
on conflict (id) do update set
    nama = excluded.nama,
    deskripsi = excluded.deskripsi,
    harga = excluded.harga,
    tipe = excluded.tipe,
    kategori = excluded.kategori,
    maks_dimiliki = excluded.maks_dimiliki,
    aktif = excluded.aktif;

-- ============================================================
-- 4. ROW LEVEL SECURITY & GRANT MINIMAL
-- - Semua tabel RLS aktif.
-- - Client (authenticated) hanya SELECT baris miliknya sendiri;
--   shop_items hanya item aktif.
-- - Tidak ada policy/GRANT INSERT/UPDATE/DELETE untuk client.
-- - anon tidak mendapat akses apa pun.
-- ============================================================

alter table public.shop_items enable row level security;
alter table public.coin_ledger enable row level security;
alter table public.inventory enable row level security;
alter table public.user_equipment enable row level security;
alter table public.streak_freeze_uses enable row level security;

revoke all on table public.shop_items from public, anon, authenticated;
revoke all on table public.coin_ledger from public, anon, authenticated;
revoke all on table public.inventory from public, anon, authenticated;
revoke all on table public.user_equipment from public, anon, authenticated;
revoke all on table public.streak_freeze_uses from public, anon, authenticated;

grant select on table public.shop_items to authenticated;
grant select on table public.coin_ledger to authenticated;
grant select on table public.inventory to authenticated;
grant select on table public.user_equipment to authenticated;
grant select on table public.streak_freeze_uses to authenticated;

drop policy if exists shop_items_select_active on public.shop_items;
create policy shop_items_select_active
on public.shop_items
for select
to authenticated
using (aktif);

drop policy if exists coin_ledger_select_own on public.coin_ledger;
create policy coin_ledger_select_own
on public.coin_ledger
for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists inventory_select_own on public.inventory;
create policy inventory_select_own
on public.inventory
for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists user_equipment_select_own on public.user_equipment;
create policy user_equipment_select_own
on public.user_equipment
for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists streak_freeze_uses_select_own on public.streak_freeze_uses;
create policy streak_freeze_uses_select_own
on public.streak_freeze_uses
for select
to authenticated
using (auth.uid() = user_id);

-- Tidak ada policy INSERT/UPDATE/DELETE: RLS default-deny menolak
-- penulisan langsung dari client walaupun suatu saat ada GRANT keliru.

-- ============================================================
-- 5. KONFIGURASI RUMUS & HELPER INTERNAL
-- ============================================================

-- SATU TEMPAT KONFIGURASI RUMUS KOIN:
-- koin = floor(XP Peringkat yang benar-benar diberikan / 10).
-- Mengubah rasio cukup mengubah angka 10 di fungsi ini.
create or replace function public.coin_for_xp(p_xp bigint)
returns integer
language sql
immutable
set search_path = ''
as $$
    select (greatest(coalesce(p_xp, 0::bigint), 0::bigint) / 10::bigint)::integer
$$;

comment on function public.coin_for_xp(bigint) is
    'Satu-satunya konfigurasi rumus koin: floor(XP Peringkat yang benar-benar diberikan / 10).';

-- Saldo koin = SUM(delta) coin_ledger milik pengguna.
-- Jika data membesar, saldo bisa dipindah ke kolom cache di profiles
-- yang diperbarui dalam transaksi yang sama tanpa mengubah RPC client.
create or replace function public.coin_balance_for(p_user uuid)
returns bigint
language sql
stable
security definer
set search_path = ''
as $$
    select coalesce(sum(l.delta), 0)::bigint
      from public.coin_ledger as l
     where l.user_id = p_user
$$;

comment on function public.coin_balance_for(uuid) is
    'Helper internal: saldo koin = SUM(delta) coin_ledger milik pengguna. Bukan RPC client.';

-- URL foto Google hanya diambil dari auth.identities (provider google),
-- hanya jika pengguna mengaktifkan show_google_avatar, dan hanya jika
-- URL diawali https://lh3.googleusercontent.com/.
create or replace function public.ranked_google_avatar_url(p_user uuid)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
    v_show boolean;
    v_url text;
begin
    select p.show_google_avatar
      into v_show
      from public.profiles as p
     where p.id = p_user;

    if not coalesce(v_show, false) then
        return null;
    end if;

    select coalesce(i.identity_data ->> 'avatar_url', i.identity_data ->> 'picture')
      into v_url
      from auth.identities as i
     where i.user_id = p_user
       and i.provider = 'google'
       and coalesce(i.identity_data ->> 'avatar_url', i.identity_data ->> 'picture')
           ~ '^https://lh3[.]googleusercontent[.]com/[A-Za-z0-9._~:/?#@!$&()*+,;=%-]+$'
     order by i.last_sign_in_at desc nulls last, i.created_at desc
     limit 1;

    return v_url;
end;
$$;

comment on function public.ranked_google_avatar_url(uuid) is
    'Helper internal: URL foto Google yang aman (auth.identities provider google, prefix https://lh3.googleusercontent.com/, hanya jika profiles.show_google_avatar true).';

-- ============================================================
-- 6. RPC SALDO & TOKO
-- ============================================================

create or replace function public.get_my_coin_balance()
returns bigint
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
    v_user uuid := auth.uid();
begin
    if v_user is null then
        raise exception 'ECONOMY_AUTH_REQUIRED: Masuk dengan Google diperlukan untuk melihat saldo koin.'
            using errcode = '42501';
    end if;
    return public.coin_balance_for(v_user);
end;
$$;

comment on function public.get_my_coin_balance() is
    'Mengembalikan saldo koin pengguna yang sedang login: SUM(delta) coin_ledger miliknya.';

create or replace function public.buy_item(p_item_id text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_user uuid := auth.uid();
    v_item public.shop_items%rowtype;
    v_saldo bigint;
    v_dimiliki integer := 0;
    v_new_saldo bigint;
begin
    if v_user is null then
        raise exception 'ECONOMY_AUTH_REQUIRED: Masuk dengan Google diperlukan untuk membeli item.'
            using errcode = '42501';
    end if;

    -- Kunci per pengguna: klik beli bersamaan atau dari dua perangkat
    -- diproses berurutan sehingga saldo tidak minus dan tidak ada beli ganda.
    perform pg_advisory_xact_lock(hashtext(v_user::text));

    v_saldo := public.coin_balance_for(v_user);

    if p_item_id is null or btrim(p_item_id) = '' then
        return jsonb_build_object('sukses', false, 'alasan', 'item_tidak_ditemukan', 'saldo_koin', v_saldo);
    end if;

    select s.*
      into v_item
      from public.shop_items as s
     where s.id = p_item_id;

    if not found then
        return jsonb_build_object('sukses', false, 'alasan', 'item_tidak_ditemukan', 'saldo_koin', v_saldo);
    end if;

    if not v_item.aktif then
        return jsonb_build_object('sukses', false, 'alasan', 'item_tidak_aktif', 'item_id', v_item.id, 'saldo_koin', v_saldo);
    end if;

    select coalesce(
        (select inv.jumlah from public.inventory as inv where inv.user_id = v_user and inv.item_id = v_item.id),
        0
    ) into v_dimiliki;

    if v_item.tipe = 'cosmetic' and v_dimiliki >= 1 then
        return jsonb_build_object('sukses', false, 'alasan', 'sudah_dimiliki', 'item_id', v_item.id, 'saldo_koin', v_saldo);
    end if;

    if v_dimiliki >= v_item.maks_dimiliki then
        return jsonb_build_object('sukses', false, 'alasan', 'batas_kepemilikan', 'item_id', v_item.id, 'saldo_koin', v_saldo);
    end if;

    if v_saldo < v_item.harga then
        return jsonb_build_object(
            'sukses', false,
            'alasan', 'koin_kurang',
            'item_id', v_item.id,
            'harga', v_item.harga,
            'saldo_koin', v_saldo
        );
    end if;

    insert into public.coin_ledger (user_id, delta, alasan, ref_key)
    values (v_user, -v_item.harga, 'purchase', 'purchase:' || gen_random_uuid()::text);

    insert into public.inventory as inv (user_id, item_id, jumlah)
    values (v_user, v_item.id, 1)
    on conflict (user_id, item_id) do update
        set jumlah = inv.jumlah + 1;

    v_new_saldo := public.coin_balance_for(v_user);

    return jsonb_build_object(
        'sukses', true,
        'alasan', null,
        'item_id', v_item.id,
        'saldo_koin', v_new_saldo,
        'jumlah_dimiliki', v_dimiliki + 1,
        'transaksi', jsonb_build_object(
            'delta', -v_item.harga,
            'alasan', 'purchase',
            'created_at', now()
        )
    );
end;
$$;

comment on function public.buy_item(text) is
    'Membeli item aktif dengan koin secara atomik (advisory lock per pengguna). Menolak item tidak aktif, koin kurang, batas kepemilikan, dan pembelian ulang kosmetik. Menulis coin_ledger (purchase:<uuid>) dan inventory.';

create or replace function public.get_my_shop()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
    v_user uuid := auth.uid();
    v_saldo bigint;
    v_frame text;
    v_tema text;
    v_jumlah_freeze integer;
    v_avatar_url text;
    v_items jsonb;
    v_riwayat jsonb;
begin
    if v_user is null then
        raise exception 'ECONOMY_AUTH_REQUIRED: Masuk dengan Google diperlukan untuk membuka Toko Koin.'
            using errcode = '42501';
    end if;

    v_saldo := public.coin_balance_for(v_user);

    select ue.frame_item_id, ue.tema_item_id
      into v_frame, v_tema
      from public.user_equipment as ue
     where ue.user_id = v_user;

    select coalesce(jsonb_agg(
               jsonb_build_object(
                   'id', s.id,
                   'nama', s.nama,
                   'deskripsi', s.deskripsi,
                   'harga', s.harga,
                   'tipe', s.tipe,
                   'kategori', s.kategori,
                   'maks_dimiliki', s.maks_dimiliki,
                   'aktif', s.aktif,
                   'dimiliki', coalesce(inv.jumlah, 0),
                   'terpasang', (
                       (s.kategori = 'frame' and v_frame = s.id)
                       or (s.kategori = 'tema' and v_tema = s.id)
                   )
               )
               order by
                   case s.kategori when 'streak' then 1 when 'frame' then 2 else 3 end,
                   s.harga,
                   s.id
           ), '[]'::jsonb)
      into v_items
      from public.shop_items as s
      left join public.inventory as inv
        on inv.user_id = v_user
       and inv.item_id = s.id;

    select coalesce(jsonb_agg(
               jsonb_build_object(
                   'delta', x.delta,
                   'alasan', x.alasan,
                   'ref_key', x.ref_key,
                   'created_at', x.created_at
               )
               order by x.created_at desc, x.id desc
           ), '[]'::jsonb)
      into v_riwayat
      from (
          select l.id, l.delta, l.alasan, l.ref_key, l.created_at
            from public.coin_ledger as l
           where l.user_id = v_user
           order by l.created_at desc, l.id desc
           limit 10
      ) as x;

    select coalesce(inv.jumlah, 0)
      into v_jumlah_freeze
      from public.inventory as inv
     where inv.user_id = v_user
       and inv.item_id = 'streak_freeze';

    v_jumlah_freeze := coalesce(v_jumlah_freeze, 0);
    v_avatar_url := public.ranked_google_avatar_url(v_user);

    return jsonb_build_object(
        'saldo_koin', v_saldo,
        'frame_item_id', v_frame,
        'tema_item_id', v_tema,
        'jumlah_freeze', v_jumlah_freeze,
        'avatar_url', v_avatar_url,
        'items', v_items,
        'riwayat', v_riwayat
    );
end;
$$;

comment on function public.get_my_shop() is
    'Satu panggilan untuk halaman Toko/Inventaris: saldo, seluruh item katalog beserta jumlah dimiliki/terpasang, perlengkapan aktif, URL foto Google aman, dan 10 transaksi koin terakhir milik pemanggil.';

-- ============================================================
-- 7. RPC STREAK FREEZE
-- ============================================================

create or replace function public.use_streak_freeze(p_date date)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_user uuid := auth.uid();
    v_today date;
    v_jumlah integer := 0;
    v_inserted integer := 0;
    v_updated integer := 0;
begin
    if v_user is null then
        raise exception 'ECONOMY_AUTH_REQUIRED: Masuk dengan Google diperlukan untuk memakai Streak Freeze.'
            using errcode = '42501';
    end if;

    perform pg_advisory_xact_lock(hashtext(v_user::text));

    v_today := (now() at time zone 'Asia/Jakarta')::date;

    select coalesce(
        (select inv.jumlah from public.inventory as inv where inv.user_id = v_user and inv.item_id = 'streak_freeze'),
        0
    ) into v_jumlah;

    -- Hanya tanggal kemarin menurut Asia/Jakarta yang boleh dilindungi.
    if p_date is null or p_date <> (v_today - 1) then
        return jsonb_build_object(
            'sukses', false,
            'alasan', 'tanggal_tidak_valid',
            'sudah_dilindungi', false,
            'baru_dipakai', false,
            'jumlah_freeze', v_jumlah
        );
    end if;

    -- Idempoten: pemanggilan ulang untuk tanggal yang sama tidak mengurangi lagi.
    if exists (
        select 1
          from public.streak_freeze_uses as u
         where u.user_id = v_user
           and u.freeze_date = p_date
    ) then
        return jsonb_build_object(
            'sukses', true,
            'alasan', 'sudah_dilindungi',
            'sudah_dilindungi', true,
            'baru_dipakai', false,
            'freeze_date', p_date,
            'jumlah_freeze', v_jumlah
        );
    end if;

    if v_jumlah < 1 then
        return jsonb_build_object(
            'sukses', false,
            'alasan', 'freeze_habis',
            'sudah_dilindungi', false,
            'baru_dipakai', false,
            'freeze_date', p_date,
            'jumlah_freeze', v_jumlah
        );
    end if;

    insert into public.streak_freeze_uses (user_id, freeze_date)
    values (v_user, p_date)
    on conflict (user_id, freeze_date) do nothing;
    get diagnostics v_inserted = row_count;

    if v_inserted = 0 then
        -- Sudah tercatat (misalnya dari pemanggilan lain): jangan kurangi lagi.
        return jsonb_build_object(
            'sukses', true,
            'alasan', 'sudah_dilindungi',
            'sudah_dilindungi', true,
            'baru_dipakai', false,
            'freeze_date', p_date,
            'jumlah_freeze', v_jumlah
        );
    end if;

    update public.inventory as inv
       set jumlah = inv.jumlah - 1
     where inv.user_id = v_user
       and inv.item_id = 'streak_freeze'
       and inv.jumlah >= 1;
    get diagnostics v_updated = row_count;

    if v_updated = 0 then
        -- Seharusnya tidak terjadi karena sudah dicek di bawah advisory lock;
        -- exception membatalkan insert streak_freeze_uses dalam transaksi ini.
        raise exception 'ECONOMY_FREEZE_INVENTORY: Stok Streak Freeze tidak cukup.'
            using errcode = '22023';
    end if;

    return jsonb_build_object(
        'sukses', true,
        'alasan', null,
        'sudah_dilindungi', true,
        'baru_dipakai', true,
        'freeze_date', p_date,
        'jumlah_freeze', v_jumlah - 1
    );
end;
$$;

comment on function public.use_streak_freeze(date) is
    'Memakai 1 Streak Freeze untuk tanggal kemarin menurut Asia/Jakarta. Idempoten per tanggal (PK user_id+freeze_date): pemanggilan ulang tidak mengurangi stok lagi. Tidak pernah dipanggil untuk 2 hari terlewat.';

-- ============================================================
-- 8. RPC PERLENGKAPAN (FRAME & TEMA)
-- ============================================================

create or replace function public.equip_item(p_item_id text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_user uuid := auth.uid();
    v_item public.shop_items%rowtype;
    v_dimiliki integer := 0;
    v_frame text;
    v_tema text;
begin
    if v_user is null then
        raise exception 'ECONOMY_AUTH_REQUIRED: Masuk dengan Google diperlukan untuk memasang item.'
            using errcode = '42501';
    end if;

    perform pg_advisory_xact_lock(hashtext(v_user::text));

    if p_item_id is null or btrim(p_item_id) = '' then
        return jsonb_build_object('sukses', false, 'alasan', 'item_tidak_ditemukan');
    end if;

    select s.*
      into v_item
      from public.shop_items as s
     where s.id = p_item_id;

    if not found then
        return jsonb_build_object('sukses', false, 'alasan', 'item_tidak_ditemukan');
    end if;

    if v_item.tipe <> 'cosmetic' or v_item.kategori not in ('frame', 'tema') then
        return jsonb_build_object('sukses', false, 'alasan', 'bukan_kosmetik', 'item_id', v_item.id);
    end if;

    if not v_item.aktif then
        return jsonb_build_object('sukses', false, 'alasan', 'item_tidak_aktif', 'item_id', v_item.id);
    end if;

    select coalesce(
        (select inv.jumlah from public.inventory as inv where inv.user_id = v_user and inv.item_id = v_item.id),
        0
    ) into v_dimiliki;

    if v_dimiliki < 1 then
        return jsonb_build_object('sukses', false, 'alasan', 'belum_dimiliki', 'item_id', v_item.id);
    end if;

    insert into public.user_equipment as ue (user_id, frame_item_id, tema_item_id)
    values (
        v_user,
        case when v_item.kategori = 'frame' then v_item.id else null end,
        case when v_item.kategori = 'tema' then v_item.id else null end
    )
    on conflict (user_id) do update
        set frame_item_id = case
                when v_item.kategori = 'frame' then v_item.id
                else ue.frame_item_id
            end,
            tema_item_id = case
                when v_item.kategori = 'tema' then v_item.id
                else ue.tema_item_id
            end;

    select ue.frame_item_id, ue.tema_item_id
      into v_frame, v_tema
      from public.user_equipment as ue
     where ue.user_id = v_user;

    return jsonb_build_object(
        'sukses', true,
        'alasan', null,
        'item_id', v_item.id,
        'frame_item_id', v_frame,
        'tema_item_id', v_tema
    );
end;
$$;

comment on function public.equip_item(text) is
    'Memasang frame atau tema kosmetik yang benar-benar dimiliki (cek inventory) ke user_equipment. Menolak item yang belum dimiliki/tidak aktif/bukan kosmetik.';

create or replace function public.unequip_item(p_kategori text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_user uuid := auth.uid();
    v_frame text;
    v_tema text;
begin
    if v_user is null then
        raise exception 'ECONOMY_AUTH_REQUIRED: Masuk dengan Google diperlukan untuk melepas item.'
            using errcode = '42501';
    end if;

    perform pg_advisory_xact_lock(hashtext(v_user::text));

    if p_kategori is null or p_kategori not in ('frame', 'tema') then
        return jsonb_build_object('sukses', false, 'alasan', 'kategori_tidak_valid');
    end if;

    update public.user_equipment as ue
       set frame_item_id = case when p_kategori = 'frame' then null else ue.frame_item_id end,
           tema_item_id = case when p_kategori = 'tema' then null else ue.tema_item_id end
     where ue.user_id = v_user;

    select ue.frame_item_id, ue.tema_item_id
      into v_frame, v_tema
      from public.user_equipment as ue
     where ue.user_id = v_user;

    return jsonb_build_object(
        'sukses', true,
        'alasan', null,
        'kategori', p_kategori,
        'frame_item_id', v_frame,
        'tema_item_id', v_tema
    );
end;
$$;

comment on function public.unequip_item(text) is
    'Melepas frame (p_kategori = frame) atau tema (p_kategori = tema) dari user_equipment milik pemanggil.';

-- ============================================================
-- 9. PERBARUI FUNGSI TAHAP 4: KLAIM XP + KOIN
-- ============================================================
-- award_quiz_xp dan award_material_xp di bawah ini MENGGANTIKAN
-- versi ranked-xp.sql. Koin ditulis ke coin_ledger dalam transaksi
-- yang sama dengan XP, memakai ref_key idempoten yang sama:
--   kuis   -> session:<id sesi>
--   materi -> material:<level>:<bab>
-- Rumus: coin_for_xp(xp_diberikan) = floor(xp_diberikan / 10).
-- Klaim ulang sesi/bab yang sama tidak menambah XP maupun koin.
-- ============================================================

create or replace function public.award_quiz_xp(
    p_session_id uuid,
    p_correct_count integer
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_user uuid := auth.uid();
    v_session public.quiz_sessions%rowtype;
    v_day_start timestamptz;
    v_day_end timestamptz;
    v_week_start timestamptz;
    v_week_end timestamptz;
    v_today_before bigint;
    v_today_after bigint;
    v_week_after bigint;
    v_remaining bigint;
    v_base integer := 0;
    v_award integer := 0;
    v_koin_diberikan integer := 0;
    v_koin_inserted integer := 0;
    v_saldo_koin bigint;
    v_daily_already boolean := false;
    v_minimum interval;
    v_inserted integer := 0;
begin
    if v_user is null then
        raise exception 'RANKED_AUTH_REQUIRED: Masuk dengan Google diperlukan untuk XP Peringkat.'
            using errcode = '42501';
    end if;

    -- Kunci advisory per pengguna: dua klaim bersamaan diproses berurutan
    -- sehingga batas harian 1500 dan idempotensi tidak bisa di-bypass.
    perform pg_advisory_xact_lock(hashtext(v_user::text));

    -- Batas harian & mingguan selalu memakai jam server, zona Asia/Jakarta.
    v_day_start := date_trunc('day', now() at time zone 'Asia/Jakarta') at time zone 'Asia/Jakarta';
    v_day_end := v_day_start + interval '1 day';
    v_week_start := date_trunc('week', now() at time zone 'Asia/Jakarta') at time zone 'Asia/Jakarta';
    v_week_end := v_week_start + interval '7 days';

    if p_session_id is null then
        raise exception 'RANKED_SESSION_NOT_FOUND: Sesi kuis tidak ditemukan.'
            using errcode = 'P0002';
    end if;

    select q.*
      into v_session
      from public.quiz_sessions as q
     where q.id = p_session_id
       and q.user_id = v_user
     for update;

    if not found then
        raise exception 'RANKED_SESSION_NOT_FOUND: Sesi kuis tidak ditemukan atau bukan milikmu.'
            using errcode = 'P0002';
    end if;

    -- Klaim ulang sesi yang sudah selesai: tidak menambah XP maupun koin lagi.
    if v_session.completed_at is not null then
        v_today_after := public.ranked_xp_between(v_user, v_day_start, v_day_end);
        v_week_after := public.ranked_xp_between(v_user, v_week_start, v_week_end);
        v_saldo_koin := public.coin_balance_for(v_user);
        return jsonb_build_object(
            'xp_diberikan', 0,
            'total_xp_hari_ini', v_today_after,
            'batas_tercapai', v_today_after >= 1500,
            'total_xp_minggu_ini', v_week_after,
            'sudah_diklaim', true,
            'harian_sudah_diklaim', false,
            'koin_diberikan', 0,
            'saldo_koin', v_saldo_koin
        );
    end if;

    -- Sesi lebih dari 2 jam tidak boleh diklaim.
    if now() - v_session.started_at > interval '2 hours' then
        raise exception 'RANKED_SESSION_EXPIRED: Sesi kuis sudah lebih dari 2 jam sehingga tidak bisa diklaim.'
            using errcode = '22023';
    end if;

    if p_correct_count is null
       or p_correct_count < 0
       or p_correct_count > v_session.total_questions then
        raise exception 'RANKED_INVALID_COUNT: Jumlah jawaban benar harus di antara 0 dan %.', v_session.total_questions
            using errcode = '22023';
    end if;

    -- Waktu minimum: total_questions x 2 detik sejak started_at server.
    v_minimum := make_interval(secs => v_session.total_questions * 2);
    if now() - v_session.started_at < v_minimum then
        raise exception 'RANKED_TOO_FAST: Klaim terlalu cepat. Selesaikan kuis dengan tempo wajar.'
            using errcode = '22023';
    end if;

    -- Tantangan harian hanya memberi XP Peringkat sekali per tanggal
    -- Asia/Jakarta per level; percobaan ulang tetap boleh tanpa XP.
    if v_session.source = 'daily_challenge' then
        if exists (
            select 1
              from public.xp_events as e
             where e.user_id = v_user
               and e.source = 'daily_challenge'
               and e.level = v_session.level
               and e.created_at >= v_day_start
               and e.created_at < v_day_end
        ) then
            v_daily_already := true;
        end if;
    end if;

    -- Rumus XP Peringkat dihitung penuh di server; client tidak mengirim XP.
    -- bonus perfect +20 hanya untuk kuis tata bahasa dan kuis kanji.
    if not v_daily_already then
        if v_session.source = 'quiz' then
            v_base := p_correct_count * 10
                + case when p_correct_count = v_session.total_questions then 20 else 0 end;
        elsif v_session.source = 'kanji_quiz' then
            v_base := p_correct_count * 12
                + case when p_correct_count = v_session.total_questions then 20 else 0 end;
        else
            v_base := p_correct_count * 8;
        end if;
    end if;

    -- Batas harian 1500 XP Peringkat: bila klaim melebihi sisa, berikan sisanya.
    v_today_before := public.ranked_xp_between(v_user, v_day_start, v_day_end);
    v_remaining := greatest(0::bigint, 1500::bigint - v_today_before);
    v_award := least(v_base::bigint, v_remaining)::integer;

    update public.quiz_sessions
       set completed_at = now()
     where id = v_session.id
       and completed_at is null;

    if v_award > 0 then
        insert into public.xp_events (user_id, source, level, amount, idempotency_key)
        values (v_user, v_session.source, v_session.level, v_award, 'session:' || v_session.id::text)
        on conflict (user_id, idempotency_key) do nothing;

        get diagnostics v_inserted = row_count;
        if v_inserted = 0 then
            v_award := 0;
        end if;
    end if;

    -- Koin dihitung dari XP Peringkat yang BENAR-BENAR diberikan
    -- (setelah batas harian), bukan dari jumlah benar mentah.
    v_koin_diberikan := public.coin_for_xp(v_award::bigint);
    if v_koin_diberikan > 0 then
        insert into public.coin_ledger (user_id, delta, alasan, ref_key)
        values (v_user, v_koin_diberikan, v_session.source, 'session:' || v_session.id::text)
        on conflict (user_id, ref_key) do nothing;

        get diagnostics v_koin_inserted = row_count;
        if v_koin_inserted = 0 then
            v_koin_diberikan := 0;
        end if;
    end if;

    v_today_after := public.ranked_xp_between(v_user, v_day_start, v_day_end);
    v_week_after := public.ranked_xp_between(v_user, v_week_start, v_week_end);
    v_saldo_koin := public.coin_balance_for(v_user);

    return jsonb_build_object(
        'xp_diberikan', v_award,
        'total_xp_hari_ini', v_today_after,
        'batas_tercapai', v_today_after >= 1500,
        'total_xp_minggu_ini', v_week_after,
        'sudah_diklaim', false,
        'harian_sudah_diklaim', v_daily_already,
        'koin_diberikan', v_koin_diberikan,
        'saldo_koin', v_saldo_koin
    );
end;
$$;

comment on function public.award_quiz_xp(uuid, integer) is
    'Mengklaim XP Peringkat dan koin untuk sesi kuis milik pemanggil. Validasi sama dengan Tahap 4 (umur 2 jam, waktu minimum 2 detik/soal, rentang correct_count, rumus server, batas 1500/hari Asia/Jakarta, idempotensi session:<id>). Koin = floor(xp_diberikan / 10), ditulis ke coin_ledger dalam transaksi yang sama; klaim ulang tidak menambah koin.';

create or replace function public.award_material_xp(
    p_level text,
    p_bab integer
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_user uuid := auth.uid();
    v_key text;
    v_day_start timestamptz;
    v_day_end timestamptz;
    v_week_start timestamptz;
    v_week_end timestamptz;
    v_today_before bigint;
    v_today_after bigint;
    v_week_after bigint;
    v_today_claims integer;
    v_remaining bigint;
    v_award integer := 0;
    v_koin_diberikan integer := 0;
    v_koin_inserted integer := 0;
    v_saldo_koin bigint;
    v_already boolean := false;
    v_claim_limit boolean := false;
    v_inserted integer := 0;
begin
    if v_user is null then
        raise exception 'RANKED_AUTH_REQUIRED: Masuk dengan Google diperlukan untuk XP Peringkat.'
            using errcode = '42501';
    end if;

    -- Kunci advisory per pengguna: klaim materi bersamaan tetap berurutan.
    perform pg_advisory_xact_lock(hashtext(v_user::text));

    -- Validasi level dan rentang bab sesuai materi yang ada.
    if p_level is null or p_level not in ('n5', 'n4') then
        raise exception 'RANKED_INVALID_LEVEL: Level XP Peringkat harus n5 atau n4.'
            using errcode = '22023';
    end if;

    if p_bab is null
       or (p_level = 'n5' and (p_bab < 1 or p_bab > 25))
       or (p_level = 'n4' and (p_bab < 26 or p_bab > 50)) then
        raise exception 'RANKED_INVALID_CHAPTER: Bab harus 1-25 untuk n5 atau 26-50 untuk n4.'
            using errcode = '22023';
    end if;

    v_day_start := date_trunc('day', now() at time zone 'Asia/Jakarta') at time zone 'Asia/Jakarta';
    v_day_end := v_day_start + interval '1 day';
    v_week_start := date_trunc('week', now() at time zone 'Asia/Jakarta') at time zone 'Asia/Jakarta';
    v_week_end := v_week_start + interval '7 days';

    v_key := 'material:' || p_level || ':' || p_bab::text;

    if exists (
        select 1
          from public.xp_events as e
         where e.user_id = v_user
           and e.idempotency_key = v_key
    ) then
        -- Sudah pernah diklaim (termasuk sebelum reset progres lokal).
        v_already := true;
    else
        -- Maksimal 10 klaim materi ber-XP Peringkat per pengguna per hari
        -- agar semua bab tidak bisa dibuka sekaligus untuk memanen XP.
        select count(*)::integer
          into v_today_claims
          from public.xp_events as e
         where e.user_id = v_user
           and e.source = 'material_read'
           and e.created_at >= v_day_start
           and e.created_at < v_day_end;

        if v_today_claims >= 10 then
            v_claim_limit := true;
        else
            v_today_before := public.ranked_xp_between(v_user, v_day_start, v_day_end);
            v_remaining := greatest(0::bigint, 1500::bigint - v_today_before);
            v_award := least(15::bigint, v_remaining)::integer;

            if v_award > 0 then
                insert into public.xp_events (user_id, source, level, amount, idempotency_key)
                values (v_user, 'material_read', p_level, v_award, v_key)
                on conflict (user_id, idempotency_key) do nothing;

                get diagnostics v_inserted = row_count;
                if v_inserted = 0 then
                    v_award := 0;
                end if;
            end if;
        end if;
    end if;

    -- Koin dari XP Peringkat yang benar-benar diberikan (setelah batas harian).
    v_koin_diberikan := public.coin_for_xp(v_award::bigint);
    if v_koin_diberikan > 0 then
        insert into public.coin_ledger (user_id, delta, alasan, ref_key)
        values (v_user, v_koin_diberikan, 'material_read', v_key)
        on conflict (user_id, ref_key) do nothing;

        get diagnostics v_koin_inserted = row_count;
        if v_koin_inserted = 0 then
            v_koin_diberikan := 0;
        end if;
    end if;

    v_today_after := public.ranked_xp_between(v_user, v_day_start, v_day_end);
    v_week_after := public.ranked_xp_between(v_user, v_week_start, v_week_end);
    v_saldo_koin := public.coin_balance_for(v_user);

    return jsonb_build_object(
        'xp_diberikan', v_award,
        'total_xp_hari_ini', v_today_after,
        'batas_tercapai', v_today_after >= 1500,
        'total_xp_minggu_ini', v_week_after,
        'sudah_diklaim', v_already,
        'batas_materi_harian', v_claim_limit,
        'koin_diberikan', v_koin_diberikan,
        'saldo_koin', v_saldo_koin
    );
end;
$$;

comment on function public.award_material_xp(text, integer) is
    'Mengklaim XP Peringkat dan koin baca materi baru: tetap 15 XP, sekali per bab per level lewat material:<level>:<bab>, maksimal 10 klaim materi per hari, ikut batas harian 1500 XP Asia/Jakarta. Koin = floor(xp_diberikan / 10), ditulis ke coin_ledger dalam transaksi yang sama.';

-- ============================================================
-- 10. PERBARUI LEADERBOARD: FRAME + FOTO GOOGLE AMAN
-- ============================================================
-- Tipe kembalian berubah (menambah frame_item_id dan avatar_url),
-- jadi fungsi lama di-drop lebih dulu lalu dibuat ulang.
-- Kolom yang diekspos tetap minimal: tidak ada email/user_id.

drop function if exists public.get_weekly_leaderboard();
drop function if exists public.get_alltime_leaderboard();

create function public.get_weekly_leaderboard()
returns table (
    peringkat bigint,
    username text,
    avatar_id text,
    frame_item_id text,
    avatar_url text,
    tier text,
    total_xp_minggu_ini bigint
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
    v_user uuid := auth.uid();
    v_week_start timestamptz;
    v_week_end timestamptz;
begin
    if v_user is null then
        raise exception 'RANKED_AUTH_REQUIRED: Masuk dengan Google diperlukan untuk melihat leaderboard.'
            using errcode = '42501';
    end if;

    -- Minggu dimulai Senin 00:00 Asia/Jakarta; reset otomatis karena query berbasis rentang.
    v_week_start := date_trunc('week', now() at time zone 'Asia/Jakarta') at time zone 'Asia/Jakarta';
    v_week_end := v_week_start + interval '7 days';

    return query
    with totals as (
        select e.user_id,
               sum(e.amount)::bigint as total_xp,
               max(e.created_at) as reached_at
          from public.xp_events as e
         where e.created_at >= v_week_start
           and e.created_at < v_week_end
         group by e.user_id
        having sum(e.amount) > 0
    ),
    ranked as (
        select t.user_id,
               p.username,
               p.avatar_id,
               t.total_xp,
               row_number() over (
                   order by t.total_xp desc, t.reached_at asc, p.username asc
               ) as peringkat
          from totals as t
          join public.profiles as p on p.id = t.user_id
         where p.username is not null
    )
    select r.peringkat,
           r.username,
           r.avatar_id,
           ue.frame_item_id,
           public.ranked_google_avatar_url(r.user_id) as avatar_url,
           -- Tier selalu dari total XP Peringkat seumur hidup, bukan XP mingguan.
           public.rank_tier_for_xp((
               select coalesce(sum(e2.amount), 0)::bigint
                 from public.xp_events as e2
                where e2.user_id = r.user_id
           )) as tier,
           r.total_xp as total_xp_minggu_ini
      from ranked as r
      left join public.user_equipment as ue on ue.user_id = r.user_id
     where r.peringkat <= 50
     order by r.peringkat;
end;
$$;

comment on function public.get_weekly_leaderboard() is
    'Top 50 XP Peringkat minggu berjalan (mulai Senin 00:00 Asia/Jakarta) beserta frame_item_id dari user_equipment dan avatar_url Google aman (hanya jika show_google_avatar aktif). Hanya username, avatar_id, frame, avatar_url, tier, dan total XP.';

create function public.get_alltime_leaderboard()
returns table (
    peringkat bigint,
    username text,
    avatar_id text,
    frame_item_id text,
    avatar_url text,
    tier text,
    total_xp_sepanjang_waktu bigint
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
    v_user uuid := auth.uid();
begin
    if v_user is null then
        raise exception 'RANKED_AUTH_REQUIRED: Masuk dengan Google diperlukan untuk melihat leaderboard.'
            using errcode = '42501';
    end if;

    return query
    with totals as (
        select e.user_id,
               sum(e.amount)::bigint as total_xp,
               max(e.created_at) as reached_at
          from public.xp_events as e
         group by e.user_id
        having sum(e.amount) > 0
    ),
    ranked as (
        select t.user_id,
               p.username,
               p.avatar_id,
               t.total_xp,
               row_number() over (
                   order by t.total_xp desc, t.reached_at asc, p.username asc
               ) as peringkat
          from totals as t
          join public.profiles as p on p.id = t.user_id
         where p.username is not null
    )
    select r.peringkat,
           r.username,
           r.avatar_id,
           ue.frame_item_id,
           public.ranked_google_avatar_url(r.user_id) as avatar_url,
           public.rank_tier_for_xp(r.total_xp) as tier,
           r.total_xp as total_xp_sepanjang_waktu
      from ranked as r
      left join public.user_equipment as ue on ue.user_id = r.user_id
     where r.peringkat <= 50
     order by r.peringkat;
end;
$$;

comment on function public.get_alltime_leaderboard() is
    'Top 50 XP Peringkat seumur hidup beserta frame_item_id dari user_equipment dan avatar_url Google aman (hanya jika show_google_avatar aktif).';

-- ============================================================
-- 11. HAK EKSEKUSI FUNGSI
-- - Helper internal: tidak boleh dipanggil client.
-- - RPC publik: hanya authenticated; PUBLIC dan anon dicabut.
-- ============================================================

revoke all on function public.coin_for_xp(bigint) from public, anon, authenticated;
revoke all on function public.coin_balance_for(uuid) from public, anon, authenticated;
revoke all on function public.ranked_google_avatar_url(uuid) from public, anon, authenticated;

revoke all on function public.get_my_coin_balance() from public, anon, authenticated;
revoke all on function public.buy_item(text) from public, anon, authenticated;
revoke all on function public.get_my_shop() from public, anon, authenticated;
revoke all on function public.use_streak_freeze(date) from public, anon, authenticated;
revoke all on function public.equip_item(text) from public, anon, authenticated;
revoke all on function public.unequip_item(text) from public, anon, authenticated;
revoke all on function public.award_quiz_xp(uuid, integer) from public, anon, authenticated;
revoke all on function public.award_material_xp(text, integer) from public, anon, authenticated;
revoke all on function public.get_weekly_leaderboard() from public, anon, authenticated;
revoke all on function public.get_alltime_leaderboard() from public, anon, authenticated;

grant execute on function public.get_my_coin_balance() to authenticated;
grant execute on function public.buy_item(text) to authenticated;
grant execute on function public.get_my_shop() to authenticated;
grant execute on function public.use_streak_freeze(date) to authenticated;
grant execute on function public.equip_item(text) to authenticated;
grant execute on function public.unequip_item(text) to authenticated;
grant execute on function public.award_quiz_xp(uuid, integer) to authenticated;
grant execute on function public.award_material_xp(text, integer) to authenticated;
grant execute on function public.get_weekly_leaderboard() to authenticated;
grant execute on function public.get_alltime_leaderboard() to authenticated;
