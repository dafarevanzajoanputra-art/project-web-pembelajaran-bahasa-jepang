"use strict";

/* ============================================================
   STATE & KONSTANTA
   ============================================================ */

const TOTAL_LIVES = 3;
const DAILY_LIVES = 5;
const KANA_QUIZ_LENGTH = 10;
const KANJI_QUIZ_LENGTH = 10;
const KANJI_QUESTION_KINDS = [
    "kanji-reading",
    "reading-kanji",
    "meaning-kanji",
    "kanji-meaning",
    "reading-meaning"
];
const DAILY_QUESTION_COUNT = 25;
const DAILY_REWARD_PASS = 500;
const DAILY_REWARD_PERFECT = 800;
const DAILY_THEMES = [
    { id: "mixed", label: "Campuran", jp: "混合", desc: "Pola kalimat, kanji, dan kana bercampur." },
    { id: "grammar", label: "Pola Kalimat", jp: "文法", desc: "Partikel dan pola kalimat dari tiap bab." },
    { id: "kanji", label: "Kanji", jp: "漢字", desc: "Bacaan dan arti kanji dari kosakata tiap bab." },
    { id: "kana", label: "Kana", jp: "かな", desc: "Hiragana dan katakana dari tabel dasar." },
    { id: "vocab", label: "Kosakata", jp: "語彙", desc: "Arti dan bacaan kosakata kanji." }
];
const DAILY_VOCAB_KINDS = ["kanji-meaning", "reading-meaning", "meaning-kanji"];
const SCREEN_IDS = [
    "main-menu-screen", "materi-menu-screen", "materi-content-screen",
    "quiz-menu-screen", "kanji-menu-screen", "quiz-screen", "result-screen",
    "leaderboard-screen", "shop-screen", "inventory-screen"
];
const LEVEL_CONFIG = {
    n5: {
        id: "n5",
        label: "N5",
        jp: "初級Ⅰ",
        book: "Minna no Nihongo I",
        edition: "Edisi 2",
        start: 1,
        end: 25,
        totalChapters: 25,
        totalScore: 520,
        hasKana: true,
        ranges: [[1, 5], [6, 10], [11, 15], [16, 20], [21, 25]],
        keys: {
            read: "n5-read-materi",
            best: "n5-best-scores",
            last: "n5-last-materi",
            daily: "n5-daily-challenge-v2",
            history: "n5-daily-challenge-history-v1",
            meta: "n5-sync-meta-v1"
        }
    },
    n4: {
        id: "n4",
        label: "N4",
        jp: "初級Ⅱ",
        book: "Minna no Nihongo II",
        edition: "Edisi 2",
        start: 26,
        end: 50,
        totalChapters: 25,
        totalScore: 500,
        hasKana: false,
        ranges: [[26, 30], [31, 35], [36, 40], [41, 45], [46, 50]],
        keys: {
            read: "n4-read-materi",
            best: "n4-best-scores",
            last: "n4-last-materi",
            daily: "n4-daily-challenge-v2",
            history: "n4-daily-challenge-history-v1",
            meta: "n4-sync-meta-v1"
        }
    }
};
const LEVEL_IDS = Object.keys(LEVEL_CONFIG);
const SETTINGS_KEY = "n5-settings";
const ACTIVE_LEVEL_KEY = "nihongo-active-level";
const STREAK_KEY = "nn_streak";
const STREAK_XP_KEY = "nn_streak_xp";
const SYNC_META_KEY = "nn-sync-meta-v1";
const STREAK_XP_THRESHOLD = 20;
const STREAK_ACTIVE_DAYS_LIMIT = 60;
const STREAK_WEEKDAYS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
let activeLevel = "n5";
const STORAGE_KEYS = {
    get read() { return LEVEL_CONFIG[activeLevel].keys.read; },
    get best() { return LEVEL_CONFIG[activeLevel].keys.best; },
    get last() { return LEVEL_CONFIG[activeLevel].keys.last; },
    get daily() { return LEVEL_CONFIG[activeLevel].keys.daily; },
    get history() { return LEVEL_CONFIG[activeLevel].keys.history; },
    get meta() { return LEVEL_CONFIG[activeLevel].keys.meta; },
    settings: SETTINGS_KEY
};
const LEVEL_UI = {
    n5: {
        eyebrow: "Minna no Nihongo I · Edisi 2",
        title: "Belajar N5,<br><em>satu bab sehari.</em>",
        description: "Buku catatan dan arcade kuis untuk menaklukkan 25 bab N5. Baca ringkasannya, jawab soalnya, lalu kumpulkan cap.",
        chips: ["25 bab", "520 soal", "25 kuis kanji", "92 kana"],
        learnDesc: "Kana, kosakata, pola kalimat, dan percakapan dari 25 bab.",
        quizDesc: "10 soal per sesi, 3 nyawa, combo, dan cap skor terbaik.",
        foot: "Ringkasan belajar mandiri berbasis Minna no Nihongo I edisi 2. Bukan salinan buku."
    },
    n4: {
        eyebrow: "Minna no Nihongo II · Edisi 2",
        title: "Lanjut ke N4,<br><em>satu bab sehari.</em>",
        description: "Buku catatan dan arcade kuis untuk menaklukkan 25 bab N4, dari Bab 26 sampai 50. Progres N4 dimulai dari nol.",
        chips: ["25 bab", "500 soal", "25 kuis kanji", "Bab 26–50"],
        learnDesc: "Kosakata, pola kalimat, dan percakapan dari 25 bab N4.",
        quizDesc: "10 soal per sesi, 3 nyawa, combo, dan cap skor terbaik.",
        foot: "Ringkasan belajar mandiri berbasis Minna no Nihongo II edisi 2. Bukan salinan buku."
    }
};
const SCREEN_TITLES = {
    "main-menu-screen": "Nihongo Notebook — Belajar Bahasa Jepang",
    "materi-menu-screen": "Daftar Materi — Nihongo Notebook",
    "materi-content-screen": "Materi — Nihongo Notebook",
    "quiz-menu-screen": "Pilih Kuis — Nihongo Notebook",
    "kanji-menu-screen": "Kuis Kanji — Nihongo Notebook",
    "quiz-screen": "Kuis — Nihongo Notebook",
    "result-screen": "Hasil Kuis — Nihongo Notebook",
    "leaderboard-screen": "Papan Peringkat — Nihongo Notebook",
    "shop-screen": "Toko Koin — Nihongo Notebook",
    "inventory-screen": "Inventaris — Nihongo Notebook"
};
const LEVELS = [
    { xp: 0, jp: "初心者", title: "Pemula" },
    { xp: 150, jp: "見習い", title: "Magang" },
    { xp: 400, jp: "学習者", title: "Pembelajar" },
    { xp: 750, jp: "挑戦者", title: "Penantang" },
    { xp: 1200, jp: "達人", title: "Ahli" },
    { xp: 1800, jp: "師範", title: "Master" },
    { xp: 2500, jp: "伝説", title: "Legenda" }
];
const MATERI_LAYOUTS = ["kosakata", "bunpou", "gabungan"];
const MATERI_LAYOUT_LABELS = { kosakata: "Kosakata", bunpou: "Bunpou", gabungan: "Gabungan" };
const HEART_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>';

function getLevelConfig(level = activeLevel) {
    return LEVEL_CONFIG[level] || LEVEL_CONFIG.n5;
}

function getRangeFilters(level = activeLevel) {
    const config = getLevelConfig(level);
    const filters = [{ id: "all", label: "Semua" }];
    if (config.hasKana) filters.push({ id: "kana", label: "Kana" });
    config.ranges.forEach(([start, end]) => {
        filters.push({ id: `${start}-${end}`, label: `Bab ${start}–${end}`, start, end });
    });
    return filters;
}

function getChapterRanges(level = activeLevel) {
    return getLevelConfig(level).ranges;
}

function getMateriSequence(level = activeLevel) {
    const config = getLevelConfig(level);
    const sequence = config.hasKana ? ["kana"] : [];
    for (let number = config.start; number <= config.end; number++) sequence.push(number);
    return sequence;
}

function getDailyThemes(level = activeLevel) {
    return DAILY_THEMES.filter(theme => getLevelConfig(level).hasKana || theme.id !== "kana");
}

let currentQuestions = [];
let currentQuestionIndex = 0;
let lives = TOTAL_LIVES;
let maxLives = TOTAL_LIVES;
let score = 0;
let quizType = "";
let currentQuizIdentifier = null;
let currentMateriKey = null;
let lastQuiz = null;
let combo = 0;
let bestCombo = 0;
let wrongAnswers = 0;
let answered = false;
let modalConfirmHandler = null;
let modalSecondaryHandler = null;
let modalLocked = false;
let modalCloseTimer = null;
let lastFocusedElement = null;
let dailyKanaCache = null;
let kanjiByChapterCache = null;
let kanjiPoolCache = null;
let activeQuizAttemptId = 0;

const ui = {
    materiRange: "all",
    materiQuery: "",
    quizRange: "all",
    quizQuery: "",
    kanjiRange: "all",
    kanjiQuery: ""
};

/* ============================================================
   PENYIMPANAN
   ============================================================ */

function storageRead(key, fallback) {
    try {
        const raw = localStorage.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
    } catch (error) {
        return fallback;
    }
}

function storageWrite(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        // Aplikasi tetap berjalan jika localStorage diblokir.
    }
}

function storageRemove(key) {
    try {
        localStorage.removeItem(key);
    } catch (error) {
        // Abaikan.
    }
}

function notifySync(method, ...args) {
    if (typeof window === "undefined") return null;
    const sync = window.NihongoSync;
    return sync && typeof sync[method] === "function" ? sync[method](...args) : null;
}

function getSettings() {
    const data = storageRead(STORAGE_KEYS.settings, {});
    const safe = data && typeof data === "object" && !Array.isArray(data) ? data : {};
    return {
        sound: safe.sound !== false,
        furigana: safe.furigana !== false,
        theme: safe.theme === "dark" ? "dark" : "light",
        materiLayout: MATERI_LAYOUTS.includes(safe.materiLayout) ? safe.materiLayout : "gabungan"
    };
}

function nowIsoTimestamp() {
    return new Date().toJSON();
}

function getLevelSyncMeta(level = activeLevel) {
    const config = LEVEL_CONFIG[level] || LEVEL_CONFIG.n5;
    const raw = storageRead(config.keys.meta, null);
    const source = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
    return {
        resetAt: NihongoSyncCore.normalizeTimestamp(source.resetAt),
        lastMateriAt: NihongoSyncCore.normalizeTimestamp(source.lastMateriAt)
    };
}

function saveLevelSyncMeta(level, meta) {
    const config = LEVEL_CONFIG[level] || LEVEL_CONFIG.n5;
    const source = meta && typeof meta === "object" ? meta : {};
    const resetAt = NihongoSyncCore.normalizeTimestamp(source.resetAt);
    const lastMateriAt = NihongoSyncCore.normalizeTimestamp(source.lastMateriAt);
    if (resetAt || lastMateriAt) storageWrite(config.keys.meta, { resetAt: resetAt, lastMateriAt: lastMateriAt });
    else storageRemove(config.keys.meta);
}

function getGlobalSyncMeta() {
    const raw = storageRead(SYNC_META_KEY, null);
    const source = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
    return {
        settingsAt: NihongoSyncCore.normalizeTimestamp(source.settingsAt),
        streakResetAt: NihongoSyncCore.normalizeTimestamp(source.streakResetAt)
    };
}

function saveGlobalSyncMeta(meta) {
    const source = meta && typeof meta === "object" ? meta : {};
    const settingsAt = NihongoSyncCore.normalizeTimestamp(source.settingsAt);
    const streakResetAt = NihongoSyncCore.normalizeTimestamp(source.streakResetAt);
    if (settingsAt || streakResetAt) storageWrite(SYNC_META_KEY, { settingsAt: settingsAt, streakResetAt: streakResetAt });
    else storageRemove(SYNC_META_KEY);
}

function saveSettings(settings) {
    storageWrite(STORAGE_KEYS.settings, settings);
    const meta = getGlobalSyncMeta();
    meta.settingsAt = nowIsoTimestamp();
    saveGlobalSyncMeta(meta);
    notifySync("noteSettingsChanged");
}

/* ---------- Tantangan harian ---------- */

const MONTH_NAMES = ["JAN", "FEB", "MAR", "APR", "MEI", "JUN", "JUL", "AGU", "SEP", "OKT", "NOV", "DES"];

function getLocalDateString(date = new Date()) {
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function getTodayKey(date = new Date()) {
    return getLocalDateString(date);
}

function getYesterdayKey(date = new Date()) {
    const yesterday = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1);
    return getLocalDateString(yesterday);
}

function formatDailyDate(date = new Date()) {
    return `${pad2(date.getDate())} ${MONTH_NAMES[date.getMonth()]}`;
}

function getDailyTheme(date = new Date()) {
    const themes = getDailyThemes();
    const dayNumber = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
    return themes[((dayNumber % themes.length) + themes.length) % themes.length];
}

function loadActiveLevel() {
    const stored = storageRead(ACTIVE_LEVEL_KEY, "n5");
    activeLevel = LEVEL_IDS.includes(stored) ? stored : "n5";
}

function saveActiveLevel() {
    storageWrite(ACTIVE_LEVEL_KEY, activeLevel);
}

function getNextLevelId() {
    return activeLevel === "n5" ? "n4" : "n5";
}

function getLocalDailyChallenge(level = activeLevel) {
    const config = LEVEL_CONFIG[level] || LEVEL_CONFIG.n5;
    const raw = storageRead(config.keys.history, null);
    if (raw && typeof raw === "object" && !Array.isArray(raw)) {
        return NihongoSyncCore.normalizeDailyChallenge(raw);
    }
    const legacyRecord = storageRead(config.keys.daily, null);
    const storedTotal = Number(storageRead(`${config.keys.daily}-total`, 0));
    const totalXp = Number.isFinite(storedTotal) && storedTotal >= 0 ? storedTotal : undefined;
    return NihongoSyncCore.migrateLegacyDailyChallenge(legacyRecord, totalXp);
}

function getDailyRecord() {
    const today = getTodayKey();
    const daily = getLocalDailyChallenge(activeLevel);
    const compact = daily.history[today];
    if (compact) return NihongoSyncCore.buildLocalDailyRecord(activeLevel, today, compact);

    const stored = storageRead(STORAGE_KEYS.daily, null);
    if (stored && typeof stored === "object" && !Array.isArray(stored) && stored.date === today) {
        return stored;
    }
    return null;
}

function getDailyXp(level = activeLevel) {
    return NihongoSyncCore.getDailyXpTotal(getLocalDailyChallenge(level));
}

function updateDailyRecord(scoreValue, total, perfect) {
    const level = activeLevel;
    const date = getTodayKey();
    const daily = getLocalDailyChallenge(level);
    const existing = daily.history[date] || null;
    const currentPercent = total > 0 ? Math.round((scoreValue / total) * 100) : 0;
    const previousPercent = existing ? NihongoSyncCore.getDailyPercent(existing) : -1;

    let bestScore = existing ? existing.bestScore : 0;
    let bestTotal = existing ? existing.total : total;
    if (!existing || currentPercent > previousPercent
        || (currentPercent === previousPercent && scoreValue > existing.bestScore)) {
        bestScore = scoreValue;
        bestTotal = total;
    }

    let xpEarned = existing ? existing.xpEarned : 0;
    let earned = 0;
    if (currentPercent >= 70 && xpEarned <= 0) {
        earned = perfect ? DAILY_REWARD_PERFECT : DAILY_REWARD_PASS;
        xpEarned = earned;
    }

    const compact = {
        bestScore,
        total: bestTotal,
        xpEarned,
        attempts: (existing ? existing.attempts : 0) + 1
    };
    daily.history[date] = compact;
    storageWrite(LEVEL_CONFIG[level].keys.history, daily);

    const record = NihongoSyncCore.buildLocalDailyRecord(level, date, compact);
    storageWrite(STORAGE_KEYS.daily, record);
    const totalXp = NihongoSyncCore.getDailyXpTotal(daily);
    if (totalXp > 0) storageWrite(`${STORAGE_KEYS.daily}-total`, totalXp);
    else storageRemove(`${STORAGE_KEYS.daily}-total`);

    if (earned) recordStreakXp(earned);
    notifySync("noteProgressChanged");
    return { record, earned };
}

/* ---------- Streak harian ---------- */

