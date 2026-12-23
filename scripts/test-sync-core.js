"use strict";

const assert = require("assert");
const core = require("../sync-core.js");

let passed = 0;
const failures = [];

function test(name, fn) {
    try {
        fn();
        passed++;
        console.log(`PASS ${name}`);
    } catch (error) {
        failures.push({ name, error });
        console.log(`FAIL ${name} — ${error.message}`);
    }
}

function plain(value) {
    return JSON.parse(JSON.stringify(value));
}

function level(overrides = {}) {
    return {
        resetAt: null,
        readMateri: [],
        bestScores: {},
        lastMateri: null,
        lastMateriAt: null,
        dailyChallenge: { history: {}, legacyXp: 0 },
        ...overrides
    };
}

function snapshot(overrides = {}) {
    return {
        v: 1,
        levels: {
            n5: level(),
            n4: level()
        },
        streak: {
            resetAt: null,
            current: 0,
            longest: 0,
            lastActiveDate: null,
            activeDays: []
        },
        settings: core.defaultSettings(),
        settingsAt: null,
        ...overrides
    };
}

function daily(bestScore, xpEarned, attempts, total = 25) {
    return { bestScore, total, xpEarned, attempts };
}

test("merge idempoten: merge dua kali hasilnya sama", () => {
    const local = snapshot({
        levels: {
            n5: level({
                readMateri: ["kana", 1, 2],
                bestScores: { "grammar-1": { score: 8, total: 10 }, "kanji-1": { score: 10, total: 10 } },
                lastMateri: 2,
                lastMateriAt: "2026-12-21T10:00:00.000Z",
                dailyChallenge: {
                    history: { "2026-12-21": daily(20, 500, 2) },
                    legacyXp: 100
                }
            }),
            n4: level({ readMateri: [26], lastMateri: 26, lastMateriAt: "2026-12-20T10:00:00.000Z" })
        },
        streak: {
            resetAt: null,
            current: 3,
            longest: 7,
            lastActiveDate: "2026-12-21",
            activeDays: ["2026-12-20", "2026-12-21"]
        },
        settings: { sound: false, furigana: true, theme: "dark", materiLayout: "bunpou" },
        settingsAt: "2026-12-21T10:00:00.000Z"
    });
    const cloud = snapshot({
        levels: {
            n5: level({
                readMateri: [2, 3],
                bestScores: { "grammar-1": { score: 9, total: 10 }, "kanji-2": { score: 8, total: 10 } },
                lastMateri: 3,
                lastMateriAt: "2026-12-22T10:00:00.000Z",
                dailyChallenge: {
                    history: { "2026-12-21": daily(22, 500, 1), "2026-12-22": daily(23, 500, 1) },
                    legacyXp: 50
                }
            }),
            n4: level({ readMateri: [27] })
        },
        streak: {
            resetAt: null,
            current: 4,
            longest: 6,
            lastActiveDate: "2026-12-22",
            activeDays: ["2026-12-21", "2026-12-22"]
        },
        settings: { sound: true, furigana: false, theme: "light", materiLayout: "kosakata" },
        settingsAt: "2026-12-20T10:00:00.000Z"
    });

    const first = core.mergeProgressData(local, cloud);
    const second = core.mergeProgressData(first, cloud);
    const third = core.mergeProgressData(local, first);
    assert.deepStrictEqual(second, first);
    assert.deepStrictEqual(third, first);
    assert.deepStrictEqual(core.mergeProgressData(first, first), first);

    assert.deepStrictEqual(first.levels.n5.readMateri, ["1", "2", "3", "kana"]);
    assert.deepStrictEqual(first.levels.n5.bestScores["grammar-1"], { score: 9, total: 10 });
    assert.deepStrictEqual(first.levels.n5.bestScores["kanji-1"], { score: 10, total: 10 });
    assert.deepStrictEqual(first.levels.n5.bestScores["kanji-2"], { score: 8, total: 10 });
    assert.strictEqual(first.levels.n5.lastMateri, 3);
    assert.strictEqual(first.levels.n5.lastMateriAt, "2026-12-22T10:00:00.000Z");
    assert.strictEqual(first.levels.n5.dailyChallenge.legacyXp, 100);
    assert.deepStrictEqual(first.levels.n5.dailyChallenge.history["2026-12-21"], daily(22, 500, 2));
    assert.deepStrictEqual(first.levels.n5.dailyChallenge.history["2026-12-22"], daily(23, 500, 1));
    assert.deepStrictEqual(first.levels.n4.readMateri, ["26", "27"]);
    assert.strictEqual(first.streak.current, 4);
    assert.strictEqual(first.streak.longest, 7);
    assert.deepStrictEqual(first.streak.activeDays, ["2026-12-20", "2026-12-21", "2026-12-22"]);
    assert.deepStrictEqual(first.settings, local.settings);
    assert.strictEqual(first.settingsAt, local.settingsAt);
});

