"use strict";

/* ============================================================
   XP PERINGKAT, LIGA MINGGUAN, PAPAN PERINGKAT & MATERI
   (TAHAP 4 + TAHAP 5 LIGA MINGGUAN)
   - XP Level tetap dihitung lokal di app.js (tamu & offline).
   - XP Peringkat hanya dicatat server lewat RPC Supabase untuk
     pengguna login. Tidak ada antrean offline.
   - Tier berasal dari Liga Mingguan server (league_profiles),
     bukan lagi dari total XP sepanjang waktu.
   - Modul ini aman saat fitur belum tersedia: tamu dan mock tanpa
     .rpc tidak pernah memanggil RPC dan tidak melempar error.
   ============================================================ */

(() => {
    const TIER_ORDER = ["Perunggu", "Perak", "Emas", "Safir", "Berlian"];
    const LEAGUE_ZONES = ["naik", "turun", "bertahan_berlian", "bertahan_perunggu"];
    const DAILY_XP_CAP = 1500;
    const DAILY_MATERIAL_LIMIT = 10;
    const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;
    const DAY_MS = 24 * 60 * 60 * 1000;
    const WEEK_MS = 7 * DAY_MS;
    const MATERIAL_OFFLINE_THROTTLE_MS = 60000;
    const MAX_LEADERBOARD_ROWS = 50;

    const state = {
        activeTab: "weekly",
        screenActive: false,
        boards: {
            weekly: { status: "idle", rows: [], errorKind: "" },
            alltime: { status: "idle", rows: [], errorKind: "" }
        },
        boardSeq: { weekly: 0, alltime: 0 },
        myRank: { status: "idle", data: null, errorKind: "", userId: null, refreshing: false },
        myRankSeq: 0,
        countdownTimer: null,
        nextResetAt: 0,
        activeQuiz: null,
        materialOfflineToastAt: 0,
        leagueResult: {
            checkedFor: null,
            checkingFor: null,
            marking: false,
            data: null,
            seq: 0
        }
    };

    /* ---------- Helper umum & akses aman ---------- */

    function byId(id) {
        return document.getElementById(id);
    }

    function pad2(value) {
        return String(value).padStart(2, "0");
    }

    function escapeHtml(value) {
        return String(value == null ? "" : value)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    function formatXp(value) {
        const number = Math.max(0, Math.round(Number(value) || 0));
        return String(number).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    }

    function toInteger(value, fallback = 0) {
        const number = Number(value);
        return Number.isFinite(number) ? Math.trunc(number) : fallback;
    }

    function toNonNegativeInt(value) {
        const number = Number(value);
        return Number.isFinite(number) && number > 0 ? Math.floor(number) : 0;
    }

    function nullableNumber(value) {
        if (value === null || value === undefined || value === "") return null;
        const number = Number(value);
        return Number.isFinite(number) ? number : null;
    }

    function toRankNumber(value) {
        const number = nullableNumber(value);
        return number !== null && number > 0 ? Math.floor(number) : null;
    }

    function toRemainingXp(value) {
        const number = nullableNumber(value);
        return number !== null && number >= 0 ? Math.floor(number) : null;
    }

    function getAuthState() {
        return typeof authState !== "undefined" && authState ? authState : null;
    }

    function getSessionUser() {
        const auth = getAuthState();
        return auth && auth.session && auth.session.user ? auth.session.user : null;
    }

    function getAuthProfile() {
        const auth = getAuthState();
        return auth && auth.profile ? auth.profile : null;
    }

    function getProfileUsername() {
        const profile = getAuthProfile();
        if (!profile || typeof profile.username !== "string") return "";
        return profile.username.trim();
    }

    function getClient() {
        const auth = getAuthState();
        return auth && auth.client ? auth.client : null;
    }

    function hasRpcFunction() {
        const client = getClient();
        return Boolean(client && typeof client.rpc === "function");
    }

    function notify(message, variant = "info") {
        if (typeof showToast !== "function") return;
        try {
            showToast(message, variant);
        } catch (error) {
            // Abaikan kegagalan UI notifikasi.
        }
    }

    function safePlaySfx(name) {
        if (typeof playSfx !== "function") return;
        try {
            playSfx(name);
        } catch (error) {
            // Abaikan.
        }
    }

    /* ---------- Tier ---------- */

    function canonicalTier(value) {
        const raw = String(value == null ? "" : value).trim();
        if (!raw) return "";
        const match = TIER_ORDER.find(tier => tier.toLowerCase() === raw.toLowerCase());
        return match || "";
    }

    function normalizeTier(value) {
        return canonicalTier(value) || TIER_ORDER[0];
    }

    function tierBadgeMarkup(tier) {
        const normalized = normalizeTier(tier);
        return `<span class="tier-badge tier-${normalized.toLowerCase()}">${escapeHtml(normalized)}</span>`;
    }

    function normalizeLeagueZone(value) {
        const raw = String(value == null ? "" : value).trim().toLowerCase();
        return LEAGUE_ZONES.includes(raw) ? raw : "";
    }

    function leagueZoneMarkup(zone) {
        const normalized = normalizeLeagueZone(zone);
        if (normalized === "naik") {
            return '<span class="league-zone league-zone--up"><span class="league-zone-arrow" aria-hidden="true">&uarr;</span> Naik</span>';
        }
        if (normalized === "turun") {
            return '<span class="league-zone league-zone--down"><span class="league-zone-arrow" aria-hidden="true">&darr;</span> Turun</span>';
        }
        if (normalized === "bertahan_berlian") {
            return '<span class="league-zone league-zone--hold">Bertahan di Berlian</span>';
        }
        if (normalized === "bertahan_perunggu") {
            return '<span class="league-zone league-zone--hold">Bertahan di Perunggu</span>';
        }
        return "";
    }

    function leagueZoneExplanation(zone) {
        const normalized = normalizeLeagueZone(zone);
        if (normalized === "naik") {
            return "Kamu di zona naik. Pertahankan posisi sampai Senin 00.00 WIB untuk naik satu tier.";
        }
        if (normalized === "turun") {
            return "Kamu di zona turun. Naikkan posisi sebelum Senin 00.00 WIB agar tidak turun tier.";
        }
        if (normalized === "bertahan_berlian") {
            return "Bertahan di Berlian: kamu di zona atas, tetapi Berlian adalah tier tertinggi.";
        }
        if (normalized === "bertahan_perunggu") {
            return "Bertahan di Perunggu: kamu di zona bawah, tetapi Perunggu adalah tier terendah.";
        }
        return "Posisi aman: tier tetap bila tidak masuk zona naik atau turun.";
    }

    /* ---------- RPC & klasifikasi error ---------- */

    function makeLocalError(code, message) {
        return { code, message, __local: true };
    }

    async function callRpc(fnName, args) {
        const client = getClient();
        if (!client || typeof client.rpc !== "function") {
            return {
                data: null,
                error: makeLocalError("RANKED_RPC_UNAVAILABLE", "Fitur XP Peringkat belum tersedia di perangkat ini.")
            };
        }
        try {
            const response = await client.rpc(fnName, args || {});
            if (response && typeof response === "object" && ("data" in response || "error" in response)) {
                return {
                    data: response.data !== undefined ? response.data : null,
                    error: response.error || null
                };
            }
            return { data: response !== undefined ? response : null, error: null };
        } catch (error) {
            return { data: null, error: error || new Error("RPC gagal") };
        }
    }

    function errorText(error) {
        if (!error) return "";
        if (typeof error === "string") return error;
        const parts = [];
        if (error.message) parts.push(String(error.message));
        if (error.details) parts.push(String(error.details));
        if (error.hint) parts.push(String(error.hint));
        if (error.error_description) parts.push(String(error.error_description));
        if (error.name) parts.push(String(error.name));
        return parts.join(" ");
    }

    function classifyRpcError(error) {
        if (error && error.__local && error.code === "RANKED_RPC_UNAVAILABLE") return "unavailable";
        const code = error && error.code != null ? String(error.code) : "";
        const status = error && error.status != null ? Number(error.status) : 0;
        const lower = errorText(error).toLowerCase();

        // Token error domain XP Peringkat dicek lebih dulu agar
        // RANKED_SESSION_EXPIRED / RANKED_SESSION_NOT_FOUND tidak
        // tertangkap regex "session ... expired/not found" milik auth.
        if (/ranked_session_expired/.test(lower)) return "session_expired";
        if (/ranked_session_not_found/.test(lower)) return "session_not_found";
        if (/ranked_too_fast/.test(lower)) return "too_fast";
        if (/ranked_too_many_open/.test(lower)) return "too_many_open";
        if (/ranked_invalid_count/.test(lower)) return "invalid_count";
        if (/ranked_invalid_total/.test(lower)) return "invalid_total";
        if (/ranked_invalid_source/.test(lower)) return "invalid_source";
        if (/ranked_invalid_level/.test(lower)) return "invalid_level";
        if (/ranked_invalid_chapter/.test(lower)) return "invalid_chapter";

        if (/ranked_auth_required/.test(lower)
            || status === 401
            || code === "PGRST301"
            || code === "PGRST303"
            || /jwt (is )?expired|invalid jwt|token.*(expired|invalid)|refresh token|not authenticated|session.*(missing|expired|not found)/.test(lower)) {
            return "auth";
        }
        if (status === 429 || code === "429" || /rate limit|too many requests|request rate|too many attempts/.test(lower)) {
            return "rate_limit";
        }
        if (code === "PGRST202"
            || code === "42883"
            || /could not find the function|function .* does not exist|schema cache|permission denied for function|ranked_rpc_unavailable/.test(lower)) {
            return "unavailable";
        }
        if (/failed to fetch|networkerror|network request failed|network error|load failed|fetch failed|econnrefused|econnreset|etimedout|aborted|enotfound|offline/.test(lower)) {
            return "network";
        }
        return "generic";
    }

    function expireAuthSafely() {
        if (typeof handleExpiredAuthSession === "function") {
            try {
                handleExpiredAuthSession();
                return;
            } catch (error) {
                // Lanjut ke notifikasi cadangan di bawah.
            }
        }
        notify("Sesi login sudah berakhir. Silakan masuk lagi.", "warn");
    }

    /* ---------- Normalisasi payload server ---------- */

    function normalizeSessionId(data) {
        let value = data;
        if (Array.isArray(value)) value = value[0];
        if (value && typeof value === "object") {
            value = value.id ?? value.session_id ?? value.start_quiz_session ?? null;
        }
        return typeof value === "string" && value.trim() ? value.trim() : "";
    }

    function extractRows(data) {
        if (Array.isArray(data)) return data;
        if (data && typeof data === "object") return [data];
        return [];
    }

    function extractSingleRow(data) {
        if (Array.isArray(data)) {
            return data.length && data[0] && typeof data[0] === "object" ? data[0] : null;
        }
        return data && typeof data === "object" ? data : null;
    }

    function normalizeLeaderboardRows(data, tab) {
        const xpKey = tab === "weekly" ? "total_xp_minggu_ini" : "total_xp_sepanjang_waktu";
        const rows = [];
        extractRows(data).forEach((row, index) => {
            if (!row || typeof row !== "object") return;
            const username = typeof row.username === "string" ? row.username.trim() : "";
            if (!username) return;
            const xp = Number(row[xpKey]);
            if (!Number.isFinite(xp) || xp <= 0) return;
            const peringkat = toRankNumber(row.peringkat);
            const rawFrame = typeof row.frame_item_id === "string" ? row.frame_item_id.trim() : "";
            rows.push({
                peringkat: peringkat !== null ? peringkat : index + 1,
                username,
                avatar_id: typeof row.avatar_id === "string" ? row.avatar_id : "default",
                frame_item_id: rawFrame || null,
                avatar_url: safeAvatarPhotoUrl(row.avatar_url),
                tier: normalizeTier(row.tier),
                liga_zona: tab === "weekly" ? normalizeLeagueZone(row.liga_zona) : "",
                xp: Math.floor(xp)
            });
        });
        rows.sort((a, b) => a.peringkat - b.peringkat);
        return rows.slice(0, MAX_LEADERBOARD_ROWS);
    }

    function normalizeMyRank(row) {
        const ligaMingguRaw = typeof row.liga_minggu === "string" ? row.liga_minggu.trim() : "";
        return {
            peringkatMingguIni: toRankNumber(row.peringkat_minggu_ini),
            xpMingguIni: toNonNegativeInt(row.xp_minggu_ini),
            peringkatSepanjangWaktu: toRankNumber(row.peringkat_sepanjang_waktu),
            xpSepanjangWaktu: toNonNegativeInt(row.xp_sepanjang_waktu),
            tier: normalizeTier(row.tier),
            ligaMinggu: ligaMingguRaw || null,
            ligaTerdaftar: row.liga_terdaftar === true,
            ligaJumlahPeserta: toNonNegativeInt(row.liga_jumlah_peserta),
            ligaMinXp: toNonNegativeInt(row.liga_min_xp) || 100,
            ligaXpKurang: toNonNegativeInt(row.liga_xp_kurang),
            ligaNaik: toNonNegativeInt(row.liga_naik),
            ligaTurun: toNonNegativeInt(row.liga_turun),
            ligaZona: normalizeLeagueZone(row.liga_zona)
        };
    }

    function normalizeLeagueResult(data) {
        let value = data;
        if (Array.isArray(value)) value = value.length ? value[0] : null;
        if (!value || typeof value !== "object") return null;
        if (value.ada !== true) return null;
        const minggu = typeof value.minggu === "string" ? value.minggu.trim() : "";
        if (!minggu) return null;
        const hasilRaw = String(value.hasil == null ? "" : value.hasil).trim().toLowerCase();
        const hasil = ["naik", "tetap", "turun"].includes(hasilRaw) ? hasilRaw : "tetap";
        return {
            minggu,
            peringkat: toRankNumber(value.peringkat) || 0,
            xp: toNonNegativeInt(value.xp),
            jumlahPeserta: toNonNegativeInt(value.jumlah_peserta),
            tierSebelum: normalizeTier(value.tier_sebelum),
            tierSesudah: normalizeTier(value.tier_sesudah),
            hasil,
            hadiahKoin: toNonNegativeInt(value.hadiah_koin)
        };
    }

    function avatarEmoji(avatarId) {
        try {
            if (typeof getAuthAvatar === "function") {
                const preset = getAuthAvatar(avatarId);
                if (preset && preset.emoji) return preset.emoji;
            }
        } catch (error) {
            // Pakai fallback di bawah.
        }
        return "🌸";
    }

    function safeAvatarPhotoUrl(value) {
        const raw = typeof value === "string" ? value.trim() : "";
        if (!raw) return "";
        if (typeof window !== "undefined" && window.NihongoAvatar
            && typeof window.NihongoAvatar.isSafePhotoUrl === "function") {
            return window.NihongoAvatar.isSafePhotoUrl(raw) ? raw : "";
        }
        return /^https:\/\/lh3\.googleusercontent\.com\/[A-Za-z0-9._~:/?#@!$&()*+,;=%-]+$/.test(raw) ? raw : "";
    }

    function renderSharedAvatar(options) {
        if (typeof window !== "undefined" && window.NihongoAvatar
            && typeof window.NihongoAvatar.render === "function") {
            return window.NihongoAvatar.render(options);
        }
        return escapeHtml(avatarEmoji(options && options.avatarId));
    }

    function updateEconomyBalance(payload) {
        try {
            if (typeof NihongoEconomy !== "undefined" && NihongoEconomy
                && typeof NihongoEconomy.setBalanceFromServer === "function") {
                NihongoEconomy.setBalanceFromServer(payload ? payload.saldo_koin : undefined);
            }
        } catch (error) {
            // Saldo topbar tidak boleh menggagalkan alur XP Peringkat.
        }
    }

    /* ---------- Pesan ramah ---------- */

    function guestNoteHtml() {
        return `Kamu bermain sebagai tamu, jadi XP Peringkat tidak dicatat. XP Level tetap dihitung di perangkat ini. <button type="button" class="link-btn ranked-result-link" data-action="auth-login">Masuk dengan Google</button> untuk ikut papan peringkat.`;
    }

    function setResultNote(kind, html) {
        const el = byId("result-ranked-xp");
        if (!el) return;
        if (!kind || !html) {
            el.className = "ranked-result hidden";
            el.innerHTML = "";
            return;
        }
        el.className = `ranked-result is-${kind}`;
        el.innerHTML = html;
    }

    function startFailureNote(kind) {
        switch (kind) {
            case "auth":
                return "Sesi login sudah berakhir. XP Peringkat sesi ini tidak tercatat. Silakan masuk lagi untuk melanjutkan pencatatan XP Peringkat.";
            case "rate_limit":
                return "Server sedang membatasi permintaan (rate limit). XP Peringkat sesi ini tidak tercatat; coba lagi beberapa saat lagi. XP Level tetap tersimpan.";
            case "unavailable":
                return "XP Peringkat belum tersedia di server. Kuis tetap selesai dan XP Level tersimpan di perangkat ini.";
            case "network":
                return "Tidak bisa terhubung ke server. XP Peringkat sesi ini tidak tercatat, tetapi kuis dan XP Level tetap selesai normal.";
            case "too_many_open":
                return "Terlalu banyak sesi kuis yang belum diklaim. Selesaikan sesi yang tertunda, lalu coba lagi. XP Level sesi ini tetap tersimpan.";
            default:
                return "XP Peringkat sesi ini tidak tercatat karena kendala server. Kuis dan XP Level tetap selesai normal.";
        }
    }

    function awardFailureNote(kind) {
        switch (kind) {
            case "too_fast":
                return "Klaim terlalu cepat untuk diverifikasi server. XP Peringkat sesi ini tidak diberikan; selesaikan kuis dengan tempo wajar (minimal 2 detik per soal). XP Level tetap dihitung.";
            case "session_expired":
                return "Sesi kuis sudah lebih dari 2 jam, jadi XP Peringkat tidak bisa diklaim. XP Level tetap dihitung.";
            case "session_not_found":
                return "Sesi kuis XP Peringkat tidak ditemukan. Pastikan kamu memakai akun yang sama saat memulai kuis. XP Level tetap dihitung.";
            case "invalid_count":
            case "invalid_total":
            case "invalid_source":
            case "invalid_level":
            case "invalid_chapter":
                return "Data sesi kuis tidak valid untuk klaim XP Peringkat, jadi XP Peringkat tidak dicatat. XP Level tetap dihitung.";
            case "too_many_open":
                return "Terlalu banyak sesi kuis yang belum diklaim. Selesaikan sesi lain lalu coba lagi. XP Level tetap dihitung.";
            case "rate_limit":
                return "Terlalu banyak permintaan ke server (rate limit). XP Peringkat sesi ini tidak tercatat; coba lagi beberapa saat lagi. XP Level tetap dihitung.";
            case "unavailable":
                return "XP Peringkat belum tersedia di server. Kuis tetap selesai dan XP Level tersimpan di perangkat ini.";
            case "network":
                return "Tidak bisa terhubung ke server. XP Peringkat sesi ini tidak tercatat, tetapi kuis dan XP Level tetap selesai normal.";
            default:
                return "XP Peringkat sesi ini tidak tercatat karena kendala server. Kuis dan XP Level tetap selesai normal.";
        }
    }

    function boardErrorMessage(kind) {
        switch (kind) {
            case "unavailable":
                return "Papan peringkat belum tersedia di server saat ini. Coba lagi nanti.";
            case "auth":
                return "Sesi login sudah berakhir. Silakan masuk lagi.";
            case "rate_limit":
                return "Terlalu banyak permintaan ke server. Tunggu sebentar lalu coba lagi.";
            case "network":
                return "Gagal memuat papan peringkat karena koneksi terputus. Periksa internet lalu coba lagi.";
            default:
                return "Gagal memuat papan peringkat. Coba lagi beberapa saat lagi.";
        }
    }

    function myRankErrorMessage(kind) {
        switch (kind) {
            case "unavailable":
                return "XP Peringkat belum tersedia di server saat ini.";
            case "auth":
                return "Sesi login sudah berakhir. Silakan masuk lagi.";
            case "rate_limit":
                return "Terlalu banyak permintaan ke server. Tunggu sebentar lalu coba lagi.";
            case "network":
                return "Gagal memuat peringkat karena koneksi terputus. Periksa internet lalu coba lagi.";
            default:
                return "Peringkatmu belum bisa dimuat. Coba lagi beberapa saat lagi.";
        }
    }

    /* ---------- Pemetaan kuis ---------- */

    function normalizeLevel(level) {
        return String(level || "").toLowerCase() === "n4" ? "n4" : "n5";
    }

    function refText(identifier) {
        if (identifier === null || identifier === undefined) return null;
        const text = String(identifier).trim();
        return text ? text : null;
    }

    function mapQuizSource(quizType, identifier) {
        if (quizType === "grammar" || quizType === "quiz") {
            return { source: "quiz", ref: refText(identifier), expectedTotal: 10 };
        }
        if (quizType === "kanji" || quizType === "kanji_quiz") {
            return { source: "kanji_quiz", ref: refText(identifier), expectedTotal: 10 };
        }
        if (quizType === "daily" || quizType === "daily_challenge") {
            return { source: "daily_challenge", ref: null, expectedTotal: 25 };
        }
        return null;
    }

    function notifyStartFailure(kind) {
        const quizScreen = byId("quiz-screen");
        if (!quizScreen || !quizScreen.classList.contains("is-active")) return;
        if (kind === "rate_limit") {
            notify("Server sedang membatasi permintaan. Kuis tetap berjalan tanpa XP Peringkat sesi ini.", "warn");
        } else if (kind === "unavailable") {
            notify("XP Peringkat belum tersedia di server. Kuis tetap berjalan tanpa XP Peringkat.", "warn");
        } else if (kind === "network") {
            notify("Tidak bisa terhubung ke server. Kuis tetap berjalan tanpa XP Peringkat.", "warn");
        } else if (kind === "too_many_open") {
            notify("Terlalu banyak sesi kuis terbuka. Kuis tetap berjalan tanpa XP Peringkat.", "warn");
        } else {
            notify("XP Peringkat tidak tersedia untuk sesi ini. Kuis tetap berjalan seperti biasa.", "warn");
        }
    }

    /* ---------- Alur kuis ---------- */

    function onQuizStart(details) {
        const info = details && typeof details === "object" ? details : {};
        const attemptId = info.attemptId;
        const quizType = String(info.quizType || "");
        setResultNote(null);

        if (quizType === "kana") {
            state.activeQuiz = { attemptId, quizType: "kana", status: "nonranked", totalQuestions: 10 };
            return;
        }

        const mapping = mapQuizSource(quizType, info.identifier);
        if (!mapping) {
            state.activeQuiz = null;
            return;
        }

        const user = getSessionUser();
        const attempt = {
            attemptId,
            quizType,
            source: mapping.source,
            ref: mapping.ref,
            level: normalizeLevel(info.level),
            totalQuestions: mapping.expectedTotal,
            userId: user ? user.id : null,
            status: "starting",
            sessionId: null,
            sessionPromise: null,
            startErrorKind: ""
        };

        if (!user) {
            attempt.status = "guest";
            state.activeQuiz = attempt;
            return;
        }
        if (!hasRpcFunction()) {
            attempt.status = "offline";
            state.activeQuiz = attempt;
            return;
        }

        state.activeQuiz = attempt;
        const args = {
            p_source: mapping.source,
            p_level: attempt.level,
            p_ref: mapping.ref,
            p_total_questions: attempt.totalQuestions
        };
        attempt.sessionPromise = callRpc("start_quiz_session", args).then(result => {
            if (result && result.error) {
                const kind = classifyRpcError(result.error);
                attempt.startErrorKind = kind;
                if (kind === "auth") {
                    if (state.activeQuiz === attempt) attempt.status = "auth_lost";
                    expireAuthSafely();
                    return null;
                }
                if (attempt.status !== "auth_lost") attempt.status = "start_failed";
                if (state.activeQuiz === attempt) notifyStartFailure(kind);
                return null;
            }
            const sessionId = normalizeSessionId(result ? result.data : null);
            if (!sessionId) {
                attempt.startErrorKind = "generic";
                if (attempt.status !== "auth_lost") attempt.status = "start_failed";
                if (state.activeQuiz === attempt) notifyStartFailure("generic");
                return null;
            }
            if (attempt.status === "starting") {
                attempt.status = "started";
                attempt.sessionId = sessionId;
            }
            return sessionId;
        }).catch(() => {
            attempt.startErrorKind = "network";
            if (attempt.status === "starting") attempt.status = "start_failed";
            if (state.activeQuiz === attempt) notifyStartFailure("network");
            return null;
        });
    }

    async function runQuizEnd(details) {
        const info = details && typeof details === "object" ? details : {};
        const quizType = String(info.quizType || "");
        const attemptId = info.attemptId;

        if (quizType === "kana") {
            setResultNote("info", "Kuis kana tidak termasuk XP Peringkat. XP Level tetap dihitung seperti biasa.");
            return;
        }

        const mapping = mapQuizSource(quizType, info.identifier);
        if (!mapping) {
            setResultNote(null);
            return;
        }

        const attempt = state.activeQuiz;
        if (!attempt || attempt.attemptId !== attemptId || attempt.quizType !== quizType) {
            if (!getSessionUser()) {
                setResultNote("guest", guestNoteHtml());
            } else {
                setResultNote("offline", "XP Peringkat sesi ini tidak tercatat karena sesi kuis tidak dilacak. XP Level tetap tersimpan di perangkat ini.");
            }
            return;
        }

        if (attempt.status === "guest") {
            setResultNote("guest", guestNoteHtml());
            return;
        }
        if (attempt.status === "auth_lost") {
            setResultNote("warn", startFailureNote("auth"));
            return;
        }
        if (attempt.status === "offline") {
            setResultNote("offline", "XP Peringkat tidak tercatat karena fitur belum tersedia di perangkat ini. Kuis tetap selesai dan XP Level tersimpan di perangkat ini.");
            return;
        }
        if (attempt.status === "done") return;

        setResultNote("loading", `<span class="rank-spinner rank-spinner--small" aria-hidden="true"></span> Menghitung XP Peringkat…`);

        if (attempt.status === "starting" && attempt.sessionPromise) {
            await attempt.sessionPromise;
        }
        if (state.activeQuiz !== attempt) return;
        if (attempt.status === "auth_lost") {
            setResultNote("warn", startFailureNote("auth"));
            return;
        }
        if (attempt.status === "guest") {
            setResultNote("guest", guestNoteHtml());
            return;
        }
        if (attempt.status === "offline" || !attempt.sessionId) {
            setResultNote("offline", startFailureNote(attempt.startErrorKind || "generic"));
            return;
        }

        const correctCount = toInteger(info.correctCount, 0);
        const response = await callRpc("award_quiz_xp", {
            p_session_id: attempt.sessionId,
            p_correct_count: correctCount
        });

        if (response && response.error) {
            const kind = classifyRpcError(response.error);
            if (kind === "auth") {
                if (state.activeQuiz === attempt) attempt.status = "auth_lost";
                expireAuthSafely();
                if (state.activeQuiz === attempt) {
                    setResultNote("warn", startFailureNote("auth"));
                }
                return;
            }
            if (state.activeQuiz !== attempt) return;
            attempt.status = "done";
            setResultNote(kind === "too_fast" || kind === "session_expired" || kind === "session_not_found" ? "warn" : "offline", awardFailureNote(kind));
            return;
        }
        if (state.activeQuiz !== attempt) return;
        attempt.status = "done";

        const payload = response && response.data && typeof response.data === "object" && !Array.isArray(response.data)
            ? response.data
            : {};
        const xp = toNonNegativeInt(payload.xp_diberikan);
        const koin = toNonNegativeInt(payload.koin_diberikan);
        const totalToday = nullableNumber(payload.total_xp_hari_ini);
        const capReached = payload.batas_tercapai === true
            || (totalToday !== null && totalToday >= DAILY_XP_CAP);
        const alreadyClaimed = payload.sudah_diklaim === true;
        const dailyAlready = payload.harian_sudah_diklaim === true;
        updateEconomyBalance(payload);

        if (xp > 0) {
            let html = `<strong>+${formatXp(xp)} XP Peringkat</strong> dicatat server untuk sesi ini.`;
            if (koin > 0) {
                html += ` <span class="ranked-coin-gain">+${formatXp(koin)} Koin</span>`;
            }
            if (capReached) {
                html += ` Batas harian ${formatXp(DAILY_XP_CAP)} XP Peringkat sudah tercapai; klaim berikutnya menunggu besok (00.00 WIB).`;
            } else if (totalToday !== null) {
                html += ` Total XP Peringkat hari ini: ${formatXp(Math.max(0, totalToday))}/${formatXp(DAILY_XP_CAP)}.`;
            }
            setResultNote("earned", html);
        } else if (alreadyClaimed) {
            setResultNote("claimed", "Sesi kuis ini sudah pernah diklaim, jadi tidak ada XP Peringkat tambahan.");
        } else if (dailyAlready) {
            setResultNote("claimed", "Tantangan harian untuk level ini sudah memberi XP Peringkat hari ini. Percobaan ulang tetap boleh, tetapi tidak menambah XP Peringkat.");
        } else if (capReached) {
            setResultNote("warn", `Batas harian ${formatXp(DAILY_XP_CAP)} XP Peringkat sudah tercapai. XP Peringkat sesi ini tidak bertambah; batas direset besok pukul 00.00 WIB.`);
        } else if (correctCount <= 0) {
            setResultNote("info", "Tidak ada jawaban benar di sesi ini, jadi XP Peringkat yang didapat 0. XP Level tetap dihitung seperti biasa.");
        } else {
            setResultNote("info", "Server memberi 0 XP Peringkat untuk sesi ini. XP Level tetap dihitung seperti biasa.");
        }

        invalidateLeaderboards();
        requestMyRank();
    }

    async function onQuizEnd(details) {
        try {
            await runQuizEnd(details);
        } catch (error) {
            const attempt = state.activeQuiz;
            if (!attempt || (details && attempt.attemptId === details.attemptId)) {
                setResultNote("offline", "XP Peringkat sesi ini tidak tercatat karena kendala tak terduga. Kuis dan XP Level tetap selesai normal.");
            }
        }
    }

    /* ---------- Alur materi ---------- */

    function isValidMaterialChapter(level, bab) {
        if (!Number.isInteger(bab)) return false;
        if (level === "n5") return bab >= 1 && bab <= 25;
        if (level === "n4") return bab >= 26 && bab <= 50;
        return false;
    }

    function notifyMaterialOffline(message) {
        const now = Date.now();
        if (now - state.materialOfflineToastAt < MATERIAL_OFFLINE_THROTTLE_MS) return;
        state.materialOfflineToastAt = now;
        notify(message, "info");
    }

    function onMaterialRead(details) {
        const info = details && typeof details === "object" ? details : {};
        const level = String(info.level || "").toLowerCase();
        const bab = toInteger(info.bab, -1);
        if (level !== "n5" && level !== "n4") return;
        if (!isValidMaterialChapter(level, bab)) return;

        const user = getSessionUser();
        if (!user) return; // Tamu: tidak ada XP Peringkat dan tidak error.
        if (!hasRpcFunction()) return; // Fitur belum tersedia di lingkungan ini.

        const userId = user.id;
        callRpc("award_material_xp", { p_level: level, p_bab: bab }).then(response => {
            const current = getSessionUser();
            if (!current || current.id !== userId) return;
            if (response && response.error) {
                const kind = classifyRpcError(response.error);
                if (kind === "auth") {
                    expireAuthSafely();
                    return;
                }
                if (kind === "invalid_chapter" || kind === "invalid_level") return;
                if (kind === "rate_limit") {
                    notify("Terlalu banyak permintaan ke server. Tunggu sebentar sebelum membuka materi lain.", "warn");
                    return;
                }
                if (kind === "unavailable") {
                    notifyMaterialOffline("XP Peringkat materi belum tersedia di server. Materi tetap terbaca normal.");
                    return;
                }
                notifyMaterialOffline("XP Peringkat materi tidak tercatat karena koneksi ke server gagal. Materi tetap terbaca normal.");
                return;
            }

            const payload = response && response.data && typeof response.data === "object" && !Array.isArray(response.data)
                ? response.data
                : {};
            const xp = toNonNegativeInt(payload.xp_diberikan);
            const koin = toNonNegativeInt(payload.koin_diberikan);
            const totalToday = nullableNumber(payload.total_xp_hari_ini);
            const capReached = payload.batas_tercapai === true
                || (totalToday !== null && totalToday >= DAILY_XP_CAP);
            const alreadyClaimed = payload.sudah_diklaim === true;
            const materialLimit = payload.batas_materi_harian === true;
            updateEconomyBalance(payload);

            if (xp > 0) {
                let message = capReached
                    ? `+${formatXp(xp)} XP Peringkat dari materi Bab ${bab}. Batas harian ${formatXp(DAILY_XP_CAP)} XP Peringkat tercapai.`
                    : `+${formatXp(xp)} XP Peringkat dari materi Bab ${bab}.`;
                if (koin > 0) message += ` Kamu juga mendapat +${formatXp(koin)} Koin.`;
                notify(message, capReached ? "info" : "success");
            } else if (alreadyClaimed) {
                notify(`XP Peringkat materi Bab ${bab} sudah pernah diklaim.`, "info");
            } else if (materialLimit) {
                notify(`Batas ${DAILY_MATERIAL_LIMIT} klaim materi ber-XP Peringkat per hari sudah tercapai. Coba lagi besok.`, "warn");
            } else if (capReached) {
                notify(`Batas harian ${formatXp(DAILY_XP_CAP)} XP Peringkat sudah tercapai. XP Peringkat materi tidak bertambah; coba lagi besok.`, "warn");
            }

            invalidateLeaderboards();
            requestMyRank();
        }).catch(() => {
            notifyMaterialOffline("XP Peringkat materi tidak tercatat karena kendala koneksi. Materi tetap terbaca normal.");
        });
    }

    /* ---------- Hasil Liga Mingguan (sekali lihat) ---------- */

    function formatLeagueWeekLabel(week) {
        const date = new Date(`${week}T00:00:00+07:00`);
        if (Number.isNaN(date.getTime())) return week;
        try {
            return new Intl.DateTimeFormat("id-ID", {
                day: "numeric",
                month: "long",
                year: "numeric",
                timeZone: "Asia/Jakarta"
            }).format(date);
        } catch (error) {
            return week;
        }
    }

    function resetLeagueResultState() {
        state.leagueResult.seq += 1;
        state.leagueResult.checkedFor = null;
        state.leagueResult.checkingFor = null;
        state.leagueResult.marking = false;
        state.leagueResult.data = null;
        hideLeagueResultModal();
    }

    function hideLeagueResultModal() {
        const root = byId("league-result-root");
        if (!root) return;
        root.classList.remove("is-open");
        root.classList.add("hidden");
        root.setAttribute("aria-hidden", "true");
        document.body.classList.remove("modal-open");
    }

    function renderLeagueResultModal(payload) {
        const root = byId("league-result-root");
        const body = byId("league-result-body");
        if (!root || !body) return;
        const tierBefore = payload.tierSebelum;
        const tierAfter = payload.tierSesudah;
        let titleHtml;
        if (payload.hasil === "naik") {
            titleHtml = `Naik ke ${tierBadgeMarkup(tierAfter)}!`;
        } else if (payload.hasil === "turun") {
            titleHtml = `Turun ke ${tierBadgeMarkup(tierAfter)}`;
        } else {
            titleHtml = `Tetap di ${tierBadgeMarkup(tierAfter)}`;
        }
        const hasilLabel = payload.hasil === "naik" ? "Naik" : (payload.hasil === "turun" ? "Turun" : "Tetap");
        const tierChange = payload.hasil === "tetap"
            ? ""
            : ` <small>(${escapeHtml(tierBefore)} &rarr; ${escapeHtml(tierAfter)})</small>`;
        const rewardHtml = payload.hadiahKoin > 0
            ? `<strong>+${formatXp(payload.hadiahKoin)} Koin</strong>`
            : "0 Koin";
        body.innerHTML = `
            <span class="eyebrow">HASIL LIGA MINGGUAN</span>
            <h2 id="league-result-title" class="league-result-title">${titleHtml}</h2>
            <p class="league-result-week">Minggu ${escapeHtml(formatLeagueWeekLabel(payload.minggu))}</p>
            <dl class="league-result-stats">
                <div class="league-result-stat">
                    <dt>Peringkat</dt>
                    <dd>#${formatXp(payload.peringkat)} <small>dari ${formatXp(payload.jumlahPeserta)} peserta</small></dd>
                </div>
                <div class="league-result-stat">
                    <dt>XP Peringkat</dt>
                    <dd>${formatXp(payload.xp)} XP</dd>
                </div>
                <div class="league-result-stat">
                    <dt>Hasil</dt>
                    <dd>${hasilLabel}${tierChange}</dd>
                </div>
                <div class="league-result-stat">
                    <dt>Hadiah koin</dt>
                    <dd>${rewardHtml}</dd>
                </div>
            </dl>
            <p class="league-result-note">Hasil ini hanya ditampilkan sekali. Riwayat hasil dan hadiah koin tetap tersimpan.</p>
        `;
        root.classList.remove("hidden");
        root.setAttribute("aria-hidden", "false");
        void root.offsetWidth;
        root.classList.add("is-open");
        document.body.classList.add("modal-open");
        const closeBtn = byId("league-result-close");
        if (closeBtn) closeBtn.focus({ preventScroll: true });
    }

    function callResultRpc(fnName, args) {
        return callRpc(fnName, args);
    }

    function maybeCheckLeagueResult(options = {}) {
        const force = Boolean(options && options.force);
        const user = getSessionUser();
        if (!user || !hasRpcFunction()) return Promise.resolve(null);
        if (!force && state.leagueResult.checkedFor === user.id) {
            return Promise.resolve(state.leagueResult.data);
        }
        if (!force && state.leagueResult.checkingFor === user.id) return Promise.resolve(null);
        if (state.leagueResult.data && !force) return Promise.resolve(state.leagueResult.data);

        const userId = user.id;
        const seq = ++state.leagueResult.seq;
        state.leagueResult.checkingFor = userId;

        return callResultRpc("get_my_league_result", {}).then(response => {
            if (seq !== state.leagueResult.seq) return null;
            state.leagueResult.checkingFor = null;
            const current = getSessionUser();
            if (!current || current.id !== userId) return null;
            state.leagueResult.checkedFor = userId;

            if (response && response.error) {
                const kind = classifyRpcError(response.error);
                if (kind === "auth") expireAuthSafely();
                return null;
            }
            const payload = normalizeLeagueResult(response ? response.data : null);
            if (!payload) return null;
            state.leagueResult.data = payload;
            renderLeagueResultModal(payload);
            return payload;
        }).catch(() => {
            if (seq !== state.leagueResult.seq) return null;
            state.leagueResult.checkingFor = null;
            const current = getSessionUser();
            if (current && current.id === userId) state.leagueResult.checkedFor = userId;
            return null;
        });
    }

    function closeLeagueResultModal() {
        const payload = state.leagueResult.data;
        hideLeagueResultModal();
        state.leagueResult.data = null;
        const user = getSessionUser();
        if (!payload || !user || !hasRpcFunction() || state.leagueResult.marking) return;
        const userId = user.id;
        state.leagueResult.marking = true;
        callResultRpc("mark_league_result_seen", { p_week_start: payload.minggu }).then(response => {
            state.leagueResult.marking = false;
            const current = getSessionUser();
            if (!current || current.id !== userId) return;
            if (response && response.error) {
                const kind = classifyRpcError(response.error);
                if (kind === "auth") expireAuthSafely();
                return;
            }
            try {
                if (typeof NihongoEconomy !== "undefined" && NihongoEconomy
                    && typeof NihongoEconomy.refresh === "function") {
                    NihongoEconomy.refresh();
                }
            } catch (error) {
                // Saldo topbar tidak boleh menggagalkan penutupan hasil liga.
            }
            requestMyRank();
            if (state.screenActive) {
                loadLeaderboardTab(state.activeTab, { force: true });
            }
        }).catch(() => {
            state.leagueResult.marking = false;
        });
    }

    /* ---------- Papan peringkat ---------- */

    function invalidateLeaderboards() {
        state.boardSeq.weekly += 1;
        state.boardSeq.alltime += 1;
        state.boards.weekly = { status: "idle", rows: [], errorKind: "" };
        state.boards.alltime = { status: "idle", rows: [], errorKind: "" };
    }

    function activeTabLabel() {
        return state.activeTab === "weekly" ? "Minggu ini" : "Sepanjang waktu";
    }

    function getNextWeekReset(nowMs) {
        const now = Number.isFinite(nowMs) ? nowMs : Date.now();
        const wib = new Date(now + WIB_OFFSET_MS);
        const day = wib.getUTCDay(); // 0 = Minggu, 1 = Senin, ...
        const daysSinceMonday = (day + 6) % 7;
        const mondayStartWib = Date.UTC(
            wib.getUTCFullYear(),
            wib.getUTCMonth(),
            wib.getUTCDate() - daysSinceMonday,
            0, 0, 0, 0
        );
        return mondayStartWib + WEEK_MS - WIB_OFFSET_MS;
    }

    function updateCountdownDisplay(nowMs) {
        const el = byId("rank-countdown-value");
        if (!el || !state.nextResetAt) return;
        const now = Number.isFinite(nowMs) ? nowMs : Date.now();
        const remaining = Math.max(0, state.nextResetAt - now);
        const totalSeconds = Math.floor(remaining / 1000);
        const days = Math.floor(totalSeconds / 86400);
        const hours = Math.floor((totalSeconds % 86400) / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;
        el.textContent = `${days} hari ${pad2(hours)} jam ${pad2(minutes)} menit ${pad2(seconds)} detik`;
    }

    function handleWeekRollover() {
        state.boardSeq.weekly += 1;
        state.myRankSeq += 1;
        state.boards.weekly = { status: "idle", rows: [], errorKind: "" };
        state.myRank = { status: "idle", data: null, errorKind: "", userId: null, refreshing: false };
        const user = getSessionUser();
        if (!user) {
            renderLeaderboard();
            return;
        }
        renderLeaderboard();
        loadLeaderboardTab(state.activeTab, { force: true });
        requestMyRank();
        state.leagueResult.checkedFor = null;
        maybeCheckLeagueResult({ force: true });
    }

    function tickCountdown() {
        if (!state.screenActive) {
            stopCountdown();
            return;
        }
        const now = Date.now();
        if (state.nextResetAt && now >= state.nextResetAt) {
            state.nextResetAt = getNextWeekReset(now);
            handleWeekRollover();
        }
        updateCountdownDisplay(now);
    }

    function startCountdown() {
        stopCountdown();
        state.nextResetAt = getNextWeekReset(Date.now());
        updateCountdownDisplay();
        state.countdownTimer = window.setInterval(tickCountdown, 1000);
    }

    function stopCountdown() {
        if (state.countdownTimer !== null) {
            window.clearInterval(state.countdownTimer);
            state.countdownTimer = null;
        }
    }

    function requestMyRank() {
        const user = getSessionUser();
        const seq = ++state.myRankSeq;

        if (!user) {
            state.myRank = { status: "guest", data: null, errorKind: "", userId: null, refreshing: false };
            renderMyRankViews();
            return Promise.resolve(null);
        }

        const userId = user.id;
        const existing = state.myRank && state.myRank.userId === userId && state.myRank.data
            ? state.myRank.data
            : null;

        if (!hasRpcFunction()) {
            if (existing) {
                state.myRank = { status: "ready", data: existing, errorKind: "", userId, refreshing: false };
            } else {
                state.myRank = { status: "error", data: null, errorKind: "unavailable", userId, refreshing: false };
            }
            renderMyRankViews();
            return Promise.resolve(existing);
        }

        state.myRank = existing
            ? { status: "ready", data: existing, errorKind: "", userId, refreshing: true }
            : { status: "idle", data: null, errorKind: "", userId, refreshing: true };
        renderMyRankViews();

        return callRpc("get_my_rank", {}).then(response => {
            if (seq !== state.myRankSeq) return null;
            const current = getSessionUser();
            if (!current || current.id !== userId) return null;

            if (response && response.error) {
                const kind = classifyRpcError(response.error);
                if (kind === "auth") {
                    expireAuthSafely();
                    return null;
                }
                state.myRank = existing
                    ? { status: "ready", data: existing, errorKind: "", userId, refreshing: false }
                    : { status: "error", data: null, errorKind: kind, userId, refreshing: false };
                renderMyRankViews();
                return null;
            }

            const row = extractSingleRow(response ? response.data : null);
            const data = row ? normalizeMyRank(row) : null;
            if (!data) {
                state.myRank = existing
                    ? { status: "ready", data: existing, errorKind: "", userId, refreshing: false }
                    : { status: "error", data: null, errorKind: "generic", userId, refreshing: false };
                renderMyRankViews();
                return null;
            }

            state.myRank = { status: "ready", data, errorKind: "", userId, refreshing: false };
            renderMyRankViews();
            return data;
        }).catch(() => {
            if (seq !== state.myRankSeq) return null;
            const current = getSessionUser();
            if (!current || current.id !== userId) return null;
            state.myRank = existing
                ? { status: "ready", data: existing, errorKind: "", userId, refreshing: false }
                : { status: "error", data: null, errorKind: "network", userId, refreshing: false };
            renderMyRankViews();
            return null;
        });
    }

    function loadLeaderboardTab(tab, options = {}) {
        if (tab !== "weekly" && tab !== "alltime") return;
        if (!state.screenActive) return;
        const force = Boolean(options && options.force);
        const user = getSessionUser();
        if (!user) {
            state.boards[tab] = { status: "idle", rows: [], errorKind: "" };
            renderLeaderboard();
            return;
        }
        const board = state.boards[tab];
        if (!force && (board.status === "loading" || board.status === "ready")) return;

        const userId = user.id;
        const seq = ++state.boardSeq[tab];
        if (!hasRpcFunction()) {
            state.boards[tab] = { status: "error", rows: [], errorKind: "unavailable" };
            if (state.activeTab === tab) renderLeaderboard();
            return;
        }

        state.boards[tab] = { status: "loading", rows: [], errorKind: "" };
        if (state.activeTab === tab) renderLeaderboard();

        const fnName = tab === "weekly" ? "get_weekly_leaderboard" : "get_alltime_leaderboard";
        callRpc(fnName, {}).then(response => {
            if (seq !== state.boardSeq[tab]) return;
            const current = getSessionUser();
            if (!current || current.id !== userId) return;
            if (response && response.error) {
                const kind = classifyRpcError(response.error);
                if (kind === "auth") {
                    expireAuthSafely();
                    return;
                }
                state.boards[tab] = { status: "error", rows: [], errorKind: kind };
            } else {
                state.boards[tab] = {
                    status: "ready",
                    rows: normalizeLeaderboardRows(response ? response.data : null, tab),
                    errorKind: ""
                };
            }
            if (state.activeTab === tab) renderLeaderboard();
        }).catch(() => {
            if (seq !== state.boardSeq[tab]) return;
            const current = getSessionUser();
            if (!current || current.id !== userId) return;
            state.boards[tab] = { status: "error", rows: [], errorKind: "network" };
            if (state.activeTab === tab) renderLeaderboard();
        });
    }

    function enterLeaderboard() {
        state.boardSeq.weekly += 1;
        state.boardSeq.alltime += 1;
        state.myRankSeq += 1;
        state.boards.weekly = { status: "idle", rows: [], errorKind: "" };
        state.boards.alltime = { status: "idle", rows: [], errorKind: "" };
        state.myRank = { status: "idle", data: null, errorKind: "", userId: null, refreshing: false };
        renderLeaderboard();
        const user = getSessionUser();
        if (!user) {
            state.myRank = { status: "guest", data: null, errorKind: "", userId: null, refreshing: false };
            renderMyRankViews();
            return;
        }
        loadLeaderboardTab(state.activeTab, { force: true });
        requestMyRank();
        maybeCheckLeagueResult({ force: true });
    }

    function setActiveLeaderboardTab(tab) {
        if (tab !== "weekly" && tab !== "alltime") return;
        if (state.activeTab === tab) {
            renderLeaderboard();
            return;
        }
        state.activeTab = tab;
        safePlaySfx("click");
        const user = getSessionUser();
        if (!user) {
            renderLeaderboard();
            return;
        }
        const board = state.boards[tab];
        if (board.status === "idle" || board.status === "error") {
            loadLeaderboardTab(tab, { force: true });
        } else {
            renderLeaderboard();
        }
    }

    function renderLeaderboardTabs() {
        document.querySelectorAll("[data-rank-tab]").forEach(button => {
            const active = button.dataset.rankTab === state.activeTab;
            button.classList.toggle("is-active", active);
            button.setAttribute("aria-selected", String(active));
        });
    }

    function renderLeaderboardStat() {
        const stat = byId("leaderboard-stat");
        if (!stat) return;
        const label = activeTabLabel();
        const user = getSessionUser();
        if (!user) {
            stat.innerHTML = `<b>Tamu</b>XP Peringkat butuh login`;
            return;
        }
        const board = state.boards[state.activeTab];
        if (board && board.status === "ready") {
            stat.innerHTML = `<b>${board.rows.length}<span> / ${MAX_LEADERBOARD_ROWS}</span></b>${escapeHtml(label)}`;
        } else if (board && board.status === "error") {
            stat.innerHTML = `<b>—</b>${escapeHtml(label)}`;
        } else {
            stat.innerHTML = `<b>…</b>Memuat ${escapeHtml(label)}`;
        }
    }

    function formatRankNumber(value) {
        return value === null || value === undefined ? "—" : `#${formatXp(value)}`;
    }

    function profilePending() {
        const auth = getAuthState();
        return Boolean(auth && (auth.profileLoading || (!auth.profileLoaded && !auth.profileError)));
    }

    function rankHintHtml(data, username) {
        if (profilePending()) return "";
        if (!username) {
            return `<p class="my-rank-hint">Username belum diatur, jadi namamu belum muncul di daftar. <button type="button" class="link-btn" data-action="auth-profile">Lengkapi profil</button></p>`;
        }
        if (data && data.xpSepanjangWaktu <= 0 && data.peringkatSepanjangWaktu === null) {
            return `<p class="my-rank-hint">Belum ada XP Peringkat. Selesaikan kuis atau baca materi baru untuk mulai naik peringkat.</p>`;
        }
        return "";
    }

    function renderMyLeagueStatus(data, username) {
        if (data.ligaTerdaftar) {
            const zoneBadge = leagueZoneMarkup(data.ligaZona);
            const zoneText = escapeHtml(leagueZoneExplanation(data.ligaZona));
            const naikTurun = data.ligaNaik > 0
                ? `Naik ${formatXp(data.ligaNaik)} / turun ${formatXp(data.ligaTurun)} teratas`
                : "Zona naik/turun belum aktif";
            return `<div class="my-rank-league">
                <p class="my-rank-league-head">Peserta Liga Mingguan <small>${formatXp(data.ligaJumlahPeserta)} peserta &middot; ${naikTurun}</small></p>
                <p class="my-rank-league-note">${zoneBadge ? `${zoneBadge} ` : ""}${zoneText}</p>
            </div>`;
        }
        if (!username) {
            return `<p class="my-rank-league my-rank-league--hint">Atur username dulu untuk ikut Liga Mingguan minggu ini.</p>`;
        }
        return `<p class="my-rank-league my-rank-league--hint">Kumpulkan <b>${formatXp(data.ligaXpKurang)}</b> XP lagi untuk ikut liga minggu ini.</p>`;
    }

    function renderMyRankCard() {
        const el = byId("my-rank-card");
        if (!el) return;
        const header = `<span class="eyebrow">XP PERINGKAT</span><h2 class="my-rank-title">Peringkatmu</h2>`;
        const user = getSessionUser();
        if (!user) {
            el.innerHTML = `${header}
                <p class="my-rank-desc">Masuk dengan Google untuk mencatat XP Peringkat dan melihat peringkatmu. Mode tamu tetap bisa belajar dan bermain kuis.</p>
                <button type="button" class="btn btn-primary my-rank-action" data-action="auth-login">Masuk dengan Google</button>`;
            return;
        }

        const rank = state.myRank;
        const username = getProfileUsername();
        if (rank.data && rank.userId === user.id) {
            const data = rank.data;
            el.innerHTML = `${header}
                <div class="my-rank-tier">${tierBadgeMarkup(data.tier)}</div>
                <dl class="my-rank-stats">
                    <div class="my-rank-stat">
                        <dt>Peringkat minggu ini</dt>
                        <dd>${formatRankNumber(data.peringkatMingguIni)} <small>${formatXp(data.xpMingguIni)} XP</small></dd>
                    </div>
                    <div class="my-rank-stat">
                        <dt>Peringkat sepanjang waktu</dt>
                        <dd>${formatRankNumber(data.peringkatSepanjangWaktu)} <small>${formatXp(data.xpSepanjangWaktu)} XP</small></dd>
                    </div>
                </dl>
                ${renderMyLeagueStatus(data, username)}
                ${rankHintHtml(data, username)}`;
            return;
        }

        if (rank.status === "error") {
            el.innerHTML = `${header}
                <p class="my-rank-desc">${escapeHtml(myRankErrorMessage(rank.errorKind))}</p>
                <button type="button" class="btn btn-ghost my-rank-action" data-rank-action="retry-my-rank">Coba lagi</button>
                ${rankHintHtml(null, username)}`;
            return;
        }

        el.innerHTML = `${header}
            <div class="my-rank-loading"><span class="rank-spinner rank-spinner--small" aria-hidden="true"></span> Memuat peringkatmu…</div>
            ${rankHintHtml(null, username)}`;
    }

    function renderProfileRank() {
        const el = byId("profile-rank");
        if (!el) return;
        const user = getSessionUser();
        if (!user) {
            el.classList.add("hidden");
            el.innerHTML = "";
            return;
        }
        el.classList.remove("hidden");
        const rank = state.myRank;
        const head = `<div class="profile-rank-head"><span class="profile-rank-label">XP Peringkat</span>`;

        if (rank.data && rank.userId === user.id) {
            const data = rank.data;
            el.innerHTML = `${head}${tierBadgeMarkup(data.tier)}</div>
                <p class="profile-rank-total"><b>${formatXp(data.xpSepanjangWaktu)} XP Peringkat</b> sepanjang waktu &middot; Peringkat ${formatRankNumber(data.peringkatSepanjangWaktu)}</p>
                <p class="profile-rank-next">Tier Liga Mingguan diperbarui setiap Senin 00.00 WIB.</p>`;
            return;
        }

        if (rank.status === "error") {
            const kind = rank.errorKind;
            el.innerHTML = `${head}</div>
                <p class="profile-rank-note">${escapeHtml(myRankErrorMessage(kind))}</p>
                ${kind === "auth" ? "" : '<button type="button" class="link-btn rank-inline-btn" data-rank-action="retry-profile-rank">Coba lagi</button>'}`;
            return;
        }

        el.innerHTML = `${head}</div>
            <p class="profile-rank-note">Memuat XP Peringkat…</p>`;
    }

    function renderMyRankViews() {
        renderMyRankCard();
        renderProfileRank();
    }

    function loadingBoardHtml() {
        return `<div class="empty-state rank-state rank-state--loading">
            <span class="rank-spinner" aria-hidden="true"></span>
            <h3>Memuat papan peringkat…</h3>
            <p>Mengambil data XP Peringkat terbaru dari server.</p>
        </div>`;
    }

    function guestLeaderboardHtml() {
        return `<div class="empty-state rank-state rank-state--guest">
            <span class="empty-jp" aria-hidden="true">ランキング</span>
            <h3>Ikut papan peringkat dengan akun Google</h3>
            <p>Masuk untuk mencatat XP Peringkat dari kuis dan materi baru, lalu bersaing di top 50. Tanpa login, kamu tetap bisa belajar dan bermain kuis dengan XP Level seperti biasa.</p>
            <button type="button" class="btn btn-primary" data-action="auth-login">Masuk dengan Google</button>
        </div>`;
    }

    function emptyBoardHtml(tab) {
        if (tab === "weekly") {
            return `<div class="empty-state rank-state rank-state--empty">
                <span class="empty-jp" aria-hidden="true">空</span>
                <h3>Belum ada peserta liga minggu ini</h3>
                <p>Liga Mingguan butuh username dan minimal 100 XP Peringkat minggu ini. Selesaikan kuis atau baca materi baru untuk menjadi peserta pertama!</p>
            </div>`;
        }
        return `<div class="empty-state rank-state rank-state--empty">
            <span class="empty-jp" aria-hidden="true">空</span>
            <h3>Belum ada pengguna di papan peringkat</h3>
            <p>Belum ada XP Peringkat sepanjang waktu yang tercatat. Selesaikan kuis atau baca materi baru untuk menjadi yang pertama!</p>
        </div>`;
    }

    function errorBoardHtml(kind) {
        const unavailable = kind === "unavailable" || kind === "auth";
        const title = kind === "auth"
            ? "Sesi login sudah berakhir"
            : unavailable
                ? "Papan peringkat belum tersedia"
                : "Papan peringkat belum bisa dimuat";
        const retry = kind === "auth"
            ? '<button type="button" class="btn btn-primary" data-action="auth-login">Masuk dengan Google</button>'
            : '<button type="button" class="btn btn-ghost" data-rank-action="retry-board">Coba lagi</button>';
        return `<div class="empty-state rank-state rank-state--error">
            <span class="empty-jp" aria-hidden="true">未</span>
            <h3>${title}</h3>
            <p>${escapeHtml(boardErrorMessage(kind))}</p>
            ${retry}
        </div>`;
    }

    function renderLeaderboardRows(rows) {
        const ownUsername = getProfileUsername().toLowerCase();
        return rows.map(row => {
            const isOwn = Boolean(ownUsername) && row.username.toLowerCase() === ownUsername;
            const frameId = typeof row.frame_item_id === "string"
                && window.NihongoAvatar && typeof window.NihongoAvatar.isFrame === "function"
                && window.NihongoAvatar.isFrame(row.frame_item_id)
                ? row.frame_item_id
                : null;
            const photoUrl = safeAvatarPhotoUrl(row.avatar_url);
            const avatarHtml = renderSharedAvatar({
                avatarId: row.avatar_id,
                frameId: frameId,
                photoUrl: photoUrl,
                showGoogleAvatar: Boolean(photoUrl),
                size: "fill"
            });
            const zone = normalizeLeagueZone(row.liga_zona);
            const zoneRowClass = zone === "naik" ? " is-zone-up" : (zone === "turun" ? " is-zone-down" : "");
            const zoneHtml = leagueZoneMarkup(zone);
            return `<div class="leaderboard-row${isOwn ? " is-own" : ""}${zoneRowClass}" role="listitem"${isOwn ? ' aria-current="true"' : ""} data-rank-row>
                <span class="rank-position">#${formatXp(row.peringkat)}</span>
                <span class="rank-avatar" aria-hidden="true">${avatarHtml}</span>
                <span class="rank-user">
                    <span class="rank-name">@${escapeHtml(row.username)}</span>
                    ${tierBadgeMarkup(row.tier)}
                    ${isOwn ? '<span class="rank-you">Kamu</span>' : ""}
                    ${zoneHtml}
                </span>
                <span class="rank-xp"><strong>${formatXp(row.xp)}</strong> XP</span>
            </div>`;
        }).join("");
    }

    function renderLeaderboard() {
        const screen = byId("leaderboard-screen");
        if (!screen) return;
        renderLeaderboardTabs();
        renderLeaderboardStat();
        updateCountdownDisplay();

        const statusEl = byId("leaderboard-status");
        const listEl = byId("leaderboard-list");
        if (!statusEl || !listEl) {
            renderMyRankCard();
            return;
        }

        const user = getSessionUser();
        if (!user) {
            listEl.innerHTML = "";
            listEl.classList.add("hidden");
            statusEl.classList.remove("hidden");
            statusEl.innerHTML = guestLeaderboardHtml();
            renderMyRankCard();
            return;
        }

        const board = state.boards[state.activeTab] || { status: "idle", rows: [], errorKind: "" };
        if (board.status === "ready" && board.rows.length) {
            statusEl.classList.add("hidden");
            statusEl.innerHTML = "";
            listEl.classList.remove("hidden");
            listEl.innerHTML = renderLeaderboardRows(board.rows);
        } else if (board.status === "ready") {
            listEl.innerHTML = "";
            listEl.classList.add("hidden");
            statusEl.classList.remove("hidden");
            statusEl.innerHTML = emptyBoardHtml(state.activeTab);
        } else if (board.status === "error") {
            listEl.innerHTML = "";
            listEl.classList.add("hidden");
            statusEl.classList.remove("hidden");
            statusEl.innerHTML = errorBoardHtml(board.errorKind);
        } else {
            listEl.innerHTML = "";
            listEl.classList.add("hidden");
            statusEl.classList.remove("hidden");
            statusEl.innerHTML = loadingBoardHtml();
        }
        renderMyRankCard();
    }

    /* ---------- Navigasi & hook auth ---------- */

    function openLeaderboard() {
        if (!byId("leaderboard-screen")) return;
        safePlaySfx("click");
        if (typeof showScreen === "function") {
            showScreen("leaderboard-screen");
        }
    }

    function onScreenChange(id) {
        if (id === "leaderboard-screen") {
            state.screenActive = true;
            startCountdown();
            enterLeaderboard();
            return;
        }
        if (state.screenActive) {
            state.screenActive = false;
            stopCountdown();
        }
    }

    function onAuthSignedOut() {
        state.boardSeq.weekly += 1;
        state.boardSeq.alltime += 1;
        state.myRankSeq += 1;
        state.boards.weekly = { status: "idle", rows: [], errorKind: "" };
        state.boards.alltime = { status: "idle", rows: [], errorKind: "" };
        state.myRank = { status: "guest", data: null, errorKind: "", userId: null, refreshing: false };
        resetLeagueResultState();
        if (state.activeQuiz && state.activeQuiz.status !== "guest" && state.activeQuiz.status !== "nonranked") {
            state.activeQuiz.status = "auth_lost";
            state.activeQuiz.sessionId = null;
        }
        renderMyRankViews();
        if (state.screenActive) renderLeaderboard();
    }

    function onProfileLoaded() {
        if (state.screenActive) renderLeaderboard();
        maybeCheckLeagueResult();
    }

    function onProfileRender() {
        if (getSessionUser()) {
            requestMyRank();
            maybeCheckLeagueResult({ force: true });
        } else {
            renderProfileRank();
        }
        if (state.screenActive) renderLeaderboard();
    }

    /* ---------- Event delegasi ---------- */

    function handleRankAction(action) {
        switch (action) {
            case "retry-board":
                safePlaySfx("click");
                loadLeaderboardTab(state.activeTab, { force: true });
                break;
            case "retry-my-rank":
                safePlaySfx("click");
                requestMyRank();
                break;
            case "retry-profile-rank":
                safePlaySfx("click");
                requestMyRank();
                break;
            case "close-league-result":
                closeLeagueResultModal();
                break;
            default:
                break;
        }
    }

    function handleRankClick(event) {
        const target = event.target;
        if (!target || typeof target.closest !== "function") return;
        const openTrigger = target.closest('[data-action="open-leaderboard"]');
        if (openTrigger) {
            openLeaderboard();
            return;
        }
        const rankAction = target.closest("[data-rank-action]");
        if (rankAction) {
            handleRankAction(rankAction.dataset.rankAction);
            return;
        }
        const tab = target.closest("[data-rank-tab]");
        if (tab) {
            setActiveLeaderboardTab(tab.dataset.rankTab);
        }
    }

    document.addEventListener("click", handleRankClick);
    document.addEventListener("keydown", event => {
        if (event.key !== "Escape") return;
        const root = byId("league-result-root");
        if (root && root.classList.contains("is-open")) {
            closeLeagueResultModal();
        }
    });

    try {
        // Cache tier Tahap 4 sudah tidak dipakai; bersihkan sisa lama di perangkat.
        localStorage.removeItem("nn_rank_tier_v1");
    } catch (error) {
        // localStorage bisa diblokir; pembersihan cache bersifat opsional.
    }

    if (byId("leaderboard-screen") && byId("leaderboard-screen").classList.contains("is-active")) {
        state.screenActive = true;
        startCountdown();
        enterLeaderboard();
    } else if (getSessionUser()) {
        // Cek hasil liga saat aplikasi dimuat. Bila sesi/profil baru siap
        // setelah modul ini dieksekusi, onProfileLoaded yang memanggilnya.
        maybeCheckLeagueResult();
    }

    window.NihongoRank = {
        open: openLeaderboard,
        onScreenChange,
        onQuizStart,
        onQuizEnd,
        onMaterialRead,
        onProfileLoaded,
        onProfileRender,
        onAuthSignedOut
    };
})();
