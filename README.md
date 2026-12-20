# Nihongo Notebook — Belajar N5 & N4

Aplikasi web statis untuk belajar bahasa Jepang level N5 dan N4 dengan suasana **buku catatan washi + arcade kuis**. Isinya: tabel Hiragana/Katakana, ringkasan tata bahasa Bab 1–50, 500 soal tata bahasa (250 N5 + 250 N4), 50 kuis kanji, tantangan harian per level, furigana ruby untuk seluruh materi, tiga mode tampilan materi, mode gelap, sistem nyawa, combo, XP, streak harian, dan cap belajar.

Dibuat dengan **HTML, CSS, dan JavaScript murni** — tanpa framework maupun bundler. Login Google opsional memakai **Supabase** (dimuat via CDN); tanpa login, seluruh fitur belajar tetap berjalan penuh sebagai tamu. Created by **Dava Revanza Joan Putra**.

> Cakupan: **N5 = Bab 1–25** dari *Minna no Nihongo I edisi 2*; **N4 = Bab 26–50** dari *Minna no Nihongo II edisi 2*. Tombol level di topbar mengganti seluruh isi aplikasi, dan progres kedua level disimpan terpisah. Seluruh materi ditulis ulang sebagai ringkasan belajar mandiri dan **bukan salinan buku**.

## Daftar Isi