function isValidDateKey(value) {
    return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function normalizeStreakDayList(list) {
    return Array.isArray(list)
        ? Array.from(new Set(list.filter(isValidDateKey))).sort().slice(-STREAK_ACTIVE_DAYS_LIMIT)
        : [];
}

function streakDateKeyUtc(key) {
    const parts = String(key).split("-").map(Number);
    return Date.UTC(parts[0], parts[1] - 1, parts[2]);
}

function streakDaysBetween(fromKey, toKey) {
    if (!isValidDateKey(fromKey) || !isValidDateKey(toKey)) return 0;
    return Math.round((streakDateKeyUtc(toKey) - streakDateKeyUtc(fromKey)) / 86400000);
}

function getStreakData() {
    const raw = storageRead(STREAK_KEY, null);
    const data = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
    return {
        current: Math.max(0, Math.floor(Number(data.current) || 0)),
        longest: Math.max(0, Math.floor(Number(data.longest) || 0)),
        lastActiveDate: isValidDateKey(data.lastActiveDate) ? data.lastActiveDate : null,
        activeDays: normalizeStreakDayList(data.activeDays),
        frozenDays: normalizeStreakDayList(data.frozenDays)
    };
}

function saveStreakData(data) {
    storageWrite(STREAK_KEY, {
        current: Math.max(0, Math.floor(Number(data.current) || 0)),
        longest: Math.max(0, Math.floor(Number(data.longest) || 0)),
        lastActiveDate: isValidDateKey(data.lastActiveDate) ? data.lastActiveDate : null,
        activeDays: normalizeStreakDayList(data.activeDays),
        frozenDays: normalizeStreakDayList(data.frozenDays)
    });
}

function getStreakView(data = getStreakData()) {
    const today = getLocalDateString();
    const yesterday = getYesterdayKey();
    const frozenDays = normalizeStreakDayList(data.frozenDays);
    const frozenSet = new Set(frozenDays);
    const future = Boolean(data.lastActiveDate && data.lastActiveDate > today);
    const missedYesterdayFrozen = Boolean(data.lastActiveDate
        && streakDaysBetween(data.lastActiveDate, today) === 2
        && frozenSet.has(yesterday));
    const alive = data.lastActiveDate === today
        || data.lastActiveDate === yesterday
        || missedYesterdayFrozen;
    return {
        ...data,
        frozenDays: frozenDays,
        longest: Math.max(data.longest, data.current),
        today: today,
        yesterday: yesterday,
        future: future,
        activeToday: data.lastActiveDate === today,
        missedYesterdayFrozen: missedYesterdayFrozen,
        displayCurrent: future ? data.current : alive ? data.current : 0
    };
}

function getStreakXpToday() {
    const today = getLocalDateString();
    const stored = storageRead(STREAK_XP_KEY, null);
    if (!stored || typeof stored !== "object" || Array.isArray(stored) || stored.date !== today) return 0;
    const xp = Math.floor(Number(stored.xp) || 0);
    return xp > 0 ? xp : 0;
}

function recordStreakXp(amount) {
    const gain = Math.max(0, Math.floor(Number(amount) || 0));
    if (!gain) return;
    const today = getLocalDateString();
    const stored = storageRead(STREAK_XP_KEY, null);
    const xp = stored && typeof stored === "object" && !Array.isArray(stored) && stored.date === today
        ? Math.max(0, Math.floor(Number(stored.xp) || 0))
        : 0;
    const nextXp = xp + gain;
    storageWrite(STREAK_XP_KEY, { date: today, xp: nextXp });
    if (nextXp >= STREAK_XP_THRESHOLD) registerActiveDay();
}

let streakFreezePending = false;

function isSignedInUser() {
    return Boolean(typeof authState !== "undefined" && authState && authState.session && authState.session.user);
}

function streakFreezeFailureText(reason) {
    switch (reason) {
        case "freeze_habis":
            return "Streak putus karena kamu tidak punya Streak Freeze. Streak dimulai lagi dari 1.";
        case "network":
            return "Streak putus karena tidak bisa terhubung ke server untuk memakai Streak Freeze. Streak dimulai lagi dari 1.";
        case "auth":
            return "Streak putus karena sesi login berakhir, jadi Streak Freeze tidak terpakai. Streak dimulai lagi dari 1.";
        case "unavailable":
            return "Streak putus karena Streak Freeze belum tersedia di server. Streak dimulai lagi dari 1.";
        case "tanggal_tidak_valid":
            return "Streak putus karena tanggal perangkat tidak cocok dengan waktu server, jadi Streak Freeze tidak terpakai. Streak dimulai lagi dari 1.";
        default:
            return "Streak putus karena Streak Freeze gagal dipakai. Streak dimulai lagi dari 1.";
    }
}

function completeStreakDay(options = {}) {
    const data = getStreakData();
    const today = getLocalDateString();
    const yesterday = getYesterdayKey();
    if (data.lastActiveDate && data.lastActiveDate > today) return false;
    if (data.lastActiveDate === today) return false;

    const previousDisplay = getStreakView(data).displayCurrent;
    const gapDays = data.lastActiveDate ? streakDaysBetween(data.lastActiveDate, today) : 0;
    const freezeDate = isValidDateKey(options.freezeDate) ? options.freezeDate : null;
    if (freezeDate && freezeDate === yesterday && !data.frozenDays.includes(freezeDate)) {
        data.frozenDays.push(freezeDate);
        data.frozenDays = normalizeStreakDayList(data.frozenDays);
    }
    const continues = gapDays === 1
        || (gapDays === 2 && (data.frozenDays.includes(yesterday) || freezeDate === yesterday));
    data.current = continues ? data.current + 1 : 1;
    data.longest = Math.max(data.longest, data.current);
    data.lastActiveDate = today;
    if (!data.activeDays.includes(today)) data.activeDays.push(today);
    data.activeDays = normalizeStreakDayList(data.activeDays);
    saveStreakData(data);
    notifySync("noteProgressChanged");

    if (data.current > previousDisplay) showStreakPopup(data.current);
    renderStreak();
    return true;
}

function registerActiveDay() {
    const today = getLocalDateString();
    const yesterday = getYesterdayKey();
    const data = getStreakData();

    // Jam perangkat mundur: data dari "masa depan" dibiarkan utuh.
    if (data.lastActiveDate && data.lastActiveDate > today) return false;
    if (data.lastActiveDate === today) return false;
    if (streakFreezePending) return false;

    const gapDays = data.lastActiveDate ? streakDaysBetween(data.lastActiveDate, today) : 0;
    const exactlyOneMissed = gapDays === 2;
    const missedTwoOrMore = gapDays >= 3;
    const alreadyFrozenYesterday = exactlyOneMissed && data.frozenDays.includes(yesterday);
    const economy = typeof NihongoEconomy !== "undefined" && NihongoEconomy ? NihongoEconomy : null;

    if (exactlyOneMissed && !alreadyFrozenYesterday && economy
        && typeof economy.canUseStreakFreeze === "function" && economy.canUseStreakFreeze()
        && typeof economy.useStreakFreeze === "function") {
        streakFreezePending = true;
        Promise.resolve()
            .then(() => economy.useStreakFreeze(yesterday))
            .then(result => {
                streakFreezePending = false;
                if (getLocalDateString() !== today) return;
                const latest = getStreakData();
                if (latest.lastActiveDate && latest.lastActiveDate >= today) return;
                if (result && result.ok) {
                    const freezeDate = isValidDateKey(result.freezeDate) ? result.freezeDate : yesterday;
                    const todayKey = getLocalDateString();
                    if (freezeDate !== yesterday) {
                        completeStreakDay();
                        showToast(streakFreezeFailureText("tanggal_tidak_valid"), "warn");
                        return;
                    }
                    completeStreakDay({ freezeDate: freezeDate });
                    showToast("Streak Freeze menyelamatkan apimu!", "success");
                } else {
                    completeStreakDay();
                    showToast(streakFreezeFailureText(result && result.reason), "warn");
                }
            })
            .catch(() => {
                streakFreezePending = false;
                if (getLocalDateString() !== today) return;
                const latest = getStreakData();
                if (latest.lastActiveDate && latest.lastActiveDate >= today) return;
                completeStreakDay();
                showToast(streakFreezeFailureText("network"), "warn");
            });
        return true;
    }

    if (missedTwoOrMore && data.current > 0 && isSignedInUser()) {
        completeStreakDay();
        showToast("Kamu melewatkan 2 hari atau lebih, jadi Streak Freeze tidak terpakai. Streak dimulai lagi dari 1.", "info");
        return true;
    }

    return completeStreakDay();
}

function renderStreak() {
    const view = getStreakView();
    const button = byId("streak-btn");
    const count = byId("streak-count");
    if (button) {
        button.classList.toggle("is-lit", view.activeToday);
        const label = view.activeToday
            ? `Streak ${view.displayCurrent} hari, hari ini sudah aktif.`
            : `Streak ${view.displayCurrent} hari, belum aktif hari ini.`;
        button.setAttribute("aria-label", `${label} Klik untuk lihat detail.`);
        button.setAttribute("title", `${label} · klik untuk detail`);
    }
    if (count) count.textContent = String(view.displayCurrent);
    renderStreakPanel(view);
}

function renderStreakPanel(view = getStreakView()) {
    const panel = byId("streak-panel");
    if (!panel) return;

    const activeDays = new Set(view.activeDays);
    const frozenDays = new Set(Array.isArray(view.frozenDays) ? view.frozenDays : []);
    const now = new Date();
    const dayCells = [];
    for (let offset = 6; offset >= 0; offset--) {
        const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
        const key = getLocalDateString(date);
        const active = activeDays.has(key);
        const frozen = !active && frozenDays.has(key);
        const isToday = key === view.today;
        const marker = active ? "✓" : frozen ? "❄" : "·";
        dayCells.push(`
            <span class="streak-day${active ? " is-active" : ""}${frozen ? " is-frozen" : ""}${isToday ? " is-today" : ""}" title="${key}${frozen ? " · dilindungi Streak Freeze" : ""}">
                <b>${STREAK_WEEKDAYS[date.getDay()]}</b>
                <i aria-hidden="true">${marker}</i>
                <small>${date.getDate()}</small>
            </span>
        `);
    }

    const xpToday = getStreakXpToday();
    let message;
    if (view.future) {
        message = "Tanggal perangkat terdeteksi mundur. Data streak dibiarkan aman.";
    } else if (view.activeToday) {
        message = view.displayCurrent >= 2
            ? `Api menyala ${view.displayCurrent} hari berturut-turut. Pertahankan sampai besok!`
            : "Api menyala! Kembali belajar besok untuk menjaga streak.";
    } else if (view.displayCurrent > 0) {
        message = "Belajar hari ini untuk jaga apimu tetap menyala!";
    } else {
        message = "Belum ada api hari ini. Selesaikan satu kuis atau kumpulkan 20 XP untuk menyalakannya.";
    }

    const freezeCount = typeof NihongoEconomy !== "undefined" && NihongoEconomy
        && typeof NihongoEconomy.getFreezeCount === "function"
        ? NihongoEconomy.getFreezeCount()
        : 0;
    const freezeNote = freezeCount > 0
        ? `Kamu punya <b>${freezeCount}</b> Streak Freeze. Dipakai otomatis saat melewatkan tepat 1 hari; tidak berlaku jika melewatkan 2 hari atau lebih.`
        : "Belum punya Streak Freeze. Beli di Toko Koin untuk melindungi streak saat melewatkan tepat 1 hari.";

    let rule;
    if (view.activeToday) {
        rule = "Api hari ini sudah menyala.";
    } else if (view.future) {
        rule = "Aktivitas hari ini tidak mengubah streak sampai tanggal perangkat normal kembali.";
    } else {
        rule = `Hari aktif: selesaikan 1 kuis atau kumpulkan 20 XP. XP hari ini: <b>${xpToday}</b>/20.`;
    }

    panel.innerHTML = `
        <div class="streak-panel-head">
            <span class="streak-panel-kicker">STREAK HARIAN · 連続</span>
            <button type="button" class="streak-panel-close" data-action="close-streak" aria-label="Tutup panel streak">×</button>
        </div>
        <div class="streak-numbers">
            <div class="streak-number is-current">
                <strong>${view.displayCurrent}</strong>
                <span>hari saat ini</span>
            </div>
            <div class="streak-number">
                <strong>${view.longest}</strong>
                <span>streak terpanjang</span>
            </div>
        </div>
        <p class="streak-freeze-info" id="streak-freeze-info">Streak Freeze: <b>${freezeCount}</b> · ${freezeNote}</p>
        <div class="streak-week" aria-label="7 hari terakhir">${dayCells.join("")}</div>
        <p class="streak-message">${message}</p>
        <p class="streak-rule">${rule}</p>
    `;
}

function toggleStreakPanel() {
    const panel = byId("streak-panel");
    const button = byId("streak-btn");
    if (!panel || !button) return;
    const willOpen = panel.classList.contains("hidden");
    if (willOpen) renderStreakPanel();
    panel.classList.toggle("hidden", !willOpen);
    button.setAttribute("aria-expanded", String(willOpen));
    playSfx("click");
}

function closeStreakPanel() {
    const panel = byId("streak-panel");
    const button = byId("streak-btn");
    if (!panel || panel.classList.contains("hidden")) return;
    panel.classList.add("hidden");
    if (button) button.setAttribute("aria-expanded", "false");
}

let streakPopupTimer = null;

function showStreakPopup(days) {
    const popup = byId("streak-popup");
    if (!popup) return;
    popup.textContent = `🔥 Streak ${days} hari!`;
    popup.classList.remove("is-visible");
    void popup.offsetWidth;
    popup.classList.add("is-visible");
    window.clearTimeout(streakPopupTimer);
    streakPopupTimer = window.setTimeout(() => popup.classList.remove("is-visible"), 3200);
}

/* ---------- Menu aplikasi (topbar) ---------- */

const APP_MENU_KEEP_OPEN_ACTIONS = new Set([
    "toggle-furigana",
    "toggle-sound",
    "toggle-theme",
    "toggle-streak",
    "close-streak"
]);

function isAppMenuOpen() {
    const menu = byId("app-menu");
    return Boolean(menu && !menu.classList.contains("hidden"));
}

function syncMenuToggleLabel() {
    const toggle = byId("menu-toggle-btn");
    if (!toggle) return;
    const open = isAppMenuOpen();
    const alert = toggle.classList.contains("has-sync-alert");
    const syncState = toggle.dataset.syncState || "idle";
    let label = open ? "Tutup menu" : "Buka menu";
    if (!open && alert) {
        label += syncState === "offline" ? ", status offline" : ", sinkronisasi gagal";
    }
    toggle.setAttribute("aria-label", label);
    toggle.title = open ? "Tutup menu" : (alert ? "Menu — perlu perhatian" : "Menu");
}

function renderMenuStatus(stats = getLearnerStats()) {
    const levelEl = byId("menu-xp-level");
    const xpEl = byId("menu-xp-value");
    if (levelEl) levelEl.textContent = `Level ${stats.levelIndex + 1} · ${stats.level.title}`;
    if (xpEl) xpEl.textContent = `${stats.xp} XP`;
}

function getAppMenuFocusable() {
    const menu = byId("app-menu");
    if (!menu) return [];
    return Array.from(menu.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'))
        .filter(element => !element.disabled
            && !element.classList.contains("hidden")
            && element.getClientRects().length > 0);
}

function trapAppMenuFocus(event) {
    const menu = byId("app-menu");
    if (!menu) return;
    const focusable = getAppMenuFocusable();
    if (!focusable.length) {
        event.preventDefault();
        menu.focus({ preventScroll: true });
        return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    if (event.shiftKey) {
        if (active === first || active === menu || !menu.contains(active)) {
            event.preventDefault();
            last.focus({ preventScroll: true });
        }
    } else if (active === last) {
        event.preventDefault();
        first.focus({ preventScroll: true });
    }
}

function openAppMenu() {
    const toggle = byId("menu-toggle-btn");
    const menu = byId("app-menu");
    const backdrop = byId("app-menu-backdrop");
    if (!toggle || !menu || !menu.classList.contains("hidden")) return;
    renderMenuStatus();
    renderStreak();
    menu.classList.remove("hidden");
    if (backdrop) backdrop.classList.remove("hidden");
    toggle.setAttribute("aria-expanded", "true");
    document.body.classList.add("menu-open");
    syncMenuToggleLabel();
    requestAnimationFrame(() => {
        if (isAppMenuOpen()) menu.focus({ preventScroll: true });
    });
}

function closeAppMenu({ restoreFocus = false } = {}) {
    const menu = byId("app-menu");
    const toggle = byId("menu-toggle-btn");
    const backdrop = byId("app-menu-backdrop");
    if (!menu || menu.classList.contains("hidden")) return;
    const focusWasInside = menu.contains(document.activeElement);
    closeStreakPanel();
    menu.classList.add("hidden");
    if (backdrop) backdrop.classList.add("hidden");
    if (toggle) toggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("menu-open");
    syncMenuToggleLabel();
    if (toggle && (restoreFocus || focusWasInside)) {
        toggle.focus({ preventScroll: true });
    }
}

function toggleAppMenu() {
    if (isAppMenuOpen()) {
        closeAppMenu({ restoreFocus: true });
        return;
    }
    playSfx("click");
    openAppMenu();
}

function setMenuSyncAlert(alert, status = "idle") {
    const toggle = byId("menu-toggle-btn");
    if (!toggle) return;
    toggle.classList.toggle("has-sync-alert", Boolean(alert));
    toggle.dataset.syncState = alert ? status : "idle";
    syncMenuToggleLabel();
}

/* ---------- Data kanji dari materi ---------- */

function stripHtmlText(value) {
    return String(value)
        .replace(/<br\s*\/?>/gi, " ")
        .replace(/<[^>]+>/g, " ")
        .replace(/&nbsp;/gi, " ")
        .replace(/&[a-z]+;/gi, " ")
        .replace(/\s+/g, " ")
        .trim();
}

function getKanjiByChapter() {
    if (kanjiByChapterCache) return kanjiByChapterCache;

    const config = getLevelConfig();
    const result = {};
    for (let number = config.start; number <= config.end; number++) {
        const html = typeof materiDatabase[number] === "string" ? materiDatabase[number] : "";
        const start = html.search(/<h4[^>]*>[^<]*(?:Kosakata|Goi)/i);
        if (start === -1) {
            result[number] = [];
            continue;
        }

        const section = html.slice(start);
        const headingEnd = section.indexOf("</h4>");
        const nextHeading = headingEnd >= 0 ? section.indexOf("<h4", headingEnd + 5) : -1;
        const vocabSection = nextHeading > 0 ? section.slice(0, nextHeading) : section;
        const entries = [];
        const seen = new Set();

        for (const match of vocabSection.matchAll(/<li>([\s\S]*?)<\/li>/g)) {
            const item = match[1];
            const labelMatch = item.match(/<(?:b|strong)>([\s\S]*?)<\/(?:b|strong)>/i);
            if (!labelMatch) continue;

            const label = stripHtmlText(labelMatch[1]);
            const labelEnd = item.indexOf(labelMatch[0]) + labelMatch[0].length;
            const rawMeaning = stripHtmlText(item.slice(labelEnd)).replace(/^[—–\-:\s]+/, "");
            const parsed = label.match(/^(.+?)\s*\(([^)]*)\)/);
            if (!parsed) continue;

            const word = parsed[1].trim();
            const inside = parsed[2];
            const reading = inside.split(/\s*[-–—]\s*/)[0].trim();
            const romaji = (inside.split(/\s*[-–—]\s*/)[1] || "").trim();
            if (!/[\u4e00-\u9faf々]/.test(word)) continue;
            if (/^[～〜]|[～〜]$/.test(word)) continue;
            if (!/^[\u3040-\u30ffー・\s]+$/.test(reading)) continue;
            if (!rawMeaning) continue;

            const meaning = rawMeaning.replace(/\s*\([^)]*\)/g, "").trim() || rawMeaning;
            const key = `${word}|${reading}`;
            if (seen.has(key)) continue;
            seen.add(key);
            entries.push({ word, reading, meaning, romaji, chapter: number });
        }

        result[number] = entries;
    }

    kanjiByChapterCache = result;
    return result;
}

function getKanjiPool() {
    if (kanjiPoolCache) return kanjiPoolCache;
    const byChapter = getKanjiByChapter();
    kanjiPoolCache = Object.keys(byChapter).flatMap(number => byChapter[number]);
    return kanjiPoolCache;
}

function getReadMateri() {
    const data = storageRead(STORAGE_KEYS.read, []);
    return Array.isArray(data) ? data.map(String) : [];
}

function isMateriRead(key) {
    return getReadMateri().includes(String(key));
}

function isValidMateriKey(key) {
    const config = getLevelConfig();
    if (key === "kana") return config.hasKana;
    const number = Number(key);
    return Number.isInteger(number) && number >= config.start && number <= config.end;
}

function markMateriRead(key) {
    const normalized = String(key);
    const readList = getReadMateri();
    if (!readList.includes(normalized)) {
        readList.push(normalized);
        storageWrite(STORAGE_KEYS.read, readList);
        recordStreakXp(15);
    }
    storageWrite(STORAGE_KEYS.last, key === "kana" ? "kana" : Number(key));
    const meta = getLevelSyncMeta(activeLevel);
    meta.lastMateriAt = nowIsoTimestamp();
    saveLevelSyncMeta(activeLevel, meta);
    notifySync("noteProgressChanged");
}

function getBestScores() {
    const data = storageRead(STORAGE_KEYS.best, {});
    if (!data || typeof data !== "object" || Array.isArray(data)) return {};
    return Object.fromEntries(Object.entries(data).filter(([, item]) =>
        item && Number.isInteger(item.score) && Number.isInteger(item.total)
    ));
}

function getBestScore(key) {
    return getBestScores()[key] || null;
}

function saveBestScore(key, scoreValue, total) {
    if (!total) return { isRecord: false, previous: null };

    const scores = getBestScores();
    const previous = scores[key] || null;
    const previousRatio = previous && previous.total ? previous.score / previous.total : -1;
    const currentRatio = scoreValue / total;

    if (currentRatio >= previousRatio) {
        scores[key] = { score: scoreValue, total: total };
        storageWrite(STORAGE_KEYS.best, scores);
        notifySync("noteProgressChanged");
        const previousCorrect = previous ? Math.max(0, Math.min(previous.score, previous.total)) : 0;
        const newCorrect = Math.max(0, Math.min(scoreValue, total));
        if (newCorrect > previousCorrect) recordStreakXp((newCorrect - previousCorrect) * 10);
        return {
            isRecord: previous ? currentRatio > previousRatio : scoreValue > 0,
            previous: previous
        };
    }
    return { isRecord: false, previous: previous };
}

function getReadKeys() {
    return new Set(getReadMateri().filter(isValidMateriKey).map(String));
}

function countReadMateri() {
    return getReadKeys().size;
}

function countReadChapters(readKeys) {
    return Array.from(readKeys).filter(key => key !== "kana").length;
}

function getLearnerStats() {
    const config = getLevelConfig();
    const readKeys = getReadKeys();
    const readCount = readKeys.size;
    const chaptersRead = countReadChapters(readKeys);
    const kanaRead = readKeys.has("kana");
    const totalChapters = config.totalChapters;
    const readPercent = Math.round((chaptersRead / totalChapters) * 100);
    const scores = getBestScores();
    let bestCorrect = 0;
    let perfectCount = 0;
    let kanjiBestCorrect = 0;
    let kanjiChaptersScored = 0;

    Object.keys(scores).forEach(key => {
        const isCategory = key === "kana-hiragana" || key === "kana-katakana"
            || key.startsWith("grammar-") || key.startsWith("kanji-");
        if (!isCategory) return;
        const item = scores[key];
        if (!item || typeof item.score !== "number" || typeof item.total !== "number") return;
        const correct = Math.max(0, Math.min(item.score, item.total));
        bestCorrect += correct;
        if (key.startsWith("kanji-")) {
            kanjiBestCorrect += correct;
            if (item.total > 0) kanjiChaptersScored++;
        }
        if (item.score >= item.total && item.total > 0) perfectCount++;
    });

    const dailyXp = getDailyXp();
    const xp = readCount * 15 + bestCorrect * 10 + dailyXp;
    let levelIndex = 0;
    LEVELS.forEach((level, index) => {
        if (xp >= level.xp) levelIndex = index;
    });
    const level = LEVELS[levelIndex];
    const next = LEVELS[levelIndex + 1] || null;
    const levelProgress = next
        ? Math.min(100, Math.round(((xp - level.xp) / (next.xp - level.xp)) * 100))
        : 100;

    return {
        readCount: readCount,
        chaptersRead: chaptersRead,
        kanaRead: kanaRead,
        totalChapters: totalChapters,
        readPercent: readPercent,
        bestCorrect: bestCorrect,
        totalScore: config.totalScore,
        kanjiBestCorrect: kanjiBestCorrect,
        kanjiChaptersScored: kanjiChaptersScored,
        dailyXp: dailyXp,
        perfectCount: perfectCount,
        xp: xp,
        level: level,
        levelIndex: levelIndex,
        next: next,
        levelProgress: levelProgress
    };
}

function clearAllLearningData() {
    LEVEL_IDS.forEach(level => {
        const keys = LEVEL_CONFIG[level].keys;
        storageRemove(`${keys.daily}-total`);
        storageRemove(keys.read);
        storageRemove(keys.best);
        storageRemove(keys.last);
        storageRemove(keys.daily);
        storageRemove(keys.history);
        storageRemove(keys.meta);
    });
    storageRemove(STREAK_KEY);
    storageRemove(STREAK_XP_KEY);
    storageRemove("nn_last_user_id");
    const meta = getGlobalSyncMeta();
    saveGlobalSyncMeta({ settingsAt: meta.settingsAt, streakResetAt: null });
}

function resetProgressData({ cloudReset = false } = {}) {
    const level = activeLevel;
    storageRemove(`${STORAGE_KEYS.daily}-total`);
    storageRemove(STORAGE_KEYS.read);
    storageRemove(STORAGE_KEYS.best);
    storageRemove(STORAGE_KEYS.last);
    storageRemove(STORAGE_KEYS.daily);
    storageRemove(STORAGE_KEYS.history);
    storageRemove(STREAK_KEY);
    storageRemove(STREAK_XP_KEY);
    const now = nowIsoTimestamp();
    const meta = getGlobalSyncMeta();
    const levelResetAt = cloudReset ? now : getLevelSyncMeta(level).resetAt;
    saveLevelSyncMeta(level, { resetAt: levelResetAt, lastMateriAt: null });
    if (cloudReset) meta.streakResetAt = now;
    saveGlobalSyncMeta(meta);
    notifySync("onLevelReset", level, { cloudReset });
}

/* ============================================================
   HELPER DOM, NAVIGASI, SUARA
   ============================================================ */

function byId(id) {
    return document.getElementById(id);
}

function pad2(number) {
    return String(number).padStart(2, "0");
}

function isReducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function isQuizActive() {
    return byId("quiz-screen").classList.contains("is-active") && currentQuestions.length > 0;
}

function showScreen(id) {
    if (!SCREEN_IDS.includes(id)) return;
    if (isAppMenuOpen()) closeAppMenu();
    if (id !== "main-menu-screen" && !history.state?.inApp) history.pushState({ inApp: true }, "");
    SCREEN_IDS.forEach(screenId => {
        const screen = byId(screenId);
        if (screen) screen.classList.toggle("is-active", screenId === id);
    });

    document.body.dataset.screen = id;
    if (id !== "quiz-screen") delete document.body.dataset.quizMode;
    document.title = id === "main-menu-screen"
        ? `Nihongo Notebook — Belajar ${getLevelConfig().label}`
        : (SCREEN_TITLES[id] || document.title);
    window.scrollTo(0, 0);
    renderMenuStatus();

    if (id !== "quiz-screen" && id !== "result-screen") {
        const heading = byId(id)?.querySelector("h1");
        if (heading) {
            heading.setAttribute("tabindex", "-1");
            heading.focus({ preventScroll: true });
        }
    }

    if (typeof NihongoRank !== "undefined" && NihongoRank && typeof NihongoRank.onScreenChange === "function") {
        NihongoRank.onScreenChange(id);
    }
    if (typeof NihongoEconomy !== "undefined" && NihongoEconomy && typeof NihongoEconomy.onScreenChange === "function") {
        NihongoEconomy.onScreenChange(id);
    }
}

function goHome() {
    if (isQuizActive()) {
        requestExitQuiz();
        return;
    }
    renderMain();
    showScreen("main-menu-screen");
}

function showMateriMenu() {
    renderMateriMenu();
    showScreen("materi-menu-screen");
}

function showQuizMenu() {
    renderQuizMenu();
    showScreen("quiz-menu-screen");
}

function showKanjiMenu() {
    renderKanjiMenu();
    showScreen("kanji-menu-screen");
}

/* ---------- Suara via Web Audio (tanpa file eksternal) ---------- */

let audioContext = null;

function getAudioContext() {
    try {
        if (!audioContext) {
            const AudioCtor = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtor) return null;
            audioContext = new AudioCtor();
        }
        if (audioContext.state === "suspended") audioContext.resume();
        return audioContext;
    } catch (error) {
        return null;
    }
}

