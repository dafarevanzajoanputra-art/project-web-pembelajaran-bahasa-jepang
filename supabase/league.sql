-- ============================================================
-- Nihongo Notebook - LIGA MINGGUAN (Tahap 5)
-- Jalankan SETELAH supabase/economy.sql (urutan:
-- schema.sql -> progress.sql -> ranked-xp.sql -> economy.sql -> league.sql).
-- Aman dijalankan ulang dengan urutan tersebut.
--
-- JANGAN menjalankan ulang ranked-xp.sql atau economy.sql setelah file
-- ini: economy.sql membuat ulang get_weekly_leaderboard()/
-- get_alltime_leaderboard() dengan bentuk lama dan akan menimpa versi
-- liga ini.
--
-- Aturan:
-- - Satu papan mingguan untuk semua peserta (tanpa grup).
-- - Peserta = punya username DAN XP Peringkat minggu itu >= 100.
-- - Jumlah naik = jumlah turun = min(3, floor(N / 2)), N = peserta.
-- - Berlian tidak naik, Perunggu tidak turun; jatah tidak digeser.
-- - Hadiah koin peringkat 1-3: 100, 60, 40 (satu tempat:
--   league_rewards()), hanya jika papan berisi minimal 4 peserta.
-- - Minggu berakhir Senin 00.00 Asia/Jakarta.
-- - Tanpa cron: minggu lalu diproses saat leaderboard atau get_my_rank
--   pertama dipanggil di minggu baru; minggu terlewat diproses berurutan.
-- ============================================================

-- ============================================================
-- 1. KONFIGURASI LIGA (SATU TEMPAT)
-- ============================================================

create or replace function public.league_config()
returns table (
    min_xp bigint,
    max_naik integer,
    min_peserta_hadiah integer
)
language sql
immutable
set search_path = ''
as $$
    select 100::bigint, 3::integer, 4::integer
$$;

comment on function public.league_config() is
    'Satu-satunya konfigurasi aturan liga: peserta minimal 100 XP Peringkat per minggu, maksimal 3 naik/turun, hadiah koin hanya jika papan berisi minimal 4 peserta.';

create or replace function public.league_rewards()
returns table (posisi integer, koin integer)
language sql
immutable
set search_path = ''
as $$
    select *
    from (
        values
            (1, 100),
            (2, 60),
            (3, 40)
    ) as r(posisi, koin)
$$;

comment on function public.league_rewards() is
    'Satu-satunya tempat angka hadiah koin liga: peringkat 1 = 100, 2 = 60, 3 = 40 koin (hanya jika peserta papan minimal 4).';

-- ============================================================
-- 2. TABEL LIGA
-- ============================================================

create table if not exists public.league_state (
    id smallint primary key,
    activated_at timestamptz not null default now(),
    activated_week_start date not null,
    constraint league_state_singleton check (id = 1)
);

comment on table public.league_state is
    'Penanda aktivasi liga (satu baris). Minggu sebelum activated_week_start tidak pernah diproses.';
comment on column public.league_state.activated_week_start is
    'Senin (Asia/Jakarta) pada minggu saat liga pertama kali aktif.';

create table if not exists public.league_profiles (
    user_id uuid primary key references auth.users(id) on delete cascade,
    tier text not null default 'Perunggu',
    updated_at timestamptz not null default now(),
    constraint league_profiles_tier_check check (tier in ('Perunggu', 'Perak', 'Emas', 'Safir', 'Berlian'))
);

comment on table public.league_profiles is
    'Status tier liga tiap pengguna (menggantikan tier dari total XP seumur hidup Tahap 4). Hanya berubah lewat pemrosesan minggu di server.';

create table if not exists public.league_weeks (
    week_start date primary key,
    participant_count integer not null default 0,
    processed_at timestamptz,
    created_at timestamptz not null default now(),
    constraint league_weeks_participant_count_check check (participant_count >= 0)
);

comment on table public.league_weeks is
    'Penanda minggu liga (week_start = Senin Asia/Jakarta). processed_at terisi sekali saat minggu selesai diproses; dipakai agar satu minggu tidak diproses dua kali.';

create table if not exists public.league_entries (
    week_start date not null references public.league_weeks(week_start) on delete cascade,
    user_id uuid not null references auth.users(id) on delete cascade,
    tier_at_start text not null,
    joined_at timestamptz not null default now(),
    primary key (week_start, user_id),
    constraint league_entries_tier_check check (tier_at_start in ('Perunggu', 'Perak', 'Emas', 'Safir', 'Berlian'))
);

comment on table public.league_entries is
    'Peserta liga per minggu (punya username dan XP Peringkat minggu itu >= 100). Satu papan untuk semua peserta; tidak ada pembagian grup.';

create index if not exists league_entries_week_idx
    on public.league_entries (week_start);

