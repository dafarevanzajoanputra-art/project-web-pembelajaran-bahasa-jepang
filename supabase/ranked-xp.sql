-- ============================================================
-- Nihongo Notebook - XP Peringkat tervalidasi server (Tahap 4)
-- Jalankan seluruh file ini di Supabase Dashboard > SQL Editor
-- SETELAH supabase/schema.sql dan supabase/progress.sql.
-- Aman dijalankan ulang (idempoten).
-- ============================================================
--
-- KETERBATASAN ANTI-CURANG (WAJIB DIBACA):
-- Soal, kunci jawaban, dan jumlah jawaban benar tetap dihitung di
-- browser, sehingga server TIDAK DAPAT memverifikasi bahwa jawaban
-- benar-benar dipilih dengan jujur. Mitigasi di file ini (waktu server,
-- waktu minimum per sesi, klaim sekali per sesi, validasi rentang,
-- batas harian, dan idempotensi materi) hanya MEMPERSEMPIT peluang
-- penyalahgunaan; sistem ini TIDAK KEKAL terhadap kecurangan.
--
-- XP Level (lama) tetap dihitung lokal dari progres belajar dan boleh
-- dipakai tamu/offline. XP Peringkat (file ini) hanya dicatat lewat
-- RPC SECURITY DEFINER untuk pengguna login dan hanya ini yang dipakai
-- leaderboard serta tier.
-- ============================================================

-- ============================================================
-- 1. TABEL SUMBER KEBENARAN XP PERINGKAT
-- ============================================================

create table if not exists public.quiz_sessions (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references auth.users(id) on delete cascade,
    source text not null,
    level text not null,
    ref text,
    total_questions int not null,
    started_at timestamptz not null default now(),
    completed_at timestamptz,
    constraint quiz_sessions_source_check check (source in ('quiz', 'kanji_quiz', 'daily_challenge')),
    constraint quiz_sessions_level_check check (level in ('n5', 'n4')),
    constraint quiz_sessions_total_questions_check check (total_questions > 0)
);

comment on table public.quiz_sessions is
    'Sesi kuis XP Peringkat (Tahap 4). Waktu mulai/selesai memakai jam server; completed_at NULL berarti belum diklaim.';
comment on column public.quiz_sessions.user_id is
    'Pemilik sesi; mengacu ke auth.users dan ikut terhapus saat akun dihapus.';
comment on column public.quiz_sessions.source is
    'Sumber: quiz (tata bahasa), kanji_quiz, atau daily_challenge.';
comment on column public.quiz_sessions.total_questions is
    'Jumlah soal final yang ditentukan server: 10 untuk quiz/kanji_quiz, 25 untuk daily_challenge.';
comment on column public.quiz_sessions.started_at is
    'Waktu server saat sesi dimulai; dipakai untuk batas umur 2 jam dan waktu minimum pengerjaan.';
comment on column public.quiz_sessions.completed_at is
    'Waktu server saat XP Peringkat diklaim; NULL berarti sesi masih terbuka.';

create table if not exists public.xp_events (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references auth.users(id) on delete cascade,
    source text not null,
    level text not null,
    amount int not null,
    idempotency_key text not null,
    created_at timestamptz not null default now(),
    constraint xp_events_source_check check (source in ('quiz', 'kanji_quiz', 'daily_challenge', 'material_read')),
    constraint xp_events_level_check check (level in ('n5', 'n4')),
    constraint xp_events_amount_check check (amount > 0),
    constraint xp_events_user_idempotency_key unique (user_id, idempotency_key)
);

comment on table public.xp_events is
    'Catatan kejadian XP Peringkat (Tahap 4). Satu baris = XP yang benar-benar diberikan server setelah batas harian; sumber kebenaran leaderboard dan tier.';
comment on column public.xp_events.amount is
    'Jumlah XP Peringkat yang diberikan (selalu > 0; klaim yang menghasilkan 0 tidak disimpan sebagai event).';
comment on column public.xp_events.idempotency_key is
    'Kunci unik per pengguna: session:<id sesi> atau material:<level>:<bab>; mencegah klaim ganda.';