function playTone(context, frequency, delay, duration, type, volume, endFrequency) {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const start = context.currentTime + delay;

    oscillator.type = type || "sine";
    oscillator.frequency.setValueAtTime(frequency, start);
    if (endFrequency) {
        oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), start + duration);
    }

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.03);
}

function playSfx(name) {
    if (!getSettings().sound) return;
    const context = getAudioContext();
    if (!context) return;

    switch (name) {
        case "click":
            playTone(context, 620, 0, 0.05, "triangle", 0.025);
            break;
        case "flip":
            playTone(context, 440, 0, 0.06, "triangle", 0.03);
            playTone(context, 660, 0.06, 0.09, "triangle", 0.03);
            break;
        case "correct":
            playTone(context, 660, 0, 0.09, "sine", 0.05);
            playTone(context, 880, 0.09, 0.14, "sine", 0.05);
            break;
        case "wrong":
            playTone(context, 220, 0, 0.16, "sawtooth", 0.035, 150);
            playTone(context, 160, 0.13, 0.2, "sawtooth", 0.03, 90);
            break;
        case "win":
            [523, 659, 784, 1047].forEach((frequency, index) => {
                playTone(context, frequency, index * 0.11, 0.18, "triangle", 0.045);
            });
            break;
        case "lose":
            [330, 262, 196].forEach((frequency, index) => {
                playTone(context, frequency, index * 0.14, 0.2, "sine", 0.045);
            });
            break;
        default:
            break;
    }
}

function syncSoundButtons() {
    const enabled = getSettings().sound;
    document.querySelectorAll('[data-action="toggle-sound"]').forEach(button => {
        button.setAttribute("aria-pressed", String(enabled));
        button.setAttribute("aria-label", enabled ? "Matikan suara" : "Nyalakan suara");
        button.setAttribute("title", enabled ? "Matikan suara" : "Nyalakan suara");
    });
}

function toggleSound() {
    const settings = getSettings();
    settings.sound = !settings.sound;
    saveSettings(settings);
    syncSoundButtons();
    if (settings.sound) playSfx("click");
    showToast(settings.sound ? "Suara aktif." : "Suara dimatikan.", "info");
}

function syncTheme() {
    const theme = getSettings().theme;
    document.documentElement.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#17140f" : "#f3ead8");

    document.querySelectorAll('[data-action="toggle-theme"]').forEach(button => {
        const isDark = theme === "dark";
        button.setAttribute("aria-pressed", String(isDark));
        button.setAttribute("aria-label", isDark ? "Aktifkan mode cerah" : "Aktifkan mode gelap");
        button.setAttribute("title", isDark ? "Mode cerah" : "Mode gelap");
    });
}

function toggleTheme() {
    const settings = getSettings();
    settings.theme = settings.theme === "dark" ? "light" : "dark";
    saveSettings(settings);
    syncTheme();
    playSfx("click");
    showToast(settings.theme === "dark" ? "Mode gelap aktif." : "Mode cerah aktif.", "info");
}

function syncFuriganaButtons() {
    const enabled = getSettings().furigana;
    document.documentElement.classList.toggle("furigana-off", !enabled);
    document.body.classList.toggle("furigana-off", !enabled);
    document.querySelectorAll('[data-action="toggle-furigana"]').forEach(button => {
        button.setAttribute("aria-pressed", String(enabled));
        button.setAttribute("title", enabled ? "Sembunyikan furigana" : "Tampilkan furigana");
        button.setAttribute("aria-label", enabled ? "Sembunyikan furigana" : "Tampilkan furigana");
        const state = button.querySelector("[data-furigana-state]");
        if (state) state.textContent = enabled ? "ON" : "OFF";
    });
}

function toggleFurigana() {
    const settings = getSettings();
    settings.furigana = !settings.furigana;
    saveSettings(settings);
    syncFuriganaButtons();
    showToast(settings.furigana ? "Furigana ditampilkan." : "Furigana disembunyikan.", "info");
}

/* ---------- Level N5 / N4 ---------- */

function syncLevelButtons() {
    const config = getLevelConfig();
    const next = LEVEL_CONFIG[getNextLevelId()];

    document.querySelectorAll("[data-level-stamp]").forEach(element => {
        element.textContent = config.label;
    });

    document.querySelectorAll('[data-action="toggle-level"]').forEach(button => {
        const current = button.querySelector("[data-level-current]");
        if (current) current.textContent = config.label;
        button.setAttribute("aria-label", `Level ${config.label} aktif. Ganti ke ${next.label}`);
        button.setAttribute("title", `Ganti ke level ${next.label}`);
        button.setAttribute("aria-pressed", String(activeLevel === "n4"));
    });
}

function renderLevelUI() {
    const config = getLevelConfig();
    const copy = LEVEL_UI[activeLevel];
    document.documentElement.dataset.level = activeLevel;

    const eyebrow = byId("hero-eyebrow-text");
    if (eyebrow) eyebrow.textContent = copy.eyebrow;
    const title = byId("hero-title");
    if (title) title.innerHTML = copy.title;
    const description = byId("hero-desc");
    if (description) description.textContent = copy.description;
    const chips = byId("hero-chips");
    if (chips) chips.innerHTML = copy.chips.map(chip => `<span class="chip">${chip}</span>`).join("");
    const learnDesc = byId("mode-learn-desc");
    if (learnDesc) learnDesc.textContent = copy.learnDesc;
    const quizDesc = byId("mode-quiz-desc");
    if (quizDesc) quizDesc.textContent = copy.quizDesc;
    const foot = byId("foot-desc");
    if (foot) foot.textContent = copy.foot;
    const brand = document.querySelector(".brand");
    if (brand) brand.setAttribute("aria-label", `Kembali ke menu utama ${config.label}`);

    syncLevelButtons();
}

