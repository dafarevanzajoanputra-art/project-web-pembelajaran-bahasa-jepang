#!/usr/bin/env node
"use strict";

/* ============================================================
   Membuat config.js dari environment variable atau file .env.
   Dipakai lokal:  node scripts/generate-config.js
   Dipakai Vercel: Build Command = node scripts/generate-config.js
   Tanpa dependency eksternal.
   ============================================================ */

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const ENV_FILE = path.join(ROOT, ".env");
const OUTPUT_FILE = path.join(ROOT, "config.js");

function parseEnvFile(contents) {
    const values = {};
    contents.split(/\r?\n/).forEach(line => {
        let trimmed = line.trim();
        if (!trimmed || trimmed.startsWith("#")) return;
        if (trimmed.startsWith("export ")) trimmed = trimmed.slice(7).trim();
        const separator = trimmed.indexOf("=");
        if (separator < 1) return;
        const key = trimmed.slice(0, separator).trim();
        let value = trimmed.slice(separator + 1).trim();
        if ((value.startsWith("\"") && value.endsWith("\"")) || (value.startsWith("'") && value.endsWith("'"))) {
            value = value.slice(1, -1);
        }
        if (key) values[key] = value;
    });
    return values;
}

function readJwtRole(key) {
    try {
        const payload = key.split(".")[1];
        if (!payload) return "";
        const decoded = Buffer.from(payload, "base64url").toString("utf8");
        const data = JSON.parse(decoded);
        return typeof data.role === "string" ? data.role : "";
    } catch (error) {
        return "";
    }
}

let fileEnv = {};
if (fs.existsSync(ENV_FILE)) {
    fileEnv = parseEnvFile(fs.readFileSync(ENV_FILE, "utf8"));
}

const supabaseUrl = String(process.env.SUPABASE_URL || fileEnv.SUPABASE_URL || "").trim();
const supabaseAnonKey = String(process.env.SUPABASE_ANON_KEY || fileEnv.SUPABASE_ANON_KEY || "").trim();

if (readJwtRole(supabaseAnonKey) === "service_role") {
    console.error("GAGAL: SUPABASE_ANON_KEY terdeteksi sebagai service_role key (rahasia).");
    console.error("Gunakan anon/publishable key dari Supabase Dashboard > Settings > API.");
    process.exit(1);
}

const config = {
    supabaseUrl: supabaseUrl,
    supabaseAnonKey: supabaseAnonKey
};

const content = [
    "/* File ini dihasilkan otomatis oleh scripts/generate-config.js. Jangan diisi manual. */",
    `window.NIHONGO_CONFIG = ${JSON.stringify(config, null, 2)};`,
    ""
].join("\n");

fs.writeFileSync(OUTPUT_FILE, content, "utf8");

if (supabaseUrl && supabaseAnonKey) {
    console.log("config.js dibuat: SUPABASE_URL dan SUPABASE_ANON_KEY terisi.");
    if (!/^https:\/\/[^/\s]+$/i.test(supabaseUrl)) {
        console.warn("Peringatan: SUPABASE_URL sebaiknya berbentuk https://<project-ref>.supabase.co tanpa garis miring di akhir.");
    }
} else {
    console.warn("Peringatan: SUPABASE_URL atau SUPABASE_ANON_KEY belum diisi.");
    console.warn("config.js tetap dibuat kosong; mode tamu berjalan, tombol login akan menampilkan panduan konfigurasi.");
}
