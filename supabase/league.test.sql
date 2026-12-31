-- ============================================================
-- TES LIGA MINGGUAN (Tahap 5)
-- Jalankan di project Supabase KHUSUS UJI setelah urutan:
--   supabase/schema.sql
--   supabase/progress.sql
--   supabase/ranked-xp.sql
--   supabase/economy.sql
--   supabase/league.sql
--
-- Seluruh file berjalan dalam satu transaksi dan diakhiri ROLLBACK,
-- jadi data uji tidak tersimpan. Jika ada tes gagal, blok terakhir
-- melempar exception sehingga transaksi tidak pernah di-commit.
-- Catatan: tes RPC publik memakai minggu berjalan dan mengasumsikan
-- project uji tidak berisi peserta lain pada minggu tersebut (dijaga
-- dengan pemeriksaan awal yang gagal jelas bila ada peserta asing).
-- Uji balapan dua sesi bersamaan tidak bisa dijalankan di dalam satu
-- transaksi SQL Editor; file ini menguji idempotensi berurutan, kunci
-- advisory di league_sync, dan unique constraint hadiah. Uji balapan
-- manual dijelaskan di README.
-- ============================================================

begin;

create temporary table league_test_results (
    seq integer generated always as identity primary key,
    nama text not null,
    ok boolean not null,
    detail text not null default ''
) on commit drop;

create temporary table league_test_users (
    seq integer primary key,
    id uuid not null unique,
    username text not null unique
) on commit drop;

create function pg_temp.t_ok(p_nama text, p_ok boolean, p_detail text default '')
returns void
language sql
volatile
as $$
    insert into pg_temp.league_test_results (nama, ok, detail)
    values (p_nama, coalesce(p_ok, false), coalesce(p_detail, ''))
$$;

insert into pg_temp.league_test_users (seq, id, username)
select g,
       ('00000000-0000-4000-8000-' || lpad(g::text, 12, '0'))::uuid,
       'ligatest' || lpad(g::text, 2, '0')
  from generate_series(1, 31) as g;

-- Pengguna auth untuk 31 akun uji.
insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at,
    confirmation_token, email_change, email_change_token_new, recovery_token
)
select '00000000-0000-0000-0000-000000000000'::uuid,
       u.id,
       'authenticated',
       'authenticated',
       u.username || '@league.test',
       '',
       timestamptz '2098-12-01 00:00:00+00',
       '{}'::jsonb,
       '{}'::jsonb,
       timestamptz '2098-12-01 00:00:00+00',
       timestamptz '2098-12-01 00:00:00+00',
       '', '', '', ''
  from pg_temp.league_test_users as u
on conflict (id) do nothing;

insert into public.profiles (id, username, avatar_id, show_google_avatar, created_at)
select u.id, u.username, 'default', false, timestamptz '2098-12-01 00:00:00+00'
  from pg_temp.league_test_users as u
on conflict (id) do nothing;

-- ============================================================
-- 1. TIER AWAL: PENGGUNA LAMA (Tahap 4) vs PENGGUNA BARU
-- ============================================================
do $$
declare
    v_old uuid := '00000000-0000-4000-8000-000000000001';
    v_new uuid := '00000000-0000-4000-8000-000000000002';
    v_tier text;
begin
    update public.league_state
       set activated_at = timestamptz '2097-12-31 17:00:00+00',
           activated_week_start = public.league_week_start(timestamptz '2097-12-31 17:00:00+00')
     where id = 1;

    perform pg_temp.t_ok(
        '01 trigger profil baru membuat league_profiles Perunggu',
        exists (
            select 1 from public.league_profiles lp
             where lp.user_id = '00000000-0000-4000-8000-000000000003'
               and lp.tier = 'Perunggu'
        ),
        'tier pengguna baru'
    );

    update public.profiles
       set created_at = timestamptz '2097-12-01 00:00:00+00'
     where id = v_old;
    delete from public.league_profiles where user_id = v_old;
    insert into public.xp_events (user_id, source, level, amount, idempotency_key, created_at)
    values (v_old, 'material_read', 'n5', 600, 'lifetime-old-600', timestamptz '2097-12-15 00:00:00+00')
    on conflict (user_id, idempotency_key) do nothing;

    v_tier := public.league_ensure_profile(v_old);
    perform pg_temp.t_ok(
        '02 pengguna lama tanpa baris liga memakai tier Tahap 4 (600 XP = Perak)',
        v_tier = 'Perak'
        and exists (select 1 from public.league_profiles where user_id = v_old and tier = 'Perak'),
        'tier=' || coalesce(v_tier, 'NULL')
    );

    update public.profiles
       set created_at = timestamptz '2098-06-01 00:00:00+00'
     where id = v_new;
    delete from public.league_profiles where user_id = v_new;
    insert into public.xp_events (user_id, source, level, amount, idempotency_key, created_at)
    values (v_new, 'material_read', 'n5', 25000, 'lifetime-new-25000', timestamptz '2098-07-01 00:00:00+00')
    on conflict (user_id, idempotency_key) do nothing;

    v_tier := public.league_ensure_profile(v_new);
    perform pg_temp.t_ok(
        '03 pengguna baru sesudah aktivasi tetap Perunggu meski XP seumur hidup besar',
        v_tier = 'Perunggu'
        and exists (select 1 from public.league_profiles where user_id = v_new and tier = 'Perunggu'),
        'tier=' || coalesce(v_tier, 'NULL')
    );
end $$;

-- ============================================================
-- 2. SATU PAPAN: N = 0,1,2,3,4,5,6,7,10,30,31
-- ============================================================
do $$
declare
    v_ns integer[] := array[0, 1, 2, 3, 4, 5, 6, 7, 10, 30, 31];
    v_idx integer := 0;
    v_n integer;
    v_week date;
    v_week_ts timestamptz;
    v_now_ts timestamptz;
    v_k integer;
    v_results integer;
    v_naik integer;
    v_turun integer;
    v_ledger integer;
    v_hadiah_sum bigint;
    v_week_ok integer;
    v_bad integer;