function clearLevelSession() {
    ui.materiRange = "all";
    ui.quizRange = "all";
    ui.kanjiRange = "all";
    ui.materiQuery = "";
    ui.quizQuery = "";
    ui.kanjiQuery = "";

    ["materi", "quiz", "kanji"].forEach(type => {
        const input = byId(`${type}-search`);
        if (input) input.value = "";
        input?.parentElement?.querySelector(".search-clear")?.classList.add("hidden");
    });

    currentMateriKey = null;
    currentQuestions = [];
    lastQuiz = null;
    kanjiByChapterCache = null;
    kanjiPoolCache = null;
}

function setActiveLevel(level, { announce = true } = {}) {
    if (!LEVEL_IDS.includes(level) || level === activeLevel) return;

    activeLevel = level;
    saveActiveLevel();
    clearLevelSession();
    renderMain();
    showScreen("main-menu-screen");

    if (announce) {
        showToast(`Level ${getLevelConfig().label} aktif. Progres level ini terpisah.`, "info");
    }
}

function toggleLevel() {
    playSfx("click");
    setActiveLevel(getNextLevelId());
}

/* ============================================================
   MODAL, TOAST, KONFETTI
   ============================================================ */

function openModal({
    kicker = "KONFIRMASI",
    title,
    message,
    confirmText = "Ya, lanjut",
    danger = true,
    onConfirm = null,
    secondaryText = "",
    secondaryDanger = false,
    onSecondary = null,
    cancelText = "Batal",
    showCancel = true,
    locked = false
}) {
    const root = byId("modal-root");
    if (!root) return;

    if (modalCloseTimer !== null) {
        window.clearTimeout(modalCloseTimer);
        modalCloseTimer = null;
    }
    lastFocusedElement = document.activeElement;
    byId("modal-kicker").textContent = kicker;
    byId("modal-title").textContent = title;
    byId("modal-message").textContent = message;
    const confirmBtn = byId("modal-confirm");
    confirmBtn.textContent = confirmText;
    confirmBtn.classList.toggle("btn-danger", danger);
    confirmBtn.classList.toggle("btn-primary", !danger);
    const cancelBtn = byId("modal-cancel");
    if (cancelBtn) {
        cancelBtn.textContent = cancelText;
        cancelBtn.classList.toggle("hidden", !showCancel);
    }
    const secondaryBtn = byId("modal-secondary");
    const hasSecondary = Boolean(secondaryText && typeof onSecondary === "function");
    if (secondaryBtn) {
        secondaryBtn.textContent = hasSecondary ? secondaryText : "";
        secondaryBtn.classList.toggle("hidden", !hasSecondary);
        secondaryBtn.classList.toggle("btn-danger", hasSecondary && secondaryDanger);
        secondaryBtn.classList.toggle("btn-ghost", !hasSecondary || !secondaryDanger);
    }
    modalConfirmHandler = typeof onConfirm === "function" ? onConfirm : null;
    modalSecondaryHandler = hasSecondary ? onSecondary : null;
    modalLocked = Boolean(locked);

    root.classList.remove("hidden");
    document.body.classList.add("modal-open");
    const shell = document.querySelector(".app-shell");
    if (shell) shell.setAttribute("inert", "");
    requestAnimationFrame(() => {
        root.classList.add("is-open");
        confirmBtn.focus({ preventScroll: true });
    });
}

function closeModal(force = false) {
    const root = byId("modal-root");
    if (!root || root.classList.contains("hidden")) return;
    if (modalLocked && !force) return;

    root.classList.remove("is-open");
    document.body.classList.remove("modal-open");
    document.querySelector(".app-shell")?.removeAttribute("inert");
    if (typeof syncAuthOverlayState === "function") syncAuthOverlayState();
    modalConfirmHandler = null;
    modalSecondaryHandler = null;
    modalLocked = false;

    window.clearTimeout(modalCloseTimer);
    modalCloseTimer = window.setTimeout(() => {
        modalCloseTimer = null;
        root.classList.add("hidden");
        if (typeof syncAuthOverlayState === "function") syncAuthOverlayState();
        if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
            lastFocusedElement.focus({ preventScroll: true });
        }
        lastFocusedElement = null;
    }, 180);
}

function confirmModal() {
    const handler = modalConfirmHandler;
    closeModal(true);
    if (handler) window.setTimeout(handler, 0);
}

function secondaryModal() {
    const handler = modalSecondaryHandler;
    if (!handler) return;
    closeModal(true);
    window.setTimeout(handler, 0);
}

function showToast(message, variant = "info") {
    const root = byId("toast-root");
    if (!root) return;

    const toast = document.createElement("div");
    toast.className = `toast toast--${variant}`;

    const dot = document.createElement("span");
    dot.className = "toast-dot";
    dot.setAttribute("aria-hidden", "true");

    const text = document.createElement("span");
    text.textContent = message;

    toast.appendChild(dot);
    toast.appendChild(text);
    root.appendChild(toast);

    window.setTimeout(() => {
        toast.classList.add("is-leaving");
        window.setTimeout(() => toast.remove(), 280);
    }, 2800);
}

function launchConfetti(count) {
    const layer = byId("confetti-layer");
    if (!layer || isReducedMotion()) return;

    layer.innerHTML = "";
    const colors = ["#c84437", "#2e4756", "#c59a4a", "#5f7355", "#e08b33", "#f3ead8"];

    for (let i = 0; i < count; i++) {
        const piece = document.createElement("i");
        piece.className = "confetti" + (Math.random() > 0.68 ? " is-round" : "");
        piece.style.setProperty("--x", `${Math.random() * 100}%`);
        piece.style.setProperty("--delay", `${Math.random() * 0.7}s`);
        piece.style.setProperty("--dur", `${2.4 + Math.random() * 1.8}s`);
        piece.style.setProperty("--rot", `${Math.random() * 360}deg`);
        piece.style.setProperty("--drift", `${Math.random() * 180 - 90}px`);
        piece.style.background = colors[i % colors.length];
        layer.appendChild(piece);
    }

    window.setTimeout(() => {
        layer.innerHTML = "";
    }, 5200);
}

/* ============================================================
   MENU UTAMA
   ============================================================ */

function getDailyKana() {
    if (dailyKanaCache) return dailyKanaCache;

    const pool = [
        ...(Array.isArray(hiraganaData) ? hiraganaData.map(item => ({ ...item, script: "Hiragana" })) : []),
        ...(Array.isArray(katakanaData) ? katakanaData.map(item => ({ ...item, script: "Katakana" })) : [])
    ];

    if (!pool.length) {
        dailyKanaCache = { char: "あ", romaji: "a", script: "Hiragana" };
        return dailyKanaCache;
    }

    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const dayOfYear = Math.floor((now - start) / 86400000);
    const index = (dayOfYear + now.getFullYear() * 7) % pool.length;
    dailyKanaCache = pool[index];
    return dailyKanaCache;
}

function renderDailyKana() {
    const card = byId("daily-kana");
    if (card) card.classList.remove("hidden");

    const kana = getDailyKana();
    const charEl = byId("daily-kana-char");
    const romajiEl = byId("daily-kana-romaji");
    const scriptEl = byId("daily-kana-script");

    if (charEl) charEl.textContent = kana.char;
    if (romajiEl) romajiEl.textContent = kana.romaji;
    if (scriptEl) scriptEl.textContent = kana.script;
    if (card) card.classList.remove("is-revealed");
    const hint = byId("daily-kana-hint");
    if (hint) hint.textContent = "klik untuk buka";
}

function flipDailyKana() {
    const card = byId("daily-kana");
    if (!card) return;
    const revealed = card.classList.toggle("is-revealed");
    const hint = byId("daily-kana-hint");
    if (hint) hint.textContent = revealed ? "klik untuk tutup" : "klik untuk buka";
    playSfx("flip");
}

function renderMainProgress(learnerStats) {
    const container = byId("main-progress");
    if (!container) return;

    const stats = learnerStats || getLearnerStats();
    const complete = stats.chaptersRead >= stats.totalChapters;

    container.innerHTML = `
        <div class="ring-wrap">
            <svg class="ring" viewBox="0 0 120 120" role="img" aria-label="Progres ${stats.totalChapters} bab: ${stats.readPercent}%">
                <circle class="ring-track" cx="60" cy="60" r="50"></circle>
                <circle class="ring-fill" cx="60" cy="60" r="50" pathLength="100" style="stroke-dashoffset:${100 - stats.readPercent}"></circle>
            </svg>
            <div class="ring-center">
                <strong>${stats.readPercent}<span>%</span></strong>
                <small>bab</small>
            </div>
        </div>
        <div class="ring-copy">
            <span class="micro-label">Progres bab</span>
            <h3>${stats.chaptersRead} <span>/ ${stats.totalChapters} bab selesai</span></h3>
            <p>${stats.chaptersRead === 0
                ? "Buka bab pertama untuk mulai mengisi buku catatanmu."
                : complete
                    ? `${stats.totalChapters} bab tuntas. Cap 皆勤 resmi milikmu.`
                    : `${stats.totalChapters - stats.chaptersRead} bab lagi menuju cap 皆勤.`}</p>
        </div>
        <span class="hanko-mini" aria-hidden="true">${complete ? "皆勤" : "読書"}</span>
    `;
}

function renderLevelCard(learnerStats) {
    const container = byId("main-level");
    if (!container) return;

    const stats = learnerStats || getLearnerStats();
    container.innerHTML = `
        <div class="level-head">
            <span class="level-stamp">Lv.${stats.levelIndex + 1}</span>
            <div>
                <span class="micro-label">Level belajar</span>
                <strong>${stats.level.jp} <span>· ${stats.level.title}</span></strong>
            </div>
        </div>
        <div class="xp-row">
            <span>${stats.xp} XP</span>
            <span>${stats.next ? `${stats.next.xp} XP` : "MAX"}</span>
        </div>
        <div class="xp-bar"><div class="xp-fill" style="width:${stats.levelProgress}%"></div></div>
        <div class="level-meta">
            <span>${stats.bestCorrect} soal dikuasai</span>
            <span>${stats.perfectCount} cap sempurna</span>
        </div>
    `;
}

function renderContinueCard() {
    const container = byId("continue-box");
    if (!container) return;

    const config = getLevelConfig();
    const fallbackKey = config.hasKana ? "kana" : config.start;
    const last = storageRead(STORAGE_KEYS.last, null);
    const valid = last !== null && isValidMateriKey(last);
    const key = valid ? (last === "kana" ? "kana" : Number(last)) : fallbackKey;
    const info = key === "kana" ? kanaInfo : chapterInfo[key];
    const kicker = valid ? "Lanjutkan belajar" : "Mulai dari sini";
    const title = key === "kana"
        ? kanaInfo.title
        : `Bab ${key} · ${info ? info.title : "Materi"}`;
    const note = valid
        ? "Terakhir kamu buka. Lanjutkan dari halaman ini."
        : config.hasKana
            ? "Belum ada riwayat. Mulai dari tabel kana."
            : `Belum ada riwayat. Mulai dari Bab ${config.start}.`;

    container.innerHTML = `
        <button type="button" class="continue-btn" data-action="open-materi" data-key="${key}">
            <span class="continue-kicker">${kicker}</span>
            <span class="continue-title">${title}</span>
            <span class="continue-note">${note}</span>
            <span class="continue-arrow" aria-hidden="true">→</span>
        </button>
    `;
}

function renderModeMeta(learnerStats) {
    const stats = learnerStats || getLearnerStats();
    const learnMeta = byId("mode-learn-meta");
    const quizMeta = byId("mode-quiz-meta");

    if (learnMeta) {
        learnMeta.textContent = `${stats.chaptersRead} / ${stats.totalChapters} bab · ${stats.readPercent}%${stats.kanaRead ? " · kana ✓" : ""}`;
    }
    if (quizMeta) {
        quizMeta.textContent = `${stats.bestCorrect} / ${stats.totalScore} soal · ${stats.perfectCount} sempurna`;
    }
}

function renderDailyChallenge(containerId) {
    const container = byId(containerId);
    if (!container) return;

    const record = getDailyRecord();
    const now = new Date();
    const theme = getDailyTheme(now);
    const passed = Boolean(record?.passed);
    const claimed = Boolean(record?.xpEarned > 0);
    const themeNote = `${theme.desc} ${DAILY_LIVES} nyawa.`;
    let stateClass = "";
    let badge = "BARU";
    let action = "Mulai";
    let description = `${themeNote} Set baru setiap hari.`;

    if (record) {
        if (passed) {
            stateClass = " is-done";
            badge = "TUNTAS";
            action = "Main lagi";
            description = `${themeNote} Skor terbaik ${record.bestScore}/${record.total}. Main lagi boleh, tanpa XP tambahan.`;
        } else {
            stateClass = " is-failed";
            badge = `${record.bestScore}/${record.total}`;
            action = "Coba lagi";
            description = `${themeNote} Skor terbaik ${record.bestScore}/${record.total}. Butuh 70% untuk bonus XP.`;
        }
    }

    const reward = passed && claimed
        ? `+${record.xpEarned} XP`
        : `${DAILY_REWARD_PASS}–${DAILY_REWARD_PERFECT} XP`;
    const rewardNote = passed && claimed
        ? (record.perfect ? "hadiah penuh" : "sudah diklaim")
        : "lulus / sempurna";

    container.innerHTML = `
        <button type="button" class="daily-challenge${stateClass}" data-action="start-daily" aria-label="Tantangan harian ${formatDailyDate()}: ${DAILY_QUESTION_COUNT} soal tema ${theme.label}, hadiah ${DAILY_REWARD_PASS} sampai ${DAILY_REWARD_PERFECT} XP">
            <span class="daily-challenge-date" aria-hidden="true">
                <strong>${pad2(now.getDate())}</strong>
                <small>${MONTH_NAMES[now.getMonth()]}</small>
            </span>
            <span class="daily-challenge-body">
                <span class="micro-label">TANTANGAN HARIAN · ${theme.jp} ${theme.label.toUpperCase()}</span>
                <strong class="daily-challenge-title">${DAILY_QUESTION_COUNT} soal · ${theme.label}</strong>
                <span class="daily-challenge-desc">${description}</span>
            </span>
            <span class="daily-challenge-side">
                <span class="daily-challenge-reward">${reward}<span>${rewardNote}</span></span>
                <span class="daily-challenge-badge">${badge}</span>
                <span class="daily-challenge-cta">${action} <span aria-hidden="true">→</span></span>
            </span>
        </button>
    `;
}

function renderMain() {
    renderLevelUI();
    const stats = getLearnerStats();
    renderDailyKana();
    renderMainProgress(stats);
    renderLevelCard(stats);
    renderContinueCard();
    renderModeMeta(stats);
    renderDailyChallenge("daily-home");
    renderStreak();
    renderMenuStatus(stats);
    syncSoundButtons();
    syncTheme();
    syncFuriganaButtons();
}

/* ============================================================
   MENU MATERI & MENU KUIS
   ============================================================ */

function getRangeById(id) {
    const filters = getRangeFilters();
    return filters.find(range => range.id === id) || filters[0];
}

function activeRanges(rangeId) {
    const chapterRanges = getChapterRanges();
    if (rangeId === "kana") return [];
    if (rangeId === "all") return chapterRanges;
    const range = getRangeById(rangeId);
    return range.start ? [[range.start, range.end]] : chapterRanges;
}

function includesKana(rangeId) {
    return getLevelConfig().hasKana && (rangeId === "all" || rangeId === "kana");
}

function matchesQuery(query, fields) {
    if (!query) return true;
    const text = fields.join(" ").toLowerCase();
    return query.split(/\s+/).every(word => text.includes(word));
}

function renderFilterTabs(containerId, type, activeId) {
    const container = byId(containerId);
    if (!container) return;
    const filters = getRangeFilters();
    container.innerHTML = filters.map(range => `
        <button type="button" role="tab" aria-selected="${range.id === activeId}" class="filter-tab${range.id === activeId ? " is-active" : ""}" data-action="set-${type}-range" data-range="${range.id}">${range.label}</button>
    `).join("");
}

function sectionMarkup(title, count, cards) {
    return `
        <section class="lesson-section">
            <div class="section-head">
                <h2 class="section-title">${title}</h2>
                <span class="section-count">${count} item</span>
            </div>
            <div class="lesson-grid">${cards.join("")}</div>
        </section>
    `;
}

function createMateriKanaCard(index) {
    const read = isMateriRead("kana");
    return `
        <button type="button" class="lesson-card lesson-card--kana" style="--i:${index}" data-action="open-materi" data-key="kana">
            <span class="lesson-number lesson-number--kana">あ<span>ア</span></span>
            <span class="lesson-main">
                <span class="lesson-kicker">Huruf dasar · ひらがな・カタカナ</span>
                <span class="lesson-title">${kanaInfo.title}</span>
                <span class="lesson-topic">${kanaInfo.topic} · tabel lengkap dengan cara baca</span>
            </span>
            <span class="lesson-side">
                ${read ? '<span class="stamp-read">読</span>' : ""}
                <span class="lesson-arrow" aria-hidden="true">→</span>
            </span>
        </button>
    `;
}