test("reset di A lalu sync dari B yang datanya lama: reset menang, N4 tetap merge", () => {
    const resetAt = "2026-12-23T09:00:00.000Z";
    const deviceA = snapshot({
        levels: {
            n5: level({ resetAt: resetAt }),
            n4: level({ readMateri: [26, 27], lastMateri: 27, lastMateriAt: "2026-12-23T08:00:00.000Z" })
        },
        streak: { resetAt: resetAt, current: 0, longest: 0, lastActiveDate: null, activeDays: [] }
    });
    const deviceB = snapshot({
        levels: {
            n5: level({
                readMateri: ["kana", "1", "2", "3"],
                bestScores: { "grammar-1": { score: 10, total: 10 } },
                lastMateri: 3,
                lastMateriAt: "2026-12-22T08:00:00.000Z",
                dailyChallenge: { history: { "2026-12-22": daily(25, 800, 1) }, legacyXp: 500 }
            }),
            n4: level({ readMateri: [28], lastMateri: 28, lastMateriAt: "2026-12-22T08:00:00.000Z" })
        },
        streak: {
            resetAt: null,
            current: 8,
            longest: 8,
            lastActiveDate: "2026-12-22",
            activeDays: ["2026-12-21", "2026-12-22"]
        }
    });

    for (const merged of [core.mergeProgressData(deviceB, deviceA), core.mergeProgressData(deviceA, deviceB)]) {
        assert.strictEqual(merged.levels.n5.resetAt, resetAt);
        assert.deepStrictEqual(merged.levels.n5.readMateri, []);
        assert.deepStrictEqual(merged.levels.n5.bestScores, {});
        assert.strictEqual(merged.levels.n5.lastMateri, null);
        assert.deepStrictEqual(merged.levels.n5.dailyChallenge, { history: {}, legacyXp: 0 });
        assert.deepStrictEqual(merged.levels.n4.readMateri, ["26", "27", "28"]);
        assert.strictEqual(merged.levels.n4.lastMateri, 27);
        assert.strictEqual(merged.streak.resetAt, resetAt);
        assert.strictEqual(merged.streak.current, 0);
        assert.strictEqual(merged.streak.longest, 0);
        assert.deepStrictEqual(merged.streak.activeDays, []);
    }
});

test("dua perangkat main di tanggal sama: record lebih baik menang, xp & attempts max", () => {
    const local = snapshot({
        levels: {
            n5: level({
                dailyChallenge: {
                    history: {
                        "2026-12-23": daily(20, 500, 1),
                        "2026-12-22": daily(18, 0, 1)
                    },
                    legacyXp: 200
                }
            })
        }
    });
    const cloud = snapshot({
        levels: {
            n5: level({
                dailyChallenge: {
                    history: {
                        "2026-12-23": daily(23, 800, 3),
                        "2026-12-21": daily(25, 800, 2)
                    },
                    legacyXp: 100
                }
            })
        }
    });

    const merged = core.mergeProgressData(local, cloud);
    const history = merged.levels.n5.dailyChallenge.history;
    assert.deepStrictEqual(Object.keys(history), ["2026-12-21", "2026-12-22", "2026-12-23"]);
    assert.deepStrictEqual(history["2026-12-23"], daily(23, 800, 3));
    assert.strictEqual(merged.levels.n5.dailyChallenge.legacyXp, 200);
    assert.strictEqual(core.getDailyXpTotal(merged.levels.n5.dailyChallenge), 200 + 800 + 0 + 800);
    assert.strictEqual(core.mergeProgressData(merged, cloud).levels.n5.dailyChallenge.history["2026-12-23"].xpEarned, 800);
});

test("tanggal sama dengan persen sama: bestScore lebih tinggi dipakai; xp tetap max", () => {
    const local = snapshot({
        levels: {
            n5: level({ dailyChallenge: { history: { "2026-12-23": daily(10, 500, 1, 20) }, legacyXp: 0 } })
        }
    });
    const cloud = snapshot({
        levels: {
            n5: level({ dailyChallenge: { history: { "2026-12-23": daily(20, 0, 2, 40) }, legacyXp: 0 } })
        }
    });
    const merged = core.mergeProgressData(local, cloud);
    assert.deepStrictEqual(merged.levels.n5.dailyChallenge.history["2026-12-23"], {
        bestScore: 20,
        total: 40,
        xpEarned: 500,
        attempts: 2
    });
});

