"use strict";

/* ============================================================
   AUTENTIKASI GOOGLE & PROFIL (SUPABASE)
   Mode tamu tetap berjalan penuh saat Supabase belum dikonfigurasi.
   ============================================================ */

const AUTH_AVATARS = [
    { id: "default", emoji: "🌸", label: "Sakura" },
    { id: "fox", emoji: "🦊", label: "Rubah" },
    { id: "cat", emoji: "🐱", label: "Kucing" },
    { id: "panda", emoji: "🐼", label: "Panda" },
    { id: "rabbit", emoji: "🐰", label: "Kelinci" },
    { id: "frog", emoji: "🐸", label: "Katak" },
    { id: "tiger", emoji: "🐯", label: "Macan" },
    { id: "koala", emoji: "🐨", label: "Koala" },
    { id: "owl", emoji: "🦉", label: "Burung Hantu" },
    { id: "penguin", emoji: "🐧", label: "Pinguin" },
    { id: "turtle", emoji: "🐢", label: "Kura-kura" },
    { id: "whale", emoji: "🐳", label: "Paus" },
    { id: "octopus", emoji: "🐙", label: "Gurita" },
    { id: "unicorn", emoji: "🦄", label: "Unicorn" },
    { id: "bee", emoji: "🐝", label: "Lebah" },
    { id: "raccoon", emoji: "🦝", label: "Rakun" }
];

const AUTH_USERNAME_HINT = "3–20 karakter: huruf kecil, angka, dan underscore.";

const authState = {
    client: null,
    ready: false,
    initError: "",
    session: null,
    profile: null,
    profileLoaded: false,
    profileLoading: false,
    profileLoadingUserId: null,
    profileUserId: null,
    profileError: null,
    profileOpen: false,
    onboardingOpen: false,
    onboardingDismissed: false,
    authBusy: false,
    savingScope: "",
    intentionalSignOut: false,
    expiryNotified: false
};

let authLogoutBusy = false;

const authFormState = {
    onboarding: createAuthFormState(),
    profile: createAuthFormState()
};

function createAuthFormState() {
    return {
        username: "",
        avatar: "default",
        showGoogleAvatar: false,
        status: "idle",
        message: AUTH_USERNAME_HINT,
        checkedUsername: "",
        seq: 0,
        timer: null
    };
}

/* ---------- Konfigurasi & helper Supabase ---------- */

function getAuthConfig() {
    const config = window.NIHONGO_CONFIG && typeof window.NIHONGO_CONFIG === "object"
        ? window.NIHONGO_CONFIG
        : {};
    return {
        supabaseUrl: typeof config.supabaseUrl === "string" ? config.supabaseUrl.trim() : "",
        supabaseAnonKey: typeof config.supabaseAnonKey === "string" ? config.supabaseAnonKey.trim() : ""
    };
}

function getAuthAvatar(id) {
    return AUTH_AVATARS.find(avatar => avatar.id === id) || AUTH_AVATARS[0];
}

function getSelfAvatarExtras() {
    try {
        if (typeof NihongoEconomy !== "undefined" && NihongoEconomy
            && typeof NihongoEconomy.getSelfAvatarExtras === "function") {
            const extras = NihongoEconomy.getSelfAvatarExtras();
            if (extras && typeof extras === "object") {
                return {
                    frameItemId: typeof extras.frameItemId === "string" ? extras.frameItemId : null,
                    photoUrl: typeof extras.photoUrl === "string" ? extras.photoUrl : ""
                };
            }
        }
    } catch (error) {
        // Pakai avatar emoji tanpa frame/foto.
    }
    return { frameItemId: null, photoUrl: "" };
}

function renderAvatarInto(element, avatarId, showPhoto) {
    if (!element) return;
    const preset = getAuthAvatar(avatarId);
    const extras = getSelfAvatarExtras();
    if (typeof window !== "undefined" && window.NihongoAvatar
        && typeof window.NihongoAvatar.render === "function") {
        element.innerHTML = window.NihongoAvatar.render({
            avatarId: preset.id,
            frameId: extras.frameItemId,
            photoUrl: showPhoto ? extras.photoUrl : "",
            showGoogleAvatar: Boolean(showPhoto),
            size: "fill",
            className: "auth-avatar-embed"
        });
        return;
    }
    element.textContent = preset.emoji;
}

function syncShowGoogleCheckbox() {
    const toggle = byId("profile-show-google-avatar");
    if (toggle) toggle.checked = Boolean(authFormState.profile.showGoogleAvatar);
}

function refreshAuthAvatars() {
    const user = authState.session && authState.session.user ? authState.session.user : null;
    const profile = authState.profile;
    if (user && profile) {
        const showPhoto = profile.show_google_avatar === true;
        renderAvatarInto(byId("auth-profile-avatar"), profile.avatar_id, showPhoto);
        renderAvatarInto(byId("profile-avatar"), profile.avatar_id, showPhoto);
    }
    syncShowGoogleCheckbox();
}

function notifyEconomyAuthChanged() {
    if (typeof NihongoEconomy !== "undefined" && NihongoEconomy
        && typeof NihongoEconomy.onAuthChanged === "function") {
        try {
            NihongoEconomy.onAuthChanged();
        } catch (error) {
            // Ekonomi gagal disinkronkan tidak boleh memblokir login.
        }
    }
}

function notifyEconomyAuthSignedOut() {
    if (typeof NihongoEconomy !== "undefined" && NihongoEconomy
        && typeof NihongoEconomy.onAuthSignedOut === "function") {
        try {
            NihongoEconomy.onAuthSignedOut();
        } catch (error) {
            // Abaikan.
        }
    }
}