begin
    foreach v_n in array v_ns loop
        v_week := date '2099-01-05' + (v_idx * 7);
        v_week_ts := v_week::timestamp at time zone 'Asia/Jakarta';
        v_now_ts := v_week_ts + interval '8 days';
        v_k := least(3, v_n / 2);

        update public.league_profiles
           set tier = 'Perak', updated_at = now()
         where user_id in (select id from pg_temp.league_test_users);

        if v_n > 0 then
            insert into public.xp_events (user_id, source, level, amount, idempotency_key, created_at)
            select u.id,
                   'quiz',
                   'n5',
                   100 + (v_n - u.seq),
                   'ntest:' || v_week::text || ':' || u.seq::text,
                   v_week_ts + interval '2 hours'
              from pg_temp.league_test_users as u
             where u.seq <= v_n
            on conflict (user_id, idempotency_key) do nothing;
        end if;

        perform public.league_process_week(v_week, v_now_ts);

        select count(*),
               count(*) filter (where r.hasil = 'naik'),
               count(*) filter (where r.hasil = 'turun')
          into v_results, v_naik, v_turun
          from public.league_results as r
         where r.week_start = v_week;

        select count(*)
          into v_ledger
          from public.coin_ledger as c
         where c.ref_key = 'league_reward:' || v_week::text;

        select coalesce(sum(c.delta), 0)::bigint
          into v_hadiah_sum
          from public.coin_ledger as c
         where c.ref_key = 'league_reward:' || v_week::text;

        select count(*)
          into v_week_ok
          from public.league_weeks as w
         where w.week_start = v_week
           and w.participant_count = v_n
           and w.processed_at is not null;

        perform pg_temp.t_ok(
            format('04 N=%s peserta, hasil, dan jatah naik/turun', v_n),
            v_results = v_n
            and v_naik = v_k
            and v_turun = v_k
            and v_week_ok = 1,
            format('hasil=%s naik=%s turun=%s k=%s minggu_ok=%s',
                   v_results, v_naik, v_turun, v_k, v_week_ok)
        );

        if v_n >= 2 then
            select count(*)
              into v_bad
              from public.league_results as r
             where r.week_start = v_week
               and (
                   (r.peringkat <= v_k and (r.hasil <> 'naik' or r.tier_sesudah <> 'Emas'))
                   or (r.peringkat > v_n - v_k and (r.hasil <> 'turun' or r.tier_sesudah <> 'Perunggu'))
               );
            perform pg_temp.t_ok(
                format('05 N=%s urutan zone naik/turun sesuai', v_n),
                v_bad = 0,
                format('baris_salah=%s', v_bad)
            );
        else
            perform pg_temp.t_ok(
                format('05 N=%s tanpa perubahan tier', v_n),
                not exists (
                    select 1 from public.league_results as r
                     where r.week_start = v_week
                       and (r.hasil <> 'tetap' or r.tier_sesudah <> 'Perak' or r.tier_sebelum <> 'Perak')
                ),
                'k=' || v_k::text
            );
        end if;

        if v_n >= 4 then
            select count(*)
              into v_bad
              from public.league_results as r
             where r.week_start = v_week
               and r.peringkat <= 3
               and r.hadiah_koin <> case r.peringkat
                   when 1 then 100
                   when 2 then 60
                   when 3 then 40
               end;
            perform pg_temp.t_ok(
                format('06 N=%s hadiah koin 100/60/40 untuk peringkat 1-3', v_n),
                v_ledger = 3 and v_hadiah_sum = 200 and v_bad = 0,
                format('ledger=%s total=%s baris_salah=%s', v_ledger, v_hadiah_sum, v_bad)
            );
        else
            perform pg_temp.t_ok(
                format('06 N=%s tanpa hadiah koin', v_n),
                v_ledger = 0 and v_hadiah_sum = 0
                and not exists (
                    select 1 from public.league_results as r
                     where r.week_start = v_week and r.hadiah_koin <> 0
                ),
                format('ledger=%s total=%s', v_ledger, v_hadiah_sum)
            );
        end if;

        v_idx := v_idx + 1;
    end loop;
end $$;

-- ============================================================
-- 3. BATAS TIER, XP < 100, ZONA EFEKTIF, HADIAH, IDEMPOTENSI
-- ============================================================
do $$
declare
    v_week date := date '2099-05-04';
    v_week_ts timestamptz := date '2099-05-04'::timestamp at time zone 'Asia/Jakarta';
    v_now_ts timestamptz := (date '2099-05-04'::timestamp at time zone 'Asia/Jakarta') + interval '8 days';
    v_u1 uuid := '00000000-0000-4000-8000-000000000001';
    v_u2 uuid := '00000000-0000-4000-8000-000000000002';
    v_u3 uuid := '00000000-0000-4000-8000-000000000003';
    v_u4 uuid := '00000000-0000-4000-8000-000000000004';
    v_u5 uuid := '00000000-0000-4000-8000-000000000005';
    v_u6 uuid := '00000000-0000-4000-8000-000000000006';
    v_processed timestamptz;
    v_res_count integer;
    v_ledger_count integer;
    v_hist_count integer;
    v_after_processed timestamptz;
    v_after_res integer;
    v_after_ledger integer;
    v_after_hist integer;
begin
    update public.league_profiles
       set tier = 'Perak', updated_at = now()
     where user_id in (select id from pg_temp.league_test_users);
    update public.league_profiles set tier = 'Berlian' where user_id = v_u1;
    update public.league_profiles set tier = 'Perunggu' where user_id = v_u4;

    insert into public.xp_events (user_id, source, level, amount, idempotency_key, created_at)
    select u.id,
           'quiz',
           'n5',
           106 - u.seq,
           'captest:' || u.seq::text,
           v_week_ts + interval '2 hours'
      from pg_temp.league_test_users as u
     where u.seq between 1 and 5
    on conflict (user_id, idempotency_key) do nothing;

    -- 99 XP: tidak boleh menjadi peserta.
    insert into public.xp_events (user_id, source, level, amount, idempotency_key, created_at)
    values (v_u6, 'quiz', 'n5', 99, 'captest:6', v_week_ts + interval '2 hours')
    on conflict (user_id, idempotency_key) do nothing;

    perform public.league_process_week(v_week, v_now_ts);

    perform pg_temp.t_ok(
        '07 Berlian di zona naik tetap Berlian; jatah tidak menggeser peringkat 3',
        exists (
            select 1 from public.league_results r
             where r.week_start = v_week and r.user_id = v_u1
               and r.peringkat = 1 and r.hasil = 'tetap'
               and r.tier_sebelum = 'Berlian' and r.tier_sesudah = 'Berlian'
        )
        and exists (
            select 1 from public.league_results r
             where r.week_start = v_week and r.user_id = v_u2
               and r.peringkat = 2 and r.hasil = 'naik'
               and r.tier_sebelum = 'Perak' and r.tier_sesudah = 'Emas'
        )
        and exists (
            select 1 from public.league_results r
             where r.week_start = v_week and r.user_id = v_u3
               and r.peringkat = 3 and r.hasil = 'tetap'
               and r.tier_sebelum = 'Perak' and r.tier_sesudah = 'Perak'
        ),
        'Berlian tidak naik dan peringkat 3 tetap'
    );

    perform pg_temp.t_ok(
        '08 Perunggu di zona turun tetap Perunggu; peringkat 5 turun',
        exists (
            select 1 from public.league_results r
             where r.week_start = v_week and r.user_id = v_u4
               and r.peringkat = 4 and r.hasil = 'tetap'
               and r.tier_sebelum = 'Perunggu' and r.tier_sesudah = 'Perunggu'
        )
        and exists (
            select 1 from public.league_results r
             where r.week_start = v_week and r.user_id = v_u5
               and r.peringkat = 5 and r.hasil = 'turun'
               and r.tier_sebelum = 'Perak' and r.tier_sesudah = 'Perunggu'
        ),
        'Perunggu tidak turun dan peringkat 5 turun'
    );

    perform pg_temp.t_ok(
        '09 zona efektif Berlian/Perunggu memakai teks bertahan tanpa panah',
        public.league_zone_for(1, 5, 'Berlian') = 'bertahan_berlian'
        and public.league_zone_for(2, 5, 'Perak') = 'naik'
        and public.league_zone_for(3, 5, 'Perak') = ''
        and public.league_zone_for(4, 5, 'Perunggu') = 'bertahan_perunggu'
        and public.league_zone_for(5, 5, 'Perak') = 'turun',
        'zone 1..5'
    );

    perform pg_temp.t_ok(
        '10 riwayat tier hanya mencatat perubahan nyata',
        (select count(*) from public.league_tier_history where week_start = v_week) = 2
        and exists (
            select 1 from public.league_tier_history h
             where h.week_start = v_week and h.user_id = v_u2 and h.hasil = 'naik'
        )
        and exists (
            select 1 from public.league_tier_history h
             where h.week_start = v_week and h.user_id = v_u5 and h.hasil = 'turun'
        )
        and not exists (
            select 1 from public.league_tier_history h
             where h.week_start = v_week and h.user_id in (v_u1, v_u3, v_u4)
        ),
        'riwayat 2 baris'
    );

    perform pg_temp.t_ok(
        '11 XP 99 tidak masuk peserta, tidak punya hasil, tier tidak berubah',
        not exists (
            select 1 from public.league_entries en
             where en.week_start = v_week and en.user_id = v_u6
        )
        and not exists (
            select 1 from public.league_results r
             where r.week_start = v_week and r.user_id = v_u6
        )
        and (select tier from public.league_profiles where user_id = v_u6) = 'Perak',
        'XP 99'
    );

    perform pg_temp.t_ok(
        '12 hadiah tetap diberikan ke peringkat 1-3 saat N=5',
        (select count(*) from public.coin_ledger where ref_key = 'league_reward:' || v_week::text) = 3
        and (select coalesce(sum(delta), 0) from public.coin_ledger where ref_key = 'league_reward:' || v_week::text) = 200
        and (select hadiah_koin from public.league_results where week_start = v_week and user_id = v_u1) = 100
        and (select hadiah_koin from public.league_results where week_start = v_week and user_id = v_u2) = 60
        and (select hadiah_koin from public.league_results where week_start = v_week and user_id = v_u3) = 40,
        'hadiah N=5'
    );

    select w.processed_at into v_processed
      from public.league_weeks w where w.week_start = v_week;
    select count(*) into v_res_count from public.league_results where week_start = v_week;
    select count(*) into v_ledger_count from public.coin_ledger where ref_key = 'league_reward:' || v_week::text;
    select count(*) into v_hist_count from public.league_tier_history where week_start = v_week;

    -- Panggilan ulang tidak boleh memproseshadiah/hasil dua kali.
    perform public.league_process_week(v_week, v_now_ts + interval '1 hour');

    select w.processed_at into v_after_processed
      from public.league_weeks w where w.week_start = v_week;
    select count(*) into v_after_res from public.league_results where week_start = v_week;
    select count(*) into v_after_ledger from public.coin_ledger where ref_key = 'league_reward:' || v_week::text;
    select count(*) into v_after_hist from public.league_tier_history where week_start = v_week;

    perform pg_temp.t_ok(
        '13 panggilan ulang minggu yang sudah diproses tidak menduplikasi hasil/hadiah',
        v_processed = v_after_processed
        and v_res_count = v_after_res
        and v_ledger_count = v_after_ledger
        and v_hist_count = v_after_hist,
        format('processed %s->%s hasil %s->%s ledger %s->%s hist %s->%s',
               v_processed, v_after_processed, v_res_count, v_after_res,
               v_ledger_count, v_after_ledger, v_hist_count, v_after_hist)
    );