create table if not exists public.league_results (
    week_start date not null references public.league_weeks(week_start) on delete cascade,
    user_id uuid not null references auth.users(id) on delete cascade,
    peringkat integer not null,
    xp bigint not null,
    jumlah_peserta integer not null,
    tier_sebelum text not null,
    tier_sesudah text not null,
    hasil text not null,
    hadiah_koin integer not null default 0,
    sudah_dilihat_at timestamptz,
    created_at timestamptz not null default now(),
    primary key (week_start, user_id),
    constraint league_results_peringkat_check check (peringkat > 0),
    constraint league_results_xp_check check (xp >= 0),
    constraint league_results_jumlah_check check (jumlah_peserta >= 1),
    constraint league_results_hasil_check check (hasil in ('naik', 'tetap', 'turun')),
    constraint league_results_hadiah_check check (hadiah_koin >= 0),
    constraint league_results_tier_sebelum_check check (tier_sebelum in ('Perunggu', 'Perak', 'Emas', 'Safir', 'Berlian')),
    constraint league_results_tier_sesudah_check check (tier_sesudah in ('Perunggu', 'Perak', 'Emas', 'Safir', 'Berlian'))
);

comment on table public.league_results is
    'Hasil liga per pengguna per minggu (histori hasil). sudah_dilihat_at menyimpan status layar hasil sudah dilihat; hanya diubah lewat RPC mark_league_result_seen.';

create index if not exists league_results_user_week_idx
    on public.league_results (user_id, week_start desc);
create index if not exists league_results_unseen_idx
    on public.league_results (user_id, week_start desc)
    where sudah_dilihat_at is null;

create table if not exists public.league_tier_history (
    week_start date not null references public.league_weeks(week_start) on delete cascade,
    user_id uuid not null references auth.users(id) on delete cascade,
    tier_sebelum text not null,
    tier_sesudah text not null,
    hasil text not null,
    created_at timestamptz not null default now(),
    primary key (week_start, user_id),
    constraint league_tier_history_hasil_check check (hasil in ('naik', 'turun'))
);

comment on table public.league_tier_history is
    'Riwayat perubahan tier liga (hanya baris saat tier benar-benar naik atau turun).';

create index if not exists league_tier_history_user_idx
    on public.league_tier_history (user_id, week_start desc);

-- ============================================================
-- 3. CONSTRAINT COIN_LEDGER UNTUK HADIAH LIGA
-- ============================================================
-- Hadiah liga masuk ke coin_ledger dengan alasan 'league_reward' (delta
-- positif). Perhitungan koin kuis/materi/pembelian tidak diubah.

alter table public.coin_ledger
    drop constraint if exists coin_ledger_alasan_check;

alter table public.coin_ledger
    add constraint coin_ledger_alasan_check check (
        alasan in ('quiz', 'kanji_quiz', 'daily_challenge', 'material_read', 'purchase', 'league_reward')
    );

comment on column public.coin_ledger.alasan is
    'quiz, kanji_quiz, daily_challenge, material_read, purchase, atau league_reward (hadiah liga mingguan).';

-- ============================================================
-- 4. ROW LEVEL SECURITY & GRANT MINIMAL
-- ============================================================

alter table public.league_state enable row level security;
alter table public.league_profiles enable row level security;
alter table public.league_weeks enable row level security;
alter table public.league_entries enable row level security;
alter table public.league_results enable row level security;
alter table public.league_tier_history enable row level security;

revoke all on table public.league_state from public, anon, authenticated;
revoke all on table public.league_profiles from public, anon, authenticated;
revoke all on table public.league_weeks from public, anon, authenticated;
revoke all on table public.league_entries from public, anon, authenticated;
revoke all on table public.league_results from public, anon, authenticated;
revoke all on table public.league_tier_history from public, anon, authenticated;

-- Client hanya boleh membaca data miliknya sendiri (status, peserta,
-- hasil, riwayat). league_state dan league_weeks murni internal.
grant select on table public.league_profiles to authenticated;
grant select on table public.league_entries to authenticated;
grant select on table public.league_results to authenticated;
grant select on table public.league_tier_history to authenticated;

drop policy if exists league_profiles_select_own on public.league_profiles;
create policy league_profiles_select_own
on public.league_profiles
for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists league_entries_select_own on public.league_entries;
create policy league_entries_select_own
on public.league_entries
for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists league_results_select_own on public.league_results;
create policy league_results_select_own
on public.league_results
for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists league_tier_history_select_own on public.league_tier_history;
create policy league_tier_history_select_own
on public.league_tier_history
for select
to authenticated
using (auth.uid() = user_id);

-- Tidak ada policy/GRANT INSERT/UPDATE/DELETE untuk client. Semua
-- perubahan hanya lewat fungsi SECURITY DEFINER di file ini.

