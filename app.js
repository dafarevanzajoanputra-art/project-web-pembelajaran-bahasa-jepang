"use strict";

/* ============================================================
   STATE & KONSTANTA
   ============================================================ */

const TOTAL_LIVES = 3;
const KANA_QUIZ_LENGTH = 10;
const CHAPTER_RANGES = [[1, 5], [6, 10], [11, 15], [16, 20], [21, 25]];
const SCREEN_IDS = [
    "main-menu-screen", "materi-menu-screen", "materi-content-screen",
    "quiz-menu-screen", "quiz-screen", "result-screen"
];
const STORAGE_KEYS = {
    read: "n5-read-materi",
    best: "n5-best-scores",
    last: "n5-last-materi",
    settings: "n5-settings"
};
const SCREEN_TITLES = {
    "main-menu-screen": "Nihongo Notebook — Belajar N5",
    "materi-menu-screen": "Daftar Materi — Nihongo Notebook",
    "materi-content-screen": "Materi — Nihongo Notebook",
    "quiz-menu-screen": "Pilih Kuis — Nihongo Notebook",
    "quiz-screen": "Kuis — Nihongo Notebook",
    "result-screen": "Hasil Kuis — Nihongo Notebook"
};
const RANGE_FILTERS = [
    { id: "all", label: "Semua" },
    { id: "kana", label: "Kana" },
    { id: "1-5", label: "Bab 1–5", start: 1, end: 5 },
    { id: "6-10", label: "Bab 6–10", start: 6, end: 10 },
    { id: "11-15", label: "Bab 11–15", start: 11, end: 15 },
    { id: "16-20", label: "Bab 16–20", start: 16, end: 20 },
    { id: "21-25", label: "Bab 21–25", start: 21, end: 25 }
];
const LEVELS = [
    { xp: 0, jp: "初心者", title: "Pemula" },
    { xp: 150, jp: "見習い", title: "Magang" },
    { xp: 400, jp: "学習者", title: "Pembelajar" },
    { xp: 750, jp: "挑戦者", title: "Penantang" },
    { xp: 1200, jp: "達人", title: "Ahli" },
    { xp: 1800, jp: "師範", title: "Master" },
    { xp: 2500, jp: "伝説", title: "Legenda" }
];
const MATERI_SEQUENCE = ["kana", ...Array.from({ length: 25 }, (_, i) => i + 1)];
const HEART_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>';

let currentQuestions = [];
let currentQuestionIndex = 0;
let lives = TOTAL_LIVES;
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
let lastFocusedElement = null;
let dailyKanaCache = null;

const ui = {
    materiRange: "all",
    materiQuery: "",
    quizRange: "all",
    quizQuery: ""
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

function getSettings() {
    const data = storageRead(STORAGE_KEYS.settings, {});
    const safe = data && typeof data === "object" && !Array.isArray(data) ? data : {};
    return { sound: safe.sound !== false };
}

function saveSettings(settings) {
    storageWrite(STORAGE_KEYS.settings, settings);
}

function getReadMateri() {
    const data = storageRead(STORAGE_KEYS.read, []);
    return Array.isArray(data) ? data.map(String) : [];
}

function isMateriRead(key) {
    return getReadMateri().includes(String(key));
}

function isValidMateriKey(key) {
    if (key === "kana") return true;
    const number = Number(key);
    return Number.isInteger(number) && number >= 1 && number <= 25;
}

function markMateriRead(key) {
    const normalized = String(key);
    const readList = getReadMateri();
    if (!readList.includes(normalized)) {
        readList.push(normalized);
        storageWrite(STORAGE_KEYS.read, readList);
    }
    storageWrite(STORAGE_KEYS.last, key === "kana" ? "kana" : Number(key));
}

function getBestScores() {
    const data = storageRead(STORAGE_KEYS.best, {});
    return data && typeof data === "object" && !Array.isArray(data) ? data : {};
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
    const readKeys = getReadKeys();
    const readCount = readKeys.size;
    const chaptersRead = countReadChapters(readKeys);
    const kanaRead = readKeys.has("kana");
    const totalChapters = 25;
    const readPercent = Math.round((chaptersRead / totalChapters) * 100);
    const scores = getBestScores();
    let bestCorrect = 0;
    let perfectCount = 0;

    Object.keys(scores).forEach(key => {
        const isCategory = key === "kana-hiragana" || key === "kana-katakana" || key.startsWith("grammar-");
        if (!isCategory) return;
        const item = scores[key];
        if (!item || typeof item.score !== "number" || typeof item.total !== "number") return;
        bestCorrect += Math.max(0, Math.min(item.score, item.total));
        if (item.score >= item.total && item.total > 0) perfectCount++;
    });

    const xp = readCount * 15 + bestCorrect * 10;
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
        totalScore: 270,
        perfectCount: perfectCount,
        xp: xp,
        level: level,
        levelIndex: levelIndex,
        next: next,
        levelProgress: levelProgress
    };
}

