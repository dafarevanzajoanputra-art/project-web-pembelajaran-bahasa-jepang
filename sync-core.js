"use strict";

/* ============================================================
   INTI SINKRONISASI PROGRES (FUNGSI MURNI)
   - Tanpa DOM, localStorage, jaringan, atau efek samping.
   - Dipakai sync.js dan dapat diuji langsung lewat Node.
   ============================================================ */

const NihongoSyncCore = (() => {
    const SYNC_VERSION = 1;
    const LEVEL_IDS = ["n5", "n4"];
    const LEVEL_BOUNDS = {
        n5: { start: 1, end: 25, hasKana: true },
        n4: { start: 26, end: 50, hasKana: false }
    };
    const DAILY_THEMES = [
        { id: "mixed" },
        { id: "grammar" },
        { id: "kanji" },
        { id: "kana" },
        { id: "vocab" }
    ];
    const DAILY_QUESTION_COUNT = 25;
    const MATERI_LAYOUTS = ["kosakata", "bunpou", "gabungan"];
    const STREAK_ACTIVE_DAYS_LIMIT = 60;

    function isPlainObject(value) {
        return Boolean(value) && typeof value === "object" && !Array.isArray(value);
    }

    function toNonNegInt(value) {
        const number = Number(value);
        if (!Number.isFinite(number) || number <= 0) return 0;
        return Math.floor(number);
    }

    function normalizeTimestamp(value) {
        if (typeof value !== "string" || !value.trim()) return null;
        const time = Date.parse(value);
        if (!Number.isFinite(time)) return null;
        return new Date(time).toISOString();
    }

    function timestampMs(value) {
        const normalized = normalizeTimestamp(value);
        return normalized ? Date.parse(normalized) : 0;
    }

    function isValidDateKey(value) {
        return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
    }

    function defaultSettings() {
        return {
            sound: true,
            furigana: true,
            theme: "light",
            materiLayout: "gabungan"
        };
    }

    function normalizeSettings(raw) {
        if (!isPlainObject(raw)) return null;
        return {
            sound: raw.sound !== false,
            furigana: raw.furigana !== false,
            theme: raw.theme === "dark" ? "dark" : "light",
            materiLayout: MATERI_LAYOUTS.includes(raw.materiLayout) ? raw.materiLayout : "gabungan"
        };
    }

    function getLevelBounds(level) {
        return LEVEL_BOUNDS[level] || LEVEL_BOUNDS.n5;
    }

    function normalizeMateriKey(level, value) {
        const bounds = getLevelBounds(level);
        const key = String(value);
        if (key === "kana") return bounds.hasKana ? "kana" : null;
        const number = Number(key);
        if (!Number.isInteger(number) || number < bounds.start || number > bounds.end) return null;
        return String(number);
    }

    function isValidLastMateri(level, value) {
        if (value === null || value === undefined) return false;
        if (value === "kana") return getLevelBounds(level).hasKana;
        const number = Number(value);
        const bounds = getLevelBounds(level);
        return Number.isInteger(number) && number >= bounds.start && number <= bounds.end;
    }

    function normalizeLastMateri(level, value) {
        if (!isValidLastMateri(level, value)) return null;
        return value === "kana" ? "kana" : Number(value);
    }

    function normalizeScoreKey(level, key) {
        const bounds = getLevelBounds(level);
        if (typeof key !== "string") return null;
        if (key === "kana-hiragana" || key === "kana-katakana") {
            return bounds.hasKana ? key : null;
        }
        const match = /^(grammar|kanji)-(\d+)$/.exec(key);
        if (!match) return null;
        const chapter = Number(match[2]);
        if (!Number.isInteger(chapter) || chapter < bounds.start || chapter > bounds.end) return null;
        return `${match[1]}-${chapter}`;
    }

    function normalizeBestScore(raw) {
        if (!isPlainObject(raw)) return null;
        const total = Number(raw.total);
        const score = Number(raw.score);
        if (!Number.isInteger(total) || total <= 0 || !Number.isFinite(score)) return null;
        return {
            score: Math.max(0, Math.min(total, Math.floor(score))),
            total: total
        };
    }

    function getDailyPercent(record) {
        if (!record || !record.total) return 0;
        return Math.round((record.bestScore / record.total) * 100);
    }

    function normalizeDailyCompact(raw) {
        if (!isPlainObject(raw)) return null;
        const total = Number.isInteger(Number(raw.total)) && Number(raw.total) > 0
            ? Number(raw.total)
            : DAILY_QUESTION_COUNT;
        const hasScore = Number.isFinite(Number(raw.bestScore));
        const bestScore = hasScore ? Math.max(0, Math.min(total, Math.floor(Number(raw.bestScore)))) : 0;
        return {
            bestScore: bestScore,
            total: total,
            xpEarned: toNonNegInt(raw.xpEarned),
            attempts: toNonNegInt(raw.attempts)
        };
    }

    function normalizeDailyHistory(rawHistory) {
        const history = {};
        if (!isPlainObject(rawHistory)) return history;
        Object.keys(rawHistory).filter(isValidDateKey).sort().forEach(date => {
            const record = normalizeDailyCompact(rawHistory[date]);
            if (record) history[date] = record;
        });
        return history;
    }

    function normalizeDailyChallenge(raw) {
        const source = isPlainObject(raw) ? raw : {};
        return {
            history: normalizeDailyHistory(source.history),
            legacyXp: toNonNegInt(source.legacyXp)
        };
    }

    function migrateLegacyDailyChallenge(rawRecord, totalXp) {
        const history = {};
        if (isPlainObject(rawRecord) && isValidDateKey(rawRecord.date)) {
            const compact = normalizeDailyCompact(rawRecord);
            if (compact) history[rawRecord.date] = compact;
        }
        const compactList = Object.values(history);
        const recordedXp = compactList.reduce((sum, item) => sum + item.xpEarned, 0);
        const rawTotal = Number(totalXp);
        const baseTotal = Number.isFinite(rawTotal) && rawTotal >= 0
            ? Math.floor(rawTotal)
            : recordedXp;
        return {
            history: history,
            legacyXp: Math.max(0, baseTotal - recordedXp)
        };
    }

    function normalizeLevel(level, raw) {
        const source = isPlainObject(raw) ? raw : {};
        const readSet = new Set();
        if (Array.isArray(source.readMateri)) {
            source.readMateri.forEach(value => {
                const key = normalizeMateriKey(level, value);
                if (key !== null) readSet.add(key);
            });
        }

        const bestScores = {};
        if (isPlainObject(source.bestScores)) {
            Object.keys(source.bestScores).forEach(rawKey => {
                const key = normalizeScoreKey(level, rawKey);
                if (!key) return;
                const score = normalizeBestScore(source.bestScores[rawKey]);
                if (score) bestScores[key] = score;
            });
        }
        const sortedBestScores = {};
        Object.keys(bestScores).sort().forEach(key => {
            sortedBestScores[key] = bestScores[key];
        });

        const lastMateri = normalizeLastMateri(level, source.lastMateri);
        return {
            resetAt: normalizeTimestamp(source.resetAt),
            readMateri: Array.from(readSet).sort(),
            bestScores: sortedBestScores,
            lastMateri: lastMateri,
            lastMateriAt: lastMateri === null ? null : normalizeTimestamp(source.lastMateriAt),
            dailyChallenge: normalizeDailyChallenge(source.dailyChallenge)
        };
    }

    function normalizeDateList(raw) {
        if (!Array.isArray(raw)) return [];
        return Array.from(new Set(raw.filter(isValidDateKey))).sort().slice(-STREAK_ACTIVE_DAYS_LIMIT);
    }

    function normalizeStreak(raw) {
        const source = isPlainObject(raw) ? raw : {};
        const activeDays = normalizeDateList(source.activeDays);
        const current = toNonNegInt(source.current);
        return {
            resetAt: normalizeTimestamp(source.resetAt),
            current: current,
            longest: Math.max(toNonNegInt(source.longest), current),
            lastActiveDate: isValidDateKey(source.lastActiveDate) ? source.lastActiveDate : null,
            activeDays: activeDays,
            frozenDays: normalizeDateList(source.frozenDays)
        };
    }

    function normalizeProgressData(raw) {
        const source = isPlainObject(raw) ? raw : {};
        const levelsSource = isPlainObject(source.levels) ? source.levels : {};
        return {
            v: SYNC_VERSION,
            levels: {
                n5: normalizeLevel("n5", levelsSource.n5),
                n4: normalizeLevel("n4", levelsSource.n4)
            },
            streak: normalizeStreak(source.streak),
            settings: normalizeSettings(source.settings),
            settingsAt: normalizeTimestamp(source.settingsAt)
        };
    }

    function cloneLevel(level) {
        return {
            resetAt: level.resetAt,
            readMateri: level.readMateri.slice(),
            bestScores: Object.fromEntries(Object.entries(level.bestScores).map(([key, value]) => [
                key,
                { score: value.score, total: value.total }
            ])),
            lastMateri: level.lastMateri,
            lastMateriAt: level.lastMateriAt,
            dailyChallenge: {
                history: Object.fromEntries(Object.entries(level.dailyChallenge.history).map(([date, record]) => [
                    date,
                    {
                        bestScore: record.bestScore,
                        total: record.total,
                        xpEarned: record.xpEarned,
                        attempts: record.attempts
                    }
                ])),
                legacyXp: level.dailyChallenge.legacyXp
            }
        };
    }

    function cloneStreak(streak) {
        return {
            resetAt: streak.resetAt,
            current: streak.current,
            longest: streak.longest,
            lastActiveDate: streak.lastActiveDate,
            activeDays: streak.activeDays.slice(),
            frozenDays: Array.isArray(streak.frozenDays) ? streak.frozenDays.slice() : []
        };
    }

    function pickBetterScore(localScore, cloudScore) {
        const localCorrect = localScore.score * cloudScore.total;
        const cloudCorrect = cloudScore.score * localScore.total;
        if (cloudCorrect > localCorrect) return { score: cloudScore.score, total: cloudScore.total };
        if (cloudCorrect < localCorrect) return { score: localScore.score, total: localScore.total };
        const localRight = Math.min(localScore.score, localScore.total);
        const cloudRight = Math.min(cloudScore.score, cloudScore.total);
        if (cloudRight > localRight) return { score: cloudScore.score, total: cloudScore.total };
        return { score: localScore.score, total: localScore.total };
    }

    function pickBetterDaily(localRecord, cloudRecord) {
        const localPercent = getDailyPercent(localRecord);
        const cloudPercent = getDailyPercent(cloudRecord);
        let winner = localRecord;
        if (cloudPercent > localPercent) {
            winner = cloudRecord;
        } else if (cloudPercent === localPercent && cloudRecord.bestScore > localRecord.bestScore) {
            winner = cloudRecord;
        }
        return {
            bestScore: winner.bestScore,
            total: winner.total,
            xpEarned: Math.max(localRecord.xpEarned, cloudRecord.xpEarned),
            attempts: Math.max(localRecord.attempts, cloudRecord.attempts)
        };
    }

    function mergeDailyChallenge(localDaily, cloudDaily) {
        const merged = {};
        const dates = new Set([
            ...Object.keys(localDaily.history),
            ...Object.keys(cloudDaily.history)
        ]);
        Array.from(dates).sort().forEach(date => {
            const localRecord = localDaily.history[date];
            const cloudRecord = cloudDaily.history[date];
            if (localRecord && cloudRecord) {
                merged[date] = pickBetterDaily(localRecord, cloudRecord);
            } else {
                const source = localRecord || cloudRecord;
                merged[date] = {
                    bestScore: source.bestScore,
                    total: source.total,
                    xpEarned: source.xpEarned,
                    attempts: source.attempts
                };
            }
        });
        return {
            history: merged,
            legacyXp: Math.max(localDaily.legacyXp, cloudDaily.legacyXp)
        };
    }

    function mergeLevel(level, localRaw, cloudRaw) {
        const local = normalizeLevel(level, localRaw);
        const cloud = normalizeLevel(level, cloudRaw);
        if (local.resetAt !== cloud.resetAt) {
            return timestampMs(local.resetAt) > timestampMs(cloud.resetAt)
                ? cloneLevel(local)
                : cloneLevel(cloud);
        }

        const readSet = new Set([...local.readMateri, ...cloud.readMateri]);
        const bestScores = {};
        const scoreKeys = new Set([...Object.keys(local.bestScores), ...Object.keys(cloud.bestScores)]);
        Array.from(scoreKeys).sort().forEach(key => {
            const localScore = local.bestScores[key];
            const cloudScore = cloud.bestScores[key];
            if (localScore && cloudScore) bestScores[key] = pickBetterScore(localScore, cloudScore);
            else bestScores[key] = localScore
                ? { score: localScore.score, total: localScore.total }
                : { score: cloudScore.score, total: cloudScore.total };
        });

        const localLastAt = timestampMs(local.lastMateriAt);
        const cloudLastAt = timestampMs(cloud.lastMateriAt);
        let lastMateri = local.lastMateri;
        let lastMateriAt = local.lastMateriAt;
        if (cloudLastAt > localLastAt) {
            lastMateri = cloud.lastMateri;
            lastMateriAt = cloud.lastMateriAt;
        }

        return {
            resetAt: local.resetAt,
            readMateri: Array.from(readSet).sort(),
            bestScores: bestScores,
            lastMateri: lastMateri,
            lastMateriAt: lastMateri === null ? null : lastMateriAt,
            dailyChallenge: mergeDailyChallenge(local.dailyChallenge, cloud.dailyChallenge)
        };
    }

    function mergeStreak(localRaw, cloudRaw) {
        const local = normalizeStreak(localRaw);
        const cloud = normalizeStreak(cloudRaw);
        if (local.resetAt !== cloud.resetAt) {
            return timestampMs(local.resetAt) > timestampMs(cloud.resetAt)
                ? cloneStreak(local)
                : cloneStreak(cloud);
        }

        let current;
        let lastActiveDate;
        if (!local.lastActiveDate && !cloud.lastActiveDate) {
            current = Math.max(local.current, cloud.current);
            lastActiveDate = null;
        } else if (!local.lastActiveDate) {
            current = cloud.current;
            lastActiveDate = cloud.lastActiveDate;
        } else if (!cloud.lastActiveDate) {
            current = local.current;
            lastActiveDate = local.lastActiveDate;
        } else if (local.lastActiveDate === cloud.lastActiveDate) {
            current = Math.max(local.current, cloud.current);
            lastActiveDate = local.lastActiveDate;
        } else if (local.lastActiveDate > cloud.lastActiveDate) {
            current = local.current;
            lastActiveDate = local.lastActiveDate;
        } else {
            current = cloud.current;
            lastActiveDate = cloud.lastActiveDate;
        }

        return {
            resetAt: local.resetAt,
            current: current,
            longest: Math.max(local.longest, cloud.longest, current),
            lastActiveDate: lastActiveDate,
            activeDays: Array.from(new Set([...local.activeDays, ...cloud.activeDays]))
                .sort()
                .slice(-STREAK_ACTIVE_DAYS_LIMIT),
            frozenDays: Array.from(new Set([...local.frozenDays, ...cloud.frozenDays]))
                .sort()
                .slice(-STREAK_ACTIVE_DAYS_LIMIT)
        };
    }

    function mergeSettings(local, cloud) {
        const localSettings = local.settings || defaultSettings();
        const cloudSettings = cloud.settings;
        if (local.settingsAt !== cloud.settingsAt) {
            const useLocal = timestampMs(local.settingsAt) > timestampMs(cloud.settingsAt);
            if (useLocal) {
                return { settings: localSettings, settingsAt: local.settingsAt };
            }
            return {
                settings: cloudSettings || localSettings,
                settingsAt: cloud.settingsAt
            };
        }
        return {
            settings: cloudSettings || localSettings,
            settingsAt: local.settingsAt
        };
    }

    function mergeProgressData(localRaw, cloudRaw) {
        const local = normalizeProgressData(localRaw);
        const cloud = normalizeProgressData(cloudRaw);
        const settings = mergeSettings(local, cloud);
        return {
            v: SYNC_VERSION,
            levels: {
                n5: mergeLevel("n5", local.levels.n5, cloud.levels.n5),
                n4: mergeLevel("n4", local.levels.n4, cloud.levels.n4)
            },
            streak: mergeStreak(local.streak, cloud.streak),
            settings: settings.settings,
            settingsAt: settings.settingsAt
        };
    }

    function getDailyThemeId(level, dateKey) {
        if (!isValidDateKey(dateKey)) return "mixed";
        const parts = dateKey.split("-").map(Number);
        const date = new Date(parts[0], parts[1] - 1, parts[2]);
        const themes = DAILY_THEMES.filter(theme => getLevelBounds(level).hasKana || theme.id !== "kana");
        const dayNumber = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
        return themes[((dayNumber % themes.length) + themes.length) % themes.length].id;
    }

    function buildLocalDailyRecord(level, date, compact) {
        const record = normalizeDailyCompact(compact);
        if (!record || !isValidDateKey(date)) return null;
        const percent = getDailyPercent(record);
        return {
            date: date,
            theme: getDailyThemeId(level, date),
            bestScore: record.bestScore,
            total: record.total,
            percent: percent,
            passed: percent >= 70,
            perfect: record.bestScore === record.total && record.total > 0,
            xpEarned: record.xpEarned,
            attempts: record.attempts
        };
    }

    function getDailyXpTotal(raw) {
        const daily = normalizeDailyChallenge(raw);
        return daily.legacyXp + Object.values(daily.history)
            .reduce((sum, record) => sum + record.xpEarned, 0);
    }

    return {
        SYNC_VERSION: SYNC_VERSION,
        LEVEL_IDS: LEVEL_IDS,
        DAILY_QUESTION_COUNT: DAILY_QUESTION_COUNT,
        STREAK_ACTIVE_DAYS_LIMIT: STREAK_ACTIVE_DAYS_LIMIT,
        defaultSettings: defaultSettings,
        normalizeTimestamp: normalizeTimestamp,
        getDailyPercent: getDailyPercent,
        normalizeDailyCompact: normalizeDailyCompact,
        normalizeDailyChallenge: normalizeDailyChallenge,
        migrateLegacyDailyChallenge: migrateLegacyDailyChallenge,
        normalizeProgressData: normalizeProgressData,
        mergeProgressData: mergeProgressData,
        buildLocalDailyRecord: buildLocalDailyRecord,
        getDailyThemeId: getDailyThemeId,
        getDailyXpTotal: getDailyXpTotal
    };
})();

if (typeof module !== "undefined" && module.exports) {
    module.exports = NihongoSyncCore;
}