function notifyEconomyProfileUpdated() {
    if (typeof NihongoEconomy !== "undefined" && NihongoEconomy
        && typeof NihongoEconomy.onProfileUpdated === "function") {
        try {
            NihongoEconomy.onProfileUpdated();
        } catch (error) {
            // Abaikan.
        }
    }
}

function getAuthUsernameInput(scope) {
    return byId(scope === "profile" ? "profile-username-input" : "onboarding-username");
}

function getAuthUsernameError(value) {
    if (!value) return "Username wajib diisi.";
    if (value.length < 3 || value.length > 20) return "Username harus 3–20 karakter.";
    if (!/^[a-z0-9_]+$/.test(value)) return "Username hanya boleh huruf kecil, angka, dan underscore.";
    return "";
}

function isSessionExpiredError(error) {
    if (!error) return false;
    const code = String(error.code || "");
    const message = String(error.message || error.msg || "").toLowerCase();
    const status = Number(error.status || 0);
    if (code === "PGRST301" || code === "PGRST303") return true;
    if (/jwt|token.*(expired|invalid)|session.*(missing|expired)|invalid.*refresh/.test(message)) return true;
    return status === 401;
}

function isDuplicateUsernameError(error) {
    if (!error) return false;
    const code = String(error.code || "");
    const message = String(error.message || "").toLowerCase();
    return code === "23505" || /duplicate key|unique constraint/.test(message);
}

function isRlsError(error) {
    if (!error) return false;
    const code = String(error.code || "");
    const message = String(error.message || "").toLowerCase();
    return code === "42501" || /row-level security|permission denied/.test(message);
}

function isNetworkError(error) {
    if (!error) return false;
    const message = String(error.message || "").toLowerCase();
    return error.name === "AuthRetryableFetchError"
        || /failed to fetch|fetch failed|networkerror|network request failed|load failed/.test(message);
}

/* ---------- Render area login di topbar ---------- */

function renderAuthArea() {
    const loginBtn = byId("auth-login-btn");
    const profileBtn = byId("auth-profile-btn");
    if (!loginBtn || !profileBtn) return;

    const loginLabel = byId("auth-login-label");
    const signedIn = Boolean(authState.session && authState.session.user);
    const logoutGroup = byId("menu-logout-group");
    if (logoutGroup) logoutGroup.classList.toggle("hidden", !signedIn);

    if (!authState.ready) {
        loginBtn.classList.remove("hidden");
        profileBtn.classList.add("hidden");
        loginBtn.disabled = true;
        loginBtn.classList.add("is-loading");
        if (loginLabel) loginLabel.textContent = "Memuat…";
        loginBtn.setAttribute("aria-label", "Memuat status login");
        loginBtn.title = "Memuat status login";
        return;
    }

    if (!signedIn) {
        loginBtn.classList.remove("hidden");
        profileBtn.classList.add("hidden");
        loginBtn.disabled = Boolean(authState.authBusy);
        loginBtn.classList.toggle("is-loading", authState.authBusy);
        if (loginLabel) loginLabel.textContent = authState.authBusy ? "Mengalihkan…" : "Masuk dengan Google";
        loginBtn.setAttribute("aria-label", authState.authBusy ? "Mengalihkan ke Google" : "Masuk dengan Google");
        const setupHint = authState.initError === "config"
            ? "Login belum dikonfigurasi. Klik untuk panduan."
            : authState.initError === "library"
                ? "Pustaka login gagal dimuat. Klik untuk info."
                : authState.initError === "client" || authState.initError === "session"
                    ? "Klien login bermasalah. Klik untuk info."
                    : "Masuk dengan Google";
        loginBtn.title = setupHint;
        return;
    }

    loginBtn.classList.add("hidden");
    profileBtn.classList.remove("hidden");
    profileBtn.disabled = Boolean(authState.authBusy);
    const avatar = byId("auth-profile-avatar");
    const name = byId("auth-profile-name");

    if (authState.profile) {
        renderAvatarInto(avatar, authState.profile.avatar_id, authState.profile.show_google_avatar === true);
        if (name) name.textContent = `@${authState.profile.username}`;
        profileBtn.setAttribute("aria-label", `Buka profil @${authState.profile.username}`);
        profileBtn.title = `Profil @${authState.profile.username}`;
        return;
    }

    if (authState.profileLoading) {
        if (avatar) avatar.textContent = "…";
        if (name) name.textContent = "Memuat…";
        profileBtn.setAttribute("aria-label", "Memuat profil");
        profileBtn.title = "Memuat profil";
        return;
    }

    if (authState.profileError) {
        if (avatar) avatar.textContent = "!";
        if (name) name.textContent = "Profil";
        profileBtn.setAttribute("aria-label", "Buka profil, ada masalah memuat profil");
        profileBtn.title = "Buka profil";
        return;
    }

    if (avatar) avatar.textContent = "＋";
    if (name) name.textContent = "Lengkapi profil";
    profileBtn.setAttribute("aria-label", "Lengkapi profil");
    profileBtn.title = "Lengkapi profil";
}

/* ---------- Onboarding & panel profil ---------- */

function syncAuthOverlayState() {
    const anyOpen = authState.onboardingOpen || authState.profileOpen;
    document.body.classList.toggle("auth-open", anyOpen);
    const shell = document.querySelector(".app-shell");
    if (!shell) return;
    const modalRoot = byId("modal-root");
    const appModalOpen = modalRoot && !modalRoot.classList.contains("hidden");
    if (anyOpen || appModalOpen) shell.setAttribute("inert", "");
    else shell.removeAttribute("inert");
}