end $$;

-- ============================================================
-- 3B. BATAS TIER ARAH LAIN, TANPA USERNAME, TIE-BREAK USERNAME
-- ============================================================
do $$
declare
    v_week date := date '2099-06-01';
    v_week_ts timestamptz := date '2099-06-01'::timestamp at time zone 'Asia/Jakarta';
    v_now_ts timestamptz := (date '2099-06-01'::timestamp at time zone 'Asia/Jakarta') + interval '8 days';
    v_clean_week date := date '2099-06-08';
    v_clean_ts timestamptz := date '2099-06-08'::timestamp at time zone 'Asia/Jakarta';
    v_clean_now timestamptz := (date '2099-06-08'::timestamp at time zone 'Asia/Jakarta') + interval '8 days';
    v_tie_week date := date '2099-06-15';
    v_tie_ts timestamptz := date '2099-06-15'::timestamp at time zone 'Asia/Jakarta';
    v_tie_now timestamptz := (date '2099-06-15'::timestamp at time zone 'Asia/Jakarta') + interval '8 days';
    v_u1 uuid := '00000000-0000-4000-8000-000000000001';
    v_u2 uuid := '00000000-0000-4000-8000-000000000002';
    v_u3 uuid := '00000000-0000-4000-8000-000000000003';
    v_u4 uuid := '00000000-0000-4000-8000-000000000004';
    v_u6 uuid := '00000000-0000-4000-8000-000000000006';
begin
    -- N=4, k=2: Perunggu di zona naik harus naik; Berlian di zona turun
    -- harus turun; Emas naik ke Safir; Perak turun ke Perunggu.
    update public.league_profiles
       set tier = 'Perak', updated_at = now()
     where user_id in (select id from pg_temp.league_test_users);
    update public.league_profiles set tier = 'Perunggu' where user_id = v_u1;
    update public.league_profiles set tier = 'Emas' where user_id = v_u2;
    update public.league_profiles set tier = 'Berlian' where user_id = v_u3;
    update public.league_profiles set tier = 'Perak' where user_id = v_u4;

    insert into public.xp_events (user_id, source, level, amount, idempotency_key, created_at)
    values
        (v_u1, 'quiz', 'n5', 104, 'cap-updown:1', v_week_ts + interval '2 hours'),
        (v_u2, 'quiz', 'n5', 103, 'cap-updown:2', v_week_ts + interval '2 hours'),
        (v_u3, 'quiz', 'n5', 102, 'cap-updown:3', v_week_ts + interval '2 hours'),
        (v_u4, 'quiz', 'n5', 101, 'cap-updown:4', v_week_ts + interval '2 hours')
    on conflict (user_id, idempotency_key) do nothing;

    perform public.league_process_week(v_week, v_now_ts);

    perform pg_temp.t_ok(
        '13a Perunggu di zona naik naik ke Perak; Berlian di zona turun turun ke Safir; Emas/Perak naik/turun normal',
        exists (
            select 1 from public.league_results r
             where r.week_start = v_week and r.user_id = v_u1
               and r.peringkat = 1 and r.hasil = 'naik'
               and r.tier_sebelum = 'Perunggu' and r.tier_sesudah = 'Perak'
        )
        and exists (
            select 1 from public.league_results r
             where r.week_start = v_week and r.user_id = v_u2
               and r.peringkat = 2 and r.hasil = 'naik'
               and r.tier_sebelum = 'Emas' and r.tier_sesudah = 'Safir'
        )
        and exists (
            select 1 from public.league_results r
             where r.week_start = v_week and r.user_id = v_u3
               and r.peringkat = 3 and r.hasil = 'turun'
               and r.tier_sebelum = 'Berlian' and r.tier_sesudah = 'Safir'
        )
        and exists (
            select 1 from public.league_results r
             where r.week_start = v_week and r.user_id = v_u4
               and r.peringkat = 4 and r.hasil = 'turun'
               and r.tier_sebelum = 'Perak' and r.tier_sesudah = 'Perunggu'
        )
        and (select count(*) from public.league_tier_history where week_start = v_week) = 4,
        'batas tier dua arah'
    );

    -- Pengguna tanpa baris profil (tanpa username) tidak ikut walau XP >= 100.
    delete from public.profiles where id = v_u6;
    delete from public.league_profiles where user_id = v_u6;
    insert into public.xp_events (user_id, source, level, amount, idempotency_key, created_at)
    values (v_u6, 'quiz', 'n5', 150, 'noprofile:6', v_clean_ts + interval '2 hours')
    on conflict (user_id, idempotency_key) do nothing;

    perform public.league_process_week(v_clean_week, v_clean_now);

    perform pg_temp.t_ok(
        '13b pengguna tanpa username (tanpa profil) dengan 150 XP tidak masuk peserta dan tier tidak dibuat',
        not exists (
            select 1 from public.league_entries en
             where en.week_start = v_clean_week and en.user_id = v_u6
        )
        and not exists (
            select 1 from public.league_results r
             where r.week_start = v_clean_week and r.user_id = v_u6
        )
        and not exists (
            select 1 from public.league_profiles lp where lp.user_id = v_u6
        )
        and (select participant_count from public.league_weeks where week_start = v_clean_week) = 0,
        'tanpa username / tanpa profil'
    );

    -- Tie-break username saat XP dan waktu mencapainya sama persis.
    update public.league_profiles
       set tier = 'Perak', updated_at = now()
     where user_id in (v_u1, v_u2);
    insert into public.xp_events (user_id, source, level, amount, idempotency_key, created_at)
    values
        (v_u1, 'quiz', 'n5', 120, 'tiebreak:1', v_tie_ts + interval '2 hours'),
        (v_u2, 'quiz', 'n5', 120, 'tiebreak:2', v_tie_ts + interval '2 hours')
    on conflict (user_id, idempotency_key) do nothing;

    perform public.league_process_week(v_tie_week, v_tie_now);

    perform pg_temp.t_ok(
        '13c tie-break username menaik saat XP dan reached_at sama (ligatest01 sebelum ligatest02)',
        (select peringkat from public.league_results
          where week_start = v_tie_week and user_id = v_u1) = 1
        and (select peringkat from public.league_results
              where week_start = v_tie_week and user_id = v_u2) = 2
        and (select hasil from public.league_results
              where week_start = v_tie_week and user_id = v_u1) = 'naik'
        and (select hasil from public.league_results
              where week_start = v_tie_week and user_id = v_u2) = 'turun',
        'tie-break username'
    );
