"use strict";

/* ============================================================
   EKONOMI: KOIN + TOKO PERK (TAHAP 5)
   - Saldo, pembelian, perlengkapan, dan Streak Freeze hanya
     lewat RPC Supabase. localStorage hanya cache tampilan per
     userId dan tidak pernah masuk user_progress.
   - Tamu melihat Toko sebagai pratinjau tanpa tombol beli dan
     tidak pernah memanggil RPC.
   - Tidak ada item yang menambah/melipatgandakan XP atau
     mengubah hasil kuis.
   ============================================================ */

(() => {
    const CACHE_PREFIX = "nn_economy_v1:";
    const HISTORY_LIMIT = 10;

    const CATALOG = [
        { id: "streak_freeze", nama: "Streak Freeze", deskripsi: "Melindungi streak sekali saat kamu melewatkan tepat 1 hari belajar. Dipakai otomatis saat streak akan putus.", harga: 120, tipe: "consumable", kategori: "streak", maks_dimiliki: 2, aktif: true },
        { id: "frame_sakura", nama: "Frame Sakura", deskripsi: "Kelopak sakura melingkar lembut di sekeliling avatar.", harga: 200, tipe: "cosmetic", kategori: "frame", maks_dimiliki: 1, aktif: true },
        { id: "frame_bambu", nama: "Frame Bambu", deskripsi: "Batang dan daun bambu hijau mengapit avatar.", harga: 200, tipe: "cosmetic", kategori: "frame", maks_dimiliki: 1, aktif: true },
        { id: "frame_ombak", nama: "Frame Ombak", deskripsi: "Gelombang bergaya lukisan Jepang mengalir di tepi avatar.", harga: 250, tipe: "cosmetic", kategori: "frame", maks_dimiliki: 1, aktif: true },
        { id: "frame_daruma", nama: "Frame Daruma", deskripsi: "Lingkaran merah dengan ornamen emas keberuntungan.", harga: 250, tipe: "cosmetic", kategori: "frame", maks_dimiliki: 1, aktif: true },
        { id: "frame_torii", nama: "Frame Torii", deskripsi: "Gerbang torii merah mengunci sudut avatar.", harga: 300, tipe: "cosmetic", kategori: "frame", maks_dimiliki: 1, aktif: true },
        { id: "frame_lampion", nama: "Frame Lampion", deskripsi: "Lampion festival merah keemasan menggantung di tepi avatar.", harga: 300, tipe: "cosmetic", kategori: "frame", maks_dimiliki: 1, aktif: true },
        { id: "frame_bangau", nama: "Frame Bangau", deskripsi: "Origami bangau putih terlipat rapi di sekeliling avatar.", harga: 350, tipe: "cosmetic", kategori: "frame", maks_dimiliki: 1, aktif: true },
        { id: "frame_koi", nama: "Frame Koi", deskripsi: "Dua ikan koi berenang berputar mengelilingi avatar.", harga: 350, tipe: "cosmetic", kategori: "frame", maks_dimiliki: 1, aktif: true },
        { id: "frame_usagi", nama: "Frame Usagi", deskripsi: "Kelinci bulan melompat di antara bulan purnama keemasan.", harga: 400, tipe: "cosmetic", kategori: "frame", maks_dimiliki: 1, aktif: true },
        { id: "frame_fuji", nama: "Frame Fuji", deskripsi: "Bingkai emas dengan siluet Gunung Fuji dan matahari terbit.", harga: 500, tipe: "cosmetic", kategori: "frame", maks_dimiliki: 1, aktif: true },
        { id: "theme_sakura", nama: "Tema Sakura", deskripsi: "Langit pagi, kartu membulat merah muda, kelopak jatuh, cap bunga, dan lonceng lembut.", harga: 500, tipe: "cosmetic", kategori: "tema", maks_dimiliki: 1, aktif: false },
        { id: "theme_gakkou", nama: "Tema Gakkou", deskripsi: "Papan tulis hijau, judul gaya kapur, debu kapur tipis, cap hanamaru, dan bel sekolah pendek.", harga: 500, tipe: "cosmetic", kategori: "tema", maks_dimiliki: 1, aktif: false },
        { id: "theme_washitsu", nama: "Tema Washitsu", deskripsi: "Tatami, kertas washi, menu gulungan, daun bambu, cap hanko, dan ketukan bambu.", harga: 600, tipe: "cosmetic", kategori: "tema", maks_dimiliki: 1, aktif: false },
        { id: "theme_matsuri", nama: "Tema Matsuri", deskripsi: "Langit malam, lampion, tombol papan kios, kembang api sesekali, dan taiko.", harga: 600, tipe: "cosmetic", kategori: "tema", maks_dimiliki: 1, aktif: false },
        { id: "theme_suizokukan", nama: "Tema Suizokukan", deskripsi: "Biru laut dalam, kartu seperti kaca, ikan dan gelembung, cap ikan, dan bunyi gelembung.", harga: 700, tipe: "cosmetic", kategori: "tema", maks_dimiliki: 1, aktif: false }
    ];

    const REASON_LABELS = {
        quiz: "Kuis tata bahasa",
        kanji_quiz: "Kuis kanji",
        daily_challenge: "Tantangan harian",
        material_read: "Baca materi",
        purchase: "Belanja item",
        league_reward: "Hadiah liga"
    };

    const THEME_GLYPHS = {
        theme_sakura: "✿",
        theme_gakkou: "学",
        theme_washitsu: "和",
        theme_matsuri: "祭",
        theme_suizokukan: "水"
    };

    const state = {
        userId: null,
        loaded: false,
        loadedAt: 0,
        loading: false,
        errorKind: "",
        data: null,
        seq: 0,
        activeScreen: "",
        busy: "",
        busyItemId: ""
    };

    /* ---------- Helper umum & akses aman ---------- */

    function byId(id) {
        return document.getElementById(id);
    }

    function escapeHtml(value) {
        return String(value == null ? "" : value)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    function formatNumber(value) {
        const number = Math.max(0, Math.round(Number(value) || 0));
        return String(number).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    }

    function formatSignedCoin(value) {
        const number = Number(value) || 0;
        const sign = number > 0 ? "+" : number < 0 ? "−" : "";
        return `${sign}${formatNumber(Math.abs(number))} Koin`;
    }

    function formatDateTime(value) {
        if (!value) return "—";
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return String(value);
        try {
            const formatted = new Intl.DateTimeFormat("id-ID", {
                day: "numeric",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
                timeZone: "Asia/Jakarta"
            }).format(date);
            return `${formatted} WIB`;
        } catch (error) {
            return date.toISOString().slice(0, 16).replace("T", " ") + " WIB";
        }
    }

    function getAuth() {
        try {
            return typeof authState !== "undefined" && authState ? authState : null;
        } catch (error) {
            return null;
        }
    }

    function getUser() {
        const auth = getAuth();
        return auth && auth.session && auth.session.user ? auth.session.user : null;
    }

    function getProfile() {
        const auth = getAuth();
        return auth && auth.profile ? auth.profile : null;
    }

    function getClient() {
        const auth = getAuth();
        return auth && auth.client ? auth.client : null;
    }

    function hasRpc() {
        const client = getClient();
        return Boolean(client && typeof client.rpc === "function");
    }

    function toNonNegInt(value) {
        const number = Number(value);
        return Number.isFinite(number) && number > 0 ? Math.floor(number) : 0;
    }

    function toNullableSaldo(value) {
        if (value === null || value === undefined || value === "") return null;
        const number = Number(value);
        if (!Number.isFinite(number) || number < 0) return null;
        return Math.floor(number);
    }

    function toSignedInt(value) {
        const number = Number(value);
        if (!Number.isFinite(number)) return 0;
        return Math.trunc(number);
    }

    function normalizeFrameId(value) {
        return typeof value === "string" && window.NihongoAvatar && typeof window.NihongoAvatar.isFrame === "function"
            && window.NihongoAvatar.isFrame(value)
            ? value
            : null;
    }

    function normalizePhotoUrl(value) {
        if (!window.NihongoAvatar || typeof window.NihongoAvatar.isSafePhotoUrl !== "function") return "";
        return window.NihongoAvatar.isSafePhotoUrl(value) ? String(value).trim() : "";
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

    function avatarMarkup(options) {
        if (window.NihongoAvatar && typeof window.NihongoAvatar.render === "function") {
            return window.NihongoAvatar.render(options);
        }
        let emoji = "🌸";
        try {
            if (typeof getAuthAvatar === "function") {
                const preset = getAuthAvatar(options && options.avatarId);
                if (preset && preset.emoji) emoji = preset.emoji;
            }
        } catch (error) {
            // Pakai fallback.
        }
        const frame = options && options.frameId ? String(options.frameId) : "";
        const size = options && options.size ? options.size : "md";
        return `<span class="avatar avatar--${size}${frame ? " avatar--framed" : ""}" aria-hidden="true"><span class="avatar-disc"><span class="avatar-emoji">${escapeHtml(emoji)}</span></span></span>`;
    }

    function catalogItems() {
        return CATALOG.map(item => ({ ...item, dimiliki: 0, terpasang: false }));
    }

    /* ---------- Katalog & payload ---------- */

    function normalizeItem(raw, fallback) {
        const source = raw && typeof raw === "object" ? raw : {};
        const base = fallback || {};
        const id = typeof source.id === "string" && source.id.trim()
            ? source.id.trim()
            : (typeof base.id === "string" ? base.id : "");
        if (!id) return null;
        return {
            id,
            nama: typeof source.nama === "string" && source.nama.trim() ? source.nama.trim() : (base.nama || id),
            deskripsi: typeof source.deskripsi === "string" ? source.deskripsi : (base.deskripsi || ""),
            harga: Math.max(0, Math.floor(Number(source.harga) || Number(base.harga) || 0)),
            tipe: source.tipe === "consumable" || source.tipe === "cosmetic" ? source.tipe : (base.tipe || "cosmetic"),
            kategori: source.kategori === "streak" || source.kategori === "frame" || source.kategori === "tema"
                ? source.kategori
                : (base.kategori || "frame"),
            maks_dimiliki: Math.max(1, Math.floor(Number(source.maks_dimiliki) || Number(base.maks_dimiliki) || 1)),
            aktif: source.aktif === undefined ? base.aktif === true : source.aktif === true,
            dimiliki: toNonNegInt(source.dimiliki),
            terpasang: source.terpasang === true
        };
    }

    function normalizeItems(rawItems) {
        const fallbackById = new Map(CATALOG.map(item => [item.id, item]));
        if (!Array.isArray(rawItems) || !rawItems.length) {
            return catalogItems();
        }
        const seen = new Set();
        const items = [];
        rawItems.forEach(raw => {
            const id = raw && typeof raw.id === "string" ? raw.id.trim() : "";
            const item = normalizeItem(raw, fallbackById.get(id));
            if (!item || seen.has(item.id)) return;
            seen.add(item.id);
            items.push(item);
        });
        // Pastikan katalog lokal yang tidak dikirim server tetap terlihat (mis. tema belum aktif).
        fallbackById.forEach((fallback, id) => {
            if (seen.has(id)) return;
            items.push({ ...fallback, dimiliki: 0, terpasang: false });
        });
        return items;
    }

    function normalizeHistory(rawHistory) {
        if (!Array.isArray(rawHistory)) return [];
        return rawHistory.slice(0, HISTORY_LIMIT).map(entry => {
            const source = entry && typeof entry === "object" ? entry : {};
            return {
                delta: toSignedInt(source.delta),
                alasan: typeof source.alasan === "string" ? source.alasan : "",
                ref_key: typeof source.ref_key === "string" ? source.ref_key : "",
                created_at: typeof source.created_at === "string" ? source.created_at : ""
            };
        }).filter(entry => entry.delta !== 0 || entry.alasan);
    }

    function normalizeShopData(raw) {
        const source = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
        const frameItemId = normalizeFrameId(source.frame_item_id);
        const temaItemId = typeof source.tema_item_id === "string" && source.tema_item_id.trim()
            ? source.tema_item_id.trim()
            : null;
        const items = normalizeItems(source.items).map(item => ({
            ...item,
            terpasang: item.kategori === "frame"
                ? item.id === frameItemId
                : item.kategori === "tema"
                    ? item.id === temaItemId
                    : false
        }));
        return {
            saldo_koin: Math.max(0, Math.floor(Number(source.saldo_koin) || 0)),
            frame_item_id: frameItemId,
            tema_item_id: temaItemId,
            jumlah_freeze: toNonNegInt(source.jumlah_freeze),
            avatar_url: normalizePhotoUrl(source.avatar_url),
            items: items,
            riwayat: normalizeHistory(source.riwayat)
        };
    }

    /* ---------- Cache tampilan per userId ---------- */

    function cacheKey(userId) {
        return `${CACHE_PREFIX}${userId}`;
    }

    function readCache(userId) {
        if (!userId) return null;
        try {
            const raw = localStorage.getItem(cacheKey(userId));
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            if (!parsed || typeof parsed !== "object" || typeof parsed.v !== "number") return null;
            return normalizeShopData(parsed);
        } catch (error) {
            return null;
        }
    }

    function writeCache(userId, data) {
        if (!userId || !data) return;
        try {
            localStorage.setItem(cacheKey(userId), JSON.stringify({
                v: 1,
                saldo_koin: data.saldo_koin,
                frame_item_id: data.frame_item_id,
                tema_item_id: data.tema_item_id,
                jumlah_freeze: data.jumlah_freeze,
                avatar_url: data.avatar_url,
                items: data.items,
                riwayat: data.riwayat,
                cachedAt: new Date().toISOString()
            }));
        } catch (error) {
            // localStorage bisa diblokir; cache tampilan bersifat opsional.
        }
    }

    function currentData() {
        const user = getUser();
        if (!user) return null;
        if (state.userId === user.id && state.data) return state.data;
        const cached = readCache(user.id);
        if (cached) {
            if (state.userId !== user.id) state.userId = user.id;
            state.data = cached;
            return cached;
        }
        return null;
    }

    function ensureDataForCurrentUser() {
        const user = getUser();
        if (!user) return null;
        let data = currentData();
        if (!data) {
            data = {
                saldo_koin: 0,
                frame_item_id: null,
                tema_item_id: null,
                jumlah_freeze: 0,
                avatar_url: "",
                items: catalogItems(),
                riwayat: []
            };
            state.userId = user.id;
            state.data = data;
        }
        return data;
    }

    function refreshStreakUi() {
        if (typeof renderStreak === "function") {
            try {
                renderStreak();
            } catch (error) {
                // Panel streak tidak boleh menggagalkan alur ekonomi.
            }
        }
    }

    function saveCurrentData(data) {
        const user = getUser();
        if (!user || !data) return;
        data.items = normalizeItems(data.items).map(item => ({
            ...item,
            terpasang: item.kategori === "frame"
                ? item.id === data.frame_item_id
                : item.kategori === "tema"
                    ? item.id === data.tema_item_id
                    : false
        }));
        const freezeItem = data.items.find(item => item.id === "streak_freeze");
        if (freezeItem) data.jumlah_freeze = freezeItem.dimiliki;
        state.userId = user.id;
        state.data = data;
        writeCache(user.id, data);
        updateTopbarCoin();
        refreshAuthAvatarElements();
        refreshStreakUi();
        if (isEconomyScreenActive()) renderActiveScreen();
    }

    /* ---------- Error ramah ---------- */

    function makeLocalError(code, message) {
        return { code, message, __local: true };
    }

    function rpcErrorText(error) {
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

    function classifyError(error) {
        if (error && error.__local && error.code === "ECONOMY_RPC_UNAVAILABLE") return "unavailable";
        const code = error && error.code != null ? String(error.code) : "";
        const status = error && error.status != null ? Number(error.status) : 0;
        const lower = rpcErrorText(error).toLowerCase();
        if (code === "PGRST202" || code === "42883"
            || /could not find the function|function .* does not exist|schema cache|permission denied for function|does not exist|economy_rpc_unavailable/.test(lower)) {
            return "unavailable";
        }
        if (/economy_auth_required|ranked_auth_required/.test(lower)
            || code === "PGRST301" || code === "PGRST303" || status === 401
            || /jwt (is )?expired|invalid jwt|token.*(expired|invalid)|refresh token|not authenticated|session.*(missing|expired|not found)/.test(lower)) {
            return "auth";
        }
        if (status === 429 || code === "429" || /rate limit|too many requests|too many attempts/.test(lower)) {
            return "rate_limit";
        }
        if (/failed to fetch|networkerror|network request failed|network error|load failed|fetch failed|econnrefused|econnreset|etimedout|aborted|enotfound|offline/.test(lower)) {
            return "network";
        }
        return "generic";
    }

    function errorMessage(kind) {
        switch (kind) {
            case "unavailable":
                return "Toko Koin belum tersedia di server saat ini. Coba lagi nanti.";
            case "auth":
                return "Sesi login sudah berakhir. Silakan masuk lagi.";
            case "rate_limit":
                return "Terlalu banyak permintaan ke server. Tunggu sebentar lalu coba lagi.";
            case "network":
                return "Tidak bisa terhubung ke server. Periksa koneksi internet lalu coba lagi.";
            default:
                return "Toko Koin belum bisa dimuat. Coba lagi beberapa saat lagi.";
        }
    }

    function purchaseErrorMessage(reason, item, saldo, payload) {
        const name = item ? item.nama : "Item";
        const payloadHarga = Number(payload && payload.harga);
        const harga = Number.isFinite(payloadHarga) && payloadHarga > 0 ? payloadHarga : (item ? item.harga : 0);
        switch (reason) {
            case "koin_kurang":
                return `Koin belum cukup untuk ${name}. Butuh ${formatNumber(harga)} Koin, saldo kamu ${formatNumber(saldo)} Koin.`;
            case "item_tidak_aktif":
                return `${name} belum aktif dijual. Coba lagi nanti.`;
            case "sudah_dimiliki":
                return `Kamu sudah memiliki ${name}.`;
            case "batas_kepemilikan":
                return `Batas kepemilikan ${name} sudah tercapai.`;
            case "item_tidak_ditemukan":
                return "Item tidak ditemukan di Toko.";
            default:
                return `Pembelian ${name} gagal. Coba lagi beberapa saat lagi.`;
        }
    }

    function equipErrorMessage(reason, item) {
        const name = item ? item.nama : "Item";
        switch (reason) {
            case "item_tidak_ditemukan":
                return "Item tidak ditemukan.";
            case "bukan_kosmetik":
                return `${name} bukan item kosmetik yang bisa dipasang.`;
            case "item_tidak_aktif":
                return `${name} belum aktif dipakai.`;
            case "belum_dimiliki":
                return `Kamu belum memiliki ${name}.`;
            default:
                return `${name} gagal dipasang. Coba lagi beberapa saat lagi.`;
        }
    }

    function expireAuthSafely() {
        if (typeof handleExpiredAuthSession === "function") {
            try {
                handleExpiredAuthSession();
                return;
            } catch (error) {
                // Lanjut ke notifikasi cadangan.
            }
        }
        notify("Sesi login sudah berakhir. Silakan masuk lagi.", "warn");
    }

    /* ---------- RPC ---------- */

    async function callRpc(fnName, args) {
        const client = getClient();
        if (!client || typeof client.rpc !== "function") {
            return {
                data: null,
                error: makeLocalError("ECONOMY_RPC_UNAVAILABLE", "Fitur Toko Koin belum tersedia di perangkat ini.")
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

    function parseObject(data) {
        return data && typeof data === "object" && !Array.isArray(data) ? data : {};
    }

    /* ---------- Topbar & avatar ---------- */

    function updateTopbarCoin() {
        const chip = byId("topbar-coin");
        const valueEl = byId("topbar-coin-value");
        if (!chip || !valueEl) return;
        const user = getUser();
        if (window.NihongoThemes && typeof window.NihongoThemes.apply === "function") {
            try {
                // Tamu/keluar akun melepas tema; pengguna login memakai data cache/server.
                // undefined berarti data akun belum dimuat sehingga tema saat ini ditahan.
                const data = user ? currentData() : null;
                window.NihongoThemes.apply(user ? (data ? data.tema_item_id : undefined) : null);
            } catch (error) {
                // Tema tidak boleh menghalangi pembaruan saldo Koin.
            }
        }
        if (!user) {
            chip.classList.add("hidden");
            chip.setAttribute("aria-label", "Toko Koin");
            return;
        }
        const data = currentData();
        const saldo = data ? data.saldo_koin : 0;
        chip.classList.remove("hidden");
        valueEl.textContent = formatNumber(saldo);
        chip.setAttribute("aria-label", `Saldo ${formatNumber(saldo)} Koin. Buka Toko Koin.`);
        chip.title = `Saldo ${formatNumber(saldo)} Koin · Toko Koin`;
    }

    function refreshAuthAvatarElements() {
        if (window.NihongoAuth && typeof window.NihongoAuth.refreshAvatars === "function") {
            try {
                window.NihongoAuth.refreshAvatars();
            } catch (error) {
                // Abaikan kegagalan render avatar.
            }
        }
    }

    function getSelfAvatarExtras() {
        const data = currentData();
        return {
            frameItemId: data ? data.frame_item_id : null,
            photoUrl: data ? data.avatar_url : ""
        };
    }

    /* ---------- Salinan saldo/freeze dari RPC lain ---------- */

    function setBalanceFromServer(saldo) {
        const value = toNullableSaldo(saldo);
        if (value === null) return;
        const user = getUser();
        if (!user) return;
        const data = ensureDataForCurrentUser();
        data.saldo_koin = value;
        writeCache(user.id, data);
        updateTopbarCoin();
        if (isEconomyScreenActive()) renderActiveScreen();
    }

    function setFreezeCount(count) {
        const value = toNullableSaldo(count);
        if (value === null) return;
        const user = getUser();
        if (!user) return;
        const data = ensureDataForCurrentUser();
        data.jumlah_freeze = value;
        const freezeItem = data.items.find(item => item.id === "streak_freeze");
        if (freezeItem) freezeItem.dimiliki = value;
        writeCache(user.id, data);
        refreshStreakUi();
        if (isEconomyScreenActive()) renderActiveScreen();
    }

    function getFreezeCount() {
        const user = getUser();
        if (!user) return 0;
        const data = currentData();
        return data ? data.jumlah_freeze : 0;
    }

    function canUseStreakFreeze() {
        return Boolean(getUser() && hasRpc());
    }

    async function useStreakFreeze(dateKey) {
        if (!getUser()) return { ok: false, reason: "guest" };
        if (!hasRpc()) return { ok: false, reason: "unavailable" };
        const response = await callRpc("use_streak_freeze", { p_date: dateKey });
        if (response.error) {
            const kind = classifyError(response.error);
            if (kind === "auth") expireAuthSafely();
            return { ok: false, reason: kind };
        }
        const payload = parseObject(response.data);
        if (payload.jumlah_freeze !== undefined && payload.jumlah_freeze !== null) {
            setFreezeCount(payload.jumlah_freeze);
        }
        const protectedNow = payload.sukses === true
            && (payload.baru_dipakai === true
                || payload.sudah_dilindungi === true
                || (payload.alasan !== "tanggal_tidak_valid" && payload.alasan !== "freeze_habis" && Boolean(payload.freeze_date)));
        if (protectedNow) {
            return {
                ok: true,
                baruDipakai: payload.baru_dipakai === true,
                sudahDilindungi: payload.sudah_dilindungi === true,
                freezeDate: typeof payload.freeze_date === "string" ? payload.freeze_date : dateKey,
                jumlahFreeze: payload.jumlah_freeze === undefined ? null : toNonNegInt(payload.jumlah_freeze)
            };
        }
        return {
            ok: false,
            reason: typeof payload.alasan === "string" ? payload.alasan : "freeze_habis",
            jumlahFreeze: payload.jumlah_freeze === undefined ? null : toNonNegInt(payload.jumlah_freeze)
        };
    }

    /* ---------- Muat Toko ---------- */

    function resetForUser(userId) {
        state.seq += 1;
        state.userId = userId;
        state.loaded = false;
        state.loadedAt = 0;
        state.loading = false;
        state.errorKind = "";
        state.busy = "";
        state.busyItemId = "";
        state.data = userId ? readCache(userId) : null;
    }

    async function loadShop(options = {}) {
        const background = options && options.background === true;
        const force = options && options.force === true;
        const user = getUser();
        if (!user) {
            state.seq += 1;
            state.userId = null;
            state.data = null;
            state.loading = false;
            state.errorKind = "";
            updateTopbarCoin();
            if (isEconomyScreenActive()) renderActiveScreen();
            return;
        }
        if (state.userId !== user.id) {
            resetForUser(user.id);
            refreshAuthAvatarElements();
            if (isEconomyScreenActive()) renderActiveScreen();
        }
        if (state.loading) return;
        if (!force && state.loaded && Date.now() - state.loadedAt < 15000) return;

        const userId = user.id;
        const seq = ++state.seq;
        state.loading = true;
        if (!background && isEconomyScreenActive()) renderActiveScreen();

        const response = await callRpc("get_my_shop", {});
        if (seq !== state.seq) return;
        const current = getUser();
        if (!current || current.id !== userId) {
            state.loading = false;
            return;
        }
        state.loading = false;

        if (response.error) {
            const kind = classifyError(response.error);
            if (kind === "auth") {
                expireAuthSafely();
                return;
            }
            state.errorKind = kind;
            if (isEconomyScreenActive()) renderActiveScreen();
            return;
        }

        const data = normalizeShopData(response.data);
        state.userId = userId;
        state.data = data;
        state.loaded = true;
        state.loadedAt = Date.now();
        state.errorKind = "";
        writeCache(userId, data);
        updateTopbarCoin();
        refreshAuthAvatarElements();
        refreshStreakUi();
        if (isEconomyScreenActive()) renderActiveScreen();
    }

    /* ---------- Aksi beli, pasang, lepas ---------- */

    function findItem(itemId) {
        const data = currentData();
        const list = data && Array.isArray(data.items) ? data.items : catalogItems();
        return list.find(item => item.id === itemId) || catalogItems().find(item => item.id === itemId) || null;
    }

    function openBuyConfirm(itemId) {
        if (state.busy) return;
        const user = getUser();
        if (!user) {
            notify("Masuk dengan Google dulu untuk membeli item dengan Koin.", "info");
            return;
        }
        const item = findItem(itemId);
        if (!item) {
            notify("Item tidak ditemukan di Toko.", "warn");
            return;
        }
        if (!item.aktif) {
            notify(purchaseErrorMessage("item_tidak_aktif", item, 0, null), "warn");
            return;
        }
        const data = currentData();
        const saldo = data ? data.saldo_koin : 0;
        const cosmeticOwned = item.tipe === "cosmetic" && item.dimiliki >= 1;
        if (cosmeticOwned) {
            notify(purchaseErrorMessage("sudah_dimiliki", item, saldo, null), "warn");
            return;
        }
        if (item.dimiliki >= item.maks_dimiliki) {
            notify(purchaseErrorMessage("batas_kepemilikan", item, saldo, null), "warn");
            return;
        }
        const message = item.tipe === "consumable"
            ? `Beli ${item.nama} seharga ${formatNumber(item.harga)} Koin? Saldo kamu ${formatNumber(saldo)} Koin. Jumlah dimiliki saat ini ${item.dimiliki}/${item.maks_dimiliki}.`
            : `Beli ${item.nama} seharga ${formatNumber(item.harga)} Koin? Saldo kamu ${formatNumber(saldo)} Koin. Item kosmetik cukup dibeli sekali.`;
        if (typeof openModal !== "function") {
            buyItem(itemId);
            return;
        }
        safePlaySfx("click");
        openModal({
            kicker: "KONFIRMASI BELANJA",
            title: `Beli ${item.nama}?`,
            message,
            confirmText: `Beli · ${formatNumber(item.harga)} Koin`,
            danger: false,
            onConfirm: () => buyItem(itemId)
        });
    }

    async function buyItem(itemId) {
        if (state.busy) return;
        const user = getUser();
        if (!user) {
            notify("Masuk dengan Google dulu untuk membeli item dengan Koin.", "info");
            return;
        }
        if (!hasRpc()) {
            state.errorKind = "unavailable";
            notify(errorMessage("unavailable"), "warn");
            if (isEconomyScreenActive()) renderActiveScreen();
            return;
        }
        const item = findItem(itemId);
        if (!item) {
            notify("Item tidak ditemukan di Toko.", "warn");
            return;
        }

        state.busy = "buy";
        state.busyItemId = itemId;
        if (isEconomyScreenActive()) renderActiveScreen();

        const response = await callRpc("buy_item", { p_item_id: itemId });
        state.busy = "";
        state.busyItemId = "";

        if (response.error) {
            const kind = classifyError(response.error);
            if (kind === "auth") {
                expireAuthSafely();
                return;
            }
            notify(errorMessage(kind), "warn");
            if (isEconomyScreenActive()) renderActiveScreen();
            return;
        }

        const payload = parseObject(response.data);
        const saldoBaru = toNullableSaldo(payload.saldo_koin);
        const data = ensureDataForCurrentUser();
        if (saldoBaru !== null) data.saldo_koin = saldoBaru;

        if (payload.sukses === true) {
            const target = data.items.find(entry => entry.id === itemId);
            if (target) {
                target.dimiliki = payload.jumlah_dimiliki !== undefined && payload.jumlah_dimiliki !== null
                    ? toNonNegInt(payload.jumlah_dimiliki)
                    : target.dimiliki + 1;
            }
            const tx = parseObject(payload.transaksi);
            const txDelta = toSignedInt(tx.delta) || -item.harga;
            const txRecord = {
                delta: txDelta,
                alasan: typeof tx.alasan === "string" && tx.alasan ? tx.alasan : "purchase",
                ref_key: typeof tx.ref_key === "string" ? tx.ref_key : "",
                created_at: typeof tx.created_at === "string" && tx.created_at ? tx.created_at : new Date().toISOString()
            };
            data.riwayat = [txRecord, ...(Array.isArray(data.riwayat) ? data.riwayat : [])].slice(0, HISTORY_LIMIT);
            saveCurrentData(data);
            notify(`${item.nama} berhasil dibeli!`, "success");
            return;
        }

        const saldoTampil = saldoBaru !== null ? saldoBaru : data.saldo_koin;
        notify(purchaseErrorMessage(String(payload.alasan || ""), item, saldoTampil, payload), "warn");
        saveCurrentData(data);
    }

    async function equipItem(itemId) {
        if (state.busy) return;
        const user = getUser();
        if (!user) {
            notify("Masuk dengan Google dulu untuk memasang item.", "info");
            return;
        }
        if (!hasRpc()) {
            state.errorKind = "unavailable";
            notify(errorMessage("unavailable"), "warn");
            if (isEconomyScreenActive()) renderActiveScreen();
            return;
        }
        const item = findItem(itemId);
        if (!item) {
            notify("Item tidak ditemukan.", "warn");
            return;
        }
        state.busy = "equip";
        state.busyItemId = itemId;
        if (isEconomyScreenActive()) renderActiveScreen();

        const response = await callRpc("equip_item", { p_item_id: itemId });
        state.busy = "";
        state.busyItemId = "";

        if (response.error) {
            const kind = classifyError(response.error);
            if (kind === "auth") {
                expireAuthSafely();
                return;
            }
            notify(errorMessage(kind), "warn");
            if (isEconomyScreenActive()) renderActiveScreen();
            return;
        }

        const payload = parseObject(response.data);
        if (payload.sukses === true) {
            const data = ensureDataForCurrentUser();
            if (payload.frame_item_id !== undefined) data.frame_item_id = normalizeFrameId(payload.frame_item_id);
            if (payload.tema_item_id !== undefined) {
                data.tema_item_id = typeof payload.tema_item_id === "string" && payload.tema_item_id.trim()
                    ? payload.tema_item_id.trim()
                    : null;
            } else if (item.kategori === "frame") {
                data.frame_item_id = item.id;
            } else if (item.kategori === "tema") {
                data.tema_item_id = item.id;
            }
            saveCurrentData(data);
            notify(`${item.nama} berhasil dipasang.`, "success");
            return;
        }

        notify(equipErrorMessage(String(payload.alasan || ""), item), "warn");
        if (isEconomyScreenActive()) renderActiveScreen();
    }

    async function unequipItem(kategori) {
        if (state.busy) return;
        if (kategori !== "frame" && kategori !== "tema") return;
        const user = getUser();
        if (!user) {
            notify("Masuk dengan Google dulu untuk melepas item.", "info");
            return;
        }
        if (!hasRpc()) {
            state.errorKind = "unavailable";
            notify(errorMessage("unavailable"), "warn");
            if (isEconomyScreenActive()) renderActiveScreen();
            return;
        }
        state.busy = "unequip";
        state.busyItemId = kategori;
        if (isEconomyScreenActive()) renderActiveScreen();

        const response = await callRpc("unequip_item", { p_kategori: kategori });
        state.busy = "";
        state.busyItemId = "";

        if (response.error) {
            const kind = classifyError(response.error);
            if (kind === "auth") {
                expireAuthSafely();
                return;
            }
            notify(errorMessage(kind), "warn");
            if (isEconomyScreenActive()) renderActiveScreen();
            return;
        }

        const payload = parseObject(response.data);
        if (payload.sukses === true) {
            const data = ensureDataForCurrentUser();
            if (payload.frame_item_id !== undefined) data.frame_item_id = normalizeFrameId(payload.frame_item_id);
            else if (kategori === "frame") data.frame_item_id = null;
            if (payload.tema_item_id !== undefined) {
                data.tema_item_id = typeof payload.tema_item_id === "string" && payload.tema_item_id.trim()
                    ? payload.tema_item_id.trim()
                    : null;
            } else if (kategori === "tema") data.tema_item_id = null;
            saveCurrentData(data);
            notify(kategori === "frame" ? "Frame avatar dilepas." : "Tema suasana dilepas.", "success");
            return;
        }
        if (payload.alasan === "kategori_tidak_valid") {
            notify("Kategori item tidak valid.", "warn");
        } else {
            notify("Item gagal dilepas. Coba lagi beberapa saat lagi.", "warn");
        }
        if (isEconomyScreenActive()) renderActiveScreen();
    }

    /* ---------- Render layar ---------- */

    function isEconomyScreenActive() {
        return state.activeScreen === "shop-screen" || state.activeScreen === "inventory-screen";
    }

    function selfAvatar(profile, data, options = {}) {
        return avatarMarkup({
            avatarId: profile ? profile.avatar_id : "default",
            frameId: data ? data.frame_item_id : null,
            photoUrl: data ? data.avatar_url : "",
            showGoogleAvatar: Boolean(profile && profile.show_google_avatar === true),
            size: options.size || "md"
        });
    }

    function loadingMarkup(label) {
        return `<div class="economy-state economy-state--loading" role="status">
            <span class="rank-spinner" aria-hidden="true"></span>
            <h2>${escapeHtml(label)}</h2>
            <p>Mengambil data Koin terbaru dari server…</p>
        </div>`;
    }

    function errorMarkup(kind) {
        return `<div class="economy-state economy-state--error" role="alert">
            <span class="empty-jp" aria-hidden="true">未</span>
            <h2>Toko Koin belum bisa dimuat</h2>
            <p>${escapeHtml(errorMessage(kind))}</p>
            <button type="button" class="btn btn-ghost" data-economy-action="retry-shop">Coba lagi</button>
        </div>`;
    }

    function warningMarkup(kind) {
        return `<div class="economy-alert" role="status">
            <span>Data tersimpan ditampilkan; gagal memperbarui dari server. ${escapeHtml(errorMessage(kind))}</span>
            <button type="button" class="btn btn-ghost btn-small" data-economy-action="retry-shop">Coba lagi</button>
        </div>`;
    }

    function guestHeroMarkup(screen) {
        const isInventory = screen === "inventory-screen";
        return `<div class="economy-hero economy-hero--guest">
            <div class="economy-hero-copy">
                <span class="eyebrow">${isInventory ? "INVENTARIS · 持ち物" : "PRATINJAU TOKO · ショップ"}</span>
                <h2>${isInventory ? "Inventarismu menunggu setelah masuk" : "Koin didapat dari belajar, bukan dari uang"}</h2>
                <p class="economy-lead">${isInventory
                    ? "Item yang kamu beli dengan Koin akan tersimpan di akunmu. Masuk dengan Google untuk melihat dan memasang frame atau tema."
                    : "Selesaikan kuis dan baca materi baru untuk mengumpulkan Koin. Koin tidak pernah bisa dibeli dengan uang asli. Di bawah ini kamu bisa melihat pratinjau katalog Toko; pembelian tersedia setelah masuk."}</p>
            </div>
            <div class="economy-hero-actions">
                <button type="button" class="btn btn-primary" data-action="auth-login">Masuk dengan Google</button>
                <p class="economy-note">Tamu tetap bisa belajar dan bermain kuis seperti biasa.</p>
            </div>
        </div>`;
    }

    function framePreviewAvatar(item, profile, data) {
        if (item.kategori === "frame") {
            return avatarMarkup({
                avatarId: profile ? profile.avatar_id : "default",
                frameId: item.id,
                photoUrl: "",
                showGoogleAvatar: false,
                size: "md"
            });
        }
        if (item.kategori === "tema") {
            return `<span class="shop-theme-swatch" aria-hidden="true">${THEME_GLYPHS[item.id] || "✿"}</span>`;
        }
        return `<span class="shop-freeze-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M12 2v20"/><path d="m4.5 6.5 15 11"/><path d="m19.5 6.5-15 11"/><path d="m9 4 3 2 3-2"/><path d="m9 20 3-2 3 2"/><path d="m4 10 3-1-1-3"/><path d="m20 14-3 1 1 3"/><path d="m20 10-3-1 1-3"/><path d="m4 14 3 1-1 3"/>
            </svg>
        </span>`;
    }

    function shopCardActionMarkup(item, options) {
        const guest = Boolean(options && options.guest);
        const busy = Boolean(state.busy);
        const busyThis = state.busy === "buy" && state.busyItemId === item.id;
        const cosmetic = item.tipe === "cosmetic";
        const disabledAttr = busy ? " disabled" : "";
        const ariaBusy = busyThis ? ' aria-busy="true"' : "";

        if (!item.aktif) {
            return `<button type="button" class="btn btn-ghost shop-action" disabled>Belum tersedia</button>
                <span class="shop-action-note">${item.kategori === "tema" ? "Tema belum aktif dijual." : "Item belum aktif."}</span>`;
        }
        if (guest) {
            return `<span class="shop-action-note">Masuk untuk membeli dengan Koin</span>`;
        }
        if (cosmetic && item.dimiliki >= 1) {
            if (item.terpasang) {
                return `<button type="button" class="btn btn-ghost shop-action" disabled>Terpasang</button>
                    <span class="shop-action-note">Sudah dimiliki</span>`;
            }
            return `<button type="button" class="btn btn-primary shop-action" data-economy-action="equip" data-item-id="${escapeHtml(item.id)}"${disabledAttr}>Pasang</button>
                <span class="shop-action-note">Sudah dimiliki</span>`;
        }
        if (!cosmetic && item.dimiliki >= item.maks_dimiliki) {
            return `<button type="button" class="btn btn-ghost shop-action" disabled>Batas kepemilikan</button>
                <span class="shop-action-note">Maksimal ${item.maks_dimiliki} tersimpan</span>`;
        }
        return `<button type="button" class="btn btn-primary shop-action" data-economy-action="buy" data-item-id="${escapeHtml(item.id)}"${disabledAttr}${ariaBusy}>${busyThis ? "Memproses…" : `Beli · ${formatNumber(item.harga)} Koin`}</button>`;
    }

    function shopCardMarkup(item, options) {
        const guest = Boolean(options && options.guest);
        const profile = getProfile();
        const data = currentData();
        const badges = [];
        if (item.terpasang) badges.push('<span class="shop-badge is-equipped">Terpasang</span>');
        if (!item.aktif) badges.push('<span class="shop-badge is-inactive">Belum aktif</span>');
        if (item.dimiliki > 0) {
            badges.push(`<span class="shop-badge is-owned">Dimiliki ${item.dimiliki}/${item.maks_dimiliki}</span>`);
        }
        const themePreview = item.kategori === "tema"
            ? `<button type="button" class="btn btn-ghost shop-theme-preview" data-theme-preview="${escapeHtml(item.id)}">Coba 10 detik</button>`
            : "";
        return `<article class="shop-card${item.aktif ? "" : " is-inactive"}${item.terpasang ? " is-equipped" : ""}" data-item-id="${escapeHtml(item.id)}">
            <div class="shop-card-preview">${framePreviewAvatar(item, profile, data)}</div>
            <div class="shop-card-body">
                <div class="shop-card-head">
                    <h3>${escapeHtml(item.nama)}</h3>
                    <span class="shop-price">${formatNumber(item.harga)} <small>Koin</small></span>
                </div>
                <p class="shop-card-desc">${escapeHtml(item.deskripsi)}</p>
                ${badges.length ? `<div class="shop-card-badges">${badges.join("")}</div>` : ""}
                <div class="shop-card-actions">${themePreview}${shopCardActionMarkup(item, options)}</div>
            </div>
        </article>`;
    }

    function renderCatalogSections(items, options) {
        const groups = [
            { key: "streak", title: "Streak Freeze", note: "Pelindung streak sekali pakai. Maksimal 2 tersimpan." },
            { key: "frame", title: "Frame Avatar", note: "Bingkai SVG buatan sendiri untuk avatar. Pasang lewat Inventaris." },
            { key: "tema", title: "Tema Suasana", note: "Tema suasana hati aplikasi. Tema yang belum aktif akan tersedia setelah selesai diuji." }
        ];
        return groups.map(group => {
            const list = items.filter(item => item.kategori === group.key);
            if (!list.length) return "";
            return `<section class="shop-section" aria-labelledby="shop-section-${group.key}">
                <div class="economy-section-head">
                    <div>
                        <h2 id="shop-section-${group.key}">${group.title}</h2>
                        <p>${group.note}</p>
                    </div>
                    <span class="economy-count">${list.length} item</span>
                </div>
                <div class="shop-grid">${list.map(item => shopCardMarkup(item, options)).join("")}</div>
            </section>`;
        }).join("");
    }

    function historyMarkup(riwayat) {
        if (!riwayat.length) {
            return `<p class="economy-empty">Belum ada transaksi Koin. Koin dari kuis, materi baru, dan hadiah liga akan muncul di sini.</p>`;
        }
        return `<ol class="coin-history" aria-label="Riwayat koin terakhir">${riwayat.map(entry => {
            const gain = entry.delta > 0;
            const label = REASON_LABELS[entry.alasan] || entry.alasan || "Transaksi Koin";
            return `<li class="coin-history-row${gain ? " is-gain" : " is-spend"}">
                <span class="coin-history-amount">${formatSignedCoin(entry.delta)}</span>
                <span class="coin-history-reason">${escapeHtml(label)}</span>
                <time class="coin-history-time" datetime="${escapeHtml(entry.created_at)}">${escapeHtml(formatDateTime(entry.created_at))}</time>
            </li>`;
        }).join("")}</ol>`;
    }

    function signedHeroMarkup(data) {
        const profile = getProfile();
        const frameItem = data.items.find(item => item.id === data.frame_item_id);
        const temaItem = data.items.find(item => item.id === data.tema_item_id);
        return `<div class="economy-hero">
            <div class="economy-avatar-wrap">${selfAvatar(profile, data, { size: "lg" })}</div>
            <div class="economy-hero-copy">
                <span class="eyebrow">SALDO KOIN</span>
                <div class="economy-balance"><strong id="shop-balance">${formatNumber(data.saldo_koin)}</strong><span>Koin</span></div>
                <p class="economy-lead">Koin didapat dari XP Peringkat yang benar-benar diberikan server: <b>1 Koin tiap 10 XP Peringkat</b>. Koin tidak bisa dibeli dengan uang dan tidak memengaruhi XP atau hasil kuis.</p>
                <p class="economy-hero-meta">Streak Freeze: <b>${data.jumlah_freeze}</b> · Frame: <b>${escapeHtml(frameItem ? frameItem.nama : "Tidak ada")}</b> · Tema: <b>${escapeHtml(temaItem ? temaItem.nama : "Tidak ada")}</b></p>
            </div>
            <div class="economy-hero-actions">
                <button type="button" class="btn btn-ghost" data-action="open-inventory">Buka Inventaris</button>
            </div>
        </div>`;
    }

    function renderShop() {
        const root = byId("shop-root");
        if (!root) return;
        const user = getUser();
        if (!user) {
            root.innerHTML = `${guestHeroMarkup("shop-screen")}
                <div class="economy-banner economy-banner--guest">
                    <b>Mode pratinjau tamu.</b> Katalog di bawah hanya untuk dilihat. Masuk dengan Google untuk membeli item memakai Koin hasil belajar.
                </div>
                ${renderCatalogSections(catalogItems(), { guest: true })}
                <section class="shop-section" aria-labelledby="shop-section-history">
                    <div class="economy-section-head">
                        <div><h2 id="shop-section-history">Riwayat koin terakhir</h2><p>10 transaksi terbaru akunmu akan tampil di sini setelah masuk.</p></div>
                    </div>
                    <p class="economy-empty">Masuk dengan Google untuk melihat riwayat Koin.</p>
                </section>`;
            return;
        }
        if (state.userId !== user.id) resetForUser(user.id);
        const data = currentData();
        if (state.loading && !data) {
            root.innerHTML = loadingMarkup("Memuat Toko Koin…");
            return;
        }
        if (state.errorKind && !data) {
            root.innerHTML = errorMarkup(state.errorKind);
            return;
        }
        if (!data) {
            root.innerHTML = loadingMarkup("Memuat Toko Koin…");
            return;
        }
        root.innerHTML = `${signedHeroMarkup(data)}
            ${state.errorKind ? warningMarkup(state.errorKind) : ""}
            ${renderCatalogSections(data.items, { guest: false })}
            <section class="shop-section" aria-labelledby="shop-section-history">
                <div class="economy-section-head">
                    <div><h2 id="shop-section-history">Riwayat koin terakhir</h2><p>10 transaksi terbaru: perolehan dari belajar dan belanja di Toko.</p></div>
                    <span class="economy-count">${data.riwayat.length}/10</span>
                </div>
                ${historyMarkup(data.riwayat)}
            </section>`;
    }

    function renderInventory() {
        const root = byId("inventory-root");
        if (!root) return;
        const user = getUser();
        if (!user) {
            root.innerHTML = guestHeroMarkup("inventory-screen");
            return;
        }
        if (state.userId !== user.id) resetForUser(user.id);
        const data = currentData();
        if (state.loading && !data) {
            root.innerHTML = loadingMarkup("Memuat Inventaris…");
            return;
        }
        if (state.errorKind && !data) {
            root.innerHTML = errorMarkup(state.errorKind);
            return;
        }
        if (!data) {
            root.innerHTML = loadingMarkup("Memuat Inventaris…");
            return;
        }
        const profile = getProfile();
        const owned = data.items.filter(item => item.dimiliki > 0);
        const busy = Boolean(state.busy);
        const cards = owned.map(item => {
            const busyThis = state.busyItemId === item.id || state.busyItemId === item.kategori;
            const disabledAttr = busy ? " disabled" : "";
            let action = "";
            if (item.tipe === "cosmetic") {
                if (!item.aktif) {
                    action = `<button type="button" class="btn btn-ghost shop-action" disabled>Belum aktif</button>`;
                } else if (item.terpasang) {
                    action = `<button type="button" class="btn btn-ghost shop-action" data-economy-action="unequip" data-kategori="${escapeHtml(item.kategori)}"${disabledAttr}${busyThis ? ' aria-busy="true"' : ""}>${busyThis ? "Memproses…" : "Lepas"}</button>`;
                } else {
                    action = `<button type="button" class="btn btn-primary shop-action" data-economy-action="equip" data-item-id="${escapeHtml(item.id)}"${disabledAttr}${busyThis ? ' aria-busy="true"' : ""}>${busyThis ? "Memproses…" : "Pasang"}</button>`;
                }
            } else {
                action = `<span class="shop-action-note">Dipakai otomatis saat streak akan putus.</span>`;
            }
            const preview = item.kategori === "frame"
                ? avatarMarkup({
                    avatarId: profile ? profile.avatar_id : "default",
                    frameId: item.id,
                    photoUrl: "",
                    showGoogleAvatar: false,
                    size: "md"
                })
                : `<span class="${item.kategori === "tema" ? "shop-theme-swatch" : "shop-freeze-icon"}" aria-hidden="true">${item.kategori === "tema" ? (THEME_GLYPHS[item.id] || "✿") : "❄"}</span>`;
            const badges = [];
            if (item.terpasang) badges.push('<span class="shop-badge is-equipped">Terpasang</span>');
            if (!item.aktif) badges.push('<span class="shop-badge is-inactive">Belum aktif</span>');
            badges.push(`<span class="shop-badge is-owned">Jumlah ${item.dimiliki}/${item.maks_dimiliki}</span>`);
            return `<article class="shop-card inventory-card${item.terpasang ? " is-equipped" : ""}" data-item-id="${escapeHtml(item.id)}">
                <div class="shop-card-preview">${preview}</div>
                <div class="shop-card-body">
                    <div class="shop-card-head">
                        <h3>${escapeHtml(item.nama)}</h3>
                    </div>
                    <p class="shop-card-desc">${escapeHtml(item.deskripsi)}</p>
                    <div class="shop-card-badges">${badges.join("")}</div>
                    <div class="shop-card-actions">${action}</div>
                </div>
            </article>`;
        }).join("");
        const frameItem = data.items.find(item => item.id === data.frame_item_id);
        const temaItem = data.items.find(item => item.id === data.tema_item_id);
        root.innerHTML = `<div class="economy-hero">
                <div class="economy-avatar-wrap">${selfAvatar(profile, data, { size: "lg" })}</div>
                <div class="economy-hero-copy">
                    <span class="eyebrow">PERLENGKAPAN TERPASANG</span>
                    <h2>${escapeHtml(profile ? `@${profile.username}` : "Inventarismu")}</h2>
                    <p class="economy-hero-meta">Frame: <b>${escapeHtml(frameItem ? frameItem.nama : "Tidak ada")}</b> · Tema: <b>${escapeHtml(temaItem ? temaItem.nama : "Tidak ada")}</b> · Streak Freeze: <b>${data.jumlah_freeze}</b></p>
                    <p class="economy-note">Saldo Koin: <b>${formatNumber(data.saldo_koin)} Koin</b>. Reset progres belajar tidak menghapus Koin, inventaris, atau perlengkapan.</p>
                </div>
                <div class="economy-hero-actions">
                    <button type="button" class="btn btn-ghost" data-action="open-shop">Kembali ke Toko</button>
                </div>
            </div>
            ${state.errorKind ? warningMarkup(state.errorKind) : ""}
            <section class="shop-section" aria-labelledby="inventory-owned-title">
                <div class="economy-section-head">
                    <div><h2 id="inventory-owned-title">Item yang dimiliki</h2><p>Pasang atau lepas frame dan tema. Perubahan perlengkapan hanya lewat server.</p></div>
                    <span class="economy-count">${owned.length} jenis item</span>
                </div>
                ${owned.length
                    ? `<div class="shop-grid inventory-grid">${cards}</div>`
                    : `<p class="economy-empty">Belum ada item di inventaris. Buka Toko Koin untuk membeli Streak Freeze atau frame avatar.</p>`}
            </section>`;
    }

    function renderActiveScreen() {
        if (state.activeScreen === "shop-screen") renderShop();
        else if (state.activeScreen === "inventory-screen") renderInventory();
    }

    /* ---------- Navigasi & hook auth ---------- */

    function openShop() {
        if (!byId("shop-screen")) return;
        if (typeof showScreen === "function") showScreen("shop-screen");
    }

    function openInventory() {
        if (!byId("inventory-screen")) return;
        if (typeof showScreen === "function") showScreen("inventory-screen");
    }

    function onScreenChange(id) {
        const next = id === "shop-screen" || id === "inventory-screen" ? id : "";
        state.activeScreen = next;
        if (!next) return;
        const user = getUser();
        if (!user) {
            state.userId = null;
            state.data = null;
            state.loading = false;
            state.errorKind = "";
            renderActiveScreen();
            return;
        }
        if (state.userId !== user.id) {
            resetForUser(user.id);
            updateTopbarCoin();
            refreshAuthAvatarElements();
            renderActiveScreen();
            loadShop({ background: Boolean(state.data), force: true });
            return;
        }
        renderActiveScreen();
        if (!state.loading && (!state.loaded || state.errorKind)) {
            loadShop({ background: Boolean(state.data), force: true });
        }
    }

    function syncAuthState() {
        const user = getUser();
        if (!user) {
            state.seq += 1;
            state.userId = null;
            state.loaded = false;
            state.loading = false;
            state.errorKind = "";
            state.busy = "";
            state.busyItemId = "";
            state.data = null;
            updateTopbarCoin();
            if (isEconomyScreenActive()) renderActiveScreen();
            return;
        }
        if (state.userId !== user.id) {
            resetForUser(user.id);
            updateTopbarCoin();
            refreshAuthAvatarElements();
            if (isEconomyScreenActive()) renderActiveScreen();
            loadShop({ background: Boolean(state.data), force: true });
            return;
        }
        updateTopbarCoin();
        if (!state.loaded && !state.loading) {
            loadShop({ background: Boolean(state.data), force: true });
        }
    }

    function onAuthChanged() {
        syncAuthState();
    }

    function onAuthSignedOut() {
        syncAuthState();
    }

    function onProfileUpdated() {
        refreshAuthAvatarElements();
        if (getUser() && hasRpc()) {
            loadShop({ background: true, force: true });
        }
    }

    /* ---------- Event delegasi ---------- */

    document.addEventListener("click", event => {
        const target = event.target;
        if (!target || typeof target.closest !== "function") return;
        const trigger = target.closest("[data-economy-action]");
        if (!trigger) return;
        const action = trigger.dataset.economyAction;
        switch (action) {
            case "open-shop":
                safePlaySfx("click");
                openShop();
                break;
            case "buy":
                openBuyConfirm(trigger.dataset.itemId || "");
                break;
            case "equip":
                safePlaySfx("click");
                equipItem(trigger.dataset.itemId || "");
                break;
            case "unequip":
                safePlaySfx("click");
                unequipItem(trigger.dataset.kategori || "");
                break;
            case "retry-shop":
                safePlaySfx("click");
                if (getUser()) loadShop({ force: true });
                break;
            default:
                break;
        }
    });

    /* ---------- Inisialisasi ---------- */

    updateTopbarCoin();
    if (getUser()) syncAuthState();
    else if (isEconomyScreenActive()) renderActiveScreen();

    window.NihongoEconomy = {
        CATALOG: catalogItems(),
        openShop: openShop,
        openInventory: openInventory,
        onScreenChange: onScreenChange,
        onAuthChanged: onAuthChanged,
        onAuthSignedOut: onAuthSignedOut,
        onProfileUpdated: onProfileUpdated,
        setBalanceFromServer: setBalanceFromServer,
        setFreezeCount: setFreezeCount,
        getFreezeCount: getFreezeCount,
        getSelfAvatarExtras: getSelfAvatarExtras,
        canUseStreakFreeze: canUseStreakFreeze,
        useStreakFreeze: useStreakFreeze,
        refresh: () => loadShop({ force: true }),
        _state: state
    };
})();