function focusAuthTrigger() {
    const target = authState.session && authState.session.user
        ? byId("auth-profile-btn")
        : byId("auth-login-btn");
    const menuOpen = typeof isAppMenuOpen === "function" && isAppMenuOpen();
    if (target && menuOpen) {
        target.focus({ preventScroll: true });
        return;
    }
    const fallback = byId("menu-toggle-btn");
    if (fallback) {
        fallback.focus({ preventScroll: true });
    } else if (target) {
        target.focus({ preventScroll: true });
    }
}

function openAuthOnboarding() {
    if (!authState.session || !authState.session.user) return;
    if (authState.profileOpen) closeAuthProfile();
    if (authState.onboardingOpen) {
        byId("onboarding-username")?.focus({ preventScroll: true });
        return;
    }
    renderAuthOnboarding();
    const root = byId("auth-onboarding");
    if (!root) return;
    root.classList.remove("hidden");
    authState.onboardingOpen = true;
    syncAuthOverlayState();
    requestAnimationFrame(() => {
        byId("onboarding-username")?.focus({ preventScroll: true });
    });
}

function closeAuthOnboarding({ restoreFocus = true } = {}) {
    const root = byId("auth-onboarding");
    authState.onboardingOpen = false;
    if (root) root.classList.add("hidden");
    syncAuthOverlayState();
    if (restoreFocus) focusAuthTrigger();
}

function dismissAuthOnboarding() {
    if (!authState.onboardingOpen) return;
    authState.onboardingDismissed = true;
    closeAuthOnboarding();
    showToast("Kamu bisa melengkapi profil kapan saja lewat tombol profil.", "info");
}

function openAuthProfile() {
    if (!authState.session || !authState.session.user) return;
    if (!authState.profileLoaded && !authState.profileLoading && !authState.profileError) {
        loadAuthProfile();
    }
    if (authState.profileLoaded && !authState.profile && !authState.profileError) {
        openAuthOnboarding();
        return;
    }
    if (authState.onboardingOpen) closeAuthOnboarding({ restoreFocus: false });
    renderAuthProfile();
    const root = byId("profile-root");
    if (!root) return;
    root.classList.remove("hidden");
    authState.profileOpen = true;
    syncAuthOverlayState();
    requestAnimationFrame(() => {
        byId("profile-close-btn")?.focus({ preventScroll: true });
    });
}

function closeAuthProfile() {
    const root = byId("profile-root");
    authState.profileOpen = false;
    if (root) root.classList.add("hidden");
    syncAuthOverlayState();
    focusAuthTrigger();
}

function handleAuthProfileTrigger() {
    if (!authState.session || !authState.session.user) return;
    if (authState.profileLoaded && !authState.profile && !authState.profileError) {
        openAuthOnboarding();
        return;
    }
    openAuthProfile();
}

function renderAuthOnboarding() {
    const input = byId("onboarding-username");
    if (input) input.value = authFormState.onboarding.username;
    renderAuthAvatarPicker("onboarding");
    renderAuthUsernameStatus("onboarding");
    setAuthFormError("onboarding", "");
    setAuthSaving("onboarding", authState.savingScope === "onboarding");
}

function renderAuthProfile() {
    const loading = byId("profile-loading");
    const loadError = byId("profile-load-error");
    const view = byId("profile-view");
    if (!loading || !loadError || !view) return;

    const hasProfile = Boolean(authState.profile);
    if (!hasProfile && authState.profileLoading) {
        loading.classList.remove("hidden");
        loadError.classList.add("hidden");
        view.classList.add("hidden");
        return;
    }

    if (!hasProfile && authState.profileError) {
        loading.classList.add("hidden");
        loadError.classList.remove("hidden");
        view.classList.add("hidden");
        const text = byId("profile-load-error-text");
        if (text) {
            text.textContent = isSessionExpiredError(authState.profileError)
                ? "Sesi login sudah berakhir."
                : "Gagal memuat profil. Periksa koneksi internet lalu coba lagi.";
        }
        return;
    }

    if (!hasProfile) {
        loading.classList.add("hidden");
        loadError.classList.add("hidden");
        view.classList.add("hidden");
        return;
    }

    loading.classList.add("hidden");
    loadError.classList.add("hidden");
    view.classList.remove("hidden");

    const profile = authState.profile;
    const avatarEl = byId("profile-avatar");
    renderAvatarInto(avatarEl, profile.avatar_id, profile.show_google_avatar === true);
    const usernameEl = byId("profile-username");
    if (usernameEl) usernameEl.textContent = `@${profile.username}`;
    const input = byId("profile-username-input");
    if (input) input.value = authFormState.profile.username;
    syncShowGoogleCheckbox();

    renderAuthAvatarPicker("profile");
    renderAuthUsernameStatus("profile");
    renderAuthProfileStats();
    setAuthFormError("profile", "");
    setAuthSaving("profile", authState.savingScope === "profile");
    if (typeof window !== "undefined" && window.NihongoRank && typeof window.NihongoRank.onProfileRender === "function") {
        window.NihongoRank.onProfileRender();
    }
}

function renderAuthProfileStats() {
    const container = byId("profile-stats");
    if (!container) return;
    const stats = getAuthProfileStats();
    container.innerHTML = `
        <div class="auth-stat">
            <span>Total XP</span>
            <strong>${stats.totalXp}</strong>
            <small>N5 + N4</small>
        </div>
        <div class="auth-stat">
            <span>Streak saat ini</span>
            <strong>${stats.currentStreak}</strong>
            <small>hari aktif</small>
        </div>
        <div class="auth-stat">
            <span>Streak terpanjang</span>
            <strong>${stats.longestStreak}</strong>
            <small>hari</small>
        </div>
        <div class="auth-stat">
            <span>Bab selesai</span>
            <strong>${stats.chapters}</strong>
            <small>dari 50 bab</small>
        </div>
    `;
}