end $$;

-- ============================================================
-- 4. ROLLOVER: MINGGU TERLEWAT DIPROSES BERURUTAN & SEKALI
-- ============================================================
do $$
declare
    v_a date := date '2100-01-04';
    v_b date := date '2100-01-11';
    v_c date := date '2100-01-18';
    v_d date := date '2100-01-25';
    v_e date := date '2100-02-01';
    v_a_ts timestamptz := date '2100-01-04'::timestamp at time zone 'Asia/Jakarta';
    v_c_ts timestamptz := date '2100-01-18'::timestamp at time zone 'Asia/Jakarta';
    v_d_ts timestamptz := date '2100-01-25'::timestamp at time zone 'Asia/Jakarta';
    v_p_now timestamptz := (date '2100-01-25'::timestamp at time zone 'Asia/Jakarta') + interval '3 days 5 hours';
    v_p_now_e timestamptz := (date '2100-02-01'::timestamp at time zone 'Asia/Jakarta') + interval '3 days 5 hours';
    v_u1 uuid := '00000000-0000-4000-8000-000000000001';
    v_u2 uuid := '00000000-0000-4000-8000-000000000002';
    v_u3 uuid := '00000000-0000-4000-8000-000000000003';
    v_u4 uuid := '00000000-0000-4000-8000-000000000004';
    v_u5 uuid := '00000000-0000-4000-8000-000000000005';
    v_proc_a timestamptz;
    v_proc_b timestamptz;
    v_proc_c timestamptz;
    v_proc_d_before timestamptz;
    v_coin_before integer;
    v_res_before integer;
    v_coin_after integer;
    v_res_after integer;
    v_proc_a2 timestamptz;
    v_proc_b2 timestamptz;
    v_proc_c2 timestamptz;
begin
    update public.league_state
       set activated_at = timestamptz '2100-01-03 17:00:00+00',
           activated_week_start = v_a
     where id = 1;

    update public.league_profiles
       set tier = 'Perak', updated_at = now()
     where user_id in (select id from pg_temp.league_test_users);

    insert into public.xp_events (user_id, source, level, amount, idempotency_key, created_at)
    select u.id, 'quiz', 'n5', 131 - u.seq, 'roll:a:' || u.seq::text, v_a_ts + interval '2 hours'
      from pg_temp.league_test_users as u
     where u.seq between 1 and 4
    on conflict (user_id, idempotency_key) do nothing;

    insert into public.xp_events (user_id, source, level, amount, idempotency_key, created_at)
    select u.id, 'quiz', 'n5', 131 - u.seq, 'roll:c:' || u.seq::text, v_c_ts + interval '2 hours'
      from pg_temp.league_test_users as u
     where u.seq between 1 and 4
    on conflict (user_id, idempotency_key) do nothing;

    insert into public.xp_events (user_id, source, level, amount, idempotency_key, created_at)
    values (v_u5, 'quiz', 'n5', 120, 'roll:d:5', v_d_ts + interval '2 hours')
    on conflict (user_id, idempotency_key) do nothing;

    -- Simulasikan rollover ke minggu D: A, B, C diproses berurutan.
    perform public.league_sync(v_p_now);

    select w.processed_at into v_proc_a from public.league_weeks w where w.week_start = v_a;
    select w.processed_at into v_proc_b from public.league_weeks w where w.week_start = v_b;
    select w.processed_at into v_proc_c from public.league_weeks w where w.week_start = v_c;
    select w.processed_at into v_proc_d_before from public.league_weeks w where w.week_start = v_d;

    perform pg_temp.t_ok(
        '14 league_sync memproses semua minggu terlewat berurutan (A, B kosong, C)',
        v_proc_a is not null and v_proc_b is not null and v_proc_c is not null
        and (select participant_count from public.league_weeks where week_start = v_b) = 0
        and not exists (select 1 from public.league_results where week_start = v_b)
        and (select count(*) from public.league_results where week_start = v_a) = 4
        and (select count(*) from public.league_results where week_start = v_c) = 4,
        'processed A/B/C dan hasil'
    );

    perform pg_temp.t_ok(
        '15 tier naik berurutan lintas minggu: Perak -> Emas -> Safir; minggu kosong tidak mengubah',
        (select tier from public.league_profiles where user_id = v_u1) = 'Safir'
        and (select tier from public.league_profiles where user_id = v_u2) = 'Safir'
        and (select tier from public.league_profiles where user_id = v_u3) = 'Perunggu'
        and (select tier from public.league_profiles where user_id = v_u4) = 'Perunggu',
        'tier setelah A dan C'
    );

    perform pg_temp.t_ok(
        '16 minggu berjalan D belum diproses, entri peserta D sudah dibuat',
        v_proc_d_before is null
        and exists (
            select 1 from public.league_entries en
             where en.week_start = v_d and en.user_id = v_u5
        )
        and not exists (
            select 1 from public.league_results r where r.week_start = v_d
        ),
        'D belum diproses'
    );

    perform pg_temp.t_ok(
        '17 hadiah tiap minggu tersimpan terpisah dan tidak dobel',
        (select count(*) from public.coin_ledger
          where ref_key in ('league_reward:' || v_a::text, 'league_reward:' || v_c::text)) = 6
        and (select coalesce(sum(delta), 0) from public.coin_ledger
              where ref_key = 'league_reward:' || v_a::text) = 200
        and (select coalesce(sum(delta), 0) from public.coin_ledger
              where ref_key = 'league_reward:' || v_c::text) = 200
        and (select count(*) from public.coin_ledger
              where user_id = v_u1
                and ref_key in ('league_reward:' || v_a::text, 'league_reward:' || v_c::text)) = 2,
        'hadiah A dan C'
    );

    select count(*) into v_res_before from public.league_results where week_start in (v_a, v_b, v_c);
    select count(*) into v_coin_before from public.coin_ledger
     where ref_key in ('league_reward:' || v_a::text, 'league_reward:' || v_c::text);

    perform public.league_sync(v_p_now);

    select w.processed_at into v_proc_a2 from public.league_weeks w where w.week_start = v_a;
    select w.processed_at into v_proc_b2 from public.league_weeks w where w.week_start = v_b;
    select w.processed_at into v_proc_c2 from public.league_weeks w where w.week_start = v_c;
    select count(*) into v_res_after from public.league_results where week_start in (v_a, v_b, v_c);
    select count(*) into v_coin_after from public.coin_ledger
     where ref_key in ('league_reward:' || v_a::text, 'league_reward:' || v_c::text);

    perform pg_temp.t_ok(
        '18 league_sync ulang pada minggu yang sama idempoten (tanpa proses/hadiah dobel)',
        v_proc_a = v_proc_a2 and v_proc_b = v_proc_b2 and v_proc_c = v_proc_c2
        and v_res_before = v_res_after and v_coin_before = v_coin_after,
        format('hasil %s->%s ledger %s->%s', v_res_before, v_res_after, v_coin_before, v_coin_after)
    );

    -- Rollover berikutnya (E): D kini diproses, peserta tunggal tidak naik/turun.
    perform public.league_sync(v_p_now_e);

    perform pg_temp.t_ok(
        '19 rollover berikutnya memproses D (N=1 -> tetap, tanpa hadiah)',
        exists (
            select 1 from public.league_results r
             where r.week_start = v_d and r.user_id = v_u5
               and r.peringkat = 1 and r.hasil = 'tetap'
               and r.tier_sesudah = 'Perak' and r.hadiah_koin = 0
        )
        and (select processed_at from public.league_weeks where week_start = v_d) is not null
        and (select processed_at from public.league_weeks where week_start = v_e) is null,
        'D diproses di E'
    );