comment on column public.xp_events.created_at is
    'Waktu server pencatatan; dipakai untuk batas harian dan mingguan zona Asia/Jakarta.';

-- Index untuk query batas harian, leaderboard mingguan, dan leaderboard sepanjang waktu.
create index if not exists xp_events_created_at_idx
    on public.xp_events (created_at);
create index if not exists xp_events_user_created_at_idx
    on public.xp_events (user_id, created_at);
create index if not exists quiz_sessions_user_open_idx
    on public.quiz_sessions (user_id, started_at)
    where completed_at is null;
create index if not exists quiz_sessions_user_completed_idx
    on public.quiz_sessions (user_id, completed_at);

-- ============================================================
-- 2. ROW LEVEL SECURITY & GRANT MINIMAL
-- Client hanya boleh SELECT baris miliknya sendiri.
-- Tidak ada policy/GRANT INSERT, UPDATE, atau DELETE.
-- Penulisan hanya lewat fungsi SECURITY DEFINER di file ini.
-- ============================================================

alter table public.quiz_sessions enable row level security;
alter table public.xp_events enable row level security;

revoke all on table public.quiz_sessions from public, anon, authenticated;
revoke all on table public.xp_events from public, anon, authenticated;

grant select on table public.quiz_sessions to authenticated;
grant select on table public.xp_events to authenticated;

drop policy if exists quiz_sessions_select_own on public.quiz_sessions;
create policy quiz_sessions_select_own
on public.quiz_sessions
for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists xp_events_select_own on public.xp_events;
create policy xp_events_select_own
on public.xp_events
for select
to authenticated
using (auth.uid() = user_id);

-- Tidak ada policy INSERT/UPDATE/DELETE: default-deny RLS menolak semuanya
-- walaupun suatu saat ada GRANT yang keliru diberikan. Anon tidak punya
-- policy maupun GRANT sama sekali.

-- ============================================================
-- 3. AMBANG TIER DI SATU TEMPAT
-- Ubah nilai di public.rank_tiers() bila ambang tier ingin diubah.
-- Tier dihitung dari total XP Peringkat sepanjang waktu.
-- ============================================================

create or replace function public.rank_tiers()
returns table (urutan integer, tier text, min_xp bigint)
language sql
immutable
set search_path = ''
as $$
    select *
    from (
        values
            (1, 'Perunggu', 0::bigint),
            (2, 'Perak', 500::bigint),
            (3, 'Emas', 2000::bigint),
            (4, 'Safir', 6000::bigint),
            (5, 'Berlian', 15000::bigint)
    ) as t(urutan, tier, min_xp)
$$;

comment on function public.rank_tiers() is
    'Satu-satunya tempat ambang tier XP Peringkat: Perunggu 0, Perak 500, Emas 2000, Safir 6000, Berlian 15000.';

create or replace function public.rank_tier_for_xp(p_xp bigint)
returns text
language sql
immutable
set search_path = ''
as $$
    select t.tier
      from public.rank_tiers() as t
     where t.min_xp <= greatest(coalesce(p_xp, 0::bigint), 0::bigint)
     order by t.min_xp desc
     limit 1
$$;

comment on function public.rank_tier_for_xp(bigint) is
    'Mengembalikan nama tier untuk total XP Peringkat tertentu berdasarkan public.rank_tiers().';

-- ============================================================
-- 4. HELPER INTERNAL (bukan RPC untuk client)
-- ============================================================

create or replace function public.ranked_xp_between(
    p_user uuid,
    p_from timestamptz,
    p_to timestamptz
)
returns bigint
language sql
stable
set search_path = ''
as $$
    select coalesce(sum(e.amount), 0)::bigint
      from public.xp_events as e
     where e.user_id = p_user
       and e.created_at >= p_from
       and e.created_at < p_to
$$;

create or replace function public.ranked_rank_between(
    p_user uuid,
    p_from timestamptz,
    p_to timestamptz
)
returns bigint
language plpgsql
stable
set search_path = ''
as $$
declare
    v_username text;
    v_total bigint;
    v_reached timestamptz;
    v_rank bigint;