/* ---------- Statistik profil dari data lokal ---------- */

function getLevelProfileTotals(level) {
    const config = LEVEL_CONFIG[level];
    if (!config) return { xp: 0, chapters: 0 };

    const keys = config.keys;
    const rawRead = storageRead(keys.read, []);
    const readList = Array.isArray(rawRead) ? rawRead.map(String) : [];
    const readKeys = new Set(readList.filter(key => {
        if (key === "kana") return Boolean(config.hasKana);
        const number = Number(key);
        return Number.isInteger(number) && number >= config.start && number <= config.end;
    }));
    const readCount = readKeys.size;
    const chapters = Array.from(readKeys).filter(key => key !== "kana").length;

    const rawScores = storageRead(keys.best, {});
    const scores = rawScores && typeof rawScores === "object" && !Array.isArray(rawScores) ? rawScores : {};
    let bestCorrect = 0;
    Object.keys(scores).forEach(key => {
        const isCategory = key === "kana-hiragana" || key === "kana-katakana"
            || key.startsWith("grammar-") || key.startsWith("kanji-");
        if (!isCategory) return;
        const item = scores[key];
        if (!item || !Number.isInteger(item.score) || !Number.isInteger(item.total)) return;
        bestCorrect += Math.max(0, Math.min(item.score, item.total));
    });

    const dailyXp = NihongoSyncCore.getDailyXpTotal(getLocalDailyChallenge(level));
    return {
        xp: readCount * 15 + bestCorrect * 10 + dailyXp,
        chapters: chapters
    };
}

function getAuthProfileStats() {
    const totals = LEVEL_IDS.reduce((accumulator, level) => {
        const levelTotals = getLevelProfileTotals(level);
        accumulator.xp += levelTotals.xp;
        accumulator.chapters += levelTotals.chapters;
        return accumulator;
    }, { xp: 0, chapters: 0 });
    const streak = getStreakView();
    return {
        totalXp: totals.xp,
        chapters: totals.chapters,
        currentStreak: streak.displayCurrent,
        longestStreak: streak.longest
    };
}

/* ---------- Form username & avatar ---------- */

function renderAuthAvatarPicker(scope) {
    const container = byId(`${scope}-avatars`);
    if (!container) return;
    const selected = getAuthAvatar(authFormState[scope].avatar).id;
    container.innerHTML = AUTH_AVATARS.map(avatar => `
        <button type="button" class="auth-avatar-option${avatar.id === selected ? " is-selected" : ""}" data-action="pick-auth-avatar" data-target="${scope}" data-avatar="${avatar.id}" aria-pressed="${avatar.id === selected}" title="${avatar.label}">
            <span aria-hidden="true">${avatar.emoji}</span>
            <small>${avatar.label}</small>
        </button>
    `).join("");
}

function handleAuthAvatarPick(trigger) {
    const scope = trigger.dataset.target === "profile" ? "profile" : "onboarding";
    const avatar = getAuthAvatar(trigger.dataset.avatar);
    authFormState[scope].avatar = avatar.id;
    const container = byId(`${scope}-avatars`);
    if (container) {
        container.querySelectorAll(".auth-avatar-option").forEach(button => {
            const selected = button.dataset.avatar === avatar.id;
            button.classList.toggle("is-selected", selected);
            button.setAttribute("aria-pressed", String(selected));
        });
    }
    if (scope === "profile") {
        renderAvatarInto(byId("profile-avatar"), avatar.id, Boolean(authFormState.profile.showGoogleAvatar));
    }
}

function renderAuthUsernameStatus(scope) {
    const element = byId(`${scope}-username-status`);
    if (!element) return;
    const state = authFormState[scope];
    element.textContent = state.message || AUTH_USERNAME_HINT;
    element.className = `auth-status is-${state.status || "idle"}`;
}

function setAuthFormError(scope, message) {
    const element = byId(`${scope}-form-error`);
    if (!element) return;
    element.textContent = message || "";
    element.classList.toggle("hidden", !message);
}

function setAuthSaving(scope, saving) {
    authState.savingScope = saving ? scope : "";
    const button = byId(`${scope}-submit`);
    if (!button) return;
    button.disabled = saving;
    button.textContent = saving
        ? "Menyimpan…"
        : scope === "onboarding"
            ? "Simpan profil"
            : "Simpan perubahan";
}

function resetAuthFormState(scope) {
    window.clearTimeout(authFormState[scope].timer);
    authFormState[scope] = createAuthFormState();
}

function syncAuthProfileForm() {
    window.clearTimeout(authFormState.profile.timer);
    const profile = authState.profile;
    const username = profile ? profile.username : "";
    authFormState.profile = {
        ...createAuthFormState(),
        username: username,
        avatar: profile ? getAuthAvatar(profile.avatar_id).id : "default",
        showGoogleAvatar: Boolean(profile && profile.show_google_avatar === true),
        status: username ? "ok" : "idle",
        message: username ? "Username kamu saat ini." : AUTH_USERNAME_HINT,
        checkedUsername: username
    };
    syncShowGoogleCheckbox();
}