test("ubah settings saat offline: settingsAt lokal lebih baru menang", () => {
    const local = snapshot({
        settings: { sound: false, furigana: false, theme: "dark", materiLayout: "bunpou" },
        settingsAt: "2026-12-23T11:00:00.000Z"
    });
    const cloud = snapshot({
        settings: { sound: true, furigana: true, theme: "light", materiLayout: "gabungan" },
        settingsAt: "2026-12-23T09:00:00.000Z"
    });
    const merged = core.mergeProgressData(local, cloud);
    assert.deepStrictEqual(merged.settings, local.settings);
    assert.strictEqual(merged.settingsAt, local.settingsAt);
    assert.deepStrictEqual(core.mergeProgressData(merged, cloud), merged);
});

test("settingsAt cloud lebih baru menang; seri memakai cloud jika ada", () => {
    const local = snapshot({
        settings: { sound: false, furigana: false, theme: "dark", materiLayout: "bunpou" },
        settingsAt: "2026-12-23T08:00:00.000Z"
    });
    const cloud = snapshot({
        settings: { sound: true, furigana: false, theme: "dark", materiLayout: "kosakata" },
        settingsAt: "2026-12-23T09:00:00.000Z"
    });
    assert.deepStrictEqual(core.mergeProgressData(local, cloud).settings, cloud.settings);

    const cloudTie = snapshot({ settings: cloud.settings, settingsAt: local.settingsAt });
    const tied = core.mergeProgressData(local, cloudTie);
    assert.deepStrictEqual(tied.settings, cloudTie.settings);
});

test("data lama sebelum migrasi: riwayat harian & total XP tetap utuh", () => {
    const migrated = core.migrateLegacyDailyChallenge({
        date: "2026-12-22",
        theme: "mixed",
        bestScore: 20,
        total: 25,
        percent: 80,
        passed: true,
        perfect: false,
        xpEarned: 500,
        attempts: 2
    }, 1300);
    assert.strictEqual(core.getDailyXpTotal(migrated), 1300);
    assert.deepStrictEqual(migrated.history["2026-12-22"], daily(20, 500, 2));
    assert.strictEqual(migrated.legacyXp, 800);

    const legacySnapshot = {
        v: 1,
        levels: {
            n5: {
                readMateri: ["kana", "1"],
                bestScores: { "grammar-1": { score: 8, total: 10 } },
                lastMateri: 1,
                dailyChallenge: migrated
            },
            n4: { readMateri: [26] }
        },
        streak: { current: 2, longest: 5, lastActiveDate: "2026-12-22", activeDays: ["2026-12-22"] },
        settings: { sound: false, theme: "dark" }
    };
    const normalized = core.normalizeProgressData(legacySnapshot);
    assert.strictEqual(normalized.levels.n5.resetAt, null);
    assert.strictEqual(normalized.levels.n5.lastMateriAt, null);
    assert.strictEqual(normalized.levels.n5.lastMateri, 1);
    assert.strictEqual(normalized.settingsAt, null);
    assert.strictEqual(normalized.settings.sound, false);
    assert.strictEqual(normalized.settings.furigana, true);
    assert.strictEqual(normalized.settings.materiLayout, "gabungan");
    assert.strictEqual(core.getDailyXpTotal(normalized.levels.n5.dailyChallenge), 1300);

    const cloud = snapshot({
        levels: {
            n5: level({ readMateri: [2], bestScores: { "grammar-1": { score: 9, total: 10 } } })
        }
    });
    const merged = core.mergeProgressData(legacySnapshot, cloud);
    assert.deepStrictEqual(merged.levels.n5.readMateri, ["1", "2", "kana"]);
    assert.deepStrictEqual(merged.levels.n5.bestScores["grammar-1"], { score: 9, total: 10 });
    assert.strictEqual(core.getDailyXpTotal(merged.levels.n5.dailyChallenge), 1300);
});

test("lastMateriAt null dianggap paling lama; jika keduanya null pakai lokal", () => {
    const local = snapshot({
        levels: { n5: level({ lastMateri: 2, lastMateriAt: null }) }
    });
    const cloud = snapshot({
        levels: { n5: level({ lastMateri: 9, lastMateriAt: "2026-12-23T09:00:00.000Z" }) }
    });
    assert.strictEqual(core.mergeProgressData(local, cloud).levels.n5.lastMateri, 9);

    const cloudNoTime = snapshot({
        levels: { n5: level({ lastMateri: 9, lastMateriAt: null }) }
    });
    assert.strictEqual(core.mergeProgressData(local, cloudNoTime).levels.n5.lastMateri, 2);
    assert.strictEqual(core.mergeProgressData(local, cloudNoTime).levels.n5.lastMateriAt, null);
});