function createMateriChapterCard(number, index) {
    const info = chapterInfo[number];
    if (!info) return "";
    const read = isMateriRead(number);
    return `
        <button type="button" class="lesson-card" style="--i:${index}" data-action="open-materi" data-key="${number}">
            <span class="lesson-number">${pad2(number)}</span>
            <span class="lesson-main">
                <span class="lesson-kicker">Bab ${number} · ${info.jp}</span>
                <span class="lesson-title">${info.title}</span>
                <span class="lesson-topic">${info.topic}</span>
            </span>
            <span class="lesson-side">
                ${read ? '<span class="stamp-read">読</span>' : ""}
                <span class="lesson-arrow" aria-hidden="true">→</span>
            </span>
        </button>
    `;
}

function createQuizKanaCard(identifier, label, jp, index) {
    const best = getBestScore(`kana-${identifier}`);
    const badge = bestBadge(best);
    return `
        <button type="button" class="lesson-card lesson-card--kana lesson-card--quiz${badge.perfect ? " lesson-card--perfect" : ""}" style="--i:${index}" data-action="start-quiz" data-type="kana" data-key="${identifier}">
            <span class="lesson-number lesson-number--kana">${identifier === "hiragana" ? "あ" : "ア"}</span>
            <span class="lesson-main">
                <span class="lesson-kicker">${jp} · 10 soal acak</span>
                <span class="lesson-title">Kuis ${label}</span>
                <span class="lesson-topic">Tebak romaji dari huruf kana</span>
                <span class="score-dots" aria-hidden="true">${scoreDots(best)}</span>
            </span>
            <span class="lesson-side">
                <span class="badge ${badge.className}">${badge.text}</span>
                <span class="lesson-arrow" aria-hidden="true">→</span>
            </span>
        </button>
    `;
}

function createQuizChapterCard(number, index) {
    const info = chapterInfo[number];
    if (!info) return "";
    const best = getBestScore(`grammar-${number}`);
    const badge = bestBadge(best);
    return `
        <button type="button" class="lesson-card lesson-card--quiz${badge.perfect ? " lesson-card--perfect" : ""}" style="--i:${index}" data-action="start-quiz" data-type="grammar" data-key="${number}">
            <span class="lesson-number">${pad2(number)}</span>
            <span class="lesson-main">
                <span class="lesson-kicker">Bab ${number} · ${info.jp}</span>
                <span class="lesson-title">${info.title}</span>
                <span class="lesson-topic">${info.topic}</span>
                <span class="score-dots" aria-hidden="true">${scoreDots(best)}</span>
            </span>
            <span class="lesson-side">
                <span class="badge ${badge.className}">${badge.text}</span>
                <span class="lesson-arrow" aria-hidden="true">→</span>
            </span>
        </button>
    `;
}

function bestBadge(best) {
    if (!best || !best.total) {
        return { text: "Belum", className: "badge--empty", perfect: false };
    }
    if (best.score >= best.total) {
        return { text: "満点", className: "badge--perfect", perfect: true };
    }
    return { text: `${best.score}/${best.total}`, className: "badge--best", perfect: false };
}

function scoreDots(best) {
    const filled = best && best.total ? Math.round((best.score / best.total) * 10) : 0;
    return Array.from({ length: 10 }, (_, index) => `<i class="${index < filled ? "is-on" : ""}"></i>`).join("");
}

function renderMateriMenu() {
    const stats = getLearnerStats();
    const stat = byId("materi-menu-stat");
    if (stat) stat.innerHTML = `<b>${stats.chaptersRead}<span> / ${stats.totalChapters}</span></b>bab dibaca`;
    renderFilterTabs("materi-tabs", "materi", ui.materiRange);
    renderMateriList();
}

function renderMateriList() {
    const container = byId("materi-list");
    if (!container) return;

    const query = ui.materiQuery.trim().toLowerCase();
    const sections = [];
    let cardIndex = 0;

    if (includesKana(ui.materiRange) && matchesQuery(query, [
        kanaInfo.title, kanaInfo.jp, kanaInfo.topic, "hiragana katakana kana huruf dasar"
    ])) {
        sections.push(sectionMarkup("Huruf dasar", 1, [createMateriKanaCard(cardIndex++)]));
    }

    activeRanges(ui.materiRange).forEach(([start, end]) => {
        const cards = [];
        for (let number = start; number <= end; number++) {
            const info = chapterInfo[number];
            if (!info) continue;
            if (!matchesQuery(query, [String(number), `bab ${number}`, info.title, info.jp, info.topic])) continue;
            cards.push(createMateriChapterCard(number, cardIndex++));
        }
        if (cards.length) {
            sections.push(sectionMarkup(`Bab ${start}–${end}`, cards.length, cards));
        }
    });

    if (!sections.length) {
        container.innerHTML = `
            <div class="empty-state">
                <span class="empty-jp" aria-hidden="true">見つかりません</span>
                <h3>Tidak ada materi yang cocok</h3>
                <p>Coba kata kunci lain atau bersihkan pencarian.</p>
                <button type="button" class="btn btn-ghost" data-action="clear-search" data-type="materi">Bersihkan pencarian</button>
            </div>
        `;
        return;
    }

    container.innerHTML = sections.join("");
}

function renderQuizMenu() {
    const stats = getLearnerStats();
    const stat = byId("quiz-menu-stat");
    if (stat) stat.innerHTML = `<b>${stats.bestCorrect}<span> / ${stats.totalScore}</span></b>soal dikuasai`;
    renderFilterTabs("quiz-tabs", "quiz", ui.quizRange);
    renderQuizList();
    renderDailyChallenge("daily-quiz");
}

function renderQuizList() {
    const container = byId("quiz-list");
    if (!container) return;

    const query = ui.quizQuery.trim().toLowerCase();
    const sections = [];
    let cardIndex = 0;

    if (includesKana(ui.quizRange) && matchesQuery(query, ["hiragana katakana kana huruf dasar", "kuis kana"])) {
        const kanaCards = [
            createQuizKanaCard("hiragana", "Hiragana", "ひらがな", cardIndex++),
            createQuizKanaCard("katakana", "Katakana", "カタカナ", cardIndex++)
        ];
        sections.push(sectionMarkup("Huruf dasar", kanaCards.length, kanaCards));
    }

    activeRanges(ui.quizRange).forEach(([start, end]) => {
        const cards = [];
        for (let number = start; number <= end; number++) {
            const info = chapterInfo[number];
            if (!info) continue;
            if (!matchesQuery(query, [String(number), `bab ${number}`, info.title, info.jp, info.topic])) continue;
            cards.push(createQuizChapterCard(number, cardIndex++));
        }
        if (cards.length) {
            sections.push(sectionMarkup(`Bab ${start}–${end}`, cards.length, cards));
        }
    });

    if (!sections.length) {
        container.innerHTML = `
            <div class="empty-state">
                <span class="empty-jp" aria-hidden="true">見つかりません</span>
                <h3>Tidak ada kuis yang cocok</h3>
                <p>Coba kata kunci lain atau bersihkan pencarian.</p>
                <button type="button" class="btn btn-ghost" data-action="clear-search" data-type="quiz">Bersihkan pencarian</button>
            </div>
        `;
        return;
    }

    container.innerHTML = sections.join("");
}

function createKanjiChapterCard(number, index, entries) {
    const info = chapterInfo[number];
    if (!info) return "";
    const best = getBestScore(`kanji-${number}`);
    const badge = bestBadge(best);
    const sample = entries.slice(0, 4).map(entry => entry.word).join(" · ");
    const extra = entries.length > 4 ? ` · +${entries.length - 4}` : "";

    return `
        <button type="button" class="lesson-card lesson-card--quiz lesson-card--kanji${badge.perfect ? " lesson-card--perfect" : ""}" style="--i:${index}" data-action="start-quiz" data-type="kanji" data-key="${number}">
            <span class="lesson-number lesson-number--kanji">${pad2(number)}<span>漢</span></span>
            <span class="lesson-main">
                <span class="lesson-kicker">Bab ${number} · ${info.jp}</span>
                <span class="lesson-title">${info.title}</span>
                <span class="lesson-kanji-sample">${sample}${extra}</span>
                <span class="score-dots" aria-hidden="true">${scoreDots(best)}</span>
            </span>
            <span class="lesson-side">
                <span class="badge ${badge.className}">${badge.text}</span>
                <span class="lesson-arrow" aria-hidden="true">→</span>
            </span>
        </button>
    `;
}

function renderKanjiMenu() {
    const stats = getLearnerStats();
    const stat = byId("kanji-menu-stat");
    const byChapter = getKanjiByChapter();
    const activeChapters = Object.values(byChapter).filter(entries => entries.length).length;
    if (stat) stat.innerHTML = `<b>${stats.kanjiBestCorrect}<span> / ${activeChapters * KANJI_QUIZ_LENGTH}</span></b>soal kanji dikuasai`;
    renderFilterTabs("kanji-tabs", "kanji", ui.kanjiRange);
    renderKanjiList();
}

function renderKanjiList() {
    const container = byId("kanji-list");
    if (!container) return;

    const query = ui.kanjiQuery.trim().toLowerCase();
    const byChapter = getKanjiByChapter();
    const sections = [];
    let cardIndex = 0;

    activeRanges(ui.kanjiRange).forEach(([start, end]) => {
        const cards = [];
        for (let number = start; number <= end; number++) {
            const info = chapterInfo[number];
            const entries = byChapter[number] || [];
            if (!info || !entries.length) continue;
            const searchFields = [
                String(number), `bab ${number}`, info.title, info.jp, info.topic,
                ...entries.flatMap(entry => [entry.word, entry.reading, entry.meaning, entry.romaji])
            ];
            if (!matchesQuery(query, searchFields)) continue;
            cards.push(createKanjiChapterCard(number, cardIndex++, entries));
        }
        if (cards.length) {
            sections.push(sectionMarkup(`Bab ${start}–${end}`, cards.length, cards));
        }
    });

    if (!sections.length) {
        container.innerHTML = `
            <div class="empty-state">
                <span class="empty-jp" aria-hidden="true">見つかりません</span>
                <h3>Tidak ada kuis kanji yang cocok</h3>
                <p>Coba kata kunci lain atau bersihkan pencarian.</p>
                <button type="button" class="btn btn-ghost" data-action="clear-search" data-type="kanji">Bersihkan pencarian</button>
            </div>
        `;
        return;
    }

    container.innerHTML = sections.join("");
}

function setMenuRange(type, rangeId) {
    if (type === "materi") {
        ui.materiRange = rangeId;
        renderFilterTabs("materi-tabs", "materi", rangeId);
        renderMateriList();
    } else if (type === "kanji") {
        ui.kanjiRange = rangeId;
        renderFilterTabs("kanji-tabs", "kanji", rangeId);
        renderKanjiList();
    } else {
        ui.quizRange = rangeId;
        renderFilterTabs("quiz-tabs", "quiz", rangeId);
        renderQuizList();
    }
    playSfx("click");
}

function handleSearchInput(type) {
    const input = byId(`${type}-search`);
    const clear = input?.parentElement?.querySelector(".search-clear");
    const value = input ? input.value : "";

    if (type === "materi") {
        ui.materiQuery = value;
        renderMateriList();
    } else if (type === "kanji") {
        ui.kanjiQuery = value;
        renderKanjiList();
    } else {
        ui.quizQuery = value;
        renderQuizList();
    }

    if (clear) clear.classList.toggle("hidden", !value);
}

function clearSearch(type) {
    const input = byId(`${type}-search`);
    if (input) input.value = "";
    if (type === "materi") {
        ui.materiQuery = "";
        renderMateriList();
    } else if (type === "kanji") {
        ui.kanjiQuery = "";
        renderKanjiList();
    } else {
        ui.quizQuery = "";
        renderQuizList();
    }
    input?.parentElement?.querySelector(".search-clear")?.classList.add("hidden");
    input?.focus({ preventScroll: true });
}

/* ============================================================
   PEMBACA MATERI
   ============================================================ */

const FURIGANA_PATTERN = /([～〜0-9０-９\u3040-\u30ff\u4e00-\u9faf々]+)\s*[（(]\s*([～〜]?[\u3040-\u30ffー・]+)(?:\s*[-–—]\s*[^)）]*)?[)）]/g;
const KANJI_PATTERN = /[\u4e00-\u9faf々]/;

/* Lengkapi kamus dari bacaan dalam kurung yang sudah ditulis di materi.
   Dengan begitu kosakata N4 baru otomatis mendapat ruby di teks lain. */