begin
    select p.username
      into v_username
      from public.profiles as p
     where p.id = p_user;

    if v_username is null then
        return null;
    end if;

    select coalesce(sum(e.amount), 0)::bigint, max(e.created_at)
      into v_total, v_reached
      from public.xp_events as e
     where e.user_id = p_user
       and e.created_at >= p_from
       and e.created_at < p_to;

    if v_total <= 0 then
        return null;
    end if;

    -- Peringkat = jumlah pengguna berXP > 0 yang berada di atas pengguna ini + 1.
    -- Seri XP dimenangkan oleh yang lebih dulu mencapai total tersebut,
    -- lalu username sebagai penentu akhir yang deterministik.
    with totals as (
        select e.user_id,
               sum(e.amount)::bigint as total_xp,
               max(e.created_at) as reached_at
          from public.xp_events as e
         where e.created_at >= p_from
           and e.created_at < p_to
         group by e.user_id
        having sum(e.amount) > 0
    )
    select count(*)::bigint + 1
      into v_rank
      from totals as t
      join public.profiles as p on p.id = t.user_id
     where p.username is not null
       and (
           t.total_xp > v_total
           or (
               t.total_xp = v_total
               and (
                   t.reached_at < v_reached
                   or (t.reached_at = v_reached and p.username < v_username)
               )
           )
       );

    return v_rank;
end;
$$;

-- ============================================================
-- 5. RPC: MULAI SESI KUIS
-- ============================================================