function handleAuthUsernameInput(scope) {
    const input = getAuthUsernameInput(scope);
    const state = authFormState[scope];
    state.username = input ? input.value : "";
    window.clearTimeout(state.timer);
    state.checkedUsername = "";
    state.seq++;
    const error = getAuthUsernameError(state.username);

    if (!state.username) {
        state.status = "idle";
        state.message = AUTH_USERNAME_HINT;
    } else if (error) {
        state.status = "error";
        state.message = error;
    } else {
        state.status = "checking";
        state.message = "Memeriksa ketersediaan username…";
        state.timer = window.setTimeout(() => checkAuthUsername(scope), 420);
    }

    setAuthFormError(scope, "");
    renderAuthUsernameStatus(scope);
}

async function checkAuthUsername(scope) {
    const state = authFormState[scope];
    const username = state.username;
    const error = getAuthUsernameError(username);

    if (error) {
        state.status = "error";
        state.message = error;
        renderAuthUsernameStatus(scope);
        return false;
    }

    if (scope === "profile" && authState.profile && username === authState.profile.username) {
        state.status = "ok";
        state.message = "Username kamu saat ini.";
        state.checkedUsername = username;
        renderAuthUsernameStatus(scope);
        return true;
    }

    if (!authState.client || !authState.session || !authState.session.user) {
        state.status = "error";
        state.message = "Kamu belum terhubung ke akun. Coba muat ulang halaman.";
        renderAuthUsernameStatus(scope);
        return false;
    }

    const seq = ++state.seq;
    state.status = "checking";
    state.message = "Memeriksa ketersediaan username…";
    renderAuthUsernameStatus(scope);

    let data = null;
    let responseError = null;
    try {
        const result = await authState.client
            .from("profiles")
            .select("id")
            .eq("username", username)
            .maybeSingle();
        data = result.data;
        responseError = result.error;
    } catch (errorCaught) {
        responseError = errorCaught;
    }

    if (state.seq !== seq || state.username !== username) return false;

    if (responseError) {
        if (isSessionExpiredError(responseError)) {
            handleExpiredAuthSession();
            return false;
        }
        state.status = "error";
        state.message = "Gagal memeriksa username. Periksa koneksi lalu coba lagi.";
        renderAuthUsernameStatus(scope);
        return false;
    }

    const ownId = authState.session && authState.session.user ? authState.session.user.id : "";
    if (data && data.id !== ownId) {
        state.status = "error";
        state.message = "Username sudah dipakai. Coba yang lain.";
        state.checkedUsername = "";
        renderAuthUsernameStatus(scope);
        return false;
    }

    state.status = "ok";
    state.message = data && data.id === ownId ? "Username kamu saat ini." : "Username tersedia.";
    state.checkedUsername = username;
    renderAuthUsernameStatus(scope);
    return true;
}

function handleAuthSubmitError(scope, error) {
    if (isSessionExpiredError(error)) {
        handleExpiredAuthSession();
        return;
    }

    const state = authFormState[scope];
    if (isDuplicateUsernameError(error)) {
        state.status = "error";
        state.message = "Username sudah dipakai. Coba yang lain.";
        state.checkedUsername = "";
        renderAuthUsernameStatus(scope);
        getAuthUsernameInput(scope)?.focus();
        return;
    }

    const message = isRlsError(error)
        ? "Profil tidak bisa disimpan. Pastikan tabel dan kebijakan RLS Supabase sudah dijalankan."
        : "Profil gagal disimpan. Periksa koneksi internet lalu coba lagi.";
    setAuthFormError(scope, message);
}

async function handleAuthUsernameSubmit(scope, event) {
    event.preventDefault();
    if (authState.savingScope) return;

    if (!authState.client || !authState.session || !authState.session.user) {
        setAuthFormError(scope, "Sesi login tidak ditemukan. Silakan masuk lagi.");
        return;
    }

    const input = getAuthUsernameInput(scope);
    const state = authFormState[scope];
    state.username = input ? input.value : state.username;
    window.clearTimeout(state.timer);

    const error = getAuthUsernameError(state.username);
    if (error) {
        state.status = "error";
        state.message = error;
        renderAuthUsernameStatus(scope);
        if (input) input.focus();
        return;
    }

    setAuthFormError(scope, "");

    if (state.checkedUsername !== state.username) {
        const available = await checkAuthUsername(scope);
        if (!available) {
            if (input) input.focus();
            return;
        }
    }

    const user = authState.session.user;
    const username = state.username;
    const avatar = getAuthAvatar(state.avatar).id;
    const showGoogleAvatar = scope === "profile" && Boolean(state.showGoogleAvatar);
    const localProfile = {
        id: user.id,
        username: username,
        avatar_id: avatar,
        show_google_avatar: showGoogleAvatar
    };

    setAuthSaving(scope, true);
    let result = null;
    try {
        if (scope === "onboarding") {
            result = await authState.client
                .from("profiles")
                .insert({ id: user.id, username: username, avatar_id: avatar })
                .select("id, username, avatar_id")
                .single();
        } else {
            result = await authState.client
                .from("profiles")
                .update({ username: username, avatar_id: avatar, show_google_avatar: showGoogleAvatar })
                .eq("id", user.id)
                .select("id, username, avatar_id, show_google_avatar")
                .single();
        }
    } catch (errorCaught) {
        result = { error: errorCaught };
    }

    if (!authState.session || authState.session.user.id !== user.id) {
        setAuthSaving(scope, false);
        return;
    }

    if (!result || result.error) {
        setAuthSaving(scope, false);
        handleAuthSubmitError(scope, result ? result.error : null);
        return;
    }

    const savedRaw = result.data && result.data.id ? result.data : null;
    const savedProfile = savedRaw
        ? {
            id: savedRaw.id,
            username: savedRaw.username,
            avatar_id: savedRaw.avatar_id,
            show_google_avatar: savedRaw.show_google_avatar === undefined
                ? showGoogleAvatar
                : savedRaw.show_google_avatar === true
        }
        : { ...localProfile };
    authState.profile = savedProfile;
    authState.profileLoaded = true;
    authState.profileError = null;
    authState.profileUserId = user.id;
    syncAuthProfileForm();

    if (scope === "onboarding") {
        authState.onboardingDismissed = true;
        setAuthSaving(scope, false);
        closeAuthOnboarding({ restoreFocus: false });
        renderAuthArea();
        focusAuthTrigger();
        notifyEconomyProfileUpdated();
        showToast(`Profil dibuat. Selamat datang, @${savedProfile.username}!`, "success");
        return;
    }

    setAuthSaving(scope, false);
    renderAuthProfile();
    renderAuthArea();
    const profileForm = authFormState.profile;
    profileForm.status = "ok";
    profileForm.message = "Perubahan tersimpan.";
    renderAuthUsernameStatus("profile");
    notifyEconomyProfileUpdated();
    showToast("Profil berhasil diperbarui.", "success");
}

