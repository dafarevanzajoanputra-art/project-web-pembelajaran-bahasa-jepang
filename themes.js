/* Tema suasana (Tahap 5). Konfigurasi semua tema ada di sini dan themes.css. */
(function () {
    "use strict";
    const KEY = "nn_skin";
    const root = document.documentElement;
    // night: tema berlatar gelap, memakai gaya komponen mode gelap yang sudah ada
    const THEMES = {
        theme_sakura: { skin: "sakura", notes: [1046, 1318, 1568], wave: "sine", particles: 9 },
        theme_gakkou: { skin: "gakkou", night: true, notes: [659, 523, 587, 392], wave: "triangle", particles: 8 },
        theme_washitsu: { skin: "washitsu", notes: [330, 247], wave: "square", particles: 4, length: 0.08 },
        theme_matsuri: { skin: "matsuri", night: true, notes: [90, 90, 130], wave: "sine", particles: 3 },
        theme_suizokukan: { skin: "suizokukan", night: true, notes: [300, 520, 760], wave: "sine", particles: 9, rise: 1.8 }
    };
    let active = null;
    let previewTimer = 0;
    let equipped = null;
    let userMode = root.getAttribute("data-theme");

    function syncMode() {
        const current = root.getAttribute("data-theme");
        const night = active && THEMES[active].night;
        if (night && current !== "dark") {
            userMode = current;
            root.setAttribute("data-theme", "dark");
        }
    }
    function restoreMode() {
        if (!active || !THEMES[active].night) return;
        if (userMode === null) root.removeAttribute("data-theme");
        else root.setAttribute("data-theme", userMode);
    }
    new MutationObserver(syncMode).observe(root, { attributes: true, attributeFilter: ["data-theme"] });

    function decorate() {
        document.querySelectorAll(".skin-fx").forEach(el => el.remove());
        if (!active || !document.body) return;
        const layer = document.createElement("div");
        layer.className = "skin-fx";
        layer.setAttribute("aria-hidden", "true");
        for (let i = 0; i < THEMES[active].particles; i++) {
            const p = document.createElement("i");
            p.style.setProperty("--x", ((i * 41 + 7) % 95) + "%");
            p.style.setProperty("--i", i);
            layer.appendChild(p);
        }
        document.body.appendChild(layer);
    }

    function show(id) {
        const next = THEMES[id] ? id : null;
        if (next === active) return;
        restoreMode();
        active = next;
        if (active) root.setAttribute("data-skin", THEMES[active].skin);
        else root.removeAttribute("data-skin");
        syncMode();
        decorate();
    }

    // undefined = data belum dimuat, biarkan tema yang sekarang
    function apply(id) {
        if (id === undefined) return;
        equipped = THEMES[id] ? id : null;
        try {
            if (equipped) localStorage.setItem(KEY, equipped);
            else localStorage.removeItem(KEY);
        } catch (error) { /* cache opsional */ }
        if (!previewTimer) show(equipped);
    }

    function chime() {
        if (!active || typeof getSettings !== "function" || !getSettings().sound) return false;
        const context = getAudioContext();
        if (!context) return false;
        const t = THEMES[active];
        t.notes.forEach((f, i) => playTone(context, f, i * 0.16, t.length || 0.35, t.wave,
            t.wave === "square" ? 0.025 : 0.06, t.rise ? f * t.rise : 0));
        return true;
    }

    function preview(id) {
        clearTimeout(previewTimer);
        show(id);
        chime();
        if (typeof showToast === "function") showToast("Pratinjau tema selama 10 detik.", "info");
        previewTimer = setTimeout(() => { previewTimer = 0; show(equipped); }, 10000);
    }

    if (typeof playSfx === "function") {
        const basePlay = playSfx;
        window.playSfx = name => {
            if ((name === "correct" || name === "win") && chime()) return;
            basePlay(name);
        };
    }
    document.addEventListener("click", event => {
        const button = event.target.closest && event.target.closest("[data-theme-preview]");
        if (button) preview(button.dataset.themePreview);
    });

    window.NihongoThemes = { apply, preview };
    try { apply(localStorage.getItem(KEY)); } catch (error) { /* abaikan */ }
})();