- [Fitur](#fitur)
- [Menjalankan Aplikasi](#menjalankan-aplikasi)
- [Setup Login Google & Supabase](#setup-login-google--supabase)
- [Struktur Proyek](#struktur-proyek)
- [Alur Aplikasi](#alur-aplikasi)
- [Panduan File](#panduan-file)
  - [index.html](#indexhtml)
  - [style.css](#stylecss)
  - [data/core.js](#datacorejs)
  - [File materi dan soal](#file-materi-dan-soal)
  - [app.js](#appjs)
  - [auth.js](#authjs)
  - [supabase/schema.sql dan scripts/generate-config.js](#supabaseschemasql-dan-scriptgenerate-configjs)
- [Aturan Kuis & Penilaian](#aturan-kuis--penilaian)
- [Penyimpanan Progres](#penyimpanan-progres)
- [Format Data](#format-data)
- [Cara Menambah Konten](#cara-menambah-konten)
- [Catatan Teknis & Keterbatasan](#catatan-teknis--keterbatasan)

---

## Fitur

### Buku materi

- Tabel Hiragana & Katakana lengkap (46 huruf masing-masing) beserta romaji.
- Ringkasan **50 bab**: 25 bab N5 dan 25 bab N4, masing-masing berisi kosakata kunci, pola kalimat, percakapan contoh, dan catatan.
- **Tombol level N5/N4 di topbar** untuk berpindah level. Satu klik mengganti menu, materi, kuis, progres, dan tantangan harian ke level lain.
- Menu materi dengan **pencarian** dan **filter rentang bab** yang menyesuaikan level (N5: Kana, Bab 1–5 s.d. 21–25; N4: Bab 26–30 s.d. 46–50).
- Setiap bab yang pernah dibuka otomatis mendapat cap merah **読**.
- Pembaca materi menampilkan:
  - daftar isi otomatis dari subjudul;
  - bar progres bacaan yang mengikuti scroll;
  - cap **読了** saat pertama kali dibuka;
  - tombol **Sebelumnya / Berikutnya**;
  - tombol **kembali ke daftar materi** yang jelas di bagian atas dan bawah halaman;
  - ajakan langsung untuk mengerjakan kuis bab tersebut.
- Konten lama dinormalisasi saat dirender: judul ganda dan emoji heading dibersihkan, inline style dilepas, tabel dibungkus agar bisa digulir di layar kecil.
- **Furigana ruby untuk seluruh materi**: pola `先生 (せんせい - Sensei)` diubah menjadi `<ruby>先生<rt>せんせい</rt></ruby>`, sedangkan teks Jepang tanpa kurung dianotasi lewat kamus bacaan bawaan. Seluruh kanji di Bab 1–50, termasuk percakapan contoh, mendapat ruby asli. Kamus juga otomatis diperkaya dari bacaan dalam kurung di materi, jadi kosakata N4 baru langsung ikut teranotasi.
- **Tiga mode tampilan** di atas setiap bab: **Kosakata** (hanya daftar kosakata beserta arti), **Bunpou** (pola kalimat dan catatan), serta **Gabungan** (seluruh materi seperti sebelumnya). Pilihan terakhir tersimpan di `localStorage`.
- Tombol **ふりがな** di topbar untuk menampilkan/menyembunyikan furigana; pilihan tersimpan di `localStorage`. Saat dimatikan, seluruh `rt` disembunyikan, termasuk di mode Kosakata.
- Format `kata (bacaan - romaji)` dipertahankan di data, sehingga penambahan materi tidak perlu menulis HTML ruby manual. Bacaan baru cukup ditambahkan ke kamus `furiganaReadings` di `data/core.js`.

### Kuis kanji

- **50 kuis kanji** (25 N5 + 25 N4), satu untuk setiap bab. Setiap kuis berisi 10 soal yang dibuat otomatis dari kosakata kanji pada materi bab tersebut.
- Jenis soal: bacaan kanji, kanji dari bacaan, kanji dari arti, arti kanji, dan arti dari bacaan.
- **Furigana dipaksa mati** selama kuis kanji agar bacaan benar-benar diuji. Label **ふりがな OFF** tampil di arena kuis.
- Skor terbaik kanji disimpan per bab (`kanji-<bab>`) dan ikut dihitung ke XP.

### Tantangan harian

- **25 soal** setiap hari dengan **5 nyawa**, memakai materi dari level yang sedang aktif.
- Tema berganti otomatis setiap hari. N5: **Campuran**, **Pola Kalimat**, **Kanji**, **Kana**, dan **Kosakata**. N4: **Campuran**, **Pola Kalimat**, **Kanji**, dan **Kosakata** (tanpa kana).
- Soal dibuat dengan seed tanggal + level, jadi set hari ini tetap sama jika diulang, tetapi berbeda pada hari berikutnya dan terpisah antar level.
- Ambang lulus **70%**. Hadiah **500 XP** saat lulus dan **800 XP** saat sempurna; hadiah hanya bisa diklaim sekali per hari.

### Streak harian

- **Ikon api + angka streak** di topbar. Api menyala saat hari ini sudah aktif dan abu-abu saat belum.
- Hari dianggap aktif jika pengguna **menyelesaikan minimal 1 sesi kuis sampai layar hasil** atau **mengumpulkan minimal 20 XP** pada hari itu.
- Panel streak (klik ikon api) menampilkan streak saat ini, streak terpanjang, 7 hari terakhir dengan centang, dan pesan penyemangat.
- Popup animasi **🔥 Streak N hari!** muncul saat streak bertambah.
- Perhitungan memakai **tanggal lokal perangkat** (`getLocalDateString()`), bukan UTC. Jika melewati satu hari atau lebih, tampilan streak kembali 0 tetapi rekor terpanjang tetap tersimpan; jika jam perangkat mundur, data tidak diubah.
- Data disimpan di `nn_streak` (maks. 60 hari aktif terakhir) dan akumulator XP harian di `nn_streak_xp`. Streak bersifat global untuk kedua level dan ikut dihapus saat reset progres.

### Login Google & profil (opsional)

- Tombol **Masuk dengan Google** di topbar. Tanpa login, seluruh materi, kuis, XP, streak, dan pengaturan tetap dapat dipakai penuh (mode tamu).
- Login memakai **Supabase Auth** (Google OAuth, alur PKCE) melalui `@supabase/supabase-js` dari CDN.
- Setelah login pertama kali (belum punya baris `public.profiles`), muncul **layar onboarding** untuk memilih:
  - **Username unik** 3–20 karakter, hanya huruf kecil, angka, dan underscore (`^[a-z0-9_]{3,20}$`). Ketersediaan dicek otomatis ke Supabase; username tidak valid atau sudah dipakai ditolak dengan pesan berbahasa Indonesia.
  - **Avatar preset** (16 pilihan emoji: Sakura, Rubah, Kucing, Panda, dan lainnya). Tidak ada fitur upload foto.
- Tombol onboarding **Nanti saja** menutup layar tanpa menyimpan; tombol profil di topbar menampilkan **Lengkapi profil** dan dapat dipakai kapan saja. Onboarding tidak muncul lagi setelah profil tersimpan.
- Tombol **Profil** di topbar menampilkan avatar dan `@username`. Panel profil berisi:
  - avatar, username, dan identitas akun (tanpa email/nama asli);
  - statistik dasar dari data lokal perangkat: **total XP N5 + N4**, **streak saat ini**, **streak terpanjang**, dan **jumlah bab selesai dari 50 bab**;
  - form **edit profil** untuk mengubah username (validasi dan cek ketersediaan sama) dan avatar;
  - tombol **Keluar** untuk logout.
- State yang ditangani: loading saat memeriksa sesi/profil/username, error jaringan dengan tombol coba lagi, serta **sesi kedaluwarsa** yang mengembalikan pengguna ke mode tamu dengan pemberitahuan.
- Privasi: hanya `username` dan `avatar_id` yang disimpan di tabel profil dan dapat dibaca pengguna terautentikasi lain. Aplikasi tidak pernah menampilkan email atau nama asli pengguna lain. Statistik profil dihitung dari `localStorage` perangkat ini, bukan disimpan ke server.

### Tampilan & pengaturan

- **Mode gelap/cerah** dengan tombol di topbar. Pilihan tema, furigana, dan mode tampilan materi disimpan, serta tema dan furigana diterapkan sebelum CSS dimuat agar tidak berkedip.
- **Kredit pembuat** di footer: *Created by Dava Revanza Joan Putra*.

### Arcade kuis

- **Kuis kana**: 10 soal acak dari 46 huruf; 3 pengecoh diambil dari romaji lain pada aksara yang sama.
- **Kuis tata bahasa**: 10 soal per bab, total **500 soal** (250 N5 + 250 N4), masing-masing dengan penjelasan.
- Empat pilihan jawaban dengan penanda A–D buatan UI (prefiks `A.` pada data dilepas).
- Teks Jepang pada soal, pilihan, jawaban benar, dan penjelasan kuis tata bahasa/harian juga mendapat ruby furigana; kuis kanji tetap tanpa ruby.
- Umpan balik animasi: jawaban benar berkedip hijau, jawaban salah bergetar, jawaban benar selalu ditandai.
- Kotak penjelasan berisi status, jawaban benar, dan penjelasan.
- **3 nyawa**, **combo** jawaban benar beruntun, dan skor.
- **Keyboard**: `1`–`4` untuk memilih jawaban, `Enter` untuk lanjut, `Esc` untuk keluar.
- Dialog konfirmasi keluar memakai modal kustom, bukan `alert`/`confirm`.

### Hasil & progres

- Layar hasil dengan cap: **満点** (sempurna), **合格** (lulus ≥ 70%), **再挑戦** (nyawa habis), atau **復習** (perlu diulang).
- Skor berjalan (count-up), statistik benar/salah/combo, dan badge **Rekor baru**.
- Konfeti saat sempurna atau memecahkan rekor (kecuali pengguna memilih reduced motion).
- **XP & level** dihitung dari materi yang dibaca, total jawaban benar terbaik, dan bonus tantangan harian.
- Menu utama menampilkan ring progres 25 bab sesuai level aktif, level belajar, tombol **Lanjutkan**, dan kartu tantangan harian. Hero, chip statistik, dan footer ikut berubah saat level diganti.
- **Kartu kana harian** yang bisa dibalik untuk melihat romaji dan tetap tampil di N5 maupun N4.
- Pengaturan suara, furigana, tema, dan mode tampilan materi tersimpan di `localStorage`; reset progres hanya menghapus level yang sedang aktif dan streak harian global.

### Tampilan & aksesibilitas

- Tema kertas washi, tinta, merah vermillion, dan aksen serif Jepang (**Shippori Mincho B1** + **Zen Kaku Gothic New**), lengkap dengan **mode gelap** berbasis CSS variable.
- Bayangan keras bergaya arcade, cap hanko, dan animasi perpindahan layar.
- Efek suara dibuat dengan Web Audio API (osilator), tanpa file audio eksternal.
- Responsif hingga lebar ponsel; target sentuh besar dan navigasi menumpuk di layar sempit. Tekstur kertas statis dimatikan di layar kecil untuk menghemat render.
- Mendukung `prefers-reduced-motion`: animasi dan smooth scroll dinonaktifkan.
- Fokus keyboard terlihat, heading layar difokuskan saat navigasi, dan modal memakai `role="dialog"` + `aria-modal`.
- Credit pembuat ditampilkan di footer.

---

## Menjalankan Aplikasi

Mode tamu tidak memerlukan instalasi atau proses build.

**Cara 1 — Langsung buka file**

Buka `index.html` di browser modern (Chrome, Edge, Firefox, atau Safari). Semua fitur belajar berjalan, tetapi login Google tidak tersedia di `file://`.

**Cara 2 — Server lokal (opsional)**

```bash
cd projek_baru
python -m http.server 8123
```

Lalu buka `http://localhost:8123`. Untuk mengaktifkan login Google di lokal, ikuti [Setup Login Google & Supabase](#setup-login-google--supabase) setelah membuat `.env`.

> Google Fonts dan pustaka Supabase dimuat dari CDN. Tanpa koneksi internet, aplikasi tetap berjalan sebagai tamu dengan font fallback sistem; login dan sinkronisasi profil memerlukan internet. `localStorage` bekerja baik pada `file://` maupun server lokal.

---

## Setup Login Google & Supabase

Tanpa langkah ini, tombol **Masuk dengan Google** tetap tampil dan mode tamu berjalan normal; saat diklik akan muncul panduan singkat. Login juga tidak akan memblokir fitur belajar jika CDN gagal dimuat atau sesi kedaluwarsa.

### 1. Membuat project Supabase

1. Masuk ke [supabase.com](https://supabase.com) lalu buat project baru (pilih region terdekat, mis. Singapore).
2. Tunggu hingga project siap, lalu buka **Project Settings → API** (atau **Data API**). Catat dua nilai:
   - **Project URL** — bentuknya `https://<project-ref>.supabase.co`.
   - **anon / publishable key** — kunci publik untuk browser. **Jangan pernah** memakai `service_role` key di frontend; generator konfigurasi akan menolak key bertipe `service_role`.

### 2. Menjalankan skema database (`supabase/schema.sql`)

1. Di dashboard Supabase, buka **SQL Editor → New query**.
2. Salin seluruh isi `supabase/schema.sql` dari proyek ini, tempel, lalu klik **Run**.
3. Skrip aman dijalankan ulang. Skrip membuat tabel `public.profiles`, constraint username `^[a-z0-9_]{3,20}$`, kolom `avatar_id` default `'default'`, mengaktifkan **Row Level Security**, serta mengatur policy dan hak akses kolom:
   - **SELECT** untuk `authenticated` atas kolom `id`, `username`, `avatar_id` saja (untuk kebutuhan tampilan/leaderboard; email dan nama asli di `auth.users` tidak pernah ikut terbaca).
   - **INSERT** hanya untuk baris dengan `id = auth.uid()`.
   - **UPDATE** hanya untuk baris milik sendiri (`using` dan `with check` `auth.uid() = id`), sehingga `id` tidak bisa dipindahkan ke pengguna lain.
   - **DELETE** tidak diizinkan dari client (tidak ada policy maupun grant delete). Baris terhapus otomatis saat akun auth dihapus (`ON DELETE CASCADE`).
4. Opsional: buka **Table Editor → profiles** untuk memastikan tabel dan RLS aktif.

### 3. Mengaktifkan Google OAuth di Google Cloud & Supabase

1. Buka [Google Cloud Console](https://console.cloud.google.com/) → pilih atau buat project → **APIs & Services → OAuth consent screen**. Pilih tipe **External**, isi nama aplikasi dan email developer, lalu simpan. Tambahkan scope `userinfo.email` dan `userinfo.profile` (biasanya sudah default), lalu tambahkan akun Google kamu sebagai **test user** selama aplikasi masih berstatus testing.
2. Masuk ke **APIs & Services → Credentials → Create Credentials → OAuth client ID**, pilih tipe **Web application**.
3. Isi **Authorized JavaScript origins**:
   - `https://web-pembelajaran-bahasa-jepang.vercel.app`
   - `http://localhost:8123` (sesuaikan port server lokal yang dipakai; `http://localhost:8000` bila memakai contoh lama)
4. Isi **Authorized redirect URIs** dengan callback Supabase milikmu (ganti `<project-ref>`):
   - `https://<project-ref>.supabase.co/auth/v1/callback`

   Callback ini yang menerima balasan Google; halaman aplikasi (Vercel/localhost) diatur di langkah berikutnya melalui Supabase.
5. Simpan Client ID dan Client Secret.
6. Di dashboard Supabase buka **Authentication → Providers → Google**, aktifkan provider, lalu tempel **Client ID** dan **Client Secret** dari Google Cloud, kemudian **Save**.

### 4. Mengisi Authorized redirect URL di Supabase

1. Buka **Authentication → URL Configuration** di Supabase.
2. Isi **Site URL** dengan domain produksi:
   - `https://web-pembelajaran-bahasa-jepang.vercel.app`
3. Pada **Redirect URLs**, tambahkan halaman yang boleh menjadi tujuan kembali setelah login:
   - `https://web-pembelajaran-bahasa-jepang.vercel.app/**`
   - `http://localhost:8123/**` (atau port lokal yang kamu pakai)

   Wildcard `/**` diperlukan karena aplikasi mengarahkan kembali ke URL halaman saat ini (mis. `/` atau `/index.html`). Jika menguji preview deployment Vercel, tambahkan juga domain preview tersebut. Tanpa entri ini, Supabase menolak redirect dan login gagal kembali ke aplikasi.

### 5. Mengisi environment variable lokal dan Vercel

Proyek memakai alur **CDN + script konfigurasi minimal** tanpa bundler:

- `.env` (lokal, **masuk `.gitignore`**) — salin dari `.env.example`:
  ```env
  SUPABASE_URL=https://<project-ref>.supabase.co
  SUPABASE_ANON_KEY=<anon-or-publishable-key>
  ```
- `.env` di Vercel tidak di-commit. Buka project di **Vercel → Settings → Environment Variables**, tambahkan `SUPABASE_URL` dan `SUPABASE_ANON_KEY` (berlaku untuk Production, Preview, dan Development sesuai kebutuhan).
- Di **Vercel → Settings → Build & Development Settings**, atur **Build Command** menjadi:
  ```bash
  node scripts/generate-config.js
  ```
  Skrip hanya memakai modul bawaan Node (tanpa dependency), membaca environment variable Vercel (atau `.env` saat lokal), lalu menulis `config.js` berisi `window.NIHONGO_CONFIG`. `config.js` sudah masuk `.gitignore` sehingga tidak di-commit; di Vercel file itu dibuat ulang setiap deploy.
- Setelah mengisi `.env` lokal, jalankan sekali:
  ```bash
  node scripts/generate-config.js
  ```
  lalu muat ulang halaman. Untuk lokal, cukup `python -m http.server 8123` seperti biasa.
- Di Vercel, **Redeploy** project setelah menambah environment variable dan Build Command. Pastikan tidak ada `config.js` berisi konfigurasi lama yang ikut ter-commit.

> Jika `config.js` kosong atau tidak ada, aplikasi tetap berjalan dalam mode tamu dan tombol login menampilkan panduan setup. Jangan pernah menaruh `service_role` key di `.env` frontend/Vercel.

### 6. Checklist pengujian login

1. Buka situs (Vercel atau `http://localhost:8123`), pastikan mode tamu (materi, kuis, XP, streak) berjalan sebelum login.
2. Klik **Masuk dengan Google** → pilih akun → kembali ke aplikasi. Login pertama kali harus memunculkan onboarding username + avatar.
3. Coba username tidak valid (`AB`, `ab`, `nama saya`, `user!`) dan username yang sudah dipakai akun lain — keduanya harus ditolak dengan pesan jelas. Username valid dan unik tersimpan.
4. Refresh halaman: onboarding tidak muncul lagi; tombol profil menampilkan `@username` dan avatar. Statistik di panel profil mengikuti data lokal.
5. Ubah username/avatar, simpan, lalu refresh untuk memastikan perubahan tersimpan.
6. Uji RLS dari Console browser setelah login (ganti `<uuid-user-lain>` dengan UUID profil pengguna lain):
   ```js
   // authState.client adalah instance Supabase milik aplikasi
   const coba = await authState.client
     .from("profiles")
     .update({ username: "hacked" })
     .eq("id", "<uuid-user-lain>")
     .select("id, username");
   console.log(coba); // data: [] — 0 baris berubah, RLS menolak baris milik orang lain
   ```
   Update/insert milik orang lain tidak boleh mengubah data; `DELETE` dari client juga harus gagal/0 baris.
7. Klik **Keluar** → kembali ke mode tamu; progres belajar lokal tetap ada. Hapus/kedaluwarsakan sesi (mis. logout dari tab lain atau token rusak) → muncul pemberitahuan sesi berakhir tanpa memblokir mode tamu.

---

## Struktur Proyek

```text
projek_baru/
├── index.html                # Struktur layar, modal, toast, urutan script
├── style.css                 # Tema, komponen, animasi, responsif
├── app.js                    # Navigasi, level, render menu, materi, kuis, progres
├── auth.js                   # Login Google, onboarding, profil, logout, statistik profil
├── config.js                 # DIHASILKAN scripts/generate-config.js (gitignored)
├── .env.example              # Contoh isi SUPABASE_URL & SUPABASE_ANON_KEY
├── .gitignore / .vercelignore
├── scripts/
│   └── generate-config.js    # Membaca env/.env → menulis config.js (tanpa dependency)
├── supabase/
│   └── schema.sql            # Tabel public.profiles, constraint, RLS policy, komentar
├── README.md
└── data/
    ├── core.js               # Kana, metadata 50 bab, kamus furigana
    ├── materi/
    │   ├── kana.js           # Tabel Hiragana & Katakana (N5)
    │   ├── bab-01-05.js      # Materi N5 Bab 1–5
    │   ├── bab-06-10.js      # Materi N5 Bab 6–10
    │   ├── bab-11-15.js      # Materi N5 Bab 11–15
    │   ├── bab-16-20.js      # Materi N5 Bab 16–20
    │   ├── bab-21-25.js      # Materi N5 Bab 21–25
    │   ├── bab-26-30.js      # Materi N4 Bab 26–30
    │   ├── bab-31-35.js      # Materi N4 Bab 31–35
    │   ├── bab-36-40.js      # Materi N4 Bab 36–40
    │   ├── bab-41-45.js      # Materi N4 Bab 41–45
    │   └── bab-46-50.js      # Materi N4 Bab 46–50
    └── soal/
        ├── bab-01-05.js      # 10 soal per bab (N5 Bab 1–5)
        ├── bab-06-10.js      # 10 soal per bab (N5 Bab 6–10)
        ├── bab-11-15.js      # 10 soal per bab (N5 Bab 11–15)
        ├── bab-16-20.js      # 10 soal per bab (N5 Bab 16–20)
        ├── bab-21-25.js      # 10 soal per bab (N5 Bab 21–25)
        ├── bab-26-30.js      # 10 soal per bab (N4 Bab 26–30)
        ├── bab-31-35.js      # 10 soal per bab (N4 Bab 31–35)
        ├── bab-36-40.js      # 10 soal per bab (N4 Bab 36–40)
        ├── bab-41-45.js      # 10 soal per bab (N4 Bab 41–45)
        └── bab-46-50.js      # 10 soal per bab (N4 Bab 46–50)
```

Urutan pemuatan script di `index.html` penting. Semua script memakai `defer` agar HTML selesai diparse lebih dulu:

```html
<script defer src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.1/dist/umd/supabase.js"></script>
<script defer src="config.js"></script>
<script defer src="data/core.js"></script>
<script defer src="data/materi/kana.js"></script>
<script defer src="data/materi/bab-01-05.js"></script>
<!-- ... materi N5 bab-06-10 sampai bab-21-25 ... -->
<script defer src="data/materi/bab-26-30.js"></script>
<!-- ... materi N4 bab-31-35 sampai bab-46-50 ... -->
<script defer src="data/soal/bab-01-05.js"></script>
<!-- ... soal N5 bab-06-10 sampai bab-21-25 ... -->
<script defer src="data/soal/bab-26-30.js"></script>
<!-- ... soal N4 bab-31-35 sampai bab-46-50 ... -->
<script defer src="app.js"></script>
<script defer src="auth.js"></script>
```

`data/core.js` mendefinisikan objek `materiDatabase` dan `questionsDatabase` yang kosong, metadata bab, data kana, serta kamus `furiganaReadings`. File di `data/materi/` dan `data/soal/` menambahkan entri ke objek tersebut, lalu `app.js` memakai semuanya. `config.js` (dihasilkan dari env) mengisi `window.NIHONGO_CONFIG`; `auth.js` dimuat terakhir karena memakai helper global dari `app.js` seperti `byId`, `storageRead`, `getStreakView`, `LEVEL_CONFIG`, `openModal`, dan `showToast`. Script kecil di `<head>` menerapkan tema dan status furigana dari `localStorage` sebelum halaman digambar.

---

## Alur Aplikasi

```text
Menu Utama
 ├─ Kartu kana harian (flip, N5 & N4)
 ├─ Ringkasan progres + level + Lanjutkan
 ├─ Tantangan Harian 25 soal (tema berganti tiap hari)
 ├─ Buku Materi → Daftar Materi → Pembaca Materi → Kuis bab
 └─ Arcade Kuis → Pilih Kuis ─┬─ Kuis Tata Bahasa / Kana
                              ├─ Kuis Kanji (25 bab per level)
                              └─ Tantangan Harian
                                       └─ Arena Kuis → Layar Hasil
                                                       └─ Ulangi / Pilih kuis lain / Baca ulang
```

Perpindahan layar memakai class `.is-active` pada salah satu dari tujuh elemen `.screen`; body menyimpan layar aktif di `data-screen`. Setiap layar baru menggulir halaman ke atas dan memfokuskan heading-nya.

Aksi UI memakai **event delegation** lewat atribut `data-action` (mis. `show-materi-menu`, `open-materi`, `start-quiz`, `answer`, `next-question`). Tidak ada `onclick` inline di HTML.

---

## Panduan File

### index.html

Tujuh layar utama:

| Layar | ID | Ditampilkan oleh |
|---|---|---|
| Menu utama | `main-menu-screen` | `init()`, `goHome()` |
| Daftar materi | `materi-menu-screen` | `showMateriMenu()` |
| Pembaca materi | `materi-content-screen` | `showMateri(key)` |
| Daftar kuis | `quiz-menu-screen` | `showQuizMenu()` |
| Daftar kuis kanji | `kanji-menu-screen` | `showKanjiMenu()` |
| Arena kuis | `quiz-screen` | `startQuiz(type, key)` |
| Hasil kuis | `result-screen` | `endQuiz()` |

Elemen penting:

| ID | Fungsi |
|---|---|
| `daily-kana`, `daily-kana-char`, `daily-kana-romaji`, `daily-kana-script` | Kartu kana harian yang dapat dibalik |
| `main-progress` | Ring progres 25 bab |
| `main-level` | Level, XP, dan statistik belajar |
| `continue-box` | Tombol menuju materi terakhir |
| `materi-search`, `materi-tabs`, `materi-list` | Pencarian, filter, dan daftar materi |
| `materi-title`, `materi-kicker`, `materi-jp`, `materi-meta`, `materi-body` | Isi pembaca materi |
| `materi-layout-switch` | Tombol mode tampilan Kosakata / Bunpou / Gabungan |
| `materi-toc`, `reader-progress`, `reader-stamp`, `reader-cta` | Daftar isi, progres scroll, cap, ajakan kuis |
| `prev-materi-btn`, `next-materi-btn` | Navigasi materi |
| `quiz-search`, `quiz-tabs`, `quiz-list` | Pencarian, filter, dan daftar kuis |
| `daily-home`, `daily-quiz` | Kartu tantangan harian di menu utama dan menu kuis |
| `streak-btn`, `streak-count`, `streak-panel`, `streak-popup` | Tombol api + angka streak, panel detail 7 hari, dan popup kenaikan streak |
| `kanji-search`, `kanji-tabs`, `kanji-list` | Pencarian, filter, dan daftar kuis kanji |
| `quiz-title`, `quiz-mode-tag`, `quiz-furigana-note` | Identitas kuis aktif dan penanda furigana mati |
| `question-number`, `lives-display`, `combo-display`, `score-display` | HUD kuis |
| `quiz-progress` | Progres soal |
| `question-text`, `options-container`, `explanation-box` | Pertanyaan dan umpan balik |
| `result-title`, `correct-answer`, `explanation-text` | Status jawaban dan penjelasan |
| `next-btn` | Lanjut soal / lihat hasil |
| `result-stamp`, `result-summary`, `score-big`, `score-total`, `score-percent` | Layar hasil |
| `result-stats`, `result-best`, `daily-reward`, `confetti-layer` | Statistik, rekor, bonus harian, konfeti |
| `modal-root`, `modal-title`, `modal-message`, `modal-confirm` | Modal konfirmasi kustom |
| `auth-login-btn`, `auth-login-label`, `auth-profile-btn`, `auth-profile-avatar`, `auth-profile-name` | Tombol login Google / tombol profil di topbar |
| `auth-onboarding`, `onboarding-form`, `onboarding-username`, `onboarding-avatars` | Layar onboarding username + avatar |
| `profile-root`, `profile-username`, `profile-avatar`, `profile-stats` | Panel profil dan statistik |
| `profile-form`, `profile-username-input`, `profile-avatars` | Form edit profil di panel profil |
| `toast-root` | Notifikasi ringkas |

Tombol level, streak, tema, dan furigana muncul di topbar. Tombol level menampilkan level aktif dan mengganti seluruh isi aplikasi ke level lain; tombol streak membuka panel streak harian; tombol suara muncul di topbar dan arena kuis. Semuanya memakai `data-action`; tombol toggle disinkronkan lewat `aria-pressed`, sedangkan tombol streak memakai `aria-expanded`.

### style.css

Design token utama di `:root`:

| Variabel | Kegunaan |
|---|---|
| `--paper`, `--paper-2`, `--paper-3` | Latar kertas dan panel |
| `--ink`, `--ink-2`, `--ink-3` | Hierarki teks tinta |
| `--red`, `--red-deep` | Vermillion, cap, aksi utama |
| `--moss`, `--gold`, `--orange` | Benar, cap sempurna, peringatan |
| `--line`, `--line-strong` | Garis dan border |
| `--font-display`, `--font-jp`, `--font-sans` | Serif display, aksen Jepang, body |
| `--ease-out` | Kurva animasi standar |

Mode gelap didefinisikan lewat `:root[data-theme="dark"]` yang menimpa token warna dan komponen yang memakai latar terang hardcoded. Status tema disimpan di `localStorage` dan diterapkan oleh script kecil di `<head>` sebelum CSS dimuat.

Kelompok komponen:

- `.app-shell`, `.topbar`, `.brand`, `.icon-btn`, `.level-btn`, `.streak-*` — kerangka, bilah atas, dan streak harian.
- `.home-hero`, `.daily-kana`, `.float-kana`, `.vertical-mark` — hero dan kartu kana.
- `.dashboard`, `.progress-card`, `.ring-*`, `.level-card`, `.continue-card` — ringkasan belajar.
- `.mode-grid`, `.mode-card` — dua pintu masuk utama.
- `.menu-toolbar`, `.search-wrap`, `.filter-tabs`, `.lesson-card`, `.badge` — menu materi/kuis.
- `.reader-*`, `.reader-layout`, `.layout-option`, `.materi-section`, `.content`, `.kana-table`, `.vocab-panel`, `.table-scroll` — pembaca materi dan mode tampilan.
- `.game-hud`, `.heart`, `.question-card`, `.option-btn`, `.explanation` — arena kuis.
- `.result-*`, `.confetti` — layar hasil.
- `.modal-*`, `.toast-*` — dialog dan notifikasi.
- `.auth-btn`, `.auth-profile-btn`, `.auth-modal-root`, `.auth-card`, `.auth-form`, `.auth-input`, `.auth-avatars`, `.auth-avatar-option`, `.auth-stats`, `.auth-error`, `.auth-loading` — login, onboarding, panel profil, dan avatar picker.
- `.screen`, `.is-active` — kontrol tampilan layar.

Breakpoint: `980px`, `820px` (tombol auth menyusut jadi ikon), `760px`, `560px`, `480px`, `360px`, plus `@media (prefers-reduced-motion: reduce)`.

### data/core.js

Data dasar dan metadata; tidak ada logika aplikasi.

| Variabel | Tipe | Isi |
|---|---|---|
| `hiraganaData` | `Array<{char, romaji}>` | 46 huruf Hiragana |
| `katakanaData` | `Array<{char, romaji}>` | 46 huruf Katakana |
| `materiDatabase` | `Object` | Objek kosong; diisi file di `data/materi/` |
| `questionsDatabase` | `Object` | Objek kosong; diisi file di `data/soal/` |
| `chapterInfo` | `Object` | Metadata 50 bab (N5 1–25, N4 26–50): `title`, `jp`, `topic` |
| `kanaInfo` | `Object` | Metadata materi kana: `title`, `jp`, `topic` |
| `furiganaReadings` | `Object` | Kamus `kanji/frasa → bacaan` untuk anotasi ruby materi dan teks kuis |

Metadata menjadi sumber tunggal untuk menyusun menu, judul pembaca, dan label kuis. Kamus furigana berisi lebih dari 700 entri dasar dan otomatis diperkaya dari bacaan dalam kurung pada materi saat runtime, sehingga kosakata N4 baru langsung ikut teranotasi.

### File materi dan soal

| File | Isi |
|---|---|
| `data/materi/kana.js` | `materiDatabase.kana` |
| `data/materi/bab-01-05.js` | `materiDatabase[1..5]` |
| `data/materi/bab-06-10.js` | `materiDatabase[6..10]` |
| `data/materi/bab-11-15.js` | `materiDatabase[11..15]` |
| `data/materi/bab-16-20.js` | `materiDatabase[16..20]` |
| `data/materi/bab-21-25.js` | `materiDatabase[21..25]` |
| `data/materi/bab-26-30.js` | `materiDatabase[26..30]` |
| `data/materi/bab-31-35.js` | `materiDatabase[31..35]` |
| `data/materi/bab-36-40.js` | `materiDatabase[36..40]` |
| `data/materi/bab-41-45.js` | `materiDatabase[41..45]` |
| `data/materi/bab-46-50.js` | `materiDatabase[46..50]` |
| `data/soal/bab-01-05.js` | `questionsDatabase[1..5]` |
| `data/soal/bab-06-10.js` | `questionsDatabase[6..10]` |
| `data/soal/bab-11-15.js` | `questionsDatabase[11..15]` |
| `data/soal/bab-16-20.js` | `questionsDatabase[16..20]` |
| `data/soal/bab-21-25.js` | `questionsDatabase[21..25]` |
| `data/soal/bab-26-30.js` | `questionsDatabase[26..30]` |
| `data/soal/bab-31-35.js` | `questionsDatabase[31..35]` |
| `data/soal/bab-36-40.js` | `questionsDatabase[36..40]` |
| `data/soal/bab-41-45.js` | `questionsDatabase[41..45]` |
| `data/soal/bab-46-50.js` | `questionsDatabase[46..50]` |

File-file ini memakai assignment langsung ke objek global, bukan deklarasi ulang:

```js
materiDatabase[11] = `<p>...</p>`;

questionsDatabase[11] = [
    {
        q: "Soal ...",
        options: ["A. ...", "B. ...", "C. ...", "D. ..."],
        correct: 0,
        exp: "Penjelasan ..."
    }
];
```

Materi boleh memakai HTML statis. Saat dirender, `app.js` menghapus inline style, membungkus tabel dengan `.table-scroll`, membersihkan heading, dan mengelompokkan konten menjadi `.materi-section` berdasarkan jenisnya (kosakata, bunpou, kaiwa, catatan, atau intro). Pengelompokan inilah yang dipakai mode tampilan.

### app.js

Berisi state, penyimpanan, navigasi, render, materi, kuis, dan event handling.

**State utama**

| Variabel | Nilai awal | Kegunaan |
|---|---|---|
| `activeLevel` | `"n5"` | Level yang sedang aktif (`n5` atau `n4`) |
| `currentQuestions` | `[]` | Soal sesi kuis aktif |
| `currentQuestionIndex` | `0` | Indeks soal |
| `lives` | `3` | Sisa nyawa |
| `score` | `0` | Jawaban benar |
| `combo`, `bestCombo` | `0` | Combo berjalan dan terbaik |
| `wrongAnswers` | `0` | Jumlah jawaban salah |
| `quizType` | `""` | `grammar`, `kana`, `kanji`, atau `daily` |
| `currentQuizIdentifier` | `null` | Nomor bab atau `hiragana`/`katakana` |
| `dailyKanaCache` | `null` | Cache kana harian |
| `kanjiByChapterCache`, `kanjiPoolCache` | `null` | Cache hasil ekstraksi kanji dari materi |
| `currentMateriKey` | `null` | Materi yang sedang dibuka |
| `lastQuiz` | `null` | Kuis terakhir untuk tombol ulangi |
| `ui` | objek | Filter dan kata kunci menu materi/kuis/kanji |

**Kelompok fungsi**

| Kelompok | Fungsi penting |
|---|---|
| Level | `LEVEL_CONFIG`, `getLevelConfig`, `getRangeFilters`, `getChapterRanges`, `getMateriSequence`, `getDailyThemes`, `loadActiveLevel`, `setActiveLevel`, `toggleLevel`, `renderLevelUI`, `syncLevelButtons` |
| Penyimpanan | `storageRead/Write/Remove`, `getSettings`, `getReadMateri`, `getBestScores`, `saveBestScore` |
| Statistik | `getLearnerStats`, `getReadKeys`, `countReadMateri`, `countReadChapters`, `resetProgressData` |
| Navigasi | `showScreen`, `goHome`, `showMateriMenu`, `showQuizMenu`, `showKanjiMenu` |
| Modal & notifikasi | `openModal`, `closeModal`, `confirmModal`, `showToast`, `launchConfetti` |
| Menu utama | `getDailyKana`, `renderDailyKana`, `renderMainProgress`, `renderLevelCard`, `renderContinueCard`, `renderDailyChallenge`, `renderMain` |
| Menu materi/kuis | `renderMateriMenu/List`, `renderQuizMenu/List`, `renderKanjiMenu/List`, `setMenuRange`, `handleSearchInput`, `clearSearch` |
| Pembaca | `normalizeMateriContent`, `buildMateriSections`, `classifyMateriSection`, `buildReaderToc`, `showMateri`, `prevMateri`, `nextMateri`, `updateReadingProgress`, `updateReaderCta` |
| Furigana | `createFuriganaFragment`, `createDictionaryFragment`, `furiganizeTextNode`, `applyFurigana`, `applyFuriganaToMateri`, `syncFuriganaButtons`, `toggleFurigana`, `harvestFuriganaReadings` |
| Mode tampilan | `isMateriSectionVisible`, `syncReaderToc`, `syncMateriLayoutButtons`, `applyMateriLayout`, `setMateriLayout` |
| Ekstraksi kanji | `getKanjiByChapter`, `getKanjiPool`, `createKanjiQuestion`, `buildKanjiQuestions` |
| Kuis | `startQuiz`, `buildKanaQuestions`, `showQuestion`, `checkAnswer`, `nextQuestion`, `endQuiz`, `retryQuiz`, `requestExitQuiz` |
| Tantangan harian | `getDailyTheme`, `getDailyRecord`, `getDailyXp`, `updateDailyRecord`, `buildGrammarDailyPool`, `buildKanjiQuestionSet`, `buildDailyQuestions` |
| Streak harian | `getLocalDateString`, `getYesterdayKey`, `getStreakData`, `saveStreakData`, `getStreakView`, `recordStreakXp`, `registerActiveDay`, `renderStreak`, `renderStreakPanel`, `toggleStreakPanel`, `closeStreakPanel`, `showStreakPopup` |
| Pengaturan | `syncTheme`, `toggleTheme`, `syncSoundButtons`, `toggleSound` |
| Lainnya | `playSfx`, `requestReset`, `handleGlobalKeydown`, `init`, `warmCaches` |

**Catatan perilaku**

- `startQuiz(1)` tetap didukung: parameter angka dianggap kuis grammar bab tersebut.
- Saat soal ditampilkan, pilihan dirender ulang dari data dan prefiks `A.`/`B.` dilepas.
- Materi dirender sekali sebagai `.materi-section`; pergantian mode hanya mengubah `data-layout` di `#materi-body`, sehingga furigana tidak dibuat ulang. Daftar isi ikut menyembunyikan bagian yang tidak aktif.
- Anotasi kamus dipakai di pembaca materi dan teks kuis tata bahasa/harian. Bacaan dalam kurung tetap diprioritaskan; kuis kanji tidak memakai ruby karena bacaan justru diuji.
- Ganti level akan membersihkan pencarian/filter, membatalkan state kuis, dan membuka menu utama level tujuan. Progres, skor, dan tantangan harian tiap level terpisah.
- Kuis kanji tidak memanggil `applyFurigana`; saat `data-quiz-mode="kanji"` semua `rt` disembunyikan.
- Menu materi, kuis, dan kanji dirender saat dibuka (bukan saat `init()`) agar halaman utama lebih cepat tampil.
- Klik ganda dicegah dengan flag `answered` dan `disabled` pada tombol.
- Kuis berakhir saat semua soal terjawab **atau** nyawa habis.
- `endQuiz()` selalu memanggil `registerActiveDay()`; pemberian XP (materi baru, kenaikan skor terbaik, hadiah harian) memanggil `recordStreakXp()` sehingga ambang 20 XP juga menyalakan hari aktif.
- `Esc` saat kuis aktif membuka modal konfirmasi keluar; `Esc` saat panel streak terbuka menutup panel tersebut.
- Jika data soal kosong, toast peringatan muncul dan pengguna kembali ke menu kuis.

### auth.js

Modul terpisah untuk login Google, onboarding, dan profil agar `app.js` tetap fokus pada fitur belajar. `auth.js` memakai helper global dari `app.js` dan berjalan setelahnya.

**Konfigurasi & inisialisasi**

- `window.NIHONGO_CONFIG` diisi oleh `config.js` (`supabaseUrl`, `supabaseAnonKey`). Jika kosong, tombol login tetap tampil tetapi mengarah ke panduan; mode tamu tidak terpengaruh.
- `window.supabase.createClient(...)` dipanggil dengan `persistSession`, `autoRefreshToken`, `detectSessionInUrl`, dan `flowType: "pkce"`.
- Error inisialisasi dibedakan menjadi `config` (env kosong), `library` (CDN gagal), `client` (URL/key tidak valid), dan `session` (gagal memeriksa sesi). Semuanya tidak memblokir mode tamu.
- `onAuthStateChange` + `getSession()` menyinkronkan sesi; error OAuth di query/hash (`?error=...`) dibersihkan dari URL dan ditampilkan sebagai toast.

**Alur**

| Tahap | Perilaku |
|---|---|
| Belum login | Tombol **Masuk dengan Google** memanggil `signInWithOAuth({ provider: "google" })` dengan `redirectTo` halaman saat ini |
| Login pertama | `loadAuthProfile()` membaca `profiles` berdasarkan `auth.uid()`. Jika tidak ada baris, layar onboarding terbuka otomatis |
| Onboarding | Input username divalidasi regex lalu dicek ketersediaan dengan debounce ±420 ms; 16 avatar preset dapat dipilih; submit melakukan `insert` ke `profiles` |
| Profil | Panel menampilkan avatar, `@username`, dan statistik lokal; form inline untuk `update` username/avatar; tombol **Keluar** memanggil `auth.signOut()` |
| Error duplikat | Kode PostgreSQL `23505` atau pesan unique constraint diterjemahkan menjadi "Username sudah dipakai. Coba yang lain." |
| Error RLS | Kode `42501` / pesan row-level security diterjemahkan menjadi pesan agar tabel dan policy SQL diperiksa |
| Sesi kedaluwarsa | Error JWT/401 memicu `handleExpiredAuthSession()`: state direset, overlay ditutup, toast peringatan, dan pengguna kembali ke mode tamu |
| Error jaringan | Toast/pesan gagal koneksi dengan langkah coba lagi; submit tidak menghapus input |

**Statistik profil**

`getAuthProfileStats()` menjumlahkan data lokal kedua level tanpa mengubah `activeLevel`:

- `totalXp` = (materi dibaca valid × 15) + (total jawaban benar terbaik × 10) + bonus XP tantangan harian, untuk N5 + N4. Rumusnya disamakan dengan `getLearnerStats()` di `app.js`.
- `chapters` = jumlah bab unik valid yang sudah dibaca dari 50 bab (N5 1–25, N4 26–50; kana tidak dihitung sebagai bab).
- `currentStreak` dan `longestStreak` diambil dari `getStreakView()` (data global `nn_streak`).

**Privasi & keamanan**

- Semua query `profiles` memakai daftar kolom eksplisit `id, username, avatar_id`. `email`, `user_metadata.full_name`, dan `user_metadata.avatar_url` tidak pernah dibaca atau ditampilkan.
- Ketersediaan username dicek dengan `select("id").eq("username", username).maybeSingle()`; jika baris ditemukan dan `id` bukan milik sendiri, username dianggap terpakai.
- Submit tetap mengandalkan unique constraint di database; error balapan (dua pengguna menyimpan bersamaan) ditangani lewat `23505`.
- `id` selalu diambil dari `auth.uid()` sesi, bukan input pengguna.

### supabase/schema.sql dan scripts/generate-config.js

**`supabase/schema.sql`** — dijalankan sekali di SQL Editor Supabase (idempoten):

- Tabel `public.profiles`: `id uuid primary key references auth.users(id) on delete cascade`, `username text not null unique` dengan check `^[a-z0-9_]{3,20}$`, `avatar_id text not null default 'default'`, `created_at timestamptz not null default now()`.
- `enable row level security`, `revoke all ... from public, anon, authenticated`, lalu grant kolom spesifik ke `authenticated`: select `(id, username, avatar_id)`, insert `(id, username, avatar_id)`, update `(username, avatar_id)` — tidak ada grant delete.
- Policy: `profiles_select_authenticated` (select untuk authenticated, `using (true)`, hanya kolom yang di-grant yang terbaca), `profiles_insert_own` (`with check (auth.uid() = id)`), `profiles_update_own` (`using` dan `with check` `auth.uid() = id`). Tidak ada policy delete sehingga default-deny.
- Setiap tabel, kolom, dan policy diberi komentar `comment on ...` berbahasa Indonesia.

**`scripts/generate-config.js`** — skrip Node tanpa dependency eksternal:

- Membaca `process.env.SUPABASE_URL` / `SUPABASE_ANON_KEY`, dengan fallback ke `.env` lokal (format `KEY=VALUE`, mendukung komentar dan tanda kutip).
- Menolak jika `SUPABASE_ANON_KEY` terdeteksi ber-role `service_role` (decode payload JWT) agar kunci rahasia tidak pernah masuk frontend.
- Menulis `config.js` berisi `window.NIHONGO_CONFIG = { "supabaseUrl": "...", "supabaseAnonKey": "..." };` (file ini masuk `.gitignore`). Jika env kosong, tetap menulis konfigurasi kosong agar tidak ada 404 dan mode tamu berjalan; peringatan ditampilkan di konsol.
- Dipakai lokal dengan `node scripts/generate-config.js` dan di Vercel lewat Build Command yang sama.

---

## Aturan Kuis & Penilaian

1. Kuis reguler dimulai dengan **3 nyawa**; tantangan harian memakai **5 nyawa**. Skor awal selalu **0**.
2. Setiap soal punya 4 pilihan; jawaban benar menambah **1 skor**, jawaban salah mengurangi **1 nyawa**.
3. Combo bertambah setiap jawaban benar dan kembali ke 0 saat salah. Combo ditampilkan di HUD dan statistik hasil, tetapi **tidak mengalikan skor**.
4. Setelah menjawab:
   - semua pilihan dikunci;
   - jawaban benar ditandai hijau, jawaban salah merah;
   - kotak penjelasan menampilkan status, jawaban benar, dan penjelasan;
   - `Enter` atau tombol **Lanjut** membuka soal berikutnya.
5. Kuis selesai jika semua soal terjawab atau nyawa habis.
6. Persentase = `benar / total × 100`. Ambang lulus tampilan adalah **70%**.
7. Cap hasil: **満点** (100%), **合格** (≥ 70%), **再挑戦** (nyawa habis), **復習** (selain itu).
8. Skor terbaik disimpan per kategori (`kana-hiragana`, `kana-katakana`, `grammar-<bab>`, `kanji-<bab>`) dan diperbarui bila rasio skor baru **lebih tinggi atau sama** dengan sebelumnya.
9. Total skor maksimum per level: **N5 = 520** (250 grammar + 250 kanji + 20 kana) dan **N4 = 500** (250 grammar + 250 kanji).

**Kuis kanji**

- Setiap bab punya kuis 10 soal dari kosakata kanji bab tersebut.
- Furigana selalu dimatikan selama kuis kanji.
- Skor terbaik per bab masuk ke total XP dan statistik kanji.

**Tantangan harian**

- 25 soal, 5 nyawa, dan ambang lulus 70%.
- Tema ditentukan dari tanggal. N5: Campuran → Pola Kalimat → Kanji → Kana → Kosakata. N4: Campuran → Pola Kalimat → Kanji → Kosakata (tanpa kana). Keduanya berulang.
- Seed tanggal + level membuat set soal stabil dalam satu hari, berbeda pada hari berikutnya, dan terpisah antar level.
- Hadiah: **500 XP** saat lulus, **800 XP** saat sempurna. Hanya diklaim sekali per hari; mengulang tidak menambah XP.
- Hadiah harian ikut dihitung dalam total XP level aktif.

**XP & level**

- XP = `materi dibaca × 15` + `total jawaban benar terbaik × 10` + `bonus XP harian`.
- Kana ikut dihitung sebagai satu materi.
- Ambang level: 0, 150, 400, 750, 1200, 1800, 2500 XP.
- Nama level: 初心者, 見習い, 学習者, 挑戦者, 達人, 師範, 伝説.

---

## Penyimpanan Progres

| Key | Isi |
|---|---|
| `nihongo-active-level` | Level terakhir yang dipilih: `"n5"` atau `"n4"` |
| `n5-read-materi` | Array key materi N5 yang sudah dibaca (`"kana"` atau angka bab) |
| `n4-read-materi` | Array key materi N4 yang sudah dibaca (angka Bab 26–50) |
| `n5-best-scores` | Objek skor terbaik N5, mis. `{ "grammar-6": { "score": 9, "total": 10 } }` |
| `n4-best-scores` | Objek skor terbaik N4, mis. `{ "kanji-40": { "score": 10, "total": 10 } }` |
| `n5-last-materi` | Materi N5 terakhir untuk tombol **Lanjutkan** |
| `n4-last-materi` | Materi N4 terakhir untuk tombol **Lanjutkan** |
| `n5-settings` | Pengaturan global: `{ "sound": true/false, "furigana": true/false, "theme": "light"/"dark", "materiLayout": "kosakata"/"bunpou"/"gabungan" }` |
| `n5-daily-challenge-v2` | Rekor tantangan harian N5: tanggal, tema, skor terbaik, status lulus/sempurna, XP, dan jumlah percobaan |
| `n4-daily-challenge-v2` | Rekor tantangan harian N4 dengan struktur yang sama |
| `n5-daily-challenge-v2-total` | Akumulasi XP tantangan harian N5 untuk perhitungan level |
| `n4-daily-challenge-v2-total` | Akumulasi XP tantangan harian N4 untuk perhitungan level |
| `nn_streak` | Streak harian global: `{ "current": 0, "longest": 0, "lastActiveDate": null, "activeDays": [] }` (maks. 60 tanggal terakhir) |
| `nn_streak_xp` | Akumulator XP hari ini untuk aturan hari aktif: `{ "date": "YYYY-MM-DD", "xp": 0 }` |

Perilaku:

- Membuka materi otomatis menandainya sudah dibaca dan memperbarui riwayat lanjutkan pada level tersebut.
- Progres bab dihitung dari **25 bab per level**. Tabel kana (khusus N5) punya cap sendiri dan tetap memberi XP, tetapi tidak menambah hitungan bab.
- Reset progres hanya menghapus data level yang sedang aktif: materi dibaca, skor, riwayat lanjutkan, rekor harian, dan akumulasi XP harian, ditambah streak harian global (`nn_streak`, `nn_streak_xp`). **Pengaturan suara, tema, furigana, mode tampilan materi, dan level aktif tetap disimpan.**
- Jika `localStorage` diblokir, aplikasi tetap berjalan untuk sesi tersebut tanpa menyimpan progres.

**Penyimpanan sesi Supabase (terpisah dari progres belajar)**

| Key (dibuat otomatis oleh supabase-js) | Isi |
|---|---|
| `sb-<project-ref>-auth-token` | Sesi Supabase (access/refresh token) agar login bertahan setelah refresh |
| `sb-<project-ref>-auth-token-code-verifier` | Verifier PKCE sementara selama proses OAuth |

Sesi login hanya dipakai untuk autentikasi; progres belajar, XP, streak, dan statistik profil tetap di key `n5-*` / `n4-*` / `nn_streak*` di atas. Menghapus sesi atau logout tidak menghapus progres belajar lokal.

---

## Format Data

### Soal kuis

```js
{
    q: "Teks pertanyaan",                              // wajib
    options: ["A. ...", "B. ...", "C. ...", "D. ..."], // tepat 4 pilihan
    correct: 1,                                        // indeks jawaban benar, 0-based
    exp: "Penjelasan jawaban"                          // wajib
}
```

Prefiks `A. ` dan sejenisnya opsional; UI akan melepasnya. Indeks `correct` tetap mengacu pada array asli.

### Huruf kana

```js
{ char: "あ", romaji: "a" }
```

### Materi

```js
materiDatabase[11] = `
<p>Pengantar singkat bab.</p>

<h4>📚 Kosakata Kunci</h4>
<ul class="vocab-list">
    <li><b>旅行 (りょこう - ryokou)</b> — perjalanan</li>
</ul>

<h4>🧩 Pola Kalimat</h4>
<p>...</p>

<h4>💬 Percakapan Contoh</h4>
<p>...</p>

<h4>📌 Catatan</h4>
<ul><li>...</li></ul>
`;
```

Konten berupa string HTML statis dan dimasukkan dengan `innerHTML`. Tag yang umum dipakai: `<h4>`, `<p>`, `<ul>`, `<ul class="vocab-list">`, `<table class="kana-table">`, `<b>`, `<i>`.

Judul bagian (`<h4>`) menentukan mode tampilan:

| Kata kunci heading | Jenis | Tampil di Kosakata | Tampil di Bunpou | Tampil di Gabungan |
|---|---|---|---|---|
| Kosakata, Goi, 語彙 | `kosakata` | ya | tidak | ya |
| Pola Kalimat, Tata Bahasa, Bunpou, Grammar, 文型, 文法 | `bunpou` | tidak | ya | ya |
| Percakapan, Kaiwa, Dialog, 会話 | `kaiwa` | tidak | tidak | ya |
| Catatan, Note, Memo, Ringkasan | `catatan` | tidak | ya | ya |
| Heading lain | `lainnya` | tidak | ya | ya |
| Konten sebelum heading pertama | `intro` | tidak | tidak | ya |

Tulis kosakata dengan format `kanji (bacaan - romaji)` agar furigana otomatis dibuat:

```html
<li><b>先生 (せんせい - Sensei):</b> Guru / Dosen</li>
```

Bagian kosakata harus diawali heading yang mengandung **Kosakata** atau **Goi**, misalnya `<h4>📚 Kosakata Kunci</h4>`. Dari bagian itulah kuis kanji per bab dibuat.

### Kamus furigana

Teks Jepang tanpa tanda kurung dianotasi memakai `furiganaReadings` di `data/core.js`:

```js
const furiganaReadings = {
    "旅行": "りょこう",
    "日本": "にほん",
    "何時": "なんじ"
};
```

Anotator memakai pencocokan terpanjang, sehingga `日本語` dipilih sebelum `日本`. Bacaan dalam kurung tetap diprioritaskan. Jika menambah kanji atau frasa baru yang belum ada di kamus, tambahkan entrinya agar tidak ada teks Jepang yang tampil tanpa ruby.

### Metadata bab

```js
chapterInfo[nomorBab] = {
    title: "Judul singkat",
    jp: "フレーズ",
    topic: "Pola yang dipelajari"
};
```

---

## Cara Menambah Konten

### 1. Menambah materi bab baru

```js
materiDatabase[51] = `
<p>Isi materi...</p>
<h4>📚 Kosakata Kunci</h4>
<ul class="vocab-list">...</ul>
<h4>🧩 Pola Kalimat</h4>
<p>...</p>
`;

chapterInfo[51] = {
    title: "Judul Singkat",
    jp: "フレーズ",
    topic: "Pola utama"
};
```

Letakkan materi di file rentang yang sesuai di `data/materi/` (buat file baru bila perlu), muat file itu di `index.html`, lalu sesuaikan `end` dan `ranges` pada `LEVEL_CONFIG` di `app.js` agar nomor tersebut termasuk level yang dituju. N5 memakai Bab 1–25 dan N4 Bab 26–50. Kartu menu muncul otomatis selama bab ada di `chapterInfo` dan rentangnya aktif. Tambahkan juga bacaan kanji barunya ke `furiganaReadings`.

### 2. Menambah soal kuis bab baru

```js
questionsDatabase[51] = [
    {
        q: "Soal pertama...",
        options: ["A. ...", "B. ...", "C. ...", "D. ..."],
        correct: 0,
        exp: "Penjelasan..."
    }
];
```

Letakkan soal di `data/soal/` dan muat sebelum `app.js`. Jumlah soal pada label kartu mengikuti isi array.

### 3. Menambah huruf kana

Tambahkan entri ke `hiraganaData` atau `katakanaData` di `data/core.js`:

```js
{ char: "ゔ", romaji: "vu" }
```

Soal kuis kana otomatis ikut bertambah karena dibuat dari array tersebut.

### 4. Menambah level XP

Ubah array `LEVELS` di `app.js`:

```js
const LEVELS = [
    { xp: 0, jp: "初心者", title: "Pemula" },
    // ...
];
```

Pastikan ambang XP berurutan naik.

### 5. Menambah tipe kuis baru

1. Siapkan data dengan format `{ q, options, correct, exp }`.
2. Perluas `startQuiz()` agar mengenali `type` baru.
3. Tambahkan kartu pemicu di `renderQuizList()`.
4. Sesuaikan key skor dan logika `endQuiz()` bila perlu.

---

## Catatan Teknis & Keterbatasan

- **Aplikasi belajar statis + auth opsional**: seluruh fitur belajar berjalan di browser tanpa login. Login Google dan penyimpanan profil opsional memakai Supabase (Auth + tabel `profiles`); tidak ada server aplikasi sendiri.
- **Progres lokal**: data tersimpan di `localStorage` perangkat dan bisa hilang jika data situs dibersihkan. Profil akun (username + avatar) tersimpan di Supabase, tetapi statistik belajar tetap dihitung dari `localStorage` perangkat ini dan belum disinkronkan antar perangkat.
- **Tanpa bundler**: tidak ada npm, bundler, atau kompilasi. Supabase JS dimuat dari CDN, sedangkan `config.js` dihasilkan oleh skrip Node bawaan (`scripts/generate-config.js`) dari environment variable.
- **Furigana berbasis kamus**: teks Jepang tanpa bacaan dalam kurung memakai kamus `furiganaReadings`. Bila menambah kosakata/kanji baru, tambahkan bacaan yang sesuai agar cakupan ruby tetap penuh. Bacaan dalam kurung tetap diprioritaskan.
- **Font eksternal**: Google Fonts dimuat via CDN; fallback sistem dipakai bila offline.
- **Soal kana digenerate ulang** setiap sesi, sehingga huruf, urutan soal, dan posisi jawaban berubah.
- **Konten original**: materi dan soal adalah ringkasan serta latihan yang ditulis sendiri, bukan reproduksi teks buku.
- **Cakupan level**: N5 = Bab 1–25 (Minna no Nihongo I) dan N4 = Bab 26–50 (Minna no Nihongo II). Materi level lain di luar cakupan belum tersedia.
- **Keamanan konten**: materi dimasukkan via `innerHTML`; sumbernya string statis yang dikelola sendiri, bukan input pengguna.
- Aplikasi memakai JavaScript modern (arrow function, template literal, `const`/`let`) dan ditujukan untuk browser modern.