/* ---------- Muat profil & sesi ---------- */

async function loadAuthProfile() {
    const user = authState.session && authState.session.user ? authState.session.user : null;
    if (!authState.client || !user) return;
    if (authState.profileLoading && authState.profileLoadingUserId === user.id) return;

    authState.profileLoading = true;
    authState.profileLoadingUserId = user.id;
    authState.profileError = null;
    renderAuthArea();
    if (authState.profileOpen) renderAuthProfile();

    let result = null;
    try {
        result = await authState.client
            .from("profiles")
            .select("id, username, avatar_id, show_google_avatar")
            .eq("id", user.id)
            .maybeSingle();
    } catch (errorCaught) {
        result = { data: null, error: errorCaught };
    }

    if (!authState.session || !authState.session.user || authState.session.user.id !== user.id) return;

    authState.profileLoading = false;
    authState.profileLoadingUserId = null;

    if (!result || result.error) {
        authState.profileError = result ? result.error : new Error("Gagal memuat profil.");
        if (isSessionExpiredError(authState.profileError)) {
            handleExpiredAuthSession();
            return;
        }
        renderAuthArea();
        if (authState.profileOpen) renderAuthProfile();
        showToast("Gagal memuat profil. Periksa koneksi lalu coba lagi.", "warn");
        return;
    }

    const loadedProfile = result.data || null;
    authState.profile = loadedProfile
        ? {
            ...loadedProfile,
            show_google_avatar: loadedProfile.show_google_avatar === true
        }
        : null;
    authState.profileLoaded = true;
    authState.profileUserId = user.id;
    authState.profileError = null;
    syncAuthProfileForm();
    renderAuthArea();
    refreshAuthAvatars();
    if (typeof window !== "undefined" && window.NihongoRank && typeof window.NihongoRank.onProfileLoaded === "function") {
        window.NihongoRank.onProfileLoaded();
    }

    if (authState.profile) {
        if (authState.profileOpen) renderAuthProfile();
        return;
    }

    if (authState.profileOpen) {
        closeAuthProfile();
        openAuthOnboarding();
        return;
    }

    if (!authState.onboardingDismissed) openAuthOnboarding();
}

function resetAuthSessionState() {
    if (typeof window !== "undefined" && window.NihongoSync && typeof window.NihongoSync.handleAuthSignedOut === "function") {
        window.NihongoSync.handleAuthSignedOut();
    }
    authState.session = null;
    authState.profile = null;
    authState.profileLoaded = false;
    authState.profileLoading = false;
    authState.profileLoadingUserId = null;
    authState.profileUserId = null;
    authState.profileError = null;
    authState.onboardingDismissed = false;
    resetAuthFormState("onboarding");
    resetAuthFormState("profile");
    if (typeof window !== "undefined" && window.NihongoRank && typeof window.NihongoRank.onAuthSignedOut === "function") {
        window.NihongoRank.onAuthSignedOut();
    }
    notifyEconomyAuthSignedOut();
}

function handleExpiredAuthSession() {
    if (authState.expiryNotified) return;
    authState.expiryNotified = true;
    resetAuthSessionState();
    closeAuthProfile();
    closeAuthOnboarding({ restoreFocus: false });
    renderAuthArea();
    focusAuthTrigger();
    showToast("Sesi login sudah berakhir. Silakan masuk lagi.", "warn");
    if (authState.client) {
        Promise.resolve(authState.client.auth.signOut({ scope: "local" }))
            .catch(() => {})
            .finally(() => {
                window.setTimeout(() => {
                    authState.expiryNotified = false;
                }, 900);
            });
    } else {
        authState.expiryNotified = false;
    }
}

function handleAuthStateChange(event, session) {
    authState.ready = true;
    const nextUser = session && session.user ? session.user : null;
    const previousUserId = authState.session && authState.session.user ? authState.session.user.id : null;

    if (event === "SIGNED_OUT" || !nextUser) {
        const hadUser = Boolean(previousUserId);
        const intentional = authState.intentionalSignOut;
        resetAuthSessionState();
        closeAuthProfile();
        closeAuthOnboarding({ restoreFocus: false });
        renderAuthArea();
        if (hadUser) focusAuthTrigger();
        if (hadUser && !intentional && !authState.expiryNotified) {
            showToast("Sesi login sudah berakhir. Silakan masuk lagi.", "warn");
        }
        if (hadUser) authState.intentionalSignOut = false;
        return;
    }

    authState.session = session;
    authState.ready = true;
    if (typeof window !== "undefined" && window.NihongoSync && typeof window.NihongoSync.handleAuthSession === "function") {
        window.NihongoSync.handleAuthSession(nextUser);
    }
    notifyEconomyAuthChanged();

    if (event === "TOKEN_REFRESHED" || event === "USER_UPDATED") {
        renderAuthArea();
        return;
    }

    const sameUser = previousUserId === nextUser.id;
    if (sameUser && authState.profileLoaded && !authState.profileError) {
        renderAuthArea();
        return;
    }
    if (authState.profileLoading && authState.profileLoadingUserId === nextUser.id) {
        renderAuthArea();
        return;
    }

    loadAuthProfile();
}