create or replace function public.start_quiz_session(
    p_source text,
    p_level text,
    p_ref text,
    p_total_questions integer
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_user uuid := auth.uid();
    v_expected_total integer;
    v_ref text;
    v_session_id uuid;
begin
    if v_user is null then
        raise exception 'RANKED_AUTH_REQUIRED: Masuk dengan Google diperlukan untuk XP Peringkat.'
            using errcode = '42501';
    end if;

    -- Kunci per pengguna juga saat start agar batas sesi terbuka tidak bisa ditembus request bersamaan.
    perform pg_advisory_xact_lock(hashtext(v_user::text));

    if p_source is null or p_source not in ('quiz', 'kanji_quiz', 'daily_challenge') then
        raise exception 'RANKED_INVALID_SOURCE: Sumber kuis tidak dikenal untuk XP Peringkat.'
            using errcode = '22023';
    end if;

    if p_level is null or p_level not in ('n5', 'n4') then
        raise exception 'RANKED_INVALID_LEVEL: Level XP Peringkat harus n5 atau n4.'
            using errcode = '22023';
    end if;

    -- Jumlah soal ditentukan server, bukan dari client.
    v_expected_total := case p_source
        when 'quiz' then 10
        when 'kanji_quiz' then 10
        when 'daily_challenge' then 25
    end;

    if p_total_questions is distinct from v_expected_total then
        raise exception 'RANKED_INVALID_TOTAL: Jumlah soal untuk sumber ini harus %.', v_expected_total
            using errcode = '22023';
    end if;

    v_ref := case
        when p_source = 'daily_challenge' then null
        else nullif(btrim(p_ref), '')
    end;

    -- Maksimal 5 sesi terbuka per pengguna. Sesi yang ditinggalkan (keluar di tengah kuis)
    -- tidak boleh mengunci pengguna, jadi yang paling lama dihapus untuk memberi tempat.
    delete from public.quiz_sessions
     where id in (
        select q.id
          from public.quiz_sessions as q
         where q.user_id = v_user
           and q.completed_at is null
         order by q.started_at desc
        offset 4
     );

    insert into public.quiz_sessions (user_id, source, level, ref, total_questions)
    values (v_user, p_source, p_level, v_ref, v_expected_total)
    returning id into v_session_id;

    return v_session_id;
end;
$$;

comment on function public.start_quiz_session(text, text, text, integer) is
    'Membuat sesi kuis XP Peringkat memakai waktu server. Jumlah soal divalidasi (10/10/25) dan sesi terbuka dibatasi 5 per pengguna.';

-- ============================================================
-- 6. RPC: KLAIM XP PERINGKAT KUIS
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

    -- Klaim ulang sesi yang sudah selesai: tidak menambah XP lagi.
    if v_session.completed_at is not null then
        v_today_after := public.ranked_xp_between(v_user, v_day_start, v_day_end);
        v_week_after := public.ranked_xp_between(v_user, v_week_start, v_week_end);
        return jsonb_build_object(
            'xp_diberikan', 0,
            'total_xp_hari_ini', v_today_after,
            'batas_tercapai', v_today_after >= 1500,
            'total_xp_minggu_ini', v_week_after,
            'sudah_diklaim', true,
            'harian_sudah_diklaim', false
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

    v_today_after := public.ranked_xp_between(v_user, v_day_start, v_day_end);
    v_week_after := public.ranked_xp_between(v_user, v_week_start, v_week_end);

    return jsonb_build_object(
        'xp_diberikan', v_award,
        'total_xp_hari_ini', v_today_after,
        'batas_tercapai', v_today_after >= 1500,
        'total_xp_minggu_ini', v_week_after,
        'sudah_diklaim', false,
        'harian_sudah_diklaim', v_daily_already
    );
end;
$$;

comment on function public.award_quiz_xp(uuid, integer) is
    'Mengklaim XP Peringkat untuk sesi kuis milik pemanggil. Validasi umur 2 jam, waktu minimum 2 detik/soal, rentang correct_count, rumus server, batas 1500/hari Asia/Jakarta, dan idempotensi session:<id>.';

-- ============================================================
-- 7. RPC: KLAIM XP PERINGKAT BACA MATERI
-- ============================================================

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

    v_today_after := public.ranked_xp_between(v_user, v_day_start, v_day_end);
    v_week_after := public.ranked_xp_between(v_user, v_week_start, v_week_end);

    return jsonb_build_object(
        'xp_diberikan', v_award,
        'total_xp_hari_ini', v_today_after,
        'batas_tercapai', v_today_after >= 1500,
        'total_xp_minggu_ini', v_week_after,
        'sudah_diklaim', v_already,
        'batas_materi_harian', v_claim_limit
    );
end;
$$;

comment on function public.award_material_xp(text, integer) is
    'Mengklaim XP Peringkat baca materi baru: tetap 15 XP, sekali per bab per level lewat material:<level>:<bab>, maksimal 10 klaim materi per hari, dan ikut batas harian 1500 XP Asia/Jakarta.';

-- ============================================================
-- 8. RPC LEADERBOARD & PERINGKAT SENDIRI
-- Hanya username, avatar_id, tier, dan total XP yang diekspos;
-- email dan user_id tidak pernah dikembalikan ke client.
-- ============================================================

create or replace function public.get_weekly_leaderboard()
returns table (
    peringkat bigint,
    username text,
    avatar_id text,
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
           -- Tier selalu dari total XP Peringkat seumur hidup, bukan XP mingguan.
           public.rank_tier_for_xp((
               select coalesce(sum(e2.amount), 0)::bigint
                 from public.xp_events as e2
                where e2.user_id = r.user_id
           )) as tier,
           r.total_xp as total_xp_minggu_ini
      from ranked as r
     where r.peringkat <= 50
     order by r.peringkat;
end;
$$;

comment on function public.get_weekly_leaderboard() is
    'Top 50 XP Peringkat minggu berjalan (mulai Senin 00:00 Asia/Jakarta). Seri diurutkan yang lebih dulu mencapai XP, lalu username. Hanya username, avatar_id, tier, dan total XP.';

create or replace function public.get_alltime_leaderboard()
returns table (
    peringkat bigint,
    username text,
    avatar_id text,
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
           public.rank_tier_for_xp(r.total_xp) as tier,
           r.total_xp as total_xp_sepanjang_waktu
      from ranked as r
     where r.peringkat <= 50
     order by r.peringkat;
end;
$$;

comment on function public.get_alltime_leaderboard() is
    'Top 50 XP Peringkat seumur hidup. Format sama dengan leaderboard mingguan; hanya username, avatar_id, tier, dan total XP.';

create or replace function public.get_my_rank()
returns table (
    peringkat_minggu_ini bigint,
    xp_minggu_ini bigint,
    peringkat_sepanjang_waktu bigint,
    xp_sepanjang_waktu bigint,
    tier text,
    tier_berikutnya text,
    xp_menuju_tier_berikutnya integer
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
    v_week_xp bigint;
    v_week_rank bigint;
    v_alltime_xp bigint;
    v_alltime_rank bigint;
    v_tier text;
    v_next_tier text;
    v_next_min bigint;
    v_remaining_to_next integer;
begin
    if v_user is null then
        raise exception 'RANKED_AUTH_REQUIRED: Masuk dengan Google diperlukan untuk melihat peringkatmu.'
            using errcode = '42501';
    end if;

    v_week_start := date_trunc('week', now() at time zone 'Asia/Jakarta') at time zone 'Asia/Jakarta';
    v_week_end := v_week_start + interval '7 days';

    v_week_xp := public.ranked_xp_between(v_user, v_week_start, v_week_end);
    v_alltime_xp := public.ranked_xp_between(v_user, '-infinity'::timestamptz, 'infinity'::timestamptz);
    v_week_rank := public.ranked_rank_between(v_user, v_week_start, v_week_end);
    v_alltime_rank := public.ranked_rank_between(v_user, '-infinity'::timestamptz, 'infinity'::timestamptz);

    select t.tier
      into v_tier
      from public.rank_tiers() as t
     where t.min_xp <= greatest(v_alltime_xp, 0::bigint)
     order by t.min_xp desc
     limit 1;

    select t.tier, t.min_xp
      into v_next_tier, v_next_min
      from public.rank_tiers() as t
     where t.min_xp > greatest(v_alltime_xp, 0::bigint)
     order by t.min_xp asc
     limit 1;

    v_remaining_to_next := case
        when v_next_tier is null then null
        else (v_next_min - greatest(v_alltime_xp, 0::bigint))::integer
    end;

    return query
    select v_week_rank,
           v_week_xp,
           v_alltime_rank,
           v_alltime_xp,
           v_tier,
           v_next_tier,
           v_remaining_to_next;
end;
$$;

comment on function public.get_my_rank() is
    'Peringkat & XP mingguan/sepanjang waktu milik pemanggil (termasuk di luar top 50), tier saat ini, tier berikutnya, dan sisa XP menuju tier berikutnya.';

-- ============================================================
-- 9. HAK EKSEKUSI FUNGSI
-- Helper internal: tidak boleh dipanggil langsung client.
-- RPC publik: hanya authenticated; PUBLIC dan anon dicabut.
-- ============================================================

revoke all on function public.rank_tiers() from public, anon, authenticated;
revoke all on function public.rank_tier_for_xp(bigint) from public, anon, authenticated;
revoke all on function public.ranked_xp_between(uuid, timestamptz, timestamptz) from public, anon, authenticated;
revoke all on function public.ranked_rank_between(uuid, timestamptz, timestamptz) from public, anon, authenticated;

revoke all on function public.start_quiz_session(text, text, text, integer) from public, anon, authenticated;
revoke all on function public.award_quiz_xp(uuid, integer) from public, anon, authenticated;
revoke all on function public.award_material_xp(text, integer) from public, anon, authenticated;
revoke all on function public.get_weekly_leaderboard() from public, anon, authenticated;
revoke all on function public.get_alltime_leaderboard() from public, anon, authenticated;
revoke all on function public.get_my_rank() from public, anon, authenticated;

grant execute on function public.start_quiz_session(text, text, text, integer) to authenticated;
grant execute on function public.award_quiz_xp(uuid, integer) to authenticated;
grant execute on function public.award_material_xp(text, integer) to authenticated;
grant execute on function public.get_weekly_leaderboard() to authenticated;
grant execute on function public.get_alltime_leaderboard() to authenticated;
grant execute on function public.get_my_rank() to authenticated;