-- ============================================================
-- 5. HELPER INTERNAL
-- ============================================================

create or replace function public.league_week_start(p_now timestamptz)
returns date
language sql
stable
set search_path = ''
as $$
    select date_trunc('week', coalesce(p_now, now()) at time zone 'Asia/Jakarta')::date
$$;

comment on function public.league_week_start(timestamptz) is
    'Helper internal: tanggal Senin (Asia/Jakarta) dari sebuah waktu.';

create or replace function public.league_tier_step(p_tier text, p_delta integer)
returns text
language plpgsql
immutable
set search_path = ''
as $$
declare
    v_order integer;
    v_target integer;
    v_min integer;
    v_max integer;
    v_result text;
begin
    select t.urutan
      into v_order
      from public.rank_tiers() as t
     where lower(t.tier) = lower(btrim(coalesce(p_tier, '')))
     limit 1;
    if v_order is null then
        v_order := 1;
    end if;

    select min(t.urutan), max(t.urutan)
      into v_min, v_max
      from public.rank_tiers() as t;
    v_target := least(v_max, greatest(v_min, v_order + coalesce(p_delta, 0)));

    select t.tier
      into v_result
      from public.rank_tiers() as t
     where t.urutan = v_target
     limit 1;
    return coalesce(v_result, 'Perunggu');
end;
$$;

comment on function public.league_tier_step(text, integer) is
    'Helper internal: naik/turun satu tingkat tier liga berdasarkan urutan public.rank_tiers(), dibatasi Perunggu dan Berlian.';

create or replace function public.league_zone_for(
    p_peringkat integer,
    p_jumlah integer,
    p_tier text
)
returns text
language plpgsql
immutable
set search_path = ''
as $$
declare
    v_max_naik integer;
    v_k integer;
begin
    if p_peringkat is null or p_jumlah is null or p_jumlah <= 0
       or p_peringkat < 1 or p_peringkat > p_jumlah then
        return '';
    end if;
    select c.max_naik into v_max_naik from public.league_config() as c;
    v_max_naik := coalesce(v_max_naik, 3);
    v_k := least(greatest(v_max_naik, 0), p_jumlah / 2);
    if v_k <= 0 then
        return '';
    end if;
    if p_peringkat <= v_k then
        if coalesce(p_tier, '') = 'Berlian' then
            return 'bertahan_berlian';
        end if;
        return 'naik';
    end if;
    if p_peringkat > (p_jumlah - v_k) then
        if coalesce(p_tier, '') = 'Perunggu' then
            return 'bertahan_perunggu';
        end if;
        return 'turun';
    end if;
    return '';
end;
$$;

comment on function public.league_zone_for(integer, integer, text) is
    'Helper internal: zona tampilan efektif berdasarkan posisi (naik/turun), dengan Berlian di zona atas = bertahan_berlian dan Perunggu di zona bawah = bertahan_perunggu.';

create or replace function public.league_rank_for(
    p_week_start date,
    p_user uuid
)
returns bigint
language sql
stable
set search_path = ''
as $$
    with cfg as (
        select c.min_xp from public.league_config() as c
    ),
    totals as (
        select e.user_id,
               sum(e.amount)::bigint as total_xp,
               max(e.created_at) as reached_at
          from public.xp_events as e
          join cfg on true
         where e.created_at >= (p_week_start::timestamp at time zone 'Asia/Jakarta')
           and e.created_at < (p_week_start::timestamp at time zone 'Asia/Jakarta') + interval '7 days'
         group by e.user_id
        having sum(e.amount) >= (select c.min_xp from cfg as c)
    ),
    ranked as (
        select t.user_id,
               row_number() over (
                   order by t.total_xp desc, t.reached_at asc, p.username asc
               ) as peringkat
          from totals as t
          join public.profiles as p on p.id = t.user_id
          join public.league_entries as en
            on en.week_start = p_week_start
           and en.user_id = t.user_id
         where p.username is not null
    )
    select r.peringkat
      from ranked as r
     where r.user_id = p_user
$$;

comment on function public.league_rank_for(date, uuid) is
    'Helper internal: peringkat seorang peserta pada papan liga satu minggu dengan urutan dan tie-break yang sama dengan papan peringkat.';