/* ---------- Login, logout, error ---------- */

function showAuthSetupNotice(kind) {
    const messages = {
        config: "Login Google belum dikonfigurasi. Isi SUPABASE_URL dan SUPABASE_ANON_KEY di file .env lokal atau Environment Variables Vercel, lalu jalankan node scripts/generate-config.js dan muat ulang halaman.",
        library: "Pustaka login Supabase gagal dimuat dari CDN. Periksa koneksi internet lalu muat ulang halaman.",
        client: "Klien login gagal disiapkan. Periksa kembali format SUPABASE_URL dan SUPABASE_ANON_KEY.",
        session: "Sesi login belum bisa diperiksa. Periksa koneksi internet lalu muat ulang halaman."
    };
    const message = messages[kind] || messages.config;
    if (typeof openModal === "function") {
        openModal({
            kicker: "LOGIN BELUM AKTIF",
            title: "Login Google belum tersedia",
            message: message,
            confirmText: "Mengerti",
            danger: false,
            onConfirm: null
        });
    } else if (typeof showToast === "function") {
        showToast(message, "warn");
    }
}

async function signInWithGoogle() {
    if (authState.authBusy) return;
    if (!authState.client) {
        showAuthSetupNotice(authState.initError || "config");
        return;
    }
    if (window.location.protocol === "file:") {
        showToast("Login dengan Google memerlukan alamat http/https. Jalankan lewat server lokal atau Vercel.", "warn");
        return;
    }

    authState.authBusy = true;
    renderAuthArea();

    let error = null;
    try {
        const redirectTo = `${window.location.origin}${window.location.pathname}`;
        const result = await authState.client.auth.signInWithOAuth({
            provider: "google",
            options: { redirectTo: redirectTo }
        });
        error = result && result.error ? result.error : null;
    } catch (errorCaught) {
        error = errorCaught;
    }

    if (error) {
        authState.authBusy = false;
        renderAuthArea();
        showToast(
            isNetworkError(error)
                ? "Tidak bisa terhubung ke layanan login. Periksa koneksi internet lalu coba lagi."
                : "Gagal memulai login Google. Silakan coba lagi.",
            "warn"
        );
    }
}

function requestSignOut() {
    if (authState.authBusy || authLogoutBusy) return;
    const user = authState.session && authState.session.user;
    if (!user) {
        signOutOfGoogle({ deleteLocal: false });
        return;
    }
    openModal({
        kicker: "KELUAR AKUN",
        title: "Keluar dari akun?",
        message: "Data belajarmu tetap tersimpan aman di cloud dan bisa diambil lagi saat masuk dengan akun yang sama. Pilih apakah data belajar di perangkat ini ikut dihapus atau tetap disimpan untuk mode tamu.",
        confirmText: "Pertahankan data lokal",
        danger: false,
        onConfirm: () => performLogoutKeep(),
        secondaryText: "Hapus data lokal lalu keluar",
        secondaryDanger: true,
        onSecondary: () => performLogoutDelete(),
        cancelText: "Batal"
    });
}

async function performLogoutKeep() {
    if (authState.authBusy || authLogoutBusy) return;
    authLogoutBusy = true;
    try {
        const sync = window.NihongoSync;
        const result = sync && sync.flushForLogout ? await sync.flushForLogout() : null;
        await signOutOfGoogle({ deleteLocal: false });
        if (result && result.pending) {
            showToast("Perubahan terakhir belum tersimpan ke cloud. Data tetap ada di perangkat ini.", "warn");
        }
    } finally {
        authLogoutBusy = false;
    }
}

async function performLogoutDelete() {
    if (authState.authBusy || authLogoutBusy) return;
    authLogoutBusy = true;
    try {
        let deleteLocal = true;
        if (window.NihongoSync && typeof window.NihongoSync.flushForLogout === "function") {
            const result = await window.NihongoSync.flushForLogout();
            if (result && result.pending) {
                deleteLocal = false;
                showToast("Perubahan terakhir belum tersimpan ke cloud. Data lokal dipertahankan agar aman.", "warn");
            }
        }
        await signOutOfGoogle({ deleteLocal: deleteLocal });
    } finally {
        authLogoutBusy = false;
    }
}