end $$;

-- ============================================================
-- 5. RPC PUBLIK, HASIL SEKALI LIHAT, RLS, & HAK AKSES
-- ============================================================
do $$
declare
    v_cur date := public.league_week_start(now());
    v_cur_ts timestamptz := public.league_week_start(now())::timestamp at time zone 'Asia/Jakarta';
    v_u1 uuid := '00000000-0000-4000-8000-000000000001';
    v_u2 uuid := '00000000-0000-4000-8000-000000000002';
    v_u3 uuid := '00000000-0000-4000-8000-000000000003';
    v_u4 uuid := '00000000-0000-4000-8000-000000000004';
    v_u5 uuid := '00000000-0000-4000-8000-000000000005';
    v_seen_week date;
    v_row record;
    v_my record;
    v_my2 record;
    v_board_names text[];
    v_own_entries integer;
    v_other_entries integer;
    v_own_profiles integer;
    v_other_profiles integer;
    v_all5 record;
    v_result jsonb;
    v_result_first jsonb;
    v_mark jsonb;
    v_mark2 jsonb;
    v_denied boolean;
    v_policy_count integer;
    v_foreign integer;
    v_bad integer;
    v_own_results integer;
    v_other_results integer;
    v_own_history integer;
    v_other_history integer;
    v_calls text[];
    v_call text;
    v_fn text;
    v_internal_fns text[] := array[
        'public.league_config()',
        'public.league_rewards()',
        'public.league_week_start(timestamptz)',
        'public.league_tier_step(text,integer)',
        'public.league_zone_for(integer,integer,text)',
        'public.league_rank_for(date,uuid)',
        'public.league_ensure_profile(uuid)',
        'public.league_profiles_after_profile_insert()',
        'public.league_ensure_week(date)',
        'public.league_ensure_entries(date,timestamptz)',
        'public.league_process_week(date,timestamptz)',
        'public.league_sync(timestamptz)'
    ];
    v_public_fns text[] := array[
        'public.get_weekly_leaderboard()',
        'public.get_alltime_leaderboard()',
        'public.get_my_rank()',
        'public.get_my_league_result()',
        'public.mark_league_result_seen(date)'
    ];
