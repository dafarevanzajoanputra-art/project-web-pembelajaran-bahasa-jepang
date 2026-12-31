"use strict";

/* ============================================================
   SINKRONISASI PROGRES KE SUPABASE (TAHAP 3)
   - Berjalan hanya saat pengguna login. Mode tamu tidak pernah
     memanggil Supabase dari modul ini.
   - Data lokal tetap sumber kerja; cloud disimpan sebagai snapshot
     JSON berversi dan digabung murni lewat NihongoSyncCore.
   ============================================================ */

(() => {
    const LAST_USER_KEY = "nn_last_user_id";
    const ADOPT_RESET_KEY = "nn_adopt_reset";
    const SYNC_DEBOUNCE_MS = 3000;
    const CONFLICT_RETRIES = 3;
    const RETRY_BASE_MS = 4000;
    const RETRY_MAX_MS = 60000;
    const SYNC_STATUS_TEXT = {
        synced: "Tersinkron",
        saving: "Menyimpan...",
        error: "Gagal menyimpan (akan dicoba lagi)",
        offline: "Offline"
    };

    const state = {
        active: false,
        userId: null,
        client: null,
        generation: 0,
        loaded: false,
        starting: false,
        startPromise: null,
        saving: false,
        savingPromise: null,
        awaitingChoice: false,
        sharedChoiceOpen: false,
        pendingUser: null,
        hasRow: false,
        baseUpdatedAt: null,
        revision: 0,
        savedRevision: 0,
        pendingUpload: false,
        status: "idle",
        debounceTimer: null,
        retryTimer: null,
        retryDelay: RETRY_BASE_MS,
        flushRequested: false,
        listenersBound: false
    };

    /* ---------- Utilitas status & lingkungan ---------- */

    function isOnline() {
        return typeof navigator === "undefined" || navigator.onLine !== false;
    }

    function renderSyncStatus() {
        if (typeof document === "undefined") return;
        const box = document.getElementById("sync-status");
        const alert = state.active && (state.status === "error" || state.status === "offline");
        if (typeof setMenuSyncAlert === "function") setMenuSyncAlert(alert, state.status);
        if (!box) return;
        if (!state.active || state.status === "idle") {
            box.classList.add("hidden");
            return;
        }
        const label = SYNC_STATUS_TEXT[state.status] || SYNC_STATUS_TEXT.synced;
        box.classList.remove("hidden");
        box.dataset.state = state.status;
        const textEl = document.getElementById("sync-status-text");
        if (textEl) textEl.textContent = label;
        box.setAttribute("aria-label", `Status sinkronisasi: ${label}`);
        box.setAttribute("title", label);
    }

    function setStatus(status) {
        state.status = status;
        renderSyncStatus();
    }

    function isCurrent(generation) {
        return state.active && state.generation === generation;
    }

    function clearTimer(kind) {
        const key = kind === "debounce" ? "debounceTimer" : "retryTimer";
        if (state[key] !== null) {
            window.clearTimeout(state[key]);
            state[key] = null;
        }
    }

    function isExpiredSession(error) {
        if (!error) return false;
        if (typeof isSessionExpiredError === "function") return isSessionExpiredError(error);
        const code = String(error.code || "");
        const message = String(error.message || error.msg || "").toLowerCase();
        const status = Number(error.status || 0);
        return code === "PGRST301" || code === "PGRST303" || status === 401
            || /jwt|token.*(expired|invalid)|session.*(missing|expired)|invalid.*refresh/.test(message);
    }

    function isNetworkFailure(error) {
        if (!error) return false;
        if (typeof isNetworkError === "function") return isNetworkError(error);
        const message = String(error.message || "").toLowerCase();
        return error.name === "AuthRetryableFetchError"
            || /failed to fetch|fetch failed|networkerror|network request failed|load failed/.test(message);
    }

    function isDuplicateKeyError(error) {
        if (!error) return false;
        const code = String(error.code || "");
        const message = String(error.message || "").toLowerCase();
        return code === "23505" || /duplicate key|unique constraint/.test(message);
    }

    /* ---------- Snapshot lokal <-> localStorage ---------- */

    function readLocalSnapshot() {
        const globalMeta = getGlobalSyncMeta();
        const streak = getStreakData();
        const raw = {
            v: NihongoSyncCore.SYNC_VERSION,
            levels: {},
            streak: {
                resetAt: globalMeta.streakResetAt,
                current: streak.current,
                longest: streak.longest,
                lastActiveDate: streak.lastActiveDate,
                activeDays: streak.activeDays,
                frozenDays: streak.frozenDays
            },
            settings: getSettings(),
            settingsAt: globalMeta.settingsAt
        };

        LEVEL_IDS.forEach(level => {
            const config = LEVEL_CONFIG[level];
            const meta = getLevelSyncMeta(level);
            const rawRead = storageRead(config.keys.read, []);
            const rawBest = storageRead(config.keys.best, {});
            raw.levels[level] = {
                resetAt: meta.resetAt,
                readMateri: Array.isArray(rawRead) ? rawRead : [],
                bestScores: rawBest && typeof rawBest === "object" && !Array.isArray(rawBest) ? rawBest : {},
                lastMateri: storageRead(config.keys.last, null),
                lastMateriAt: meta.lastMateriAt,
                dailyChallenge: getLocalDailyChallenge(level)
            };
        });

        return NihongoSyncCore.normalizeProgressData(raw);
    }

    function hasLearningData(snapshot) {
        const hasLevelData = LEVEL_IDS.some(level => {
            const item = snapshot.levels[level];
            return item.readMateri.length > 0
                || Object.keys(item.bestScores).length > 0
                || item.lastMateri !== null
                || Object.keys(item.dailyChallenge.history).length > 0
                || item.dailyChallenge.legacyXp > 0;
        });
        const streak = snapshot.streak;
        return hasLevelData
            || streak.current > 0
            || streak.longest > 0
            || streak.lastActiveDate !== null
            || streak.activeDays.length > 0
            || streak.frozenDays.length > 0;
    }

    function refreshUiAfterSnapshot(settings) {
        if (typeof syncTheme === "function") syncTheme();
        if (typeof syncSoundButtons === "function") syncSoundButtons();
        if (typeof syncFuriganaButtons === "function") syncFuriganaButtons();
        if (typeof applyMateriLayout === "function") applyMateriLayout(settings.materiLayout);
        if (typeof renderMain === "function") renderMain();
        if (typeof renderAuthProfileStats === "function") renderAuthProfileStats();
        if (typeof renderStreak === "function") renderStreak();
    }

    function writeLocalSnapshot(raw) {
        const snapshot = NihongoSyncCore.normalizeProgressData(raw);
        const settings = snapshot.settings || NihongoSyncCore.defaultSettings();
        const today = typeof getTodayKey === "function" ? getTodayKey() : "";

        LEVEL_IDS.forEach(level => {
            const config = LEVEL_CONFIG[level];
            const item = snapshot.levels[level];
            const daily = item.dailyChallenge;
            const history = daily.history;
            const historyDates = Object.keys(history);
            const hasDaily = historyDates.length > 0 || daily.legacyXp > 0;

            if (item.readMateri.length) storageWrite(config.keys.read, item.readMateri.slice());
            else storageRemove(config.keys.read);

            const scoreKeys = Object.keys(item.bestScores);
            if (scoreKeys.length) {
                const scores = {};
                scoreKeys.forEach(key => {
                    scores[key] = { score: item.bestScores[key].score, total: item.bestScores[key].total };
                });
                storageWrite(config.keys.best, scores);
            } else {
                storageRemove(config.keys.best);
            }

            if (item.lastMateri !== null) storageWrite(config.keys.last, item.lastMateri);
            else storageRemove(config.keys.last);

            if (hasDaily) {
                const compactHistory = {};
                historyDates.forEach(date => {
                    const record = history[date];
                    compactHistory[date] = {
                        bestScore: record.bestScore,
                        total: record.total,
                        xpEarned: record.xpEarned,
                        attempts: record.attempts
                    };
                });
                storageWrite(config.keys.history, {
                    history: compactHistory,
                    legacyXp: daily.legacyXp
                });
            } else {
                storageRemove(config.keys.history);
            }

            const totalXp = NihongoSyncCore.getDailyXpTotal(daily);
            if (totalXp > 0) storageWrite(`${config.keys.daily}-total`, totalXp);
            else storageRemove(`${config.keys.daily}-total`);

            const todayRecord = today && history[today]
                ? NihongoSyncCore.buildLocalDailyRecord(level, today, history[today])
                : null;
            if (todayRecord) storageWrite(config.keys.daily, todayRecord);
            else storageRemove(config.keys.daily);

            saveLevelSyncMeta(level, {
                resetAt: item.resetAt,
                lastMateriAt: item.lastMateriAt
            });
        });

        const streak = snapshot.streak;
        const hasStreak = streak.current > 0
            || streak.longest > 0
            || streak.lastActiveDate !== null
            || streak.activeDays.length > 0
            || streak.frozenDays.length > 0;
        if (hasStreak) {
            storageWrite(STREAK_KEY, {
                current: streak.current,
                longest: streak.longest,
                lastActiveDate: streak.lastActiveDate,
                activeDays: streak.activeDays.slice(),
                frozenDays: streak.frozenDays.slice()
            });
        } else {
            storageRemove(STREAK_KEY);
        }

        saveGlobalSyncMeta({
            settingsAt: snapshot.settingsAt,
            streakResetAt: streak.resetAt
        });
        storageWrite(SETTINGS_KEY, settings);
        refreshUiAfterSnapshot(settings);
    }

    /* ---------- Akses cloud ---------- */

    async function fetchCloudRow(client, userId) {
        const result = await client
            .from("user_progress")
            .select("data, updated_at")
            .eq("user_id", userId)
            .maybeSingle();
        if (result.error) throw result.error;
        if (!result.data) return null;
        return {
            data: result.data.data,
            updatedAt: result.data.updated_at || null
        };
    }

    function stopSession() {
        state.generation++;
        clearTimer("debounce");
        clearTimer("retryTimer");
        state.active = false;
        state.userId = null;
        state.client = null;
        state.loaded = false;
        state.starting = false;
        state.startPromise = null;
        state.saving = false;
        state.savingPromise = null;
        state.awaitingChoice = false;
        state.pendingUser = null;
        state.hasRow = false;
        state.baseUpdatedAt = null;
        state.revision = 0;
        state.savedRevision = 0;
        state.pendingUpload = false;
        state.retryDelay = RETRY_BASE_MS;
        state.flushRequested = false;
        if (state.sharedChoiceOpen) {
            state.sharedChoiceOpen = false;
            if (typeof closeModal === "function") closeModal(true);
        }
        setStatus("idle");
    }

    function handleAuthSignedOut() {
        stopSession();
    }

    function refreshLocalUiOnly() {
        if (typeof renderMain === "function") renderMain();
        if (typeof renderAuthProfileStats === "function") renderAuthProfileStats();
        if (typeof renderStreak === "function") renderStreak();
    }

    /* ---------- Retry & backoff ---------- */

    function scheduleRetry(generation) {
        if (!isCurrent(generation) || !state.active) return;
        if (!isOnline()) {
            clearTimer("retryTimer");
            setStatus("offline");
            return;
        }
        clearTimer("retryTimer");
        const delay = state.retryDelay;
        state.retryDelay = Math.min(RETRY_MAX_MS, state.retryDelay * 2);
        state.retryTimer = window.setTimeout(() => {
            state.retryTimer = null;
            if (!isCurrent(generation)) return;
            if (!isOnline()) {
                setStatus("offline");
                return;
            }
            if (!state.loaded) {
                beginInitialSync(generation);
            } else if (state.pendingUpload || state.revision > state.savedRevision) {
                flushSave();
            } else if (!state.saving) {
                setStatus("synced");
            }
        }, delay);
    }

    function handleSyncError(error, generation) {
        if (!isCurrent(generation)) return;
        state.flushRequested = false;
        if (isExpiredSession(error)) {
            stopSession();
            if (typeof handleExpiredAuthSession === "function") handleExpiredAuthSession();
            return;
        }
        if (!isOnline()) {
            clearTimer("retryTimer");
            setStatus("offline");
            return;
        }
        setStatus("error");
        if (isNetworkFailure(error) || !isOnline()) {
            // Tetap jadwalkan ulang dengan backoff; data lokal tidak disentuh.
        }
        scheduleRetry(generation);
    }

    /* ---------- Simpan bertahap & resolusi konflik ---------- */

    async function saveLoop(generation) {
        let conflicts = 0;

        while (isCurrent(generation)) {
            if (!isOnline()) {
                const offlineError = new Error("Perangkat sedang offline.");
                offlineError.name = "OfflineError";
                throw offlineError;
            }

            const snapshot = readLocalSnapshot();
            const capturedRevision = state.revision;
            const client = state.client;
            const userId = state.userId;

            if (state.hasRow && state.baseUpdatedAt) {
                const result = await client
                    .from("user_progress")
                    .update({ data: snapshot })
                    .eq("user_id", userId)
                    .eq("updated_at", state.baseUpdatedAt)
                    .select("updated_at")
                    .maybeSingle();

                if (!isCurrent(generation)) return { cancelled: true };
                if (result.error) throw result.error;

                if (result.data && result.data.updated_at) {
                    state.hasRow = true;
                    state.baseUpdatedAt = result.data.updated_at;
                    return { capturedRevision: capturedRevision };
                }

                if (conflicts >= CONFLICT_RETRIES) {
                    throw { code: "SYNC_CONFLICT", message: "Data cloud terus berubah saat sinkronisasi." };
                }
                conflicts++;
                const cloudRow = await fetchCloudRow(client, userId);
                if (!isCurrent(generation)) return { cancelled: true };
                if (!cloudRow) {
                    state.hasRow = false;
                    state.baseUpdatedAt = null;
                    continue;
                }
                const merged = NihongoSyncCore.mergeProgressData(readLocalSnapshot(), cloudRow.data);
                writeLocalSnapshot(merged);
                state.hasRow = true;
                state.baseUpdatedAt = cloudRow.updatedAt;
                continue;
            }

            const insertResult = await client
                .from("user_progress")
                .insert({ user_id: userId, data: snapshot })
                .select("updated_at")
                .maybeSingle();

            if (!isCurrent(generation)) return { cancelled: true };
            if (!insertResult.error && insertResult.data) {
                state.hasRow = true;
                state.baseUpdatedAt = insertResult.data.updated_at || null;
                return { capturedRevision: capturedRevision };
            }

            if (!insertResult.error && !insertResult.data) {
                throw new Error("Insert progres tidak mengembalikan updated_at.");
            }

            if (isDuplicateKeyError(insertResult.error)) {
                if (conflicts >= CONFLICT_RETRIES) throw insertResult.error;
                conflicts++;
                const cloudRow = await fetchCloudRow(client, userId);
                if (!isCurrent(generation)) return { cancelled: true };
                if (!cloudRow) continue;
                const merged = NihongoSyncCore.mergeProgressData(readLocalSnapshot(), cloudRow.data);
                writeLocalSnapshot(merged);
                state.hasRow = true;
                state.baseUpdatedAt = cloudRow.updatedAt;
                continue;
            }

            throw insertResult.error;
        }

        return { cancelled: true };
    }

    function flushSave() {
        if (!state.active || state.awaitingChoice) return Promise.resolve({ cancelled: true });
        clearTimer("debounce");
        if (!state.loaded) return Promise.resolve({ cancelled: true });
        if (!isOnline()) {
            setStatus("offline");
            return Promise.resolve({ offline: true });
        }
        if (state.saving) {
            state.flushRequested = true;
            return state.savingPromise || Promise.resolve({ queued: true });
        }
        if (!state.pendingUpload && state.revision <= state.savedRevision) {
            setStatus("synced");
            return Promise.resolve({ clean: true });
        }

        const generation = state.generation;
        state.saving = true;
        state.flushRequested = false;
        clearTimer("retryTimer");
        setStatus("saving");

        const run = (async () => {
            try {
                const result = await saveLoop(generation);
                if (!isCurrent(generation) || result.cancelled) return result;
                state.savedRevision = result.capturedRevision;
                state.retryDelay = RETRY_BASE_MS;
                if (state.revision <= result.capturedRevision) {
                    state.pendingUpload = false;
                    state.flushRequested = false;
                    setStatus("synced");
                } else {
                    state.pendingUpload = true;
                }
                return result;
            } catch (error) {
                if (isCurrent(generation)) handleSyncError(error, generation);
                return { error: error };
            } finally {
                if (isCurrent(generation)) {
                    state.saving = false;
                    state.savingPromise = null;
                    const stillPending = state.pendingUpload || state.revision > state.savedRevision;
                    if (stillPending && state.active && state.loaded) {
                        if (!isOnline()) {
                            setStatus("offline");
                        } else if (state.retryTimer !== null) {
                            // Backoff sudah dijadwalkan oleh handleSyncError.
                        } else if (state.flushRequested) {
                            state.flushRequested = false;
                            window.setTimeout(() => {
                                if (isCurrent(generation)) flushSave();
                            }, 0);
                        } else if (state.status !== "error") {
                            scheduleDebouncedSync();
                        }
                    } else if (!stillPending && state.status === "saving") {
                        setStatus("synced");
                    }
                }
            }
        })();

        state.savingPromise = run;
        return run;
    }

    /* ---------- Sinkronisasi awal & resolusi konflik saat login ---------- */

    async function runInitialSync(generation) {
        state.starting = true;
        setStatus(isOnline() ? "saving" : "offline");
        if (!isOnline()) {
            state.starting = false;
            return;
        }

        const client = state.client;
        const userId = state.userId;

        try {
            const row = await fetchCloudRow(client, userId);
            if (!isCurrent(generation)) return;

            let needsUpload = false;
            if (row) {
                const cloud = NihongoSyncCore.normalizeProgressData(row.data);
                const local = readLocalSnapshot();
                // Data tamu yang belum pernah tersinkron tidak boleh dianggap usang.
                if (storageRead(ADOPT_RESET_KEY, false)) {
                    LEVEL_IDS.forEach(level => {
                        local.levels[level].resetAt = cloud.levels[level].resetAt;
                    });
                    local.streak.resetAt = cloud.streak.resetAt;
                }
                const merged = NihongoSyncCore.mergeProgressData(local, cloud);
                writeLocalSnapshot(merged);
                storageRemove(ADOPT_RESET_KEY);
                state.hasRow = true;
                state.baseUpdatedAt = row.updatedAt;
                needsUpload = JSON.stringify(merged) !== JSON.stringify(cloud);
                if (!needsUpload) {
                    state.savedRevision = state.revision;
                    state.pendingUpload = false;
                }
            } else {
                storageRemove(ADOPT_RESET_KEY);
                state.hasRow = false;
                state.baseUpdatedAt = null;
                needsUpload = true;
            }

            state.loaded = true;
            state.starting = false;

            if (needsUpload) {
                state.pendingUpload = true;
                if (!isOnline()) {
                    setStatus("offline");
                    return;
                }
                await flushSave();
            } else {
                state.savedRevision = state.revision;
                state.pendingUpload = false;
                state.retryDelay = RETRY_BASE_MS;
                clearTimer("retryTimer");
                setStatus("synced");
            }
        } catch (error) {
            if (!isCurrent(generation)) return;
            state.starting = false;
            handleSyncError(error, generation);
        } finally {
            if (isCurrent(generation)) state.starting = false;
        }
    }

    function beginInitialSync(generation) {
        if (!isCurrent(generation)) return Promise.resolve();
        if (state.starting) return state.startPromise || Promise.resolve();
        const promise = runInitialSync(generation);
        state.startPromise = promise;
        return promise;
    }

    function startSessionForUser(user, client) {
        stopSession();
        state.active = true;
        state.userId = user.id;
        state.client = client;
        state.awaitingChoice = false;
        state.pendingUser = null;
        state.loaded = false;
        state.revision = 0;
        state.savedRevision = 0;
        state.pendingUpload = false;
        state.retryDelay = RETRY_BASE_MS;
        state.hasRow = false;
        state.baseUpdatedAt = null;
        const generation = state.generation;
        setStatus(isOnline() ? "saving" : "offline");
        beginInitialSync(generation);
    }

    /* ---------- Perangkat bersama ---------- */

    function authStillMatches(pending) {
        if (!pending) return false;
        if (typeof authState === "undefined" || !authState.session || !authState.session.user) return false;
        return authState.session.user.id === pending.id && authState.client === pending.client;
    }

    function resolveSharedDeviceChoice(mode) {
        const pending = state.pendingUser;
        if (!pending) return;
        state.sharedChoiceOpen = false;
        state.awaitingChoice = false;
        state.pendingUser = null;
        if (!authStillMatches(pending)) return;

        if (mode === "clean") {
            if (typeof clearAllLearningData === "function") clearAllLearningData();
            refreshLocalUiOnly();
        }
        storageWrite(LAST_USER_KEY, pending.id);
        startSessionForUser(pending.user, pending.client);
    }

    function openSharedDeviceDialog(user, client) {
        state.awaitingChoice = true;
        state.pendingUser = { id: user.id, user: user, client: client };
        state.sharedChoiceOpen = true;
        if (typeof openModal !== "function") {
            storageWrite(LAST_USER_KEY, user.id);
            startSessionForUser(user, client);
            return;
        }
        openModal({
            kicker: "DATA DI PERANGKAT INI",
            title: "Data belajar di perangkat ini milik akun lain",
            message: "Perangkat ini masih menyimpan data belajar dari akun sebelumnya. Pilih apakah data itu digabungkan ke akun yang baru masuk atau dibuang agar akun ini mulai bersih. Data cloud akun ini tidak ikut terhapus.",
            confirmText: "Gabungkan data di perangkat ini ke akun ini",
            danger: false,
            onConfirm: () => resolveSharedDeviceChoice("merge"),
            secondaryText: "Mulai bersih untuk akun ini",
            secondaryDanger: true,
            onSecondary: () => resolveSharedDeviceChoice("clean"),
            showCancel: false,
            locked: true
        });
    }

    function handleAuthSession(user) {
        if (!user || typeof user.id !== "string" || !user.id) return;
        if (typeof authState === "undefined" || !authState.client) return;
        const client = authState.client;

        if (state.active && state.userId === user.id) return;
        if (state.awaitingChoice && state.pendingUser && state.pendingUser.id === user.id) return;

        if (state.active || state.awaitingChoice) stopSession();

        const lastUserId = storageRead(LAST_USER_KEY, null);
        const lastId = typeof lastUserId === "string" ? lastUserId : null;
        const snapshot = readLocalSnapshot();
        if (lastId && lastId !== user.id && hasLearningData(snapshot)) {
            openSharedDeviceDialog(user, client);
            return;
        }
        if (!lastId) storageWrite(ADOPT_RESET_KEY, true);

        storageWrite(LAST_USER_KEY, user.id);
        startSessionForUser(user, client);
    }

    /* ---------- Pemicu perubahan lokal ---------- */

    function markDirty() {
        if (!state.active || state.awaitingChoice) return;
        state.revision++;
        state.pendingUpload = true;
        if (!isOnline()) {
            setStatus("offline");
            return;
        }
        if (!state.loaded) {
            setStatus("saving");
            return;
        }
        if (state.retryTimer !== null) return;
        scheduleDebouncedSync();
    }

    function scheduleDebouncedSync() {
        if (!state.active || state.awaitingChoice) return;
        clearTimer("debounce");
        if (!isOnline()) {
            setStatus("offline");
            return;
        }
        if (!state.loaded) {
            setStatus("saving");
            return;
        }
        if (state.retryTimer !== null) return;
        setStatus("saving");
        state.debounceTimer = window.setTimeout(() => {
            state.debounceTimer = null;
            flushSave();
        }, SYNC_DEBOUNCE_MS);
    }

    function requestImmediateSync() {
        if (!state.active || state.awaitingChoice) return;
        if (!isOnline()) {
            setStatus("offline");
            return;
        }
        if (!state.loaded) {
            setStatus("saving");
            return;
        }
        if (state.saving) {
            state.flushRequested = true;
            return;
        }
        clearTimer("debounce");
        clearTimer("retryTimer");
        state.retryDelay = RETRY_BASE_MS;
        flushSave();
    }

    function noteProgressChanged() {
        markDirty();
    }

    function noteSettingsChanged() {
        markDirty();
    }

    function onLevelReset(level, options) {
        const cloudReset = Boolean(options && options.cloudReset);
        markDirty();
        if (cloudReset) requestImmediateSync();
    }

    /* ---------- Event browser ---------- */

    function handleOnline() {
        if (!state.active) return;
        state.retryDelay = RETRY_BASE_MS;
        clearTimer("retryTimer");
        if (state.awaitingChoice) return;
        if (!state.loaded) {
            if (!state.starting) beginInitialSync(state.generation);
            return;
        }
        if (state.pendingUpload || state.revision > state.savedRevision) {
            if (state.saving) {
                state.flushRequested = true;
            } else {
                flushSave();
            }
            return;
        }
        if (!state.saving && state.status !== "idle") setStatus("synced");
    }

    function handleOffline() {
        if (!state.active) return;
        clearTimer("debounce");
        clearTimer("retryTimer");
        setStatus("offline");
    }

    function handleVisibilityChange() {
        if (typeof document === "undefined" || document.visibilityState !== "hidden") return;
        if (!state.active || state.awaitingChoice || !state.loaded) return;
        if (!state.pendingUpload && state.revision <= state.savedRevision) return;
        if (!isOnline()) {
            setStatus("offline");
            return;
        }
        if (state.saving) {
            state.flushRequested = true;
            return;
        }
        clearTimer("debounce");
        clearTimer("retryTimer");
        state.retryDelay = RETRY_BASE_MS;
        flushSave();
    }

    function bindGlobalListeners() {
        if (state.listenersBound || typeof window === "undefined") return;
        state.listenersBound = true;
        window.addEventListener("online", handleOnline);
        window.addEventListener("offline", handleOffline);
        document.addEventListener("visibilitychange", handleVisibilityChange);
        window.addEventListener("pagehide", handleVisibilityChange);
    }

    /* ---------- Logout & penyelesaian akhir ---------- */

    async function flushForLogout() {
        if (!state.active || state.awaitingChoice) return { ok: true, pending: false };

        if (!state.loaded) {
            if (!isOnline()) return { ok: false, pending: true };
            const generation = state.generation;
            if (!state.starting) beginInitialSync(generation);
            if (state.startPromise) {
                try {
                    await state.startPromise;
                } catch (error) {
                    // Kegagalan sudah ditangani oleh alur sinkronisasi.
                }
            }
            if (!state.active) return { ok: true, pending: false };
            if (!state.loaded) return { ok: false, pending: true };
        }

        if (state.saving && state.savingPromise) {
            try {
                await state.savingPromise;
            } catch (error) {
                // Abaikan; status pending diperiksa di bawah.
            }
        }

        if (state.pendingUpload || state.revision > state.savedRevision) {
            if (!isOnline()) return { ok: false, pending: true };
            clearTimer("debounce");
            clearTimer("retryTimer");
            state.retryDelay = RETRY_BASE_MS;
            await flushSave();
            if (state.savingPromise) {
                try {
                    await state.savingPromise;
                } catch (error) {
                    // Abaikan; status pending diperiksa di bawah.
                }
            }
        }

        const pending = Boolean(state.pendingUpload || state.revision > state.savedRevision);
        return { ok: !pending, pending: pending };
    }

    function initSyncUi() {
        bindGlobalListeners();
        renderSyncStatus();
    }

    window.NihongoSync = {
        noteProgressChanged: noteProgressChanged,
        noteSettingsChanged: noteSettingsChanged,
        onLevelReset: onLevelReset,
        handleAuthSession: handleAuthSession,
        handleAuthSignedOut: handleAuthSignedOut,
        flushForLogout: flushForLogout,
        getStatus: () => ({
            active: state.active,
            status: state.status,
            loaded: state.loaded,
            saving: state.saving,
            pending: Boolean(state.pendingUpload || state.revision > state.savedRevision),
            hasRow: state.hasRow,
            baseUpdatedAt: state.baseUpdatedAt,
            userId: state.userId
        }),
        _readLocalSnapshot: readLocalSnapshot,
        _writeLocalSnapshot: writeLocalSnapshot
    };

    if (typeof document !== "undefined") {
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", initSyncUi);
        } else {
            initSyncUi();
        }
    }
})();