async function signOutOfGoogle(options = {}) {
    if (authState.authBusy) return;
    const deleteLocal = Boolean(options && options.deleteLocal);
    if (!authState.client) {
        resetAuthSessionState();
        closeAuthProfile();
        closeAuthOnboarding({ restoreFocus: false });
        if (deleteLocal && typeof clearAllLearningData === "function") {
            clearAllLearningData();
            if (typeof renderMain === "function") renderMain();
            if (typeof renderAuthProfileStats === "function") renderAuthProfileStats();
        }
        renderAuthArea();
        focusAuthTrigger();
        showToast("Kamu keluar dari sesi lokal. Mode tamu tetap aktif.", "success");
        return;
    }

    authState.authBusy = true;
    authState.intentionalSignOut = true;
    renderAuthArea();

    let error = null;
    try {
        const result = await authState.client.auth.signOut();
        error = result && result.error ? result.error : null;
    } catch (errorCaught) {
        error = errorCaught;
    }

    authState.authBusy = false;

    if (error) {
        authState.intentionalSignOut = false;
        renderAuthArea();
        if (isSessionExpiredError(error)) {
            handleExpiredAuthSession();
            return;
        }
        showToast(
            isNetworkError(error)
                ? "Gagal keluar karena koneksi bermasalah. Coba lagi."
                : "Gagal keluar dari akun. Silakan coba lagi.",
            "warn"
        );
        return;
    }

    resetAuthSessionState();
    closeAuthProfile();
    closeAuthOnboarding({ restoreFocus: false });
    if (deleteLocal && typeof clearAllLearningData === "function") {
        clearAllLearningData();
        if (typeof renderMain === "function") renderMain();
        if (typeof renderAuthProfileStats === "function") renderAuthProfileStats();
    }
    renderAuthArea();
    focusAuthTrigger();
    showToast(
        deleteLocal
            ? "Kamu sudah keluar dan data lokal dihapus. Data cloud tetap aman."
            : "Kamu sudah keluar dari akun. Mode tamu tetap aktif.",
        "success"
    );
    window.setTimeout(() => {
        authState.intentionalSignOut = false;
    }, 1200);
}

/* ---------- Event & inisialisasi ---------- */

function consumeAuthOAuthError() {
    try {
        const query = new URLSearchParams(window.location.search);
        const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
        const error = query.get("error") || hash.get("error");
        if (!error) return "";
        const description = query.get("error_description") || hash.get("error_description") || error;
        window.history.replaceState(window.history.state, "", window.location.pathname);
        return description;
    } catch (error) {
        return "";
    }
}

function handleAuthActionClick(event) {
    const trigger = event.target.closest("[data-action]");
    if (!trigger) return;
    switch (trigger.dataset.action) {
        case "auth-login":
            signInWithGoogle();
            break;
        case "auth-profile":
            handleAuthProfileTrigger();
            break;
        case "auth-close-profile":
            closeAuthProfile();
            break;
        case "auth-dismiss-onboarding":
            dismissAuthOnboarding();
            break;
        case "auth-retry-profile":
            loadAuthProfile();
            break;
        case "auth-logout":
            requestSignOut();
            break;
        case "pick-auth-avatar":
            handleAuthAvatarPick(trigger);
            break;
        default:
            break;
    }
}

function handleAuthKeydown(event) {
    if (event.key !== "Escape") return;
    const appModal = byId("modal-root");
    if (appModal && !appModal.classList.contains("hidden")) return;
    if (authState.profileOpen) {
        event.preventDefault();
        event.stopPropagation();
        closeAuthProfile();
        return;
    }
    if (authState.onboardingOpen) {
        event.preventDefault();
        event.stopPropagation();
        dismissAuthOnboarding();
    }
}

function bindAuthEvents() {
    ["onboarding", "profile"].forEach(scope => {
        const form = byId(`${scope}-form`);
        const input = getAuthUsernameInput(scope);
        if (form) form.addEventListener("submit", event => handleAuthUsernameSubmit(scope, event));
        if (input) input.addEventListener("input", () => handleAuthUsernameInput(scope));
    });
    const showGoogleToggle = byId("profile-show-google-avatar");
    if (showGoogleToggle) {
        showGoogleToggle.addEventListener("change", () => {
            authFormState.profile.showGoogleAvatar = showGoogleToggle.checked;
            renderAvatarInto(byId("profile-avatar"), authFormState.profile.avatar, showGoogleToggle.checked);
            setAuthFormError("profile", "");
        });
    }
    document.addEventListener("click", handleAuthActionClick);
    document.addEventListener("keydown", handleAuthKeydown, true);
}

function initAuth() {
    bindAuthEvents();
    const oauthError = consumeAuthOAuthError();
    if (oauthError) showToast("Login dengan Google gagal. Silakan coba lagi.", "warn");
    renderAuthArea();

    const config = getAuthConfig();
    if (!config.supabaseUrl || !config.supabaseAnonKey) {
        authState.ready = true;
        authState.initError = "config";
        renderAuthArea();
        return;
    }

    if (!window.supabase || typeof window.supabase.createClient !== "function") {
        authState.ready = true;
        authState.initError = "library";
        renderAuthArea();
        return;
    }

    try {
        authState.client = window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey, {
            auth: {
                persistSession: true,
                autoRefreshToken: true,
                detectSessionInUrl: true,
                flowType: "pkce"
            }
        });
    } catch (error) {
        authState.ready = true;
        authState.initError = "client";
        renderAuthArea();
        return;
    }

    authState.client.auth.onAuthStateChange((event, session) => {
        window.setTimeout(() => handleAuthStateChange(event, session), 0);
    });

    authState.client.auth.getSession()
        .then(({ data, error }) => {
            if (error) {
                authState.ready = true;
                authState.session = null;
                authState.initError = "session";
                renderAuthArea();
                showToast("Gagal memeriksa sesi login. Mode tamu tetap aktif.", "warn");
                return;
            }
            handleAuthStateChange("INITIAL_SESSION", data ? data.session : null);
        })
        .catch(() => {
            authState.ready = true;
            authState.session = null;
            authState.initError = "session";
            renderAuthArea();
            showToast("Gagal memeriksa sesi login. Mode tamu tetap aktif.", "warn");
        });
}

window.NihongoAuth = {
    refreshAvatars: refreshAuthAvatars
};

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAuth);
} else {
    initAuth();
}