function harvestFuriganaReadings() {
    if (typeof materiDatabase === "undefined" || typeof furiganaReadings === "undefined") return;

    const pattern = /([\u3040-\u30ff\u4e00-\u9faf々ー・]+)\s*[（(]\s*([\u3040-\u30ffー・]+)/g;

    /* Rapikan kata yang terambil beserta partikel/kana di depannya.
       Contoh: "を踏まれました (ふまれました)" disimpan sebagai
       "踏まれました". Pasangan yang kana akhirnya tidak sejajar
       dengan bacaan (mis. "お世話になります (これから)") dilewati. */
    const alignHarvestWord = (word, reading) => {
        const leadMatch = word.match(/^[\u3040-\u30ffー・]+/);
        if (leadMatch) {
            const lead = leadMatch[0];
            let keep = 0;
            for (let length = Math.min(lead.length, reading.length); length > 0; length--) {
                if (lead.endsWith(reading.slice(0, length))) {
                    keep = length;
                    break;
                }
            }
            word = word.slice(lead.length - keep);
        }

        const trailMatch = word.match(/[\u3040-\u30ffー・]+$/);
        if (trailMatch && !reading.endsWith(trailMatch[0])) return null;
        return word ? { word, reading } : null;
    };

    Object.values(materiDatabase).forEach(html => {
        if (typeof html !== "string") return;
        const text = html.replace(/<[^>]+>/g, " ");
        let match;
        while ((match = pattern.exec(text)) !== null) {
            const word = match[1].trim();
            const reading = match[2].trim();
            if (!KANJI_PATTERN.test(word) || !reading) continue;
            const aligned = alignHarvestWord(word, reading);
            if (!aligned || !KANJI_PATTERN.test(aligned.word)) continue;
            if (!alignsKanaReading(aligned.word, aligned.reading)) continue;
            const resolved = resolveFuriganaWord(aligned.word, aligned.reading);
            if (!KANJI_PATTERN.test(resolved)) continue;
            if (!(resolved in furiganaReadings)) furiganaReadings[resolved] = aligned.reading;
        }
    });
}

harvestFuriganaReadings();

const FURIGANA_INDEX = (() => {
    const index = new Map();
    if (typeof furiganaReadings === "undefined" || !furiganaReadings) return index;

    for (const [word, reading] of Object.entries(furiganaReadings)) {
        if (!word || !reading || !KANJI_PATTERN.test(word)) continue;
        const first = word[0];
        if (!index.has(first)) index.set(first, []);
        index.get(first).push({ word, reading });
    }
    for (const list of index.values()) {
        list.sort((a, b) => b.word.length - a.word.length);
    }
    return index;
})();

function isKanaLike(char) {
    return /[\u3040-\u30ffー・～〜]/.test(char);
}

/* Periksa apakah bacaan benar-benar sejajar dengan kata: setiap
   kelompok kana harus muncul persis di bacaan, sedangkan kelompok
   kanji/angka boleh dipetakan ke potongan bacaan yang tidak kosong.
   Contoh yang ditolak: "私がご案内" + "ごあんない". */
function alignsKanaReading(word, reading) {
    const memo = new Map();
    const canAlign = (wordIndex, readingIndex) => {
        if (wordIndex === word.length) return readingIndex === reading.length;
        if (readingIndex >= reading.length) return false;

        const key = `${wordIndex}:${readingIndex}`;
        if (memo.has(key)) return memo.get(key);

        let result = false;
        if (isKanaLike(word[wordIndex])) {
            let end = wordIndex;
            while (end < word.length && isKanaLike(word[end])) end++;
            const group = word.slice(wordIndex, end);
            result = reading.startsWith(group, readingIndex)
                && canAlign(end, readingIndex + group.length);
        } else {
            let end = wordIndex;
            while (end < word.length && !isKanaLike(word[end])) end++;
            for (let next = readingIndex + 1; next <= reading.length && !result; next++) {
                result = canAlign(end, next);
            }
        }

        memo.set(key, result);
        return result;
    };
    return canAlign(0, 0);
}

function createFuriganaFragment(word, reading) {
    let wordStart = 0;
    let readingStart = 0;
    let wordEnd = word.length;
    let readingEnd = reading.length;

    while (wordStart < wordEnd && readingStart < readingEnd
        && word[wordStart] === reading[readingStart] && isKanaLike(word[wordStart])) {
        wordStart++;
        readingStart++;
    }
    while (wordEnd > wordStart && readingEnd > readingStart
        && word[wordEnd - 1] === reading[readingEnd - 1] && isKanaLike(word[wordEnd - 1])) {
        wordEnd--;
        readingEnd--;
    }

    let prefix = word.slice(0, wordStart);
    let core = word.slice(wordStart, wordEnd);
    let suffix = word.slice(wordEnd);
    let coreReading = reading.slice(readingStart, readingEnd);

    const leadingKana = core.match(/^[～〜\u3040-\u30ffー・]+/);
    if (leadingKana && KANJI_PATTERN.test(core.slice(leadingKana[0].length))) {
        const lead = leadingKana[0];
        let shared = 0;
        for (let length = Math.min(lead.length, coreReading.length); length > 0; length--) {
            if (lead.endsWith(coreReading.slice(0, length))) {
                shared = length;
                break;
            }
        }
        prefix += lead;
        core = core.slice(lead.length);
        if (shared) coreReading = coreReading.slice(shared);
    }

    const trailingKana = core.match(/[\u3040-\u30ffー・]+$/);
    if (trailingKana && KANJI_PATTERN.test(core.slice(0, -trailingKana[0].length))) {
        const trail = trailingKana[0];
        let shared = 0;
        for (let length = Math.min(trail.length, coreReading.length); length > 0; length--) {
            if (trail.startsWith(coreReading.slice(-length))) {
                shared = length;
                break;
            }
        }
        suffix = trail + suffix;
        core = core.slice(0, -trail.length);
        if (shared) coreReading = coreReading.slice(0, -shared);
    }

    if (!core || !coreReading || !KANJI_PATTERN.test(core)) return null;
    if (!alignsKanaReading(core, coreReading)) return null;

    const ruby = document.createElement("ruby");
    ruby.textContent = core;
    const annotation = document.createElement("rt");
    annotation.textContent = coreReading;
    ruby.appendChild(annotation);

    const fragment = document.createDocumentFragment();
    if (prefix) fragment.appendChild(document.createTextNode(prefix));
    fragment.appendChild(ruby);
    if (suffix) fragment.appendChild(document.createTextNode(suffix));
    return fragment;
}

/* Pilih bagian kata yang benar-benar diterangkan bacaan dalam kurung.
   Contoh: "日本へ来ました (きました)" → "来ました";
   "使う形 (かたち)" → "形"; "私がご案内 (ごあんない)" → "ご案内". */
function resolveFuriganaWord(word, reading) {
    for (let start = 0; start < word.length; start++) {
        const candidate = word.slice(start);
        if (!KANJI_PATTERN.test(candidate)) continue;
        if (furiganaReadings && furiganaReadings[candidate] === reading
            && alignsKanaReading(candidate, reading)) {
            return candidate;
        }
    }
    for (let start = 0; start < word.length; start++) {
        const candidate = word.slice(start);
        if (!KANJI_PATTERN.test(candidate)) continue;
        if (alignsKanaReading(candidate, reading)) return candidate;
    }
    return word;
}

function createDictionaryFragment(text) {
    if (!text || FURIGANA_INDEX.size === 0) return null;

    let fragment = null;
    let cursor = 0;
    let index = 0;

    while (index < text.length) {
        const candidates = FURIGANA_INDEX.get(text[index]);
        let match = null;

        if (candidates) {
            for (const candidate of candidates) {
                if (text.startsWith(candidate.word, index)) {
                    match = candidate;
                    break;
                }
            }
        }

        if (!match) {
            index++;
            continue;
        }

        const rubyFragment = createFuriganaFragment(match.word, match.reading);
        if (!rubyFragment) {
            index++;
            continue;
        }

        if (!fragment) fragment = document.createDocumentFragment();
        if (index > cursor) fragment.appendChild(document.createTextNode(text.slice(cursor, index)));
        fragment.appendChild(rubyFragment);
        index += match.word.length;
        cursor = index;
    }

    if (!fragment) return null;
    if (cursor < text.length) fragment.appendChild(document.createTextNode(text.slice(cursor)));
    return fragment;
}

function appendFuriganaChunk(fragment, text, useDictionary) {
    if (!text) return false;

    if (useDictionary) {
        const dictionaryFragment = createDictionaryFragment(text);
        if (dictionaryFragment) {
            fragment.appendChild(dictionaryFragment);
            return true;
        }
    }

    fragment.appendChild(document.createTextNode(text));
    return false;
}

function furiganizeTextNode(node, useDictionary) {
    const text = node.nodeValue;
    if (!text || !KANJI_PATTERN.test(text)) return;

    const conversions = [];
    if (text.includes("(") || text.includes("（")) {
        FURIGANA_PATTERN.lastIndex = 0;
        let match;
        while ((match = FURIGANA_PATTERN.exec(text)) !== null) {
            if (!KANJI_PATTERN.test(match[1])) continue;
            const word = resolveFuriganaWord(match[1], match[2]);
            const rubyFragment = createFuriganaFragment(word, match[2]);
            if (!rubyFragment) continue;
            const offset = match[1].length - word.length;
            conversions.push({
                start: match.index + offset,
                end: match.index + match[0].length,
                fragment: rubyFragment
            });
        }
    }

    const fragment = document.createDocumentFragment();
    let cursor = 0;
    let changed = false;

    for (const conversion of conversions) {
        if (appendFuriganaChunk(fragment, text.slice(cursor, conversion.start), useDictionary)) changed = true;
        fragment.appendChild(conversion.fragment);
        changed = true;
        cursor = conversion.end;
    }
    if (appendFuriganaChunk(fragment, text.slice(cursor), useDictionary)) changed = true;

    if (!changed) return;
    node.parentNode.replaceChild(fragment, node);
}

function applyFurigana(root, { dictionary = false } = {}) {
    if (!root) return;

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
            const value = node.nodeValue;
            if (!value || !KANJI_PATTERN.test(value)) {
                return NodeFilter.FILTER_REJECT;
            }
            if (!dictionary && !value.includes("(") && !value.includes("（")) {
                return NodeFilter.FILTER_REJECT;
            }
            const parent = node.parentElement;
            if (!parent || parent.closest("ruby, rt, script, style, textarea, code")) {
                return NodeFilter.FILTER_REJECT;
            }
            return NodeFilter.FILTER_ACCEPT;
        }
    });

    const textNodes = [];
    while (walker.nextNode()) textNodes.push(walker.currentNode);
    textNodes.forEach(node => furiganizeTextNode(node, dictionary));
}

function applyFuriganaToMateri(body) {
    if (!body) return;
    applyFurigana(body, { dictionary: true });
}

function normalizeMateriContent(body) {
    body.querySelectorAll("[style]").forEach(element => element.removeAttribute("style"));
    body.querySelectorAll(".materi-box").forEach(element => element.classList.add("vocab-panel"));

    const firstHeading = body.querySelector("h3");
    if (firstHeading) firstHeading.remove();

    body.querySelectorAll("h4").forEach(heading => {
        heading.textContent = heading.textContent
            .replace(/^[^\p{L}\p{N}\u3040-\u30ff\u4e00-\u9faf]+/u, "")
            .trim();
    });

    body.querySelectorAll("table").forEach(table => {
        if (table.parentElement && table.parentElement.classList.contains("table-scroll")) return;
        const wrapper = document.createElement("div");
        wrapper.className = "table-scroll";
        table.parentNode.insertBefore(wrapper, table);
        wrapper.appendChild(table);
    });
}

function buildMateriSections(body) {
    if (!body) return [];

    const nodes = Array.from(body.childNodes);
    const sections = [];
    let current = null;

    const startSection = kind => {
        current = document.createElement("section");
        current.className = "materi-section";
        current.dataset.sectionKind = kind;
        body.appendChild(current);
        sections.push(current);
        return current;
    };

    for (const node of nodes) {
        const isHeading = node.nodeType === Node.ELEMENT_NODE && node.tagName === "H4";
        if (isHeading) {
            startSection(classifyMateriSection(node.textContent));
            current.appendChild(node);
            continue;
        }
        if (!current) startSection("intro");
        current.appendChild(node);
    }

    return sections;
}

function classifyMateriSection(label) {
    const text = String(label).toLowerCase();
    if (/kosakata|goi|語彙/.test(text)) return "kosakata";
    if (/percakapan|kaiwa|dialog|会話/.test(text)) return "kaiwa";
    if (/catatan|note|memo|ringkasan/.test(text)) return "catatan";
    if (/pola kalimat|tata bahasa|bunpou|grammar|文型|文法/.test(text)) return "bunpou";
    return "lainnya";
}

function isMateriSectionVisible(kind, layout) {
    if (layout === "kosakata") return kind === "kosakata";
    if (layout === "bunpou") return kind === "bunpou" || kind === "catatan" || kind === "lainnya";
    return true;
}

function syncReaderToc(layout) {
    const toc = byId("materi-toc");
    if (!toc) return;

    let visible = 0;
    toc.querySelectorAll(".toc-pill").forEach(button => {
        const isVisible = isMateriSectionVisible(button.dataset.sectionKind || "lainnya", layout);
        button.classList.toggle("hidden", !isVisible);
        if (isVisible) visible++;
    });
    toc.classList.toggle("hidden", visible < 2);
}

function syncMateriLayoutButtons(layout) {
    document.querySelectorAll('[data-action="set-materi-layout"]').forEach(button => {
        button.setAttribute("aria-pressed", String(button.dataset.layout === layout));
    });
}

function applyMateriLayout(layout) {
    const safeLayout = MATERI_LAYOUTS.includes(layout) ? layout : "gabungan";
    const body = byId("materi-body");
    if (body) body.dataset.layout = safeLayout;
    syncReaderToc(safeLayout);
    syncMateriLayoutButtons(safeLayout);
    requestAnimationFrame(updateReadingProgress);
}

function setMateriLayout(layout) {
    if (!MATERI_LAYOUTS.includes(layout) || currentMateriKey === "kana") return;

    const settings = getSettings();
    if (settings.materiLayout !== layout) {
        settings.materiLayout = layout;
        saveSettings(settings);
    }

    const scrollY = window.scrollY;
    applyMateriLayout(layout);
    requestAnimationFrame(() => window.scrollTo({ top: scrollY, behavior: "auto" }));
    playSfx("click");
    showToast(`Tampilan: ${MATERI_LAYOUT_LABELS[layout]}.`, "info");
}

function buildReaderToc(body) {
    const toc = byId("materi-toc");
    if (!toc) return;

    toc.innerHTML = "";
    const headings = Array.from(body.querySelectorAll("h4"));
    toc.classList.toggle("hidden", headings.length < 2);
    if (headings.length < 2) return;

    headings.forEach((heading, index) => {
        const id = `materi-section-${index}`;
        heading.id = id;
        const button = document.createElement("button");
        button.type = "button";
        button.className = "toc-pill";
        button.dataset.action = "toc-jump";
        button.dataset.target = id;
        button.dataset.sectionKind = heading.closest(".materi-section")?.dataset.sectionKind || "lainnya";
        button.textContent = heading.textContent.trim();
        toc.appendChild(button);
    });
}

function materiLabel(key) {
    if (key === "kana") return kanaInfo.title;
    const info = chapterInfo[key];
    return info ? `Bab ${key} · ${info.title}` : `Bab ${key}`;
}

function showMateri(key) {
    const normalized = key === "kana" ? "kana" : Number(key);
    if (!isValidMateriKey(normalized)) return;

    const content = materiDatabase[normalized];
    const wasRead = isMateriRead(normalized);
    const titleEl = byId("materi-title");
    const bodyEl = byId("materi-body");
    const kickerEl = byId("materi-kicker");
    const jpEl = byId("materi-jp");
    const metaEl = byId("materi-meta");
    const stampEl = byId("reader-stamp");

    currentMateriKey = normalized;

    if (normalized === "kana") {
        titleEl.textContent = kanaInfo.title;
        kickerEl.textContent = "HURUF DASAR · ひらがな・カタカナ";
        jpEl.textContent = kanaInfo.jp;
        metaEl.innerHTML = `
            <span class="meta-pill">46 + 46 huruf</span>
            <span class="meta-pill">Tabel + cara baca</span>
            <span class="meta-pill">2 kuis kana</span>
            <button type="button" class="meta-pill meta-toggle" data-action="toggle-furigana" aria-pressed="true">ふ Furigana: <b data-furigana-state>ON</b></button>
        `;
    } else {
        const info = chapterInfo[normalized] || { title: `Bab ${normalized}`, jp: "", topic: "" };
        titleEl.textContent = info.title;
        kickerEl.textContent = `BAB ${pad2(normalized)} · ${info.jp || "まとめ"}`;
        jpEl.textContent = info.jp;
        metaEl.innerHTML = `
            <span class="meta-pill">Bab ${normalized}</span>
            <span class="meta-pill">${info.topic || "Ringkasan"}</span>
            <span class="meta-pill">10 soal + kanji</span>
            <button type="button" class="meta-pill meta-toggle" data-action="toggle-furigana" aria-pressed="true">ふ Furigana: <b data-furigana-state>ON</b></button>
        `;
    }

    applyFurigana(kickerEl, { dictionary: true });
    applyFurigana(jpEl, { dictionary: true });

    if (content) {
        bodyEl.innerHTML = content;
        normalizeMateriContent(bodyEl);
        if (normalized !== "kana") buildMateriSections(bodyEl);
        buildReaderToc(bodyEl);
        applyFuriganaToMateri(bodyEl);

        if (normalized === "kana") {
            delete bodyEl.dataset.layout;
            byId("materi-layout-switch")?.classList.add("hidden");
        } else {
            byId("materi-layout-switch")?.classList.remove("hidden");
            applyMateriLayout(getSettings().materiLayout);
        }
    } else {
        bodyEl.innerHTML = "<p>Materi untuk bab ini belum tersedia.</p>";
        byId("materi-toc").innerHTML = "";
        byId("materi-toc").classList.add("hidden");
        byId("materi-layout-switch")?.classList.add("hidden");
        delete bodyEl.dataset.layout;
    }

    syncFuriganaButtons();

    if (stampEl) {
        stampEl.textContent = wasRead ? "既読" : "読了";
        stampEl.classList.remove("is-new");
        if (!wasRead) {
            void stampEl.offsetWidth;
            stampEl.classList.add("is-new");
        }
    }

    markMateriRead(normalized);
    if (!wasRead && normalized !== "kana" && typeof NihongoRank !== "undefined" && NihongoRank && typeof NihongoRank.onMaterialRead === "function") {
        NihongoRank.onMaterialRead({ level: activeLevel, bab: Number(normalized) });
    }
    updateMateriNav();
    updateReaderCta();
    showScreen("materi-content-screen");
    requestAnimationFrame(updateReadingProgress);
}

function updateMateriNav() {
    const sequence = getMateriSequence();
    const index = sequence.indexOf(currentMateriKey);
    const prevKey = index > 0 ? sequence[index - 1] : null;
    const nextKey = index >= 0 && index < sequence.length - 1 ? sequence[index + 1] : null;
    const prevBtn = byId("prev-materi-btn");
    const nextBtn = byId("next-materi-btn");
    const prevLabel = byId("prev-materi-label");
    const nextLabel = byId("next-materi-label");

    if (prevBtn && prevLabel) {
        prevBtn.disabled = prevKey === null;
        prevLabel.textContent = prevKey === null ? "Awal buku" : materiLabel(prevKey);
    }
    if (nextBtn && nextLabel) {
        nextBtn.disabled = nextKey === null;
        nextLabel.textContent = nextKey === null ? "Akhir buku" : materiLabel(nextKey);
    }
}

function updateReaderCta() {
    const container = byId("reader-cta");
    if (!container) return;

    if (currentMateriKey === "kana") {
        container.innerHTML = `
            <div>
                <h3>Sudah hafal hurufnya?</h3>
                <p>Uji hafalan kana dengan 10 soal acak. Tanpa tekanan, tiga nyawa.</p>
            </div>
            <div class="reader-cta-actions">
                <button type="button" class="btn btn-primary" data-action="start-quiz" data-type="kana" data-key="hiragana">Kuis Hiragana</button>
                <button type="button" class="btn btn-ghost" data-action="start-quiz" data-type="kana" data-key="katakana">Kuis Katakana</button>
            </div>
        `;
        return;
    }

    const number = currentMateriKey;
    const info = chapterInfo[number];
    container.innerHTML = `
        <div>
            <h3>Uji pemahaman Bab ${number}</h3>
            <p>${info ? info.topic : "10 soal pilihan ganda"} · kuis tata bahasa + kuis kanji · penjelasan tiap jawaban.</p>
        </div>
        <div class="reader-cta-actions">
            <button type="button" class="btn btn-primary" data-action="start-quiz" data-type="grammar" data-key="${number}">Kuis bab ${number}</button>
            <button type="button" class="btn btn-ghost" data-action="start-quiz" data-type="kanji" data-key="${number}">Kuis kanji ${number}</button>
        </div>
    `;
}

function prevMateri() {
    const sequence = getMateriSequence();
    const index = sequence.indexOf(currentMateriKey);
    if (index > 0) showMateri(sequence[index - 1]);
}

function nextMateri() {
    const sequence = getMateriSequence();
    const index = sequence.indexOf(currentMateriKey);
    if (index >= 0 && index < sequence.length - 1) showMateri(sequence[index + 1]);
}

function updateReadingProgress() {
    const screen = byId("materi-content-screen");
    const body = byId("materi-body");
    const fill = byId("reader-progress");
    if (!screen || !body || !fill) return;

    if (!screen.classList.contains("is-active")) {
        fill.style.width = "0%";
        return;
    }

    const rect = body.getBoundingClientRect();
    const start = window.scrollY + rect.top;
    const end = start + rect.height - window.innerHeight * 0.55;
    const current = window.scrollY + window.innerHeight * 0.55;
    const progress = end > start ? ((current - start) / (end - start)) * 100 : 100;
    fill.style.width = `${Math.max(0, Math.min(100, progress))}%`;
}