begin
    -- Bersihkan minggu sintetis 2099/2100 dari bagian 2-4 agar tidak
    -- mengotori hasil "terbaru belum dilihat" dan hitungan RLS.
    delete from public.league_results where week_start >= date '2099-01-01';
    delete from public.league_tier_history where week_start >= date '2099-01-01';
    delete from public.league_entries where week_start >= date '2099-01-01';
    delete from public.league_weeks where week_start >= date '2099-01-01';

    -- Project uji harus bersih dari peserta lain pada minggu berjalan;
    -- jika tidak, peringkat/N/zona tes RPC akan bergeser.
    select count(*) into v_foreign
      from (
          select e.user_id
            from public.xp_events as e
           where e.created_at >= v_cur_ts
             and e.created_at < v_cur_ts + interval '7 days'
             and e.user_id not in (select id from pg_temp.league_test_users)
           group by e.user_id
          having sum(e.amount) >= 100
      ) as x;
    if v_foreign > 0 then
        raise exception 'TES LIGA memerlukan project Supabase uji yang bersih: ada % pengguna lain dengan >=100 XP pada minggu berjalan.', v_foreign;
    end if;

    update public.league_state
       set activated_at = now() - interval '30 days',
           activated_week_start = v_cur
     where id = 1;

    delete from public.league_weeks where week_start = v_cur;

    update public.league_profiles set tier = 'Perunggu' where user_id = v_u1;
    update public.league_profiles set tier = 'Perunggu' where user_id = v_u2;
    update public.league_profiles set tier = 'Berlian' where user_id = v_u3;
    update public.league_profiles set tier = 'Perak' where user_id = v_u4;
    update public.league_profiles set tier = 'Perunggu' where user_id = v_u5;

    -- Minggu berjalan: u3=250 XP, u4=100 XP lebih dulu, u1=100 XP, u2=99 XP.
    insert into public.xp_events (user_id, source, level, amount, idempotency_key, created_at)
    values
        (v_u3, 'quiz', 'n5', 250, 'rpc-cur-3', v_cur_ts + interval '1 hour'),
        (v_u4, 'quiz', 'n5', 100, 'rpc-cur-4', v_cur_ts + interval '2 hours'),
        (v_u1, 'quiz', 'n5', 100, 'rpc-cur-1', v_cur_ts + interval '3 hours'),
        (v_u2, 'quiz', 'n5', 99,  'rpc-cur-2', v_cur_ts + interval '2 hours')
    on conflict (user_id, idempotency_key) do nothing;

    -- u5: total XP seumur hidup besar (Berlian Tahap 4) tetapi tier liga Perunggu.
    insert into public.xp_events (user_id, source, level, amount, idempotency_key, created_at)
    values (v_u5, 'material_read', 'n5', 25000, 'rpc-lifetime-5', timestamptz '2098-01-15 00:00:00+00')
    on conflict (user_id, idempotency_key) do nothing;

    -- ---------- RPC sebagai u1 (peserta) ----------
    perform set_config('request.jwt.claim.sub', v_u1::text, true);
    perform set_config('request.jwt.claims', jsonb_build_object('sub', v_u1::text)::text, true);

    execute 'set local role authenticated';
    begin
        select array_agg(x.username order by x.peringkat) into v_board_names
          from public.get_weekly_leaderboard() as x;
        select * into v_row from public.get_weekly_leaderboard() as x where x.username = 'ligatest01';
        select * into v_my from public.get_my_rank();
        select count(*) into v_own_entries from public.league_entries where week_start = v_cur;
        select count(*) into v_other_entries from public.league_entries where week_start = v_cur and user_id <> v_u1;
        select count(*) into v_own_profiles from public.league_profiles;
        select count(*) into v_other_profiles from public.league_profiles where user_id <> v_u1;
        select * into v_all5 from public.get_alltime_leaderboard() as x where x.username = 'ligatest05';
    exception when others then
        execute 'reset role';
        raise;
    end;
    execute 'reset role';

    perform pg_temp.t_ok(
        '20 get_weekly_leaderboard: urutan XP lalu reached_at (u3,u4,u1), peserta <100 XP tidak ikut',
        v_board_names = array['ligatest03', 'ligatest04', 'ligatest01']::text[]
        and (select count(*) from public.league_entries where week_start = v_cur and user_id = v_u2) = 0,
        coalesce(array_to_string(v_board_names, ','), 'NULL')
    );

    perform pg_temp.t_ok(
        '21 baris papan punya frame_item_id/avatar_url, tier liga, zona efektif, tanpa field privat',
        v_row.username = 'ligatest01'
        and v_row.peringkat = 3
        and v_row.total_xp_minggu_ini = 100
        and v_row.tier = 'Perunggu'
        and v_row.liga_zona = 'bertahan_perunggu'
        and (to_jsonb(v_row) ? 'frame_item_id')
        and (to_jsonb(v_row) ? 'avatar_url')
        and not (to_jsonb(v_row) ? 'email')
        and not (to_jsonb(v_row) ? 'user_id'),
        format('row=%s', to_jsonb(v_row)::text)
    );

    perform pg_temp.t_ok(
        '22 get_my_rank peserta: tier liga, status peserta, N, batas naik/turun, zona, tanpa kolom progress lama',
        v_my.peringkat_minggu_ini = 3
        and v_my.xp_minggu_ini = 100
        and v_my.tier = 'Perunggu'
        and v_my.liga_minggu = v_cur
        and v_my.liga_terdaftar = true
        and v_my.liga_jumlah_peserta = 3
        and v_my.liga_min_xp = 100
        and v_my.liga_xp_kurang = 0
        and v_my.liga_naik = 1
        and v_my.liga_turun = 1
        and v_my.liga_zona = 'bertahan_perunggu'
        and not (to_jsonb(v_my) ? 'tier_berikutnya')
        and not (to_jsonb(v_my) ? 'xp_menuju_tier_berikutnya'),
        format('my=%s', to_jsonb(v_my)::text)
    );

    perform pg_temp.t_ok(
        '23 RLS tabel liga: authenticated hanya melihat baris sendiri',
        v_own_entries = 1 and v_other_entries = 0
        and v_own_profiles = 1 and v_other_profiles = 0,
        format('entries %s/%s profiles %s/%s', v_own_entries, v_other_entries, v_own_profiles, v_other_profiles)
    );

    perform pg_temp.t_ok(
        '24 get_alltime_leaderboard memakai tier liga (bukan tier XP seumur hidup)',
        v_all5.username = 'ligatest05'
        and v_all5.tier = 'Perunggu'
        and public.rank_tier_for_xp(25000) = 'Berlian',
        format('tier alltime=%s, rank_tier_for_xp(25000)=%s', v_all5.tier, public.rank_tier_for_xp(25000))
    );

    -- Zona Berlian & zona tengah lewat RPC (u1 melihat papan yang sama).
    perform set_config('request.jwt.claim.sub', v_u1::text, true);
    perform set_config('request.jwt.claims', jsonb_build_object('sub', v_u1::text)::text, true);
    execute 'set local role authenticated';
    begin
        select * into v_row from public.get_weekly_leaderboard() as x where x.username = 'ligatest03';
        select * into v_my2 from public.get_weekly_leaderboard() as x where x.username = 'ligatest04';
    exception when others then
        execute 'reset role';
        raise;
    end;
    execute 'reset role';

    perform pg_temp.t_ok(
        '25 zona papan: Berlian di puncak bertahan_berlian, peringkat tengah kosong',
        v_row.tier = 'Berlian' and v_row.liga_zona = 'bertahan_berlian'
        and v_my2.tier = 'Perak' and coalesce(v_my2.liga_zona, '') = '',
        format('berlian=%s tengah=%s', v_row.liga_zona, coalesce(v_my2.liga_zona, 'NULL'))
    );

    -- ---------- RPC sebagai u2 (belum peserta, 99 XP) ----------
    perform set_config('request.jwt.claim.sub', v_u2::text, true);
    perform set_config('request.jwt.claims', jsonb_build_object('sub', v_u2::text)::text, true);
    execute 'set local role authenticated';
    begin
        select * into v_my from public.get_my_rank();
        select count(*) into v_own_entries from public.league_entries where week_start = v_cur;
    exception when others then
        execute 'reset role';
        raise;
    end;
    execute 'reset role';

    perform pg_temp.t_ok(
        '26 get_my_rank non-peserta (<100 XP): terdaftar=false, xp_kurang=1, zona kosong',
        v_my.peringkat_minggu_ini is null
        and v_my.xp_minggu_ini = 99
        and v_my.tier = 'Perunggu'
        and v_my.liga_terdaftar = false
        and v_my.liga_jumlah_peserta = 3
        and v_my.liga_min_xp = 100
        and v_my.liga_xp_kurang = 1
        and coalesce(v_my.liga_zona, '') = ''
        and v_own_entries = 0,
        format('my=%s own_entries=%s', to_jsonb(v_my)::text, v_own_entries)
    );

    -- ---------- Hasil liga sekali lihat ----------
    v_seen_week := v_cur - 7;
    delete from public.league_results
     where week_start in (v_cur - 14, v_seen_week)
       and user_id in (select id from pg_temp.league_test_users);
    delete from public.league_tier_history
     where week_start in (v_cur - 14, v_seen_week)
       and user_id in (select id from pg_temp.league_test_users);

    insert into public.league_weeks (week_start, participant_count, processed_at)
    values (v_cur - 14, 4, now() - interval '14 days'),
           (v_seen_week, 4, now() - interval '7 days')
    on conflict (week_start) do nothing;

    insert into public.league_results (
        week_start, user_id, peringkat, xp, jumlah_peserta,
        tier_sebelum, tier_sesudah, hasil, hadiah_koin, sudah_dilihat_at
    )
    values
        (v_cur - 14, v_u1, 4, 120, 4, 'Perunggu', 'Perunggu', 'tetap', 0, null),
        (v_seen_week, v_u1, 2, 310, 4, 'Perunggu', 'Perak', 'naik', 60, null),
        (v_seen_week, v_u4, 1, 500, 4, 'Perak', 'Emas', 'naik', 100, null);

    insert into public.league_tier_history (
        week_start, user_id, tier_sebelum, tier_sesudah, hasil, created_at
    )
    values
        (v_seen_week, v_u1, 'Perunggu', 'Perak', 'naik', now() - interval '7 days'),
        (v_seen_week, v_u4, 'Perak', 'Emas', 'naik', now() - interval '7 days');

    perform set_config('request.jwt.claim.sub', v_u1::text, true);
    perform set_config('request.jwt.claims', jsonb_build_object('sub', v_u1::text)::text, true);
    execute 'set local role authenticated';
    begin
        v_result_first := public.get_my_league_result();
        select count(*) into v_own_results from public.league_results;
        select count(*) into v_other_results from public.league_results where user_id <> v_u1;
        select count(*) into v_own_history from public.league_tier_history;
        select count(*) into v_other_history from public.league_tier_history where user_id <> v_u1;
        v_mark := public.mark_league_result_seen(v_seen_week);
        v_mark2 := public.mark_league_result_seen(v_seen_week);
        v_result := public.get_my_league_result();
    exception when others then
        execute 'reset role';
        raise;
    end;
    execute 'reset role';

    perform pg_temp.t_ok(
        '27 get_my_league_result memilih hasil terbaru belum dilihat; mark_league_result_seen menandai semua yang lebih lama dan idempoten; RLS hasil/riwayat hanya baris sendiri',
        (v_result_first ->> 'ada') = 'true'
        and (v_result_first ->> 'minggu') = v_seen_week::text
        and v_mark ->> 'sukses' = 'true'
        and (v_mark ->> 'ditandai')::int = 2
        and (v_mark2 ->> 'ditandai')::int = 0
        and (v_result ->> 'ada') = 'false'
        and (select sudah_dilihat_at from public.league_results
              where week_start = v_seen_week and user_id = v_u1) is not null
        and (select sudah_dilihat_at from public.league_results
              where week_start = v_cur - 14 and user_id = v_u1) is not null
        and (select sudah_dilihat_at from public.league_results
              where week_start = v_seen_week and user_id = v_u4) is null
        and v_own_results = 2 and v_other_results = 0
        and v_own_history = 1 and v_other_history = 0,
        format('pertama=%s mark=%s mark2=%s akhir=%s hasil_rls=%s/%s riwayat_rls=%s/%s',
               v_result_first::text, v_mark::text, v_mark2::text, v_result::text,
               v_own_results, v_other_results, v_own_history, v_other_history)
    );

    -- Ambil sekali lagi hasil (sebelum ditandai) untuk memastikan isi field.
    update public.league_results
       set sudah_dilihat_at = null
     where week_start = v_seen_week and user_id = v_u1;

    perform set_config('request.jwt.claim.sub', v_u1::text, true);
    perform set_config('request.jwt.claims', jsonb_build_object('sub', v_u1::text)::text, true);
    execute 'set local role authenticated';
    begin
        v_result := public.get_my_league_result();
    exception when others then
        execute 'reset role';
        raise;
    end;
    execute 'reset role';

    perform pg_temp.t_ok(
        '28 isi hasil liga: peringkat, XP, perubahan tier, hadiah koin',
        (v_result ->> 'ada') = 'true'
        and (v_result ->> 'minggu') = v_seen_week::text
        and (v_result ->> 'peringkat')::int = 2
        and (v_result ->> 'xp')::bigint = 310
        and (v_result ->> 'jumlah_peserta')::int = 4
        and (v_result ->> 'tier_sebelum') = 'Perunggu'
        and (v_result ->> 'tier_sesudah') = 'Perak'
        and (v_result ->> 'hasil') = 'naik'
        and (v_result ->> 'hadiah_koin')::int = 60,
        v_result::text
    );

    -- Bersihkan hasil/riwayat buatan untuk cek hak akses di bawah (masih dalam transaksi).
    delete from public.league_results
     where user_id in (v_u1, v_u4)
       and week_start in (v_cur - 14, v_seen_week);
    delete from public.league_tier_history
     where user_id in (v_u1, v_u4)
       and week_start in (v_cur - 14, v_seen_week);

    -- ---------- Hak akses & RLS ----------
    select count(*) into v_bad
      from (values
        ('public.league_state'), ('public.league_profiles'), ('public.league_weeks'),
        ('public.league_entries'), ('public.league_results'), ('public.league_tier_history')
      ) as t(nama)
      join pg_class c on c.oid = to_regclass(t.nama)
     where not c.relrowsecurity;
    perform pg_temp.t_ok('29 RLS aktif di semua tabel liga', v_bad = 0, format('tabel tanpa RLS=%s', v_bad));

    perform pg_temp.t_ok(
        '30 client tidak punya INSERT/UPDATE/DELETE pada tabel liga; state/weeks tanpa SELECT',
        not has_table_privilege('authenticated', 'public.league_profiles', 'INSERT')
        and not has_table_privilege('authenticated', 'public.league_profiles', 'UPDATE')
        and not has_table_privilege('authenticated', 'public.league_profiles', 'DELETE')
        and not has_table_privilege('authenticated', 'public.league_entries', 'INSERT')
        and not has_table_privilege('authenticated', 'public.league_entries', 'UPDATE')
        and not has_table_privilege('authenticated', 'public.league_entries', 'DELETE')
        and not has_table_privilege('authenticated', 'public.league_results', 'INSERT')
        and not has_table_privilege('authenticated', 'public.league_results', 'UPDATE')
        and not has_table_privilege('authenticated', 'public.league_results', 'DELETE')
        and not has_table_privilege('authenticated', 'public.league_tier_history', 'INSERT')
        and not has_table_privilege('authenticated', 'public.league_tier_history', 'UPDATE')
        and not has_table_privilege('authenticated', 'public.league_tier_history', 'DELETE')
        and not has_table_privilege('authenticated', 'public.league_state', 'SELECT')
        and not has_table_privilege('authenticated', 'public.league_weeks', 'SELECT')
        and not has_table_privilege('anon', 'public.league_profiles', 'SELECT')
        and not has_table_privilege('anon', 'public.league_entries', 'SELECT')
        and not has_table_privilege('anon', 'public.league_results', 'SELECT')
        and not has_table_privilege('anon', 'public.league_tier_history', 'SELECT')
        and has_table_privilege('authenticated', 'public.league_profiles', 'SELECT')
        and has_table_privilege('authenticated', 'public.league_entries', 'SELECT')
        and has_table_privilege('authenticated', 'public.league_results', 'SELECT')
        and has_table_privilege('authenticated', 'public.league_tier_history', 'SELECT'),
        'hak tabel'
    );

    select count(*) into v_bad
      from (values
        ('public.league_profiles'), ('public.league_entries'),
        ('public.league_results'), ('public.league_tier_history')
      ) as t(nama)
      join pg_policies p on p.schemaname = 'public' and p.tablename = split_part(t.nama, '.', 2)
     where p.cmd <> 'SELECT';
    select count(*) into v_policy_count
      from pg_policies p
     where p.schemaname = 'public'
       and p.tablename in ('league_profiles', 'league_entries', 'league_results', 'league_tier_history')
       and p.cmd = 'SELECT';
    perform pg_temp.t_ok(
        '31 policy tabel liga hanya SELECT (4 policy milik sendiri)',
        v_bad = 0 and v_policy_count = 4,
        format('non-select=%s select_policy=%s', v_bad, v_policy_count)
    );

    foreach v_fn in array v_internal_fns loop
        if has_function_privilege('authenticated', v_fn, 'EXECUTE')
           or has_function_privilege('anon', v_fn, 'EXECUTE') then
            v_bad := v_bad + 1;
            raise notice 'Fungsi internal masih bisa dieksekusi: %', v_fn;
        end if;
    end loop;
    -- v_bad juga berisi hitungan policy dari cek sebelumnya; reset eksplisit.
    select count(*) into v_bad
      from unnest(v_internal_fns) as f(nama)
     where has_function_privilege('authenticated', f.nama, 'EXECUTE')
        or has_function_privilege('anon', f.nama, 'EXECUTE');
    perform pg_temp.t_ok(
        '32 fungsi internal (config, proses, sync, helper) tidak bisa dieksekusi client',
        v_bad = 0,
        format('fungsi_bocor=%s', v_bad)
    );

    select count(*) into v_bad
      from unnest(v_public_fns) as f(nama)
     where not has_function_privilege('authenticated', f.nama, 'EXECUTE')
        or has_function_privilege('anon', f.nama, 'EXECUTE');
    perform pg_temp.t_ok(
        '33 RPC publik hanya bisa dieksekusi authenticated (bukan anon)',
        v_bad = 0,
        format('rpc_salah=%s', v_bad)
    );

    -- Percobaan langsung client mengubah tier & memanggil prosesor harus ditolak.
    execute 'set local role authenticated';
    begin
        update public.league_profiles set tier = 'Berlian' where user_id = v_u1;
        v_denied := false;
    exception when insufficient_privilege then
        v_denied := true;
    end;
    execute 'reset role';

    perform pg_temp.t_ok(
        '34 authenticated ditolak saat UPDATE league_profiles langsung',
        v_denied,
        'exception insufficient_privilege=' || v_denied::text
    );

    execute 'set local role authenticated';
    begin
        perform public.league_process_week(v_cur, now());
        v_denied := false;
    exception when insufficient_privilege then
        v_denied := true;
    end;
    execute 'reset role';

    perform pg_temp.t_ok(
        '35 authenticated ditolak saat memanggil league_process_week langsung',
        v_denied,
        'exception insufficient_privilege=' || v_denied::text
    );

    -- INSERT/DELETE/UPDATE semua tabel liga ditolak, SELECT state/weeks ditolak.
    v_calls := array[
        'insert into public.league_profiles (user_id, tier) values (''' || v_u1::text || ''', ''Berlian'')',
        'update public.league_profiles set tier = ''Berlian'' where user_id = ''' || v_u1::text || '''',
        'delete from public.league_profiles where user_id = ''' || v_u1::text || '''',
        'insert into public.league_entries (week_start, user_id, tier_at_start) values (''' || v_cur::text || ''', ''' || v_u1::text || ''', ''Perunggu'')',
        'update public.league_entries set tier_at_start = ''Berlian'' where user_id = ''' || v_u1::text || '''',
        'delete from public.league_entries where user_id = ''' || v_u1::text || '''',
        'insert into public.league_results (week_start, user_id, peringkat, xp, jumlah_peserta, tier_sebelum, tier_sesudah, hasil, hadiah_koin) values (''' || v_cur::text || ''', ''' || v_u1::text || ''', 1, 100, 1, ''Perunggu'', ''Perunggu'', ''tetap'', 0)',
        'update public.league_results set tier_sesudah = ''Berlian'' where user_id = ''' || v_u1::text || '''',
        'delete from public.league_results where user_id = ''' || v_u1::text || '''',
        'insert into public.league_tier_history (week_start, user_id, tier_sebelum, tier_sesudah, hasil) values (''' || v_cur::text || ''', ''' || v_u1::text || ''', ''Perunggu'', ''Perak'', ''naik'')',
        'update public.league_tier_history set tier_sesudah = ''Berlian'' where user_id = ''' || v_u1::text || '''',
        'delete from public.league_tier_history where user_id = ''' || v_u1::text || '''',
        'update public.league_state set activated_at = now()',
        'delete from public.league_weeks where week_start = ''' || v_cur::text || ''''
    ];
    execute 'set local role authenticated';
    v_bad := 0;
    foreach v_call in array v_calls loop
        begin
            execute v_call;
        exception
            when insufficient_privilege then
                v_bad := v_bad + 1;
            when others then
                v_bad := v_bad + 1000;
        end;
    end loop;
    begin
        perform 1 from public.league_state limit 1;
        v_bad := v_bad + 1000;
    exception when insufficient_privilege then
        v_bad := v_bad + 1;
    end;
    begin
        perform 1 from public.league_weeks limit 1;
        v_bad := v_bad + 1000;
    exception when insufficient_privilege then
        v_bad := v_bad + 1;
    end;
    execute 'reset role';

    perform pg_temp.t_ok(
        '36 authenticated ditolak INSERT/UPDATE/DELETE di semua tabel liga dan SELECT league_state/league_weeks',
        v_bad = array_length(v_calls, 1) + 2,
        format('ditolak=%s diharapkan=%s', v_bad, array_length(v_calls, 1) + 2)
    );

    -- Semua helper/fungsi internal ditolak saat dipanggil langsung client.
    v_calls := array[
        'select public.league_config()',
        'select * from public.league_rewards()',
        'select public.league_week_start(now())',
        'select public.league_tier_step(''Perak'', 1)',
        'select public.league_zone_for(1, 4, ''Perak'')',
        'select public.league_rank_for(current_date, auth.uid())',
        'select public.league_ensure_profile(auth.uid())',
        'select public.league_ensure_week(current_date)',
        'select public.league_ensure_entries(current_date, now())',
        'select public.league_process_week(current_date, now())',
        'select public.league_sync(now())'
    ];
    execute 'set local role authenticated';
    v_bad := 0;
    foreach v_call in array v_calls loop
        begin
            execute v_call;
        exception
            when insufficient_privilege then
                v_bad := v_bad + 1;
            when others then
                v_bad := v_bad + 1000;
        end;
    end loop;
    execute 'reset role';

    perform pg_temp.t_ok(
        '37 semua helper/fungsi internal ditolak saat dipanggil langsung oleh authenticated',
        v_bad = array_length(v_calls, 1),
        format('ditolak=%s diharapkan=%s', v_bad, array_length(v_calls, 1))
    );

    -- anon ditolak untuk RPC publik maupun SELECT tabel liga.
    execute 'set local role anon';
    v_bad := 0;
    begin
        execute 'select * from public.get_weekly_leaderboard()';
        v_bad := v_bad + 1000;
    exception when insufficient_privilege then
        v_bad := v_bad + 1;
    end;
    begin
        perform 1 from public.league_profiles limit 1;
        v_bad := v_bad + 1000;
    exception when insufficient_privilege then
        v_bad := v_bad + 1;
    end;
    execute 'reset role';

    perform pg_temp.t_ok(
        '38 anon ditolak memanggil RPC liga dan membaca tabel liga',
        v_bad = 2,
        format('ditolak=%s diharapkan=2', v_bad)
    );

    perform pg_temp.t_ok(
        '39 jaminan idempotensi: unique hadiah coin_ledger per pengguna/ref_key dan advisory lock di league_sync',
        exists (
            select 1
              from pg_constraint as c
              join pg_class as t on t.oid = c.conrelid
              join pg_namespace as n on n.oid = t.relnamespace
             where n.nspname = 'public'
               and t.relname = 'coin_ledger'
               and c.contype = 'u'
               and c.conname = 'coin_ledger_user_ref_key'
        )
        and exists (
            select 1
              from pg_proc as p
              join pg_namespace as n on n.oid = p.pronamespace
             where n.nspname = 'public'
               and p.proname = 'league_sync'
               and p.prosrc like '%pg_advisory_xact_lock%'
        ),
        'unique coin_ledger + advisory lock'
    );

    perform pg_temp.t_ok(
        '40 batas minggu Senin 00:00 Asia/Jakarta (Minggu 23:59:59 vs Senin 00:00:00 WIB)',
        public.league_week_start(timestamptz '2026-01-04 16:59:59+00') = date '2025-12-29'
        and public.league_week_start(timestamptz '2026-01-04 17:00:00+00') = date '2026-01-05',
        'batas minggu WIB'
    );

    -- Bersihkan data uji RPC minggu berjalan (transaksi tetap di-ROLLBACK).
    delete from public.league_weeks where week_start = v_cur;
end $$;

-- ============================================================
-- LAPORAN HASIL
-- ============================================================
do $$
declare
    v_rec record;
    v_total integer := 0;
    v_fail integer := 0;
    v_fail_text text := '';
begin
    for v_rec in select * from pg_temp.league_test_results order by seq loop
        v_total := v_total + 1;
        if v_rec.ok then
            raise notice 'PASS % %', v_rec.nama, v_rec.detail;
        else
            v_fail := v_fail + 1;
            v_fail_text := v_fail_text || E'\nFAIL ' || v_rec.nama || ' :: ' || v_rec.detail;
            raise notice 'FAIL % %', v_rec.nama, v_rec.detail;
        end if;
    end loop;

    if v_total = 0 then
        raise exception 'TES LIGA: tidak ada tes yang dijalankan';
    end if;
    if v_fail > 0 then
        raise exception 'TES LIGA GAGAL (% dari %):%', v_fail, v_total, v_fail_text;
    end if;
    raise notice 'SEMUA TES LIGA LULUS (% dari %). Transaksi di-ROLLBACK.', v_total, v_total;
end $$;

rollback;