function resetProgressData() {
    storageRemove(STORAGE_KEYS.read);
    storageRemove(STORAGE_KEYS.best);
    storageRemove(STORAGE_KEYS.last);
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

    SCREEN_IDS.forEach(screenId => {
        const screen = byId(screenId);
        if (screen) screen.classList.toggle("is-active", screenId === id);
    });

    document.body.dataset.screen = id;
    document.title = SCREEN_TITLES[id] || document.title;
    window.scrollTo(0, 0);

    if (id !== "quiz-screen" && id !== "result-screen") {
        const heading = byId(id)?.querySelector("h1");
        if (heading) {
            heading.setAttribute("tabindex", "-1");
            heading.focus({ preventScroll: true });
        }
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

/* ============================================================
   MODAL, TOAST, KONFETTI
   ============================================================ */

function openModal({ kicker = "KONFIRMASI", title, message, confirmText = "Ya, lanjut", danger = true, onConfirm = null }) {
    const root = byId("modal-root");
    if (!root) return;

    lastFocusedElement = document.activeElement;
    byId("modal-kicker").textContent = kicker;
    byId("modal-title").textContent = title;
    byId("modal-message").textContent = message;
    const confirmBtn = byId("modal-confirm");
    confirmBtn.textContent = confirmText;
    confirmBtn.classList.toggle("btn-danger", danger);
    confirmBtn.classList.toggle("btn-primary", !danger);
    modalConfirmHandler = typeof onConfirm === "function" ? onConfirm : null;

    root.classList.remove("hidden");
    document.body.classList.add("modal-open");
    const shell = document.querySelector(".app-shell");
    if (shell) shell.setAttribute("inert", "");
    requestAnimationFrame(() => {
        root.classList.add("is-open");
        confirmBtn.focus({ preventScroll: true });
    });
}

function closeModal() {
    const root = byId("modal-root");
    if (!root || root.classList.contains("hidden")) return;

    root.classList.remove("is-open");
    document.body.classList.remove("modal-open");
    document.querySelector(".app-shell")?.removeAttribute("inert");
    modalConfirmHandler = null;

    window.setTimeout(() => {
        root.classList.add("hidden");
        if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
            lastFocusedElement.focus({ preventScroll: true });
        }
        lastFocusedElement = null;
    }, 180);
}

function confirmModal() {
    const handler = modalConfirmHandler;
    closeModal();
    if (handler) window.setTimeout(handler, 0);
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
    const kana = getDailyKana();
    const charEl = byId("daily-kana-char");
    const romajiEl = byId("daily-kana-romaji");
    const scriptEl = byId("daily-kana-script");
    const card = byId("daily-kana");

    if (charEl) charEl.textContent = kana.char;
    if (romajiEl) romajiEl.textContent = kana.romaji;
    if (scriptEl) scriptEl.textContent = kana.script;
    if (card) card.classList.remove("is-revealed");
}

function flipDailyKana() {
    const card = byId("daily-kana");
    if (!card) return;
    const revealed = card.classList.toggle("is-revealed");
    const hint = byId("daily-kana-hint");
    if (hint) hint.textContent = revealed ? "klik untuk tutup" : "klik untuk buka";
    playSfx("flip");
}

function renderMainProgress() {
    const container = byId("main-progress");
    if (!container) return;

    const stats = getLearnerStats();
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

function renderLevelCard() {
    const container = byId("main-level");
    if (!container) return;

    const stats = getLearnerStats();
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

    const last = storageRead(STORAGE_KEYS.last, null);
    const valid = last !== null && isValidMateriKey(last);
    const key = valid ? (last === "kana" ? "kana" : Number(last)) : "kana";
    const info = key === "kana" ? kanaInfo : chapterInfo[key];
    const kicker = valid ? "Lanjutkan belajar" : "Mulai dari sini";
    const title = key === "kana"
        ? kanaInfo.title
        : `Bab ${key} · ${info ? info.title : "Materi"}`;
    const note = valid
        ? "Terakhir kamu buka. Lanjutkan dari halaman ini."
        : "Belum ada riwayat. Mulai dari tabel kana.";

    container.innerHTML = `
        <button type="button" class="continue-btn" data-action="open-materi" data-key="${key}">
            <span class="continue-kicker">${kicker}</span>
            <span class="continue-title">${title}</span>
            <span class="continue-note">${note}</span>
            <span class="continue-arrow" aria-hidden="true">→</span>
        </button>
    `;
}

function renderModeMeta() {
    const stats = getLearnerStats();
    const learnMeta = byId("mode-learn-meta");
    const quizMeta = byId("mode-quiz-meta");

    if (learnMeta) {
        learnMeta.textContent = `${stats.chaptersRead} / ${stats.totalChapters} bab · ${stats.readPercent}%${stats.kanaRead ? " · kana ✓" : ""}`;
    }
    if (quizMeta) {
        quizMeta.textContent = `${stats.bestCorrect} / ${stats.totalScore} soal · ${stats.perfectCount} sempurna`;
    }
}

function renderMain() {
    renderDailyKana();
    renderMainProgress();
    renderLevelCard();
    renderContinueCard();
    renderModeMeta();
    syncSoundButtons();
}

/* ============================================================
   MENU MATERI & MENU KUIS
   ============================================================ */

function getRangeById(id) {
    return RANGE_FILTERS.find(range => range.id === id) || RANGE_FILTERS[0];
}

function activeRanges(rangeId) {
    if (rangeId === "kana") return [];
    if (rangeId === "all") return CHAPTER_RANGES;
    const range = getRangeById(rangeId);
    return range.start ? [[range.start, range.end]] : CHAPTER_RANGES;
}

function includesKana(rangeId) {
    return rangeId === "all" || rangeId === "kana";
}

function matchesQuery(query, fields) {
    if (!query) return true;
    const text = fields.join(" ").toLowerCase();
    return query.split(/\s+/).every(word => text.includes(word));
}

function renderFilterTabs(containerId, type, activeId) {
    const container = byId(containerId);
    if (!container) return;
    container.innerHTML = RANGE_FILTERS.map(range => `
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
    if (stat) stat.innerHTML = `<b>${stats.bestCorrect}<span> / 270</span></b>soal dikuasai`;
    renderFilterTabs("quiz-tabs", "quiz", ui.quizRange);
    renderQuizList();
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

function setMenuRange(type, rangeId) {
    if (type === "materi") {
        ui.materiRange = rangeId;
        renderFilterTabs("materi-tabs", "materi", rangeId);
        renderMateriList();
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

function buildReaderToc(body) {
    const toc = byId("materi-toc");
    if (!toc) return;

    toc.innerHTML = "";
    const headings = Array.from(body.querySelectorAll("h4"));
    if (headings.length < 2) return;

    headings.forEach((heading, index) => {
        const id = `materi-section-${index}`;
        heading.id = id;
        const button = document.createElement("button");
        button.type = "button";
        button.className = "toc-pill";
        button.dataset.action = "toc-jump";
        button.dataset.target = id;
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
        `;
    } else {
        const info = chapterInfo[normalized] || { title: `Bab ${normalized}`, jp: "", topic: "" };
        titleEl.textContent = info.title;
        kickerEl.textContent = `BAB ${pad2(normalized)} · ${info.jp || "まとめ"}`;
        jpEl.textContent = info.jp;
        metaEl.innerHTML = `
            <span class="meta-pill">Bab ${normalized}</span>
            <span class="meta-pill">${info.topic || "Ringkasan"}</span>
            <span class="meta-pill">10 soal</span>
        `;
    }

    if (content) {
        bodyEl.innerHTML = content;
        normalizeMateriContent(bodyEl);
        buildReaderToc(bodyEl);
    } else {
        bodyEl.innerHTML = "<p>Materi untuk bab ini belum tersedia.</p>";
        byId("materi-toc").innerHTML = "";
    }

    if (stampEl) {
        stampEl.textContent = wasRead ? "既読" : "読了";
        stampEl.classList.remove("is-new");
        if (!wasRead) {
            void stampEl.offsetWidth;
            stampEl.classList.add("is-new");
        }
    }

    markMateriRead(normalized);
    updateMateriNav();
    updateReaderCta();
    showScreen("materi-content-screen");
    requestAnimationFrame(updateReadingProgress);
}

function updateMateriNav() {
    const index = MATERI_SEQUENCE.indexOf(currentMateriKey);
    const prevKey = index > 0 ? MATERI_SEQUENCE[index - 1] : null;
    const nextKey = index >= 0 && index < MATERI_SEQUENCE.length - 1 ? MATERI_SEQUENCE[index + 1] : null;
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
            <p>${info ? info.topic : "10 soal pilihan ganda"} · 10 soal · penjelasan tiap jawaban.</p>
        </div>
        <div class="reader-cta-actions">
            <button type="button" class="btn btn-primary" data-action="start-quiz" data-type="grammar" data-key="${number}">Mulai kuis bab ${number}</button>
        </div>
    `;
}

function prevMateri() {
    const index = MATERI_SEQUENCE.indexOf(currentMateriKey);
    if (index > 0) showMateri(MATERI_SEQUENCE[index - 1]);
}

function nextMateri() {
    const index = MATERI_SEQUENCE.indexOf(currentMateriKey);
    if (index >= 0 && index < MATERI_SEQUENCE.length - 1) showMateri(MATERI_SEQUENCE[index + 1]);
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

function shuffleArray(items) {
    const array = [...items];
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function buildKanaQuestions(rawData, count) {
    const pool = shuffleArray(rawData).slice(0, Math.min(count, rawData.length));
    const allRomaji = [...new Set(rawData.map(item => item.romaji))];

    return pool.map(item => {
        const distractors = shuffleArray(allRomaji.filter(romaji => romaji !== item.romaji)).slice(0, 3);
        const options = shuffleArray([item.romaji, ...distractors]);
        return {
            q: `Tebak huruf: ${item.char}`,
            options: options,
            correct: options.indexOf(item.romaji),
            exp: `Huruf 「${item.char}」 dibaca "${item.romaji}".`
        };
    });
}

function cleanOption(option) {
    return String(option).replace(/^[A-D]\.\s*/, "");
}

function startQuiz(type, identifier) {
    if (typeof type === "number" && identifier === undefined) {
        identifier = type;
        type = "grammar";
    }

    if (type !== "grammar" && type !== "kana") return;

    let preparedQuestions = [];
    let modeTag = "";

    if (type === "grammar") {
        const chapterNumber = Number(identifier);
        const source = questionsDatabase[chapterNumber] || [];
        preparedQuestions = source.map(item => ({ ...item, options: [...item.options] }));
        modeTag = `BAB ${pad2(chapterNumber)}`;
    } else {
        const script = identifier === "katakana" ? "katakana" : "hiragana";
        const rawData = script === "hiragana" ? hiraganaData : katakanaData;
        preparedQuestions = buildKanaQuestions(rawData || [], KANA_QUIZ_LENGTH);
        modeTag = script.toUpperCase();
    }

    if (!preparedQuestions.length) {
        showToast("Soal untuk kategori ini belum tersedia.", "warn");
        showQuizMenu();
        return;
    }

    quizType = type;
    currentQuizIdentifier = type === "grammar" ? Number(identifier) : identifier;
    lastQuiz = { type: type, identifier: currentQuizIdentifier };
    currentQuestions = preparedQuestions;
    currentQuestionIndex = 0;
    lives = TOTAL_LIVES;
    score = 0;
    combo = 0;
    bestCombo = 0;
    wrongAnswers = 0;
    answered = false;

    const label = type === "kana"
        ? `Kuis ${identifier === "hiragana" ? "Hiragana" : "Katakana"} · ${identifier === "hiragana" ? "ひらがな" : "カタカナ"}`
        : `Bab ${identifier} · ${chapterInfo[identifier]?.title || "Kuis"}`;

    byId("quiz-title").textContent = label;
    byId("quiz-mode-tag").textContent = modeTag;
    byId("score-display").textContent = "0";
    updateCombo();

    showScreen("quiz-screen");
    showQuestion();
}

function renderHearts(breakingIndex = -1) {
    const container = byId("lives-display");
    if (!container) return;

    container.innerHTML = Array.from({ length: TOTAL_LIVES }, (_, index) => {
        const emptyClass = index >= lives ? " is-empty" : "";
        const breakingClass = index === breakingIndex ? " is-breaking" : "";
        return `<span class="heart${emptyClass}${breakingClass}">${HEART_SVG}</span>`;
    }).join("");
    container.setAttribute("aria-label", `${lives} nyawa tersisa`);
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
    byId("question-text").textContent = question.q;
    byId("score-display").textContent = String(score);
    renderHearts();
    updateCombo();

    const optionsContainer = byId("options-container");
    optionsContainer.innerHTML = question.options.map((option, index) => {
        const letter = String.fromCharCode(65 + index);
        return `
            <button type="button" class="option-btn" data-action="answer" data-index="${index}">
                <span class="option-key">${letter}</span>
                <span class="option-text">${cleanOption(option)}</span>
                <span class="option-mark" aria-hidden="true"></span>
            </button>
        `;
    }).join("");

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
    byId("lives-display").setAttribute("aria-label", `${lives} nyawa tersisa`);
    byId("correct-answer").textContent = `Jawaban benar: ${cleanOption(question.options[question.correct])}`;
    byId("explanation-text").textContent = question.exp;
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
    const key = quizType === "kana"
        ? `kana-${currentQuizIdentifier}`
        : `grammar-${currentQuizIdentifier}`;
    const result = saveBestScore(key, score, total);
    const best = getBestScore(key);

    const perfect = score === total && total > 0;
    const gameOver = lives <= 0;
    const passed = percent >= 70;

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
    if (best) {
        bestEl.innerHTML = `Skor terbaik: ${best.score}/${best.total}${result.isRecord ? '<span class="record-badge">Rekor baru</span>' : ""}`;
    } else {
        bestEl.textContent = "";
    }

    const reviewBtn = byId("result-review-btn");
    if (quizType === "grammar") {
        reviewBtn.textContent = `Baca ulang Bab ${currentQuizIdentifier} →`;
        reviewBtn.dataset.key = String(currentQuizIdentifier);
    } else {
        reviewBtn.textContent = "Buka tabel kana →";
        reviewBtn.dataset.key = "kana";
    }

    renderQuizMenu();
    renderMain();
    showScreen("result-screen");

    if (perfect || result.isRecord) {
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
    openModal({
        kicker: "KELUAR KUIS",
        title: "Tinggalkan arena?",
        message: "Progres sesi ini akan hilang, termasuk combo dan sisa nyawa. Skor terbaik yang sudah tersimpan tetap aman.",
        confirmText: "Ya, keluar",
        danger: true,
        onConfirm: () => {
            currentQuestions = [];
            showQuizMenu();
            showToast("Kuis dihentikan.", "warn");
        }
    });
}

function reviewMateriFromResult() {
    const key = byId("result-review-btn")?.dataset.key || (quizType === "grammar" ? currentQuizIdentifier : "kana");
    showMateri(key === "kana" ? "kana" : Number(key));
}

/* ============================================================
   RESET & EVENT HANDLING
   ============================================================ */

function requestReset() {
    playSfx("click");
    openModal({
        kicker: "RESET PROGRES",
        title: "Hapus semua progres?",
        message: "Materi yang sudah dibaca, skor terbaik, dan riwayat lanjutkan akan dihapus. Pengaturan suara tetap disimpan. Tindakan ini tidak bisa dibatalkan.",
        confirmText: "Hapus progres",
        danger: true,
        onConfirm: () => {
            resetProgressData();
            ui.materiRange = "all";
            ui.quizRange = "all";
            ui.materiQuery = "";
            ui.quizQuery = "";
            const materiSearch = byId("materi-search");
            const quizSearch = byId("quiz-search");
            if (materiSearch) materiSearch.value = "";
            if (quizSearch) quizSearch.value = "";
            document.querySelectorAll(".search-clear").forEach(button => button.classList.add("hidden"));
            currentMateriKey = null;
            currentQuestions = [];
            lastQuiz = null;
            renderMain();
            renderMateriMenu();
            renderQuizMenu();
            showScreen("main-menu-screen");
            showToast("Progres belajar sudah direset.", "success");
        }
    });
}

document.addEventListener("click", event => {
    const trigger = event.target.closest("[data-action]");
    if (!trigger) return;

    const action = trigger.dataset.action;
    switch (action) {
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
        case "open-materi": {
            playSfx("click");
            const key = trigger.dataset.key === "kana" ? "kana" : Number(trigger.dataset.key);
            showMateri(key);
            break;
        }
        case "start-quiz": {
            const type = trigger.dataset.type;
            const key = type === "grammar" ? Number(trigger.dataset.key) : trigger.dataset.key;
            startQuiz(type, key);
            break;
        }
        case "set-materi-range":
            setMenuRange("materi", trigger.dataset.range);
            break;
        case "set-quiz-range":
            setMenuRange("quiz", trigger.dataset.range);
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
        case "open-reset":
            requestReset();
            break;
        case "close-modal":
            closeModal();
            break;
        case "confirm-modal":
            confirmModal();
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

    const tag = document.activeElement?.tagName;
    const typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";

    if (!typing && event.key === "/") {
        const targetId = byId("materi-menu-screen").classList.contains("is-active")
            ? "materi-search"
            : byId("quiz-menu-screen").classList.contains("is-active")
                ? "quiz-search"
                : null;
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

function init() {
    syncSoundButtons();
    renderMain();
    renderMateriMenu();
    renderQuizMenu();
    bindSearchInput("materi");
    bindSearchInput("quiz");
    document.addEventListener("keydown", handleGlobalKeydown);
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", updateReadingProgress);
    showScreen("main-menu-screen");
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
} else {
    init();
}