function jumpToReaderSection(targetId) {
    const target = document.getElementById(targetId);
    if (!target) return;
    target.scrollIntoView({ behavior: isReducedMotion() ? "auto" : "smooth", block: "start" });
}

/* ============================================================
   KUIS
   ============================================================ */

function shuffleArray(items, random = Math.random) {
    const array = [...items];
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function hashString(text) {
    let hash = 2166136261;
    for (let index = 0; index < text.length; index++) {
        hash ^= text.charCodeAt(index);
        hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
}

function makeSeededRandom(seed) {
    let state = seed >>> 0;
    return function random() {
        state = (state + 0x6D2B79F5) >>> 0;
        let value = state;
        value = Math.imul(value ^ (value >>> 15), value | 1);
        value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
        return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
}

function buildKanaQuestions(rawData, count, random = Math.random) {
    const pool = shuffleArray(rawData, random).slice(0, Math.min(count, rawData.length));
    const allRomaji = [...new Set(rawData.map(item => item.romaji))];

    return pool.map(item => {
        const distractors = shuffleArray(allRomaji.filter(romaji => romaji !== item.romaji), random).slice(0, 3);
        const options = shuffleArray([item.romaji, ...distractors], random);
        return {
            q: `Tebak huruf: ${item.char}`,
            options: options,
            correct: options.indexOf(item.romaji),
            exp: `Huruf 「${item.char}」 dibaca "${item.romaji}".`
        };
    });
}

function buildOptionSet(correct, pool, random = Math.random) {
    const correctValue = String(correct).trim();
    const options = [correctValue];
    const seen = new Set([correctValue.toLowerCase()]);

    for (const candidate of shuffleArray(pool, random)) {
        const value = String(candidate).trim();
        if (!value) continue;
        const key = value.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        options.push(value);
        if (options.length >= 4) break;
    }

    return shuffleArray(options, random);
}

function createKanjiQuestion(entry, kind, allEntries, random = Math.random) {
   const others = allEntries.filter(item =>
    item.word !== entry.word &&
    item.reading !== entry.reading &&
    item.meaning.toLowerCase() !== entry.meaning.toLowerCase()
);
const readings = others.map(item => item.reading);
const meanings = others.map(item => item.meaning);
const words = others.map(item => item.word);
    let correct = entry.reading;
    let pool = readings;
    let q = `Kanji 「${entry.word}」 dibaca apa?`;

    switch (kind) {
        case "reading-kanji":
            correct = entry.word;
            pool = words;
            q = `Kanji yang dibaca 「${entry.reading}」 adalah...`;
            break;
        case "meaning-kanji":
            correct = entry.word;
            pool = words;
            q = `Kanji untuk arti "${entry.meaning}" adalah...`;
            break;
        case "kanji-meaning":
            correct = entry.meaning;
            pool = meanings;
            q = `Apa arti kanji 「${entry.word}」?`;
            break;
        case "reading-meaning":
            correct = entry.meaning;
            pool = meanings;
            q = `Kata yang dibaca 「${entry.reading}」 berarti...`;
            break;
        default:
            break;
    }

    const options = buildOptionSet(correct, pool, random);

    return {
        q: q,
        options: options,
        correct: Math.max(0, options.indexOf(correct)),
        exp: `「${entry.word}」 dibaca ${entry.reading} dan berarti ${entry.meaning}.`
    };
}

function buildKanjiQuestions(entries, count, allEntries = getKanjiPool(), random = Math.random) {
    if (!Array.isArray(entries) || !entries.length) return [];

    const total = Math.min(count, entries.length * 2);
    const shuffledEntries = shuffleArray(entries, random);
    const kinds = shuffleArray(KANJI_QUESTION_KINDS, random);
    const prompts = Array.from({ length: total }, (_, index) => ({
        entry: shuffledEntries[index % shuffledEntries.length],
        kind: kinds[index % kinds.length]
    }));

    return shuffleArray(prompts, random).map(({ entry, kind }) => (
        createKanjiQuestion(entry, kind, allEntries, random)
    ));
}

function getKanaPool() {
    return [
        ...(Array.isArray(hiraganaData) ? hiraganaData : []),
        ...(Array.isArray(katakanaData) ? katakanaData : [])
    ];
}

function buildGrammarDailyPool(random) {
    const pool = [];
    const config = getLevelConfig();
    for (let number = config.start; number <= config.end; number++) {
        const bank = questionsDatabase[number];
        if (!Array.isArray(bank)) continue;
        bank.forEach(item => {
            if (!item || !Array.isArray(item.options) || item.options.length < 2) return;
            pool.push({ ...item, options: [...item.options] });
        });
    }
    return shuffleArray(pool, random);
}

function uniqueKanjiEntries(entries, random) {
    const seen = new Set();
    return shuffleArray(entries, random).filter(entry => {
        const key = `${entry.word}|${entry.reading}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
    });
}

function buildKanjiQuestionSet(count, random, kinds = KANJI_QUESTION_KINDS) {
    const allEntries = getKanjiPool();
    const entries = uniqueKanjiEntries(allEntries, random);
    const kindOrder = shuffleArray(kinds, random);

    return entries.slice(0, Math.min(count, entries.length)).map((entry, index) => (
        createKanjiQuestion(entry, kindOrder[index % kindOrder.length], allEntries, random)
    ));
}

function buildDailyQuestions(dateKey = getTodayKey(), theme = getDailyTheme()) {
    const config = getLevelConfig();
    const random = makeSeededRandom(hashString(`nihongo-daily-v2-${activeLevel}-${dateKey}-${theme.id}`));
    let questions = [];

    if (theme.id === "grammar") {
        questions = buildGrammarDailyPool(random).slice(0, DAILY_QUESTION_COUNT);
    } else if (theme.id === "kanji") {
        questions = buildKanjiQuestionSet(DAILY_QUESTION_COUNT, random);
    } else if (theme.id === "vocab") {
        questions = buildKanjiQuestionSet(DAILY_QUESTION_COUNT, random, DAILY_VOCAB_KINDS);
    } else if (theme.id === "kana") {
        questions = buildKanaQuestions(getKanaPool(), DAILY_QUESTION_COUNT, random);
    } else {
        questions = config.hasKana
            ? [
                ...buildGrammarDailyPool(random).slice(0, 10),
                ...buildKanjiQuestionSet(8, random),
                ...buildKanaQuestions(getKanaPool(), 7, random)
            ]
            : [
                ...buildGrammarDailyPool(random).slice(0, 12),
                ...buildKanjiQuestionSet(13, random)
            ];
    }

    if (questions.length < DAILY_QUESTION_COUNT) {
        const fillers = buildGrammarDailyPool(makeSeededRandom(hashString(`nihongo-daily-fill-${activeLevel}-${dateKey}`)))
            .filter(question => !questions.some(existing => existing.q === question.q));
        questions = [...questions, ...fillers.slice(0, DAILY_QUESTION_COUNT - questions.length)];
    }

    return shuffleArray(questions, random).slice(0, DAILY_QUESTION_COUNT).map(question => ({
        ...question,
        options: [...question.options]
    }));
}

function cleanOption(option) {
    return String(option).replace(/^[A-D]\.\s*/, "");
}

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function shuffleOptions(question) {
    const options = question.options.map(cleanOption);
    const answer = options[question.correct];
    const mixed = shuffleArray(options);
    return { ...question, options: mixed, correct: mixed.indexOf(answer) };
}

function startQuiz(type, identifier) {
    if (typeof type === "number" && identifier === undefined) {
        identifier = type;
        type = "grammar";
    }

    if (!["grammar", "kana", "kanji", "daily"].includes(type)) return;

    let preparedQuestions = [];
    let modeTag = "";
    let quizLabel = "";
    let startingLives = TOTAL_LIVES;

    if (type === "grammar") {
        const chapterNumber = Number(identifier);
        const source = questionsDatabase[chapterNumber] || [];
        preparedQuestions = source.map(shuffleOptions);        modeTag = `BAB ${pad2(chapterNumber)}`;
        quizLabel = `Bab ${chapterNumber} · ${chapterInfo[chapterNumber]?.title || "Kuis"}`;
    } else if (type === "kanji") {
        const chapterNumber = Number(identifier);
        preparedQuestions = buildKanjiQuestions(getKanjiByChapter()[chapterNumber] || [], KANJI_QUIZ_LENGTH);
        modeTag = `漢字 · BAB ${pad2(chapterNumber)}`;
        quizLabel = `Kuis Kanji Bab ${chapterNumber} · ${chapterInfo[chapterNumber]?.title || "Kanji"}`;
    } else if (type === "daily") {
        const dailyTheme = getDailyTheme();
        preparedQuestions = buildDailyQuestions(getTodayKey(), dailyTheme).map(shuffleOptions);        modeTag = `HARIAN · ${dailyTheme.jp}`;
        quizLabel = `Tantangan Harian · ${dailyTheme.label} · ${formatDailyDate()}`;
        startingLives = DAILY_LIVES;
    } else {
        const script = identifier === "katakana" ? "katakana" : "hiragana";
        const rawData = script === "hiragana" ? hiraganaData : katakanaData;
        preparedQuestions = buildKanaQuestions(rawData || [], KANA_QUIZ_LENGTH);
        modeTag = script.toUpperCase();
        quizLabel = `Kuis ${script === "hiragana" ? "Hiragana" : "Katakana"} · ${script === "hiragana" ? "ひらがな" : "カタカナ"}`;
    }

    if (!preparedQuestions.length) {
        showToast("Soal untuk kategori ini belum tersedia.", "warn");
        if (type === "kanji") {
            showKanjiMenu();
        } else {
            showQuizMenu();
        }
        return;
    }

    quizType = type;
    document.body.dataset.quizMode = type;
    if (type === "grammar" || type === "kanji") {
        currentQuizIdentifier = Number(identifier);
    } else if (type === "daily") {
        currentQuizIdentifier = getTodayKey();
    } else {
        currentQuizIdentifier = identifier;
    }
    lastQuiz = { type: type, identifier: currentQuizIdentifier };
    currentQuestions = preparedQuestions;
    currentQuestionIndex = 0;
    lives = startingLives;
    maxLives = startingLives;
    score = 0;
    combo = 0;
    bestCombo = 0;
    wrongAnswers = 0;
    answered = false;

    byId("quiz-title").textContent = quizLabel;
    byId("quiz-mode-tag").textContent = modeTag;
    byId("quiz-furigana-note").classList.toggle("hidden", type !== "kanji");
    byId("score-display").textContent = "0";
    updateCombo();

    activeQuizAttemptId += 1;
    if (typeof NihongoRank !== "undefined" && NihongoRank && typeof NihongoRank.onQuizStart === "function") {
        NihongoRank.onQuizStart({
            attemptId: activeQuizAttemptId,
            quizType: type,
            identifier: currentQuizIdentifier,
            level: activeLevel,
            totalQuestions: preparedQuestions.length
        });
    }

    showScreen("quiz-screen");
    showQuestion();
}

function renderHearts(breakingIndex = -1) {
    const container = byId("lives-display");
    if (!container) return;

    container.innerHTML = Array.from({ length: maxLives }, (_, index) => {
        const emptyClass = index >= lives ? " is-empty" : "";
        const breakingClass = index === breakingIndex ? " is-breaking" : "";
        return `<span class="heart${emptyClass}${breakingClass}">${HEART_SVG}</span>`;
    }).join("");
    container.setAttribute("aria-label", `${lives} dari ${maxLives} nyawa tersisa`);
}

function updateCombo(bump = false) {
    const display = byId("combo-display");
    if (!display) return;

    const hot = combo >= 2;
    display.textContent = hot ? `×${combo}` : "—";
    display.classList.toggle("is-hot", hot);

    if (bump && hot && !isReducedMotion()) {
        display.classList.remove("is-bumped");
        void display.offsetWidth;
        display.classList.add("is-bumped");
    }
}

function showQuestion() {
    const question = currentQuestions[currentQuestionIndex];
    if (!question) return;

    answered = false;
    const total = currentQuestions.length;

    byId("question-number").textContent = `${currentQuestionIndex + 1}/${total}`;
    byId("question-index-big").textContent = pad2(currentQuestionIndex + 1);

    const questionText = byId("question-text");
    questionText.textContent = question.q;
    if (quizType !== "kanji") applyFurigana(questionText, { dictionary: true });

    byId("score-display").textContent = String(score);
    renderHearts();
    updateCombo();

    const optionsContainer = byId("options-container");
    optionsContainer.innerHTML = question.options.map((option, index) => {
        const letter = String.fromCharCode(65 + index);
        return `
            <button type="button" class="option-btn" data-action="answer" data-index="${index}">
                <span class="option-key">${letter}</span>
                <span class="option-text">${escapeHtml(cleanOption(option))}</span>
                <span class="option-mark" aria-hidden="true"></span>
            </button>
        `;
    }).join("");
    if (quizType !== "kanji") applyFurigana(optionsContainer, { dictionary: true });

    const explanation = byId("explanation-box");
    explanation.className = "explanation hidden";
    byId("correct-answer").textContent = "";
    byId("explanation-text").textContent = "";
    byId("next-btn").innerHTML = 'Lanjut <span class="btn-arrow">→</span>';

    const card = byId("question-card");
    card.classList.remove("flash-correct", "shake-wrong", "question-in");
    void card.offsetWidth;
    card.classList.add("question-in");

    byId("quiz-progress").style.width = `${(currentQuestionIndex / total) * 100}%`;
}

function floatScore() {
    if (isReducedMotion()) return;
    const hud = document.querySelector(".game-hud");
    if (!hud) return;

    const pop = document.createElement("span");
    pop.className = "floating-score";
    pop.textContent = "+1";
    hud.appendChild(pop);
    window.setTimeout(() => pop.remove(), 950);
}

function checkAnswer(selectedIndex) {
    if (answered) return;
    const question = currentQuestions[currentQuestionIndex];
    if (!question) return;
    if (!Number.isInteger(selectedIndex) || selectedIndex < 0 || selectedIndex >= question.options.length) return;

    answered = true;
    const buttons = Array.from(document.querySelectorAll("#options-container .option-btn"));
    if (!buttons.length) {
        answered = false;
        return;
    }

    const isCorrect = selectedIndex === question.correct;
    const explanation = byId("explanation-box");
    const resultTitle = byId("result-title");

    buttons.forEach((button, index) => {
        button.disabled = true;
        const mark = button.querySelector(".option-mark");
        if (index === question.correct) {
            button.classList.add("is-correct");
            if (mark) mark.textContent = "✓";
        }
        if (index === selectedIndex && !isCorrect) {
            button.classList.add("is-wrong");
            if (mark) mark.textContent = "×";
        }
        if (index !== question.correct && index !== selectedIndex) {
            button.classList.add("is-dimmed");
        }
    });

    const questionCard = byId("question-card");
    questionCard.classList.remove("flash-correct", "shake-wrong");

    if (isCorrect) {
        score++;
        combo++;
        bestCombo = Math.max(bestCombo, combo);
        playSfx("correct");
        explanation.className = "explanation is-correct";
        resultTitle.textContent = combo >= 2 ? `Benar! Combo ×${combo}` : "Benar!";
        questionCard.classList.add("flash-correct");
        floatScore();
        updateCombo(true);
    } else {
        lives = Math.max(0, lives - 1);
        wrongAnswers++;
        combo = 0;
        playSfx("wrong");
        explanation.className = "explanation is-wrong";
        resultTitle.textContent = "Salah!";
        questionCard.classList.add("shake-wrong");
        renderHearts(lives);
        updateCombo();
    }

    byId("score-display").textContent = String(score);
    byId("lives-display").setAttribute("aria-label", `${lives} dari ${maxLives} nyawa tersisa`);

    const correctAnswerEl = byId("correct-answer");
    correctAnswerEl.textContent = `Jawaban benar: ${cleanOption(question.options[question.correct])}`;
    if (quizType !== "kanji") applyFurigana(correctAnswerEl, { dictionary: true });

    const explanationTextEl = byId("explanation-text");
    explanationTextEl.textContent = question.exp;
    if (quizType !== "kanji") applyFurigana(explanationTextEl, { dictionary: true });

    byId("quiz-progress").style.width = `${((currentQuestionIndex + 1) / currentQuestions.length) * 100}%`;

    const nextBtn = byId("next-btn");
    nextBtn.innerHTML = (lives <= 0 || currentQuestionIndex >= currentQuestions.length - 1)
        ? 'Lihat hasil <span class="btn-arrow">→</span>'
        : 'Lanjut <span class="btn-arrow">→</span>';

    if (window.innerWidth < 760) {
        window.setTimeout(() => {
            explanation.scrollIntoView({
                behavior: isReducedMotion() ? "auto" : "smooth",
                block: "nearest"
            });
        }, 60);
    }
}

function nextQuestion() {
    if (!answered) return;
    if (lives <= 0 || currentQuestionIndex >= currentQuestions.length - 1) {
        endQuiz();
        return;
    }
    currentQuestionIndex++;
    showQuestion();
}

function animateScore(target) {
    const element = byId("score-big");
    if (!element) return;

    if (isReducedMotion()) {
        element.textContent = String(target);
        return;
    }

    const duration = 700;
    const start = performance.now();
    element.textContent = "0";

    function step(now) {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        element.textContent = String(Math.round(target * eased));
        if (progress < 1) requestAnimationFrame(step);
    }

    requestAnimationFrame(step);
}

function endQuiz() {
    const total = currentQuestions.length;
    const percent = total ? Math.round((score / total) * 100) : 0;
    const perfect = score === total && total > 0;
    const gameOver = lives <= 0;
    const passed = percent >= 70;

    let saveResult = { isRecord: false };
    let best = null;
    let dailyOutcome = null;

    if (quizType === "daily") {
        dailyOutcome = updateDailyRecord(score, total, perfect);
    } else {
        const key = quizType === "kana"
            ? `kana-${currentQuizIdentifier}`
            : quizType === "kanji"
                ? `kanji-${currentQuizIdentifier}`
                : `grammar-${currentQuizIdentifier}`;
        saveResult = saveBestScore(key, score, total);
        best = getBestScore(key);
    }

    // Setiap sesi kuis yang mencapai layar hasil dihitung sebagai hari aktif.
    registerActiveDay();

    let summary = "Selesai!";
    let stamp = "復習";
    let stampClass = "";
    let message = "Belum lulus, tapi bukan akhir. Baca ulang materinya, lalu tantang lagi.";

    if (perfect) {
        summary = "Sempurna!";
        stamp = "満点";
        stampClass = "is-perfect";
        message = "Semua jawaban benar. Cap 満点 resmi jadi milikmu.";
    } else if (gameOver) {
        summary = "Game Over";
        stamp = "再挑戦";
        stampClass = "is-fail";
        message = `Nyawa habis di soal ${currentQuestionIndex + 1}. Tenang, baca ulang materinya lalu coba lagi.`;
    } else if (passed) {
        summary = "Lulus!";
        stamp = "合格";
        message = "Kerja bagus. Sedikit lagi menuju sempurna — jaga combo-mu tetap hidup.";
    }

    if (quizType === "daily") {
        const dailyTheme = getDailyTheme();
        if (perfect) {
            message = `Tantangan ${dailyTheme.label} tuntas sempurna. Skor penuh tercatat untuk hari ini.`;
        } else if (gameOver) {
            message = `Nyawa habis di soal ${currentQuestionIndex + 1}. Set tantangan ${dailyTheme.label} hari ini tetap sama — coba lagi setelah baca ulang materi.`;
        } else if (passed) {
            message = `Tantangan ${dailyTheme.label} berhasil! Hadiah XP harianmu sudah aman.`;
        } else {
            message = `Butuh 70% untuk mengklaim bonus XP. Set ${dailyTheme.label} hari ini tetap sama, jadi kamu bisa langsung mencoba lagi.`;
        }
    }

    const stampEl = byId("result-stamp");
    stampEl.textContent = stamp;
    stampEl.className = `result-stamp ${stampClass}`.trim();
    stampEl.style.animation = "none";
    void stampEl.offsetWidth;
    stampEl.style.animation = "";

    byId("result-summary").textContent = summary;
    byId("result-message").textContent = message;
    byId("score-total").textContent = `/${total}`;
    byId("score-percent").textContent = `${percent}% benar`;
    animateScore(score);

    byId("result-stats").innerHTML = `
        <div class="result-stat"><span>Benar</span><strong>${score}</strong></div>
        <div class="result-stat"><span>Salah</span><strong>${wrongAnswers}</strong></div>
        <div class="result-stat"><span>Combo</span><strong>×${bestCombo}</strong></div>
    `;

    const bestEl = byId("result-best");
    if (quizType === "daily") {
        const record = getDailyRecord();
        bestEl.innerHTML = record
            ? `Tema ${getDailyTheme().label} · skor terbaik hari ini: ${record.bestScore}/${record.total}${record.perfect ? '<span class="record-badge">Sempurna</span>' : ""}`
            : "";
    } else if (best) {
        bestEl.innerHTML = `Skor terbaik: ${best.score}/${best.total}${saveResult.isRecord ? '<span class="record-badge">Rekor baru</span>' : ""}`;
    } else {
        bestEl.textContent = "";
    }

    const rewardEl = byId("daily-reward");
    rewardEl.className = "daily-reward hidden";
    rewardEl.textContent = "";
    if (quizType === "daily") {
        const record = dailyOutcome?.record || getDailyRecord();
        if (dailyOutcome && dailyOutcome.earned > 0) {
            rewardEl.className = "daily-reward is-earned";
            rewardEl.innerHTML = `Bonus harian <strong>+${dailyOutcome.earned} XP</strong> ditambahkan ke levelmu.`;
        } else if (record && record.passed && record.xpEarned > 0) {
            rewardEl.className = "daily-reward is-claimed";
            rewardEl.textContent = `Bonus harian hari ini sudah diklaim: +${record.xpEarned} XP. Main lagi tidak menambah XP.`;
        } else {
            rewardEl.className = "daily-reward is-pending";
            rewardEl.textContent = "Lulus minimal 70% untuk membuka bonus XP hari ini.";
        }
    }

    const reviewBtn = byId("result-review-btn");
    if (quizType === "grammar" || quizType === "kanji") {
        reviewBtn.textContent = `Baca ulang Bab ${currentQuizIdentifier} →`;
        reviewBtn.dataset.key = String(currentQuizIdentifier);
    } else if (quizType === "daily") {
        reviewBtn.textContent = "Buka daftar materi →";
        reviewBtn.dataset.key = "menu";
    } else {
        reviewBtn.textContent = "Buka tabel kana →";
        reviewBtn.dataset.key = "kana";
    }

    showScreen("result-screen");

    if (typeof NihongoRank !== "undefined" && NihongoRank && typeof NihongoRank.onQuizEnd === "function") {
        NihongoRank.onQuizEnd({
            attemptId: activeQuizAttemptId,
            quizType: quizType,
            identifier: currentQuizIdentifier,
            level: activeLevel,
            correctCount: score,
            total: total
        });
    }

    const celebrate = perfect || saveResult.isRecord || Boolean(dailyOutcome && dailyOutcome.earned > 0);
    if (celebrate) {
        launchConfetti(perfect ? 80 : 48);
    }
    playSfx(gameOver ? "lose" : perfect ? "win" : "correct");
}

function retryQuiz() {
    if (lastQuiz) {
        startQuiz(lastQuiz.type, lastQuiz.identifier);
    } else {
        showQuizMenu();
    }
}

function requestExitQuiz() {
    if (!isQuizActive()) {
        showQuizMenu();
        return;
    }
    const returnToKanji = quizType === "kanji";
    openModal({
        kicker: "KELUAR KUIS",
        title: "Tinggalkan arena?",
        message: "Progres sesi ini akan hilang, termasuk combo dan sisa nyawa. Skor terbaik yang sudah tersimpan tetap aman.",
        confirmText: "Ya, keluar",
        danger: true,
        onConfirm: () => {
            currentQuestions = [];
            if (returnToKanji) {
                showKanjiMenu();
            } else {
                showQuizMenu();
            }
            showToast("Kuis dihentikan.", "warn");
        }
    });
}

function reviewMateriFromResult() {
    const key = byId("result-review-btn")?.dataset.key || (quizType === "grammar" || quizType === "kanji" ? currentQuizIdentifier : "kana");
    if (key === "menu" || quizType === "daily") {
        showMateriMenu();
        return;
    }
    showMateri(key === "kana" ? "kana" : Number(key));
}

/* ============================================================
   RESET & EVENT HANDLING
   ============================================================ */

function requestReset() {
    playSfx("click");
    const levelLabel = getLevelConfig().label;
    const signedIn = Boolean(typeof authState !== "undefined" && authState.session && authState.session.user);

    const runReset = cloudReset => {
        resetProgressData({ cloudReset });
        ui.materiRange = "all";
        ui.quizRange = "all";
        ui.kanjiRange = "all";
        ui.materiQuery = "";
        ui.quizQuery = "";
        ui.kanjiQuery = "";
        const materiSearch = byId("materi-search");
        const quizSearch = byId("quiz-search");
        const kanjiSearch = byId("kanji-search");
        if (materiSearch) materiSearch.value = "";
        if (quizSearch) quizSearch.value = "";
        if (kanjiSearch) kanjiSearch.value = "";
        document.querySelectorAll(".search-clear").forEach(button => button.classList.add("hidden"));
        currentMateriKey = null;
        currentQuestions = [];
        lastQuiz = null;
        renderMain();
        if (typeof renderAuthProfileStats === "function") renderAuthProfileStats();
        showScreen("main-menu-screen");
        showToast(
            cloudReset
                ? `Progres ${levelLabel} sudah direset di perangkat ini dan cloud.`
                : `Progres ${levelLabel} sudah direset.`,
            "success"
        );
    };

    if (signedIn) {
        openModal({
            kicker: `RESET PROGRES ${levelLabel}`,
            title: `Hapus progres ${levelLabel} di perangkat ini dan cloud?`,
            message: `Materi yang sudah dibaca, skor terbaik (termasuk kanji), riwayat lanjutkan, bonus tantangan harian level ${levelLabel}, dan streak harian akan dihapus dari perangkat ini DAN dari salinan cloud akunmu. Progres level lain tidak tersentuh. Koin, inventaris, dan perlengkapan (frame, tema, Streak Freeze) tetap aman dan tidak ikut terhapus. Pengaturan suara, tema, furigana, dan mode tampilan materi tetap disimpan. Tindakan ini tidak bisa dibatalkan.`,
            confirmText: "Reset di perangkat ini DAN di cloud",
            danger: true,
            onConfirm: () => runReset(true)
        });
        return;
    }

    openModal({
        kicker: `RESET PROGRES ${levelLabel}`,
        title: `Hapus progres ${levelLabel}?`,
        message: `Materi yang sudah dibaca, skor terbaik (termasuk kanji), riwayat lanjutkan, dan bonus tantangan harian level ${levelLabel} akan dihapus. Streak harian ikut direset. Progres level lain tidak tersentuh. Koin, inventaris, dan perlengkapan (frame, tema, Streak Freeze) tetap aman dan tidak ikut terhapus. Pengaturan suara, tema, furigana, dan mode tampilan materi tetap disimpan. Tindakan ini tidak bisa dibatalkan.`,
        confirmText: "Hapus progres",
        danger: true,
        onConfirm: () => runReset(false)
    });
}

document.addEventListener("click", event => {
    if (!event.target.closest(".streak-wrap")) closeStreakPanel();
    const trigger = event.target.closest("[data-action]");
    const action = trigger ? trigger.dataset.action : null;

    if (isAppMenuOpen()) {
        const insideMenu = Boolean(event.target.closest("#app-menu"));
        const onMenuToggle = Boolean(event.target.closest("#menu-toggle-btn"));
        if (!insideMenu && !onMenuToggle) {
            closeAppMenu();
        } else if (insideMenu && trigger && !APP_MENU_KEEP_OPEN_ACTIONS.has(action)) {
            closeAppMenu();
        }
    }

    if (!trigger) return;

    switch (action) {
        case "toggle-menu":
            toggleAppMenu();
            break;
        case "close-menu":
            closeAppMenu({ restoreFocus: true });
            break;
        case "home":
            playSfx("click");
            goHome();
            break;
        case "show-materi-menu":
            playSfx("click");
            showMateriMenu();
            break;
        case "show-quiz-menu":
            playSfx("click");
            showQuizMenu();
            break;
        case "show-kanji-menu":
            playSfx("click");
            showKanjiMenu();
            break;
        case "open-materi": {
            playSfx("click");
            const key = trigger.dataset.key === "kana" ? "kana" : Number(trigger.dataset.key);
            showMateri(key);
            break;
        }
        case "start-quiz": {
            const type = trigger.dataset.type;
            const key = type === "grammar" || type === "kanji" ? Number(trigger.dataset.key) : trigger.dataset.key;
            startQuiz(type, key);
            break;
        }
        case "start-daily":
            playSfx("click");
            startQuiz("daily");
            break;
        case "set-materi-range":
            setMenuRange("materi", trigger.dataset.range);
            break;
        case "set-quiz-range":
            setMenuRange("quiz", trigger.dataset.range);
            break;
        case "set-kanji-range":
            setMenuRange("kanji", trigger.dataset.range);
            break;
        case "clear-search":
            clearSearch(trigger.dataset.type);
            break;
        case "flip-kana":
            flipDailyKana();
            break;
        case "toc-jump":
            jumpToReaderSection(trigger.dataset.target);
            break;
        case "set-materi-layout":
            setMateriLayout(trigger.dataset.layout);
            break;
        case "prev-materi":
            prevMateri();
            break;
        case "next-materi":
            nextMateri();
            break;
        case "answer":
            checkAnswer(Number(trigger.dataset.index));
            break;
        case "next-question":
            nextQuestion();
            break;
        case "exit-quiz":
            requestExitQuiz();
            break;
        case "retry-quiz":
            retryQuiz();
            break;
        case "quiz-menu":
            playSfx("click");
            showQuizMenu();
            break;
        case "review-materi":
            playSfx("click");
            reviewMateriFromResult();
            break;
        case "toggle-sound":
            toggleSound();
            break;
        case "toggle-furigana":
            toggleFurigana();
            break;
        case "toggle-theme":
            toggleTheme();
            break;
        case "toggle-level":
            toggleLevel();
            break;
        case "toggle-streak":
            toggleStreakPanel();
            break;
        case "close-streak":
            playSfx("click");
            closeStreakPanel();
            byId("streak-btn")?.focus();
            break;
        case "open-shop":
            playSfx("click");
            if (typeof NihongoEconomy !== "undefined" && NihongoEconomy && typeof NihongoEconomy.openShop === "function") {
                NihongoEconomy.openShop();
            } else {
                showScreen("shop-screen");
            }
            break;
        case "open-inventory":
            playSfx("click");
            if (typeof NihongoEconomy !== "undefined" && NihongoEconomy && typeof NihongoEconomy.openInventory === "function") {
                NihongoEconomy.openInventory();
            } else {
                showScreen("inventory-screen");
            }
            break;
        case "open-reset":
            requestReset();
            break;
        case "close-modal":
            closeModal();
            break;
        case "confirm-modal":
            confirmModal();
            break;
        case "secondary-modal":
            secondaryModal();
            break;
        default:
            break;
    }
});

function bindSearchInput(type) {
    const input = byId(`${type}-search`);
    if (!input) return;
    input.addEventListener("input", () => handleSearchInput(type));
}

function handleGlobalKeydown(event) {
    const modal = byId("modal-root");
    if (modal && !modal.classList.contains("hidden")) {
        if (event.key === "Escape") {
            event.preventDefault();
            closeModal();
        }
        return;
    }

    const streakPanel = byId("streak-panel");
    if (streakPanel && !streakPanel.classList.contains("hidden") && event.key === "Escape") {
        event.preventDefault();
        closeStreakPanel();
        byId("streak-btn")?.focus();
        return;
    }

    if (isAppMenuOpen()) {
        if (event.key === "Escape") {
            event.preventDefault();
            closeAppMenu({ restoreFocus: true });
            return;
        }
        if (event.key === "Tab") {
            trapAppMenuFocus(event);
            return;
        }
        return;
    }

    const tag = document.activeElement?.tagName;
    const typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";

    if (!typing && event.key === "/") {
        let targetId = null;
        if (byId("materi-menu-screen").classList.contains("is-active")) {
            targetId = "materi-search";
        } else if (byId("quiz-menu-screen").classList.contains("is-active")) {
            targetId = "quiz-search";
        } else if (byId("kanji-menu-screen").classList.contains("is-active")) {
            targetId = "kanji-search";
        }
        if (targetId) {
            event.preventDefault();
            byId(targetId)?.focus();
        }
        return;
    }

    if (typing) return;
    if (!isQuizActive()) return;

    if (event.key === "Escape") {
        event.preventDefault();
        requestExitQuiz();
        return;
    }

    if (!answered && ["1", "2", "3", "4"].includes(event.key)) {
        event.preventDefault();
        checkAnswer(Number(event.key) - 1);
        return;
    }

    if (answered && event.key === "Enter") {
        event.preventDefault();
        nextQuestion();
    }
}

let progressFrame = null;

function handleScroll() {
    if (progressFrame !== null) return;
    progressFrame = requestAnimationFrame(() => {
        progressFrame = null;
        updateReadingProgress();
    });
}

function warmCaches() {
    const run = () => getKanjiByChapter();
    if ("requestIdleCallback" in window) {
        window.requestIdleCallback(run, { timeout: 3000 });
    } else {
        window.setTimeout(run, 1200);
    }
}

function init() {
    loadActiveLevel();
    syncTheme();
    syncSoundButtons();
    syncFuriganaButtons();
    renderMain();
    bindSearchInput("materi");
    bindSearchInput("quiz");
    bindSearchInput("kanji");
    document.addEventListener("keydown", handleGlobalKeydown);
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", updateReadingProgress);
    showScreen("main-menu-screen");
    warmCaches();
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
} else {
    init();
}

window.addEventListener("popstate", () => {
    if (isQuizActive()) {
        history.pushState({ inApp: true }, "");
        requestExitQuiz();
        return;
    }
    goHome();
});

window.addEventListener("beforeunload", event => {
    if (isQuizActive()) event.preventDefault();
});

