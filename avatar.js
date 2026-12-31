"use strict";

/* ============================================================
   KOMPONEN AVATAR BERSAMA (TAHAP 5)
   - Emoji preset dari AUTH_AVATARS.
   - 10 frame SVG buatan sendiri (tidak menutupi wajah).
   - Foto Google hanya dari URL https://lh3.googleusercontent.com/
     dengan referrerpolicy="no-referrer" dan fallback emoji.
   ============================================================ */

(() => {
    const FALLBACK_PRESETS = [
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

    const PHOTO_URL_PATTERN = /^https:\/\/lh3\.googleusercontent\.com\/[A-Za-z0-9._~:/?#@!$&()*+,;=%-]+$/;

    const FRAME_SVGS = {
        frame_sakura: `
            <svg class="avatar-frame-svg" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
                <circle cx="32" cy="32" r="28.5" fill="none" stroke="#d96b93" stroke-width="2.6"/>
                <circle cx="32" cy="32" r="30.4" fill="none" stroke="#f5b8cb" stroke-width="1" stroke-dasharray="2 4"/>
                <g fill="#f6a9c2" stroke="#c95680" stroke-width="0.7">
                    <circle cx="32" cy="2.8" r="2.2"/><circle cx="29.4" cy="4.4" r="2"/><circle cx="34.6" cy="4.4" r="2"/><circle cx="30.4" cy="6.7" r="1.9"/><circle cx="33.6" cy="6.7" r="1.9"/>
                    <circle cx="59.6" cy="20" r="2"/><circle cx="57.4" cy="21.4" r="1.9"/><circle cx="61" cy="22.8" r="1.8"/><circle cx="56.3" cy="24.3" r="1.8"/><circle cx="58.9" cy="25.6" r="1.7"/>
                    <circle cx="6" cy="47" r="2"/><circle cx="8.3" cy="48.5" r="1.8"/><circle cx="4.4" cy="49.8" r="1.9"/><circle cx="9.4" cy="51.4" r="1.7"/><circle cx="6.7" cy="52.7" r="1.8"/>
                </g>
                <g fill="#fff3f8">
                    <circle cx="32" cy="4" r="0.9"/><circle cx="58.4" cy="22" r="0.8"/><circle cx="7.2" cy="49.6" r="0.8"/>
                </g>
            </svg>`,
        frame_bambu: `
            <svg class="avatar-frame-svg" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
                <circle cx="32" cy="32" r="28.7" fill="none" stroke="#4c8a4f" stroke-width="3"/>
                <circle cx="32" cy="32" r="28.7" fill="none" stroke="#9ccf83" stroke-width="1.2" stroke-dasharray="7 3"/>
                <g fill="#3f7c43">
                    <ellipse cx="8" cy="13" rx="7" ry="2.4" transform="rotate(-38 8 13)"/>
                    <ellipse cx="55" cy="12" rx="7" ry="2.4" transform="rotate(36 55 12)"/>
                    <ellipse cx="57" cy="52" rx="6" ry="2.2" transform="rotate(-34 57 52)"/>
                    <ellipse cx="8" cy="53" rx="6" ry="2.2" transform="rotate(34 8 53)"/>
                </g>
                <g fill="#7fbd68">
                    <ellipse cx="5.5" cy="9.4" rx="4.5" ry="1.5" transform="rotate(-24 5.5 9.4)"/>
                    <ellipse cx="58" cy="8.6" rx="4.5" ry="1.5" transform="rotate(22 58 8.6)"/>
                    <ellipse cx="58.8" cy="56" rx="4" ry="1.4" transform="rotate(-20 58.8 56)"/>
                </g>
                <g stroke="#2f5f35" stroke-width="1.3" stroke-linecap="round">
                    <path d="M27 3.4h10"/><path d="M60.2 29v8"/><path d="M27 60.6h10"/><path d="M3.8 27v8"/>
                </g>
            </svg>`,
        frame_ombak: `
            <svg class="avatar-frame-svg" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
                <circle cx="32" cy="32" r="28.4" fill="none" stroke="#2f6f9f" stroke-width="2.6"/>
                <g fill="none" stroke="#7fc0e0" stroke-width="2" stroke-linecap="round">
                    <path d="M4 24c5-7 10-7 15 0s10 7 15 0"/>
                    <path d="M30 24c5-7 10-7 15 0s10 7 15 0"/>
                    <path d="M4 45c5-7 10-7 15 0s10 7 15 0"/>
                    <path d="M30 45c5-7 10-7 15 0s10 7 15 0"/>
                </g>
                <g fill="#e9f7ff">
                    <circle cx="8" cy="17" r="1.8"/><circle cx="26" cy="15" r="1.4"/>
                    <circle cx="56" cy="17" r="1.8"/><circle cx="38" cy="15" r="1.4"/>
                    <circle cx="8" cy="53" r="1.6"/><circle cx="56" cy="53" r="1.6"/>
                </g>
            </svg>`,
        frame_daruma: `
            <svg class="avatar-frame-svg" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
                <circle cx="32" cy="32" r="28.8" fill="none" stroke="#b8322c" stroke-width="3.4"/>
                <circle cx="32" cy="32" r="26.2" fill="none" stroke="#e7b84c" stroke-width="1.2" stroke-dasharray="3 3"/>
                <g fill="#e7b84c">
                    <circle cx="32" cy="3.2" r="2.4"/><circle cx="32" cy="60.8" r="2.4"/>
                    <circle cx="3.2" cy="32" r="2.4"/><circle cx="60.8" cy="32" r="2.4"/>
                    <circle cx="11.5" cy="11.5" r="1.8"/><circle cx="52.5" cy="11.5" r="1.8"/>
                    <circle cx="11.5" cy="52.5" r="1.8"/><circle cx="52.5" cy="52.5" r="1.8"/>
                </g>
                <path d="M27 6.4c3 2.2 7 2.2 10 0" fill="none" stroke="#f6d77e" stroke-width="1.6" stroke-linecap="round"/>
            </svg>`,
        frame_torii: `
            <svg class="avatar-frame-svg" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
                <circle cx="32" cy="32" r="28.2" fill="none" stroke="#a43a2e" stroke-width="2.4"/>
                <g fill="#c84437">
                    <path d="M15 2.8c6 1.6 28 1.6 34 0l1 3.2c-7 1.3-29 1.3-36 0Z"/>
                    <rect x="18" y="6" width="3.8" height="10" rx="1"/>
                    <rect x="42.2" y="6" width="3.8" height="10" rx="1"/>
                    <path d="M15 58.4c6-1.6 28-1.6 34 0l1-3.2c-7-1.3-29-1.3-36 0Z"/>
                    <rect x="18" y="48" width="3.8" height="10" rx="1"/>
                    <rect x="42.2" y="48" width="3.8" height="10" rx="1"/>
                </g>
                <rect x="20" y="10.6" width="24" height="2.6" rx="1" fill="#e7b84c"/>
                <rect x="20" y="51" width="24" height="2.6" rx="1" fill="#e7b84c"/>
            </svg>`,
        frame_lampion: `
            <svg class="avatar-frame-svg" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
                <circle cx="32" cy="32" r="28.4" fill="none" stroke="#b8452f" stroke-width="2.6"/>
                <g>
                    <path d="M12 2v5M52 2v5" stroke="#7d3324" stroke-width="1.6" stroke-linecap="round"/>
                    <rect x="6.4" y="7" width="11.2" height="2.4" rx="1.2" fill="#e7b84c"/>
                    <ellipse cx="12" cy="13.2" rx="5.6" ry="4.6" fill="#d94b3a"/>
                    <ellipse cx="12" cy="13.2" rx="3.2" ry="4.6" fill="#f2c567"/>
                    <rect x="6.4" y="17.2" width="11.2" height="2.2" rx="1.1" fill="#e7b84c"/>
                    <path d="M12 19.4v4" stroke="#e7b84c" stroke-width="1.4" stroke-linecap="round"/>
                    <rect x="46.4" y="7" width="11.2" height="2.4" rx="1.2" fill="#e7b84c"/>
                    <ellipse cx="52" cy="13.2" rx="5.6" ry="4.6" fill="#d94b3a"/>
                    <ellipse cx="52" cy="13.2" rx="3.2" ry="4.6" fill="#f2c567"/>
                    <rect x="46.4" y="17.2" width="11.2" height="2.2" rx="1.1" fill="#e7b84c"/>
                    <path d="M52 19.4v4" stroke="#e7b84c" stroke-width="1.4" stroke-linecap="round"/>
                </g>
                <circle cx="48" cy="56" r="3" fill="#e7b84c"/>
                <circle cx="16" cy="56" r="2.2" fill="#e7b84c"/>
            </svg>`,
        frame_bangau: `
            <svg class="avatar-frame-svg" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
                <circle cx="32" cy="32" r="28.4" fill="none" stroke="#d8d2c2" stroke-width="2.4"/>
                <g fill="#fbf7ee" stroke="#b7ad96" stroke-width="0.8">
                    <path d="M50 2.6 58.4 8 50 12.4 53 8Z"/>
                    <path d="M50.6 4.8 55.6 8 50.6 10.6Z" fill="#e7b84c" stroke="none"/>
                    <path d="M6.4 52 14.8 57.4 6.4 61.8 9.4 57.4Z"/>
                    <path d="M52 46 60 51.4 52 56.8 55 51.4Z"/>
                </g>
                <path d="M47.4 6.6 52 8 47.2 10" fill="none" stroke="#b7ad96" stroke-width="0.9"/>
                <path d="M11 55.4 15 57.4 11 59.4" fill="none" stroke="#b7ad96" stroke-width="0.9"/>
                <circle cx="6.8" cy="24" r="2.2" fill="#c84437"/>
                <circle cx="57.2" cy="40" r="2.2" fill="#c84437"/>
            </svg>`,
        frame_koi: `
            <svg class="avatar-frame-svg" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
                <circle cx="32" cy="32" r="28.5" fill="none" stroke="#2f6f86" stroke-width="2.6"/>
                <g>
                    <path d="M20 5.4c8-3.4 15 0 20 4-4 4-12 5-18 1.6-1.6-1.6-2.2-3.8-2-5.6Z" fill="#f4f1e6" stroke="#c84437" stroke-width="0.9"/>
                    <path d="M25 9.4c3.4 1 6.2 2.4 8.8 4.2-2 2-5 2.4-8 1.2Z" fill="#c84437" opacity="0.85"/>
                    <path d="M44 58.6c-8 3.4-15 0-20-4 4-4 12-5 18-1.6 1.6 1.6 2.2 3.8 2 5.6Z" fill="#f2b45c" stroke="#a43a2e" stroke-width="0.9"/>
                    <path d="M39 54.6c-3.4-1-6.2-2.4-8.8-4.2 2-2 5-2.4 8-1.2Z" fill="#c84437" opacity="0.85"/>
                </g>
                <g fill="#bfe7f2">
                    <circle cx="53" cy="24" r="1.4"/><circle cx="11" cy="40" r="1.4"/><circle cx="57" cy="34" r="1"/>
                </g>
            </svg>`,
        frame_usagi: `
            <svg class="avatar-frame-svg" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
                <circle cx="32" cy="32" r="28.3" fill="none" stroke="#3d4f86" stroke-width="2.6"/>
                <path d="M45 4.5a7.5 7.5 0 1 0 7.4 9.3A6 6 0 0 1 45 4.5Z" fill="#f2cc6b"/>
                <g fill="#f6f1e4" stroke="#c8bfa9" stroke-width="0.7">
                    <ellipse cx="10" cy="53" rx="3.4" ry="5.4" transform="rotate(-24 10 53)"/>
                    <ellipse cx="17" cy="55" rx="3.4" ry="5.4" transform="rotate(18 17 55)"/>
                    <circle cx="13.5" cy="57.4" r="4.2"/>
                </g>
                <circle cx="12.2" cy="57" r="0.7" fill="#3d4f86"/>
                <circle cx="15" cy="57" r="0.7" fill="#3d4f86"/>
                <g fill="#f2cc6b">
                    <circle cx="7" cy="24" r="1.2"/><circle cx="58" cy="44" r="1.2"/>
                    <circle cx="54" cy="15" r="1"/>
                </g>
            </svg>`,
        frame_fuji: `
            <svg class="avatar-frame-svg" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
                <circle cx="32" cy="32" r="28.5" fill="none" stroke="#c39a43" stroke-width="3"/>
                <circle cx="32" cy="32" r="26.1" fill="none" stroke="#f1d58c" stroke-width="1" stroke-dasharray="3 3"/>
                <path d="M17 60.4 32 44.6l15 15.8Z" fill="#4d6f86"/>
                <path d="M26.4 51.8 32 44.6l5.6 7.2-2.8-2-2.8 2.8-2.8-2.8Z" fill="#fbf8ef"/>
                <circle cx="48" cy="9" r="4.2" fill="#e7b84c"/>
                <g stroke="#f1d58c" stroke-width="1.2" stroke-linecap="round">
                    <path d="M8 15h5"/><path d="M13 12h4"/><path d="M51 36h5"/><path d="M46 39h4"/>
                </g>
            </svg>`
    };

    const FRAME_IDS = Object.keys(FRAME_SVGS);

    function escapeHtml(value) {
        return String(value == null ? "" : value)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    function getPresetList() {
        try {
            if (typeof AUTH_AVATARS !== "undefined" && Array.isArray(AUTH_AVATARS) && AUTH_AVATARS.length) {
                return AUTH_AVATARS;
            }
        } catch (error) {
            // Pakai daftar cadangan di bawah.
        }
        return FALLBACK_PRESETS;
    }

    function getPreset(avatarId) {
        const presets = getPresetList();
        const match = presets.find(preset => preset.id === avatarId);
        return match || presets[0] || FALLBACK_PRESETS[0];
    }

    function isFrame(frameId) {
        return typeof frameId === "string" && Object.prototype.hasOwnProperty.call(FRAME_SVGS, frameId);
    }

    function frameLabel(frameId) {
        const labels = {
            frame_sakura: "Frame Sakura",
            frame_bambu: "Frame Bambu",
            frame_ombak: "Frame Ombak",
            frame_daruma: "Frame Daruma",
            frame_torii: "Frame Torii",
            frame_lampion: "Frame Lampion",
            frame_bangau: "Frame Bangau",
            frame_koi: "Frame Koi",
            frame_usagi: "Frame Usagi",
            frame_fuji: "Frame Fuji"
        };
        return labels[frameId] || "";
    }

    function isSafePhotoUrl(url) {
        if (typeof url !== "string") return false;
        const value = url.trim();
        return value.length > 0 && PHOTO_URL_PATTERN.test(value);
    }

    function frameSvg(frameId) {
        if (!isFrame(frameId)) return "";
        return FRAME_SVGS[frameId].replace(/>\s+</g, "><").trim();
    }

    function render(options) {
        const opts = options && typeof options === "object" ? options : {};
        const preset = getPreset(opts.avatarId);
        const frame = isFrame(opts.frameId) ? opts.frameId : "";
        const allowPhoto = opts.showGoogleAvatar === true || opts.allowPhoto === true;
        const photoUrl = allowPhoto && isSafePhotoUrl(opts.photoUrl) ? String(opts.photoUrl).trim() : "";
        const size = ["sm", "md", "lg", "fill"].includes(opts.size) ? opts.size : "md";
        const extraClass = typeof opts.className === "string" && opts.className.trim()
            ? ` ${opts.className.trim().replace(/[^A-Za-z0-9_\- ]/g, "")}`
            : "";
        const classes = [
            "avatar",
            `avatar--${size}`,
            frame ? "avatar--framed" : "",
            photoUrl ? "has-photo" : ""
        ].filter(Boolean).join(" ") + extraClass;
        const imageHtml = photoUrl
            ? `<img class="avatar-photo" src="${escapeHtml(photoUrl)}" alt="" referrerpolicy="no-referrer" loading="lazy" decoding="async">`
            : "";
        return `<span class="${classes}"${frame ? ` data-avatar-frame="${frame}"` : ""} aria-hidden="true">${frameSvg(frame)}<span class="avatar-disc">${imageHtml}<span class="avatar-emoji">${escapeHtml(preset.emoji)}</span></span></span>`;
    }

    document.addEventListener("error", event => {
        const target = event && event.target;
        if (!target || target.tagName !== "IMG" || !target.classList || !target.classList.contains("avatar-photo")) return;
        const host = target.closest ? target.closest(".avatar") : null;
        if (host) host.classList.add("is-photo-failed");
    }, true);

    window.NihongoAvatar = {
        FRAME_IDS: FRAME_IDS.slice(),
        frameLabel: frameLabel,
        isFrame: isFrame,
        isSafePhotoUrl: isSafePhotoUrl,
        getPreset: getPreset,
        render: render
    };
})();