test("streak: tanggal terbaru menang; tanggal sama ambil current lebih besar; activeDays dipotong 60", () => {
    const days = Array.from({ length: 70 }, (_, index) => {
        const date = new Date(2026, 9, 1 + index);
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    });
    const local = snapshot({
        streak: {
            resetAt: null,
            current: 4,
            longest: 9,
            lastActiveDate: "2026-12-22",
            activeDays: days.slice(0, 40)
        }
    });
    const cloud = snapshot({
        streak: {
            resetAt: null,
            current: 3,
            longest: 12,
            lastActiveDate: "2026-12-23",
            activeDays: days.slice(30)
        }
    });
    const merged = core.mergeProgressData(local, cloud);
    assert.strictEqual(merged.streak.current, 3);
    assert.strictEqual(merged.streak.lastActiveDate, "2026-12-23");
    assert.strictEqual(merged.streak.longest, 12);
    assert.strictEqual(merged.streak.activeDays.length, 60);
    assert.deepStrictEqual(merged.streak.activeDays, days.slice(10));

    const sameDay = core.mergeProgressData(
        snapshot({ streak: { current: 5, longest: 5, lastActiveDate: "2026-12-23", activeDays: [] } }),
        snapshot({ streak: { current: 7, longest: 7, lastActiveDate: "2026-12-23", activeDays: [] } })
    );
    assert.strictEqual(sameDay.streak.current, 7);
    assert.strictEqual(sameDay.streak.longest, 7);
});

test("best score per kuis: rasio lebih tinggi menang, seri pilih jawaban benar lebih tinggi", () => {
    const local = snapshot({
        levels: { n5: level({ bestScores: { "grammar-1": { score: 8, total: 10 } } }) }
    });
    const cloud = snapshot({
        levels: { n5: level({ bestScores: { "grammar-1": { score: 9, total: 10 } } }) }
    });
    assert.deepStrictEqual(core.mergeProgressData(local, cloud).levels.n5.bestScores["grammar-1"], { score: 9, total: 10 });

    const halfLocal = snapshot({
        levels: { n5: level({ bestScores: { "grammar-2": { score: 5, total: 10 } } }) }
    });
    const halfCloud = snapshot({
        levels: { n5: level({ bestScores: { "grammar-2": { score: 10, total: 20 } } }) }
    });
    assert.deepStrictEqual(core.mergeProgressData(halfLocal, halfCloud).levels.n5.bestScores["grammar-2"], { score: 10, total: 20 });
});

test("record harian cloud ringkas & rehidrasi lokal menghitung field turunan", () => {
    const merged = core.mergeProgressData(
        snapshot({ levels: { n5: level({ dailyChallenge: { history: { "2026-12-23": daily(20, 500, 2) }, legacyXp: 0 } }) } }),
        snapshot()
    );
    const compact = merged.levels.n5.dailyChallenge.history["2026-12-23"];
    assert.deepStrictEqual(Object.keys(compact).sort(), ["attempts", "bestScore", "total", "xpEarned"]);
    const localRecord = core.buildLocalDailyRecord("n5", "2026-12-23", compact);
    assert.strictEqual(localRecord.date, "2026-12-23");
    assert.strictEqual(localRecord.percent, 80);
    assert.strictEqual(localRecord.passed, true);
    assert.strictEqual(localRecord.perfect, false);
    assert.strictEqual(typeof localRecord.theme, "string");
    assert.strictEqual(localRecord.xpEarned, 500);
});

test("normalisasi membuang key tidak valid tanpa mengubah input", () => {
    const raw = snapshot({
        levels: {
            n5: level({
                readMateri: ["kana", 0, 26, 2, "2", "x"],
                bestScores: {
                    "kana-hiragana": { score: 99, total: 10 },
                    "grammar-25": { score: 7, total: 10 },
                    "grammar-26": { score: 7, total: 10 },
                    "kanji-1": { score: 1, total: 0 }
                }
            }),
            n4: level({ readMateri: ["kana", 26, 50], bestScores: { "kana-hiragana": { score: 10, total: 10 } } })
        }
    });
    const before = plain(raw);
    const normalized = core.normalizeProgressData(raw);
    assert.deepStrictEqual(raw, before);
    assert.deepStrictEqual(normalized.levels.n5.readMateri, ["2", "kana"]);
    assert.deepStrictEqual(normalized.levels.n5.bestScores, {
        "grammar-25": { score: 7, total: 10 },
        "kana-hiragana": { score: 10, total: 10 }
    });
    assert.deepStrictEqual(normalized.levels.n4.readMateri, ["26", "50"]);
    assert.deepStrictEqual(normalized.levels.n4.bestScores, {});
});

console.log(`\nRINGKASAN TES MERGE: ${passed} lulus, ${failures.length} gagal`);
if (failures.length) {
    failures.forEach(item => {
        console.error(`\n${item.name}`);
        console.error(item.error && item.error.stack ? item.error.stack : item.error);
    });
    process.exit(1);
}