create or replace function public.league_ensure_profile(p_user uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_tier text;
    v_created timestamptz;
    v_activated timestamptz;
    v_lifetime bigint;
begin
    select lp.tier
      into v_tier
      from public.league_profiles as lp
     where lp.user_id = p_user;
    if v_tier is not null then
        return v_tier;
    end if;

    select p.created_at
      into v_created
      from public.profiles as p
     where p.id = p_user;
    if v_created is null then
        return null;
    end if;

    select s.activated_at
      into v_activated
      from public.league_state as s
     where s.id = 1;

    if v_activated is not null and v_created < v_activated then
        select coalesce(sum(e.amount), 0)::bigint
          into v_lifetime
          from public.xp_events as e
         where e.user_id = p_user;
        v_tier := public.rank_tier_for_xp(coalesce(v_lifetime, 0::bigint));
    else
        v_tier := 'Perunggu';
    end if;
    v_tier := coalesce(v_tier, 'Perunggu');

    insert into public.league_profiles (user_id, tier)
    values (p_user, v_tier)
    on conflict (user_id) do nothing;

    select lp.tier
      into v_tier
      from public.league_profiles as lp
     where lp.user_id = p_user;
    return v_tier;
end;
$$;

comment on function public.league_ensure_profile(uuid) is
    'Helper internal: memastikan baris league_profiles ada; pengguna lama sebelum aktivasi memakai tier Tahap 4, pengguna baru Perunggu.';

create or replace function public.league_profiles_after_profile_insert()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
    insert into public.league_profiles (user_id, tier)
    values (new.id, 'Perunggu')
    on conflict (user_id) do nothing;
    return new;
end;
$$;

comment on function public.league_profiles_after_profile_insert() is
    'Trigger internal: pengguna baru yang membuat profil otomatis mulai dari tier Perunggu.';

drop trigger if exists league_profiles_after_profile_insert on public.profiles;
create trigger league_profiles_after_profile_insert
after insert on public.profiles
for each row
execute function public.league_profiles_after_profile_insert();

-- ============================================================
-- 6. INISIALISASI: JANGKAR AKTIVASI & TIER AWAL TAHAP 4
-- ============================================================

insert into public.league_state (id, activated_at, activated_week_start)
values (1, now(), public.league_week_start(now()))
on conflict (id) do nothing;

-- Tier awal pengguna yang sudah ada = tier dari Tahap 4 (total XP
-- seumur hidup saat liga diaktifkan). Pengguna baru sesudah ini mulai
-- dari Perunggu lewat trigger di atas.
insert into public.league_profiles (user_id, tier)
select p.id,
       public.rank_tier_for_xp(coalesce((
           select sum(e.amount)::bigint
             from public.xp_events as e
            where e.user_id = p.id
       ), 0::bigint))
  from public.profiles as p
on conflict (user_id) do nothing;

-- ============================================================
-- 7. PEMROSESAN MINGGU (INTERNAL)
-- ============================================================

create or replace function public.league_ensure_week(p_week_start date)
returns void
language sql
security definer
set search_path = ''
as $$
    insert into public.league_weeks (week_start)
    values (p_week_start)
    on conflict (week_start) do nothing
$$;

comment on function public.league_ensure_week(date) is
    'Helper internal: membuat baris penanda minggu liga bila belum ada.';

create or replace function public.league_ensure_entries(
    p_week_start date,
    p_now timestamptz
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_start timestamptz;
    v_end timestamptz;
    v_min_xp bigint;
begin
    if p_week_start is null then
        return;
    end if;

    select c.min_xp into v_min_xp from public.league_config() as c;
    v_min_xp := coalesce(v_min_xp, 100::bigint);
    v_start := p_week_start::timestamp at time zone 'Asia/Jakarta';
    v_end := v_start + interval '7 days';

    -- Jaga-jaga bila ada profil yang belum punya baris liga: pakai aturan
    -- inisialisasi yang sama (pengguna lama sebelum aktivasi memakai tier
    -- Tahap 4, pengguna baru mulai Perunggu).
    perform public.league_ensure_profile(x.user_id)
      from (
          select e.user_id
            from public.xp_events as e
            join public.profiles as p on p.id = e.user_id
           where e.created_at >= v_start
             and e.created_at < v_end
             and p.username is not null
           group by e.user_id
          having sum(e.amount) >= v_min_xp
      ) as x
     where not exists (
         select 1
           from public.league_profiles as lp
          where lp.user_id = x.user_id
     );

    insert into public.league_entries (week_start, user_id, tier_at_start, joined_at)
    select p_week_start,
           x.user_id,
           coalesce(lp.tier, 'Perunggu'),
           coalesce(p_now, now())
      from (
          select e.user_id
            from public.xp_events as e
            join public.profiles as p on p.id = e.user_id
           where e.created_at >= v_start
             and e.created_at < v_end
             and p.username is not null
           group by e.user_id
          having sum(e.amount) >= v_min_xp
      ) as x
      join public.league_profiles as lp on lp.user_id = x.user_id
    on conflict (week_start, user_id) do nothing;
end;
$$;

comment on function public.league_ensure_entries(date, timestamptz) is
    'Helper internal: mendaftarkan peserta eligible (username ada, XP minggu >= 100) ke satu papan minggu tersebut tanpa mengubah peserta yang sudah tercatat.';

create or replace function public.league_process_week(
    p_week_start date,
    p_now timestamptz
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_now timestamptz := coalesce(p_now, now());
    v_start timestamptz;
    v_end timestamptz;
    v_min_xp bigint;
    v_max_naik integer;
    v_min_hadiah integer;
    v_n integer := 0;
    v_k integer := 0;
    v_processed timestamptz;
    v_row record;
    v_before text;
    v_after text;
    v_hasil text;
    v_reward integer;
    v_hadiah integer;
    v_inserted integer := 0;
    v_reward_key text;
begin
    insert into public.league_weeks (week_start)
    values (p_week_start)
    on conflict (week_start) do nothing;

    select w.processed_at
      into v_processed
      from public.league_weeks as w
     where w.week_start = p_week_start
     for update;

    if v_processed is not null then
        return;
    end if;

    select c.min_xp, c.max_naik, c.min_peserta_hadiah
      into v_min_xp, v_max_naik, v_min_hadiah
      from public.league_config() as c;
    v_min_xp := coalesce(v_min_xp, 100::bigint);
    v_max_naik := coalesce(v_max_naik, 3);
    v_min_hadiah := coalesce(v_min_hadiah, 4);

    v_start := p_week_start::timestamp at time zone 'Asia/Jakarta';
    v_end := v_start + interval '7 days';

    perform public.league_ensure_entries(p_week_start, v_now);

    select count(*)::integer
      into v_n
      from public.league_entries as en
     where en.week_start = p_week_start;

    if v_n = 0 then
        update public.league_weeks
           set participant_count = 0,
               processed_at = v_now
         where week_start = p_week_start;
        return;
    end if;

    v_k := least(greatest(v_max_naik, 0), v_n / 2);
    v_reward_key := 'league_reward:' || to_char(p_week_start, 'YYYY-MM-DD');

    for v_row in
        with totals as (
            select e.user_id,
                   sum(e.amount)::bigint as total_xp,
                   max(e.created_at) as reached_at
              from public.xp_events as e
             where e.created_at >= v_start
               and e.created_at < v_end
             group by e.user_id
        ),
        ranked as (
            select t.user_id,
                   p.username,
                   t.total_xp,
                   row_number() over (
                       order by t.total_xp desc, t.reached_at asc, p.username asc
                   ) as peringkat
              from totals as t
              join public.profiles as p on p.id = t.user_id
              join public.league_entries as en
                on en.week_start = p_week_start
               and en.user_id = t.user_id
             where p.username is not null
               and t.total_xp >= v_min_xp
        )
        select r.user_id,
               r.peringkat::integer as peringkat,
               r.total_xp
          from ranked as r
         order by r.peringkat
    loop
        if exists (
            select 1
              from public.league_results as res
             where res.week_start = p_week_start
               and res.user_id = v_row.user_id
        ) then
            continue;
        end if;

        select coalesce(lp.tier, 'Perunggu')
          into v_before
          from public.league_profiles as lp
         where lp.user_id = v_row.user_id;
        v_before := coalesce(v_before, 'Perunggu');
        v_after := v_before;
        v_hasil := 'tetap';
        v_hadiah := 0;
        v_reward := 0;

        if v_k > 0 and v_row.peringkat <= v_k then
            -- Zona naik: Berlian tidak bisa naik dan jatah tidak digeser.
            if v_before <> 'Berlian' then
                v_after := public.league_tier_step(v_before, 1);
                if v_after <> v_before then
                    v_hasil := 'naik';
                end if;
            end if;
        elsif v_k > 0 and v_row.peringkat > (v_n - v_k) then
            -- Zona turun: Perunggu tidak bisa turun dan jatah tidak digeser.
            if v_before <> 'Perunggu' then
                v_after := public.league_tier_step(v_before, -1);
                if v_after <> v_before then
                    v_hasil := 'turun';
                end if;
            end if;
        end if;

        if v_n >= v_min_hadiah and v_row.peringkat <= 3 then
            select coalesce((
                select rw.koin
                  from public.league_rewards() as rw
                 where rw.posisi = v_row.peringkat
            ), 0)
              into v_reward;
            if v_reward > 0 then
                insert into public.coin_ledger (user_id, delta, alasan, ref_key)
                values (v_row.user_id, v_reward, 'league_reward', v_reward_key)
                on conflict (user_id, ref_key) do nothing;
                get diagnostics v_inserted = row_count;
                if v_inserted > 0 then
                    v_hadiah := v_reward;
                end if;
            end if;
        end if;

        insert into public.league_results (
            week_start, user_id, peringkat, xp, jumlah_peserta,
            tier_sebelum, tier_sesudah, hasil, hadiah_koin, created_at
        )
        values (
            p_week_start, v_row.user_id, v_row.peringkat, v_row.total_xp, v_n,
            v_before, v_after, v_hasil, v_hadiah, v_now
        )
        on conflict (week_start, user_id) do nothing;

        if v_after <> v_before then
            update public.league_profiles
               set tier = v_after,
                   updated_at = v_now
             where user_id = v_row.user_id;

            insert into public.league_tier_history (
                week_start, user_id, tier_sebelum, tier_sesudah, hasil, created_at
            )
            values (
                p_week_start, v_row.user_id, v_before, v_after, v_hasil, v_now
            )
            on conflict (week_start, user_id) do nothing;
        end if;
    end loop;

    update public.league_weeks
       set participant_count = v_n,
           processed_at = v_now
     where week_start = p_week_start
       and processed_at is null;
end;
$$;

comment on function public.league_process_week(date, timestamptz) is
    'Helper internal: memproses satu minggu liga (ranking, naik/turun tier, hasil, riwayat, hadiah koin) secara idempoten. Hanya dipanggil league_sync di bawah advisory lock.';

create or replace function public.league_sync(p_now timestamptz)
returns date
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_now timestamptz := coalesce(p_now, now());
    v_current date;
    v_activated date;
    v_week date;
    v_processed timestamptz;
begin
    -- Satu kunci global untuk semua perubahan liga: pemanggilan
    -- bersamaan diproses berurutan sehingga minggu dan hadiah tidak dobel.
    perform pg_advisory_xact_lock(hashtext('nihongo_league'));

    if not exists (select 1 from public.league_state as s where s.id = 1) then
        insert into public.league_state (id, activated_at, activated_week_start)
        values (1, v_now, public.league_week_start(v_now))
        on conflict (id) do nothing;
    end if;

    select s.activated_week_start
      into v_activated
      from public.league_state as s
     where s.id = 1;

    v_current := public.league_week_start(v_now);
    if v_activated is null then
        v_activated := v_current;
    end if;

    if v_current >= v_activated then
        v_week := v_activated;
        while v_week < v_current loop
            perform public.league_ensure_week(v_week);
            select w.processed_at
              into v_processed
              from public.league_weeks as w
             where w.week_start = v_week
             for update;
            if v_processed is null then
                perform public.league_process_week(v_week, v_now);
            end if;
            v_week := v_week + 7;
        end loop;

        perform public.league_ensure_week(v_current);
        perform public.league_ensure_entries(v_current, v_now);
    else
        perform public.league_ensure_week(v_current);
    end if;

    return v_current;
end;
$$;

comment on function public.league_sync(timestamptz) is
    'Helper internal: mengunci liga, memproses minggu-minggu terlewat berurutan, lalu menyiapkan minggu berjalan dan peserta terbaru. Parameter waktu dipakai untuk pengujian; RPC publik memakai now().';

-- ============================================================
-- 8. RPC PUBLIK
-- ============================================================

drop function if exists public.get_weekly_leaderboard();
drop function if exists public.get_alltime_leaderboard();
drop function if exists public.get_my_rank();
drop function if exists public.get_my_league_result();
drop function if exists public.mark_league_result_seen(date);

create function public.get_weekly_leaderboard()
returns table (
    peringkat bigint,
    username text,
    avatar_id text,
    frame_item_id text,
    avatar_url text,
    tier text,
    total_xp_minggu_ini bigint,
    liga_zona text
)
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_user uuid := auth.uid();
    v_week_date date;
    v_week_start timestamptz;
    v_week_end timestamptz;
    v_min_xp bigint;
    v_n integer := 0;
begin
    if v_user is null then
        raise exception 'RANKED_AUTH_REQUIRED: Masuk dengan Google diperlukan untuk melihat leaderboard.'
            using errcode = '42501';
    end if;

    v_week_date := public.league_sync(now());
    v_week_start := v_week_date::timestamp at time zone 'Asia/Jakarta';
    v_week_end := v_week_start + interval '7 days';

    select c.min_xp into v_min_xp from public.league_config() as c;
    v_min_xp := coalesce(v_min_xp, 100::bigint);

    select count(*)::integer
      into v_n
      from public.league_entries as en
     where en.week_start = v_week_date;

    return query
    with totals as (
        select e.user_id,
               sum(e.amount)::bigint as total_xp,
               max(e.created_at) as reached_at
          from public.xp_events as e
         where e.created_at >= v_week_start
           and e.created_at < v_week_end
         group by e.user_id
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
          join public.league_entries as en
            on en.week_start = v_week_date
           and en.user_id = t.user_id
         where p.username is not null
           and t.total_xp >= v_min_xp
    )
    select r.peringkat,
           r.username,
           r.avatar_id,
           ue.frame_item_id,
           public.ranked_google_avatar_url(r.user_id) as avatar_url,
           coalesce(lp.tier, 'Perunggu') as tier,
           r.total_xp as total_xp_minggu_ini,
           public.league_zone_for(
               r.peringkat::integer,
               v_n,
               coalesce(lp.tier, 'Perunggu')
           ) as liga_zona
      from ranked as r
      left join public.user_equipment as ue on ue.user_id = r.user_id
      left join public.league_profiles as lp on lp.user_id = r.user_id
     where r.peringkat <= 50
     order by r.peringkat;
end;
$$;

comment on function public.get_weekly_leaderboard() is
    'Top 50 papan liga minggu berjalan (satu papan, peserta username + minimal 100 XP Peringkat minggu itu), termasuk frame_item_id, avatar_url aman, tier liga, dan liga_zona tampilan efektif. Memicu pemrosesan minggu lalu.';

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

    perform public.league_sync(now());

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
           coalesce(lp.tier, 'Perunggu') as tier,
           r.total_xp as total_xp_sepanjang_waktu
      from ranked as r
      left join public.user_equipment as ue on ue.user_id = r.user_id
      left join public.league_profiles as lp on lp.user_id = r.user_id
     where r.peringkat <= 50
     order by r.peringkat;
end;
$$;

comment on function public.get_alltime_leaderboard() is
    'Top 50 XP Peringkat seumur hidup dengan tier status liga saat ini, frame_item_id, dan avatar_url aman. Memicu pemrosesan minggu lalu.';

create function public.get_my_rank()
returns table (
    peringkat_minggu_ini bigint,
    xp_minggu_ini bigint,
    peringkat_sepanjang_waktu bigint,
    xp_sepanjang_waktu bigint,
    tier text,
    liga_minggu date,
    liga_terdaftar boolean,
    liga_jumlah_peserta integer,
    liga_min_xp bigint,
    liga_xp_kurang bigint,
    liga_naik integer,
    liga_turun integer,
    liga_zona text
)
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_user uuid := auth.uid();
    v_week_date date;
    v_week_start timestamptz;
    v_week_end timestamptz;
    v_week_xp bigint;
    v_week_rank bigint;
    v_alltime_xp bigint;
    v_alltime_rank bigint;
    v_tier text;
    v_registered boolean := false;
    v_n integer := 0;
    v_k integer := 0;
    v_min_xp bigint;
    v_max_naik integer;
    v_xp_kurang bigint := 0;
    v_zona text := '';
begin
    if v_user is null then
        raise exception 'LEAGUE_AUTH_REQUIRED: Masuk dengan Google diperlukan untuk melihat peringkatmu.'
            using errcode = '42501';
    end if;

    v_week_date := public.league_sync(now());
    v_week_start := v_week_date::timestamp at time zone 'Asia/Jakarta';
    v_week_end := v_week_start + interval '7 days';

    v_tier := public.league_ensure_profile(v_user);
    v_tier := coalesce(v_tier, 'Perunggu');

    select c.min_xp, c.max_naik
      into v_min_xp, v_max_naik
      from public.league_config() as c;
    v_min_xp := coalesce(v_min_xp, 100::bigint);
    v_max_naik := coalesce(v_max_naik, 3);

    v_week_xp := public.ranked_xp_between(v_user, v_week_start, v_week_end);
    v_alltime_xp := public.ranked_xp_between(v_user, '-infinity'::timestamptz, 'infinity'::timestamptz);
    v_alltime_rank := public.ranked_rank_between(v_user, '-infinity'::timestamptz, 'infinity'::timestamptz);

    select exists (
        select 1
          from public.league_entries as en
         where en.week_start = v_week_date
           and en.user_id = v_user
    ) into v_registered;

    select count(*)::integer
      into v_n
      from public.league_entries as en
     where en.week_start = v_week_date;

    v_k := least(greatest(v_max_naik, 0), v_n / 2);

    if v_registered then
        -- Peringkat mingguan untuk peserta = peringkat di papan liga
        -- (hanya peserta ber-username dengan XP >= min_xp).
        v_week_rank := public.league_rank_for(v_week_date, v_user);
        v_xp_kurang := 0;
        v_zona := public.league_zone_for(
            case when v_week_rank is null then null else v_week_rank::integer end,
            v_n,
            v_tier
        );
    else
        -- Belum peserta liga (tanpa username atau XP minggu < min_xp):
        -- tidak punya peringkat di papan liga.
        v_week_rank := null;
        v_xp_kurang := greatest(
            0::bigint,
            v_min_xp - greatest(coalesce(v_week_xp, 0::bigint), 0::bigint)
        );
        v_zona := '';
    end if;

    return query
    select v_week_rank,
           coalesce(v_week_xp, 0::bigint),
           v_alltime_rank,
           coalesce(v_alltime_xp, 0::bigint),
           v_tier,
           v_week_date,
           v_registered,
           v_n,
           v_min_xp,
           v_xp_kurang,
           v_k,
           v_k,
           v_zona;
end;
$$;

comment on function public.get_my_rank() is
    'Peringkat & XP mingguan/sepanjang waktu milik pemanggil, status tier liga, status peserta liga minggu berjalan, kekurangan XP untuk ikut liga, jumlah naik/turun, dan zona tampilan efektif. Tidak ada lagi progres XP menuju tier berikutnya.';

create function public.get_my_league_result()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_user uuid := auth.uid();
    v_row public.league_results%rowtype;
begin
    if v_user is null then
        raise exception 'LEAGUE_AUTH_REQUIRED: Masuk dengan Google diperlukan untuk melihat hasil liga.'
            using errcode = '42501';
    end if;

    perform public.league_sync(now());

    select r.*
      into v_row
      from public.league_results as r
     where r.user_id = v_user
       and r.sudah_dilihat_at is null
     order by r.week_start desc
     limit 1;

    if not found then
        return jsonb_build_object('ada', false);
    end if;

    return jsonb_build_object(
        'ada', true,
        'minggu', v_row.week_start,
        'peringkat', v_row.peringkat,
        'xp', v_row.xp,
        'jumlah_peserta', v_row.jumlah_peserta,
        'tier_sebelum', v_row.tier_sebelum,
        'tier_sesudah', v_row.tier_sesudah,
        'hasil', v_row.hasil,
        'hadiah_koin', v_row.hadiah_koin
    );
end;
$$;

comment on function public.get_my_league_result() is
    'Mengembalikan hasil liga terbaru milik pemanggil yang belum dilihat (ada=false bila tidak ada). Hanya hasil terbaru yang ditampilkan; riwayat dan hadiah tiap minggu tetap tersimpan di league_results/coin_ledger.';

create function public.mark_league_result_seen(p_week_start date)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_user uuid := auth.uid();
    v_updated integer := 0;
begin
    if v_user is null then
        raise exception 'LEAGUE_AUTH_REQUIRED: Masuk dengan Google diperlukan untuk menandai hasil liga.'
            using errcode = '42501';
    end if;

    if p_week_start is null then
        return jsonb_build_object('sukses', false, 'alasan', 'tanggal_tidak_valid');
    end if;

    perform pg_advisory_xact_lock(hashtext(v_user::text));

    -- Menandai hasil minggu tersebut dan hasil lebih lama yang belum
    -- dilihat sekaligus, sehingga layar hasil hanya muncul sekali.
    update public.league_results as r
       set sudah_dilihat_at = coalesce(r.sudah_dilihat_at, now())
     where r.user_id = v_user
       and r.week_start <= p_week_start
       and r.sudah_dilihat_at is null;
    get diagnostics v_updated = row_count;

    return jsonb_build_object(
        'sukses', true,
        'minggu', p_week_start,
        'ditandai', v_updated
    );
end;
$$;

comment on function public.mark_league_result_seen(date) is
    'Menandai hasil liga milik pemanggil sampai minggu p_week_start sebagai sudah dilihat. Idempoten; tidak mengubah riwayat atau hadiah.';

-- ============================================================
-- 9. HAK EKSEKUSI FUNGSI
-- ============================================================

-- Helper internal & fungsi pemroses: tidak boleh dipanggil client.
revoke all on function public.league_config() from public, anon, authenticated;
revoke all on function public.league_rewards() from public, anon, authenticated;
revoke all on function public.league_week_start(timestamptz) from public, anon, authenticated;
revoke all on function public.league_tier_step(text, integer) from public, anon, authenticated;
revoke all on function public.league_zone_for(integer, integer, text) from public, anon, authenticated;
revoke all on function public.league_rank_for(date, uuid) from public, anon, authenticated;
revoke all on function public.league_ensure_profile(uuid) from public, anon, authenticated;
revoke all on function public.league_profiles_after_profile_insert() from public, anon, authenticated;
revoke all on function public.league_ensure_week(date) from public, anon, authenticated;
revoke all on function public.league_ensure_entries(date, timestamptz) from public, anon, authenticated;
revoke all on function public.league_process_week(date, timestamptz) from public, anon, authenticated;
revoke all on function public.league_sync(timestamptz) from public, anon, authenticated;

-- RPC publik: hanya authenticated.
revoke all on function public.get_weekly_leaderboard() from public, anon, authenticated;
revoke all on function public.get_alltime_leaderboard() from public, anon, authenticated;
revoke all on function public.get_my_rank() from public, anon, authenticated;
revoke all on function public.get_my_league_result() from public, anon, authenticated;
revoke all on function public.mark_league_result_seen(date) from public, anon, authenticated;

grant execute on function public.get_weekly_leaderboard() to authenticated;
grant execute on function public.get_alltime_leaderboard() to authenticated;
grant execute on function public.get_my_rank() to authenticated;
grant execute on function public.get_my_league_result() to authenticated;
grant execute on function public.mark_league_result_seen(date) to authenticated;
