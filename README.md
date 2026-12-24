# Nihongo Notebook — Belajar N5 & N4

Aplikasi web statis untuk belajar bahasa Jepang level N5 dan N4 dengan suasana **buku catatan washi + arcade kuis**. Isinya: tabel Hiragana/Katakana, ringkasan tata bahasa Bab 1–50, 500 soal tata bahasa (250 N5 + 250 N4), 50 kuis kanji, tantangan harian per level, furigana ruby untuk seluruh materi, tiga mode tampilan materi, mode gelap, sistem nyawa, combo, XP, streak harian, cap belajar, sinkronisasi progres ke akun Google (opsional), serta **XP Peringkat, tier, dan papan peringkat top 50** (Tahap 4).

Dibuat dengan **HTML, CSS, dan JavaScript murni** — tanpa framework maupun bundler. Login Google dan sinkronisasi cloud opsional memakai **Supabase** (dimuat via CDN); tanpa login, seluruh fitur belajar tetap berjalan penuh sebagai tamu dan data tamu otomatis digabung ke akun saat login pertama. Created by **Dava Revanza Joan Putra**.

> Cakupan: **N5 = Bab 1–25** dari *Minna no Nihongo I edisi 2*; **N4 = Bab 26–50** dari *Minna no Nihongo II edisi 2*. Tombol level di topbar mengganti seluruh isi aplikasi, dan progres kedua level disimpan terpisah. Seluruh materi ditulis ulang sebagai ringkasan belajar mandiri dan **bukan salinan buku**.

## Daftar Isi

- [Fitur](#fitur)
- [Menjalankan Aplikasi](#menjalankan-aplikasi)
- [Setup Login Google & Supabase](#setup-login-google--supabase)
- [XP Peringkat, Tier & Papan Peringkat (Tahap 4)](#xp-peringkat-tier--papan-peringkat-tahap-4)
- [Struktur Proyek](#struktur-proyek)
- [Alur Aplikasi](#alur-aplikasi)
- [Panduan File](#panduan-file)
  - [index.html](#indexhtml)
  - [style.css](#stylecss)
  - [data/core.js](#datacorejs)
  - [File materi dan soal](#file-materi-dan-soal)
  - [app.js](#appjs)
  - [auth.js](#authjs)
  - [rank.js](#rankjs)
  - [sync-core.js dan sync.js](#sync-corejs-dan-syncjs)
  - [supabase/schema.sql, supabase/progress.sql, supabase/ranked-xp.sql, dan scripts/generate-config.js](#supabaseschemasql-supabaseprogresssql-supabaseranked-xpsql-dan-scriptgenerate-configjs)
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
- Data disimpan di `nn_streak` (maks. 60 hari aktif terakhir) dan akumulator XP harian di `nn_streak_xp`. Streak bersifat global untuk kedua level, disinkronkan ke akun saat login, dan ikut dihapus saat reset progres.

### Login Google & profil (opsional)

- Tombol **Masuk dengan Google** di topbar. Tanpa login, seluruh materi, kuis, XP, streak, dan pengaturan tetap dapat dipakai penuh (mode tamu).
- Login memakai **Supabase Auth** (Google OAuth, alur PKCE) melalui `@supabase/supabase-js` dari CDN.
- Setelah login pertama kali (belum punya baris `public.profiles`), muncul **layar onboarding** untuk memilih:
  - **Username unik** 3–20 karakter, hanya huruf kecil, angka, dan underscore (`^[a-z0-9_]{3,20}$`). Ketersediaan dicek otomatis ke Supabase; username tidak valid atau sudah dipakai ditolak dengan pesan berbahasa Indonesia.
  - **Avatar preset** (16 pilihan emoji: Sakura, Rubah, Kucing, Panda, dan lainnya). Tidak ada fitur upload foto.
- Tombol onboarding **Nanti saja** menutup layar tanpa menyimpan; tombol profil di topbar menampilkan **Lengkapi profil** dan dapat dipakai kapan saja. Onboarding tidak muncul lagi setelah profil tersimpan.
- Tombol **Profil** di topbar menampilkan avatar dan `@username`. Panel profil berisi:
  - avatar, username, dan identitas akun (tanpa email/nama asli);
  - statistik dasar dari data lokal perangkat yang sudah digabung dengan cloud saat login: **total XP N5 + N4**, **streak saat ini**, **streak terpanjang**, dan **jumlah bab selesai dari 50 bab**;
  - form **edit profil** untuk mengubah username (validasi dan cek ketersediaan sama) dan avatar;
  - tombol **Keluar** yang membuka dialog pilihan: pertahankan data lokal atau hapus data lokal lalu keluar, dengan penjelasan bahwa salinan cloud tetap aman.
- State yang ditangani: loading saat memeriksa sesi/profil/username, error jaringan dengan tombol coba lagi, serta **sesi kedaluwarsa** yang mengembalikan pengguna ke mode tamu dengan pemberitahuan.
- Privasi: hanya `username` dan `avatar_id` yang disimpan di tabel profil dan dapat dibaca pengguna terautentikasi lain. Aplikasi tidak pernah menampilkan email atau nama asli pengguna lain. Statistik profil dihitung ulang dari data lokal yang sudah disinkronkan, bukan disimpan sebagai angka XP di server.

### Sinkronisasi progres ke akun (Tahap 3)

- Hanya aktif saat login. Mode tamu berjalan penuh tanpa memanggil Supabase dari modul sinkronisasi dan indikator sinkron tersembunyi.
- Data dasar yang disinkronkan adalah snapshot JSON berversi (`v: 1`): materi dibaca, skor terbaik, materi terakhir, riwayat tantangan harian ringkas (`bestScore`, `total`, `xpEarned`, `attempts`), streak, pengaturan, dan penanda waktu (`settingsAt`, `resetAt` per level/streak, `lastMateriAt`). Level aktif (`nihongo-active-level`) dan akumulator `nn_streak_xp` sengaja tidak disinkronkan karena bersifat perangkat.
- XP dan level selalu dihitung ulang dari data dasar hasil merge, bukan dari angka total XP yang disimpan.
- **Aturan merge** (per level N5/N4 terpisah): materi dibaca = union; skor terbaik = rasio lebih tinggi (bila sama, skor lebih tinggi); riwayat harian digabung per tanggal dengan persentase lebih tinggi lalu skor lebih tinggi, sementara `xpEarned`/`attempts` diambil maksimum; materi terakhir memakai `lastMateriAt` terbaru (null dianggap paling lama; bila sama, pilih lokal); streak memakai `lastActiveDate` terbaru, lalu nilai lebih tinggi; `activeDays` = union, urut, 60 hari terakhir; reset dengan `resetAt` terbaru menang dan mengosongkan bagian lama; pengaturan memakai `settingsAt` terbaru.
- **Perangkat bersama**: ID pengguna terakhir disimpan di `nn_last_user_id`. Jika pengguna sebelumnya adalah tamu (belum pernah login), data lokal langsung digabung otomatis. Jika akun berbeda dan data lokal masih berisi, muncul dialog terkunci **Gabungkan data di perangkat ini ke akun ini** atau **Mulai bersih untuk akun ini** (data cloud akun baru tidak terhapus).
- **Saat belajar**: perubahan lokal disimpan optimistis dan dikirim dengan jeda 3 detik; saat tab disembunyikan/ditutup (`visibilitychange`/`pagehide`) perubahan yang tertunda langsung di-flush. UPDATE memakai penjaga `updated_at` yang terakhir dibaca; jika 0 baris berubah (perangkat lain menulis lebih dulu), data cloud diambil, digabung ulang, lalu dicoba lagi maksimal 3 kali. Balapan insert (`23505`) ditangani dengan fetch → merge → update.
- **Offline/error**: data lokal tidak pernah dikorbankan. Indikator di topbar menampilkan **Tersinkron**, **Menyimpan...**, **Gagal menyimpan (akan dicoba lagi)**, atau **Offline**. Saat online kembali, antrean dikirim ulang dengan backoff eksponensial (4 detik berlipat hingga 60 detik). Sesi kedaluwarsa mengembalikan aplikasi ke mode tamu tanpa menghapus data lokal.
- **Reset progres**: saat tamu hanya menghapus level aktif di perangkat ini (plus streak global). Saat login dialog hanya menawarkan **Reset di perangkat ini DAN di cloud** atau **Batal**, tetap hanya untuk level aktif; level lain dan pengaturan tidak tersentuh. Reset menulis `resetAt` agar data lama dari perangkat lain tidak menghidupkan kembali progres.
- **Logout**: dialog menjelaskan data sudah aman di cloud. Pilihan **Pertahankan data lokal** mempertahankan progres untuk mode tamu; **Hapus data lokal lalu keluar** mencoba flush perubahan tertunda lebih dulu, dan bila belum berhasil tersimpan ke cloud, data lokal dipertahankan serta pengguna diberi peringatan.

### XP Peringkat, tier & papan peringkat (Tahap 4)

- **Dua jenis XP yang terpisah**:
  - **XP Level** — dihitung lokal di perangkat dari materi dibaca, jawaban benar terbaik, dan bonus harian; tetap berjalan untuk tamu dan offline, dan menggerakkan level belajar (Pemula s.d. Legenda).
  - **XP Peringkat** — dicatat server Supabase hanya untuk pengguna login, tidak pernah dihitung dari localStorage, dan menjadi dasar papan peringkat serta tier. Tidak ada antrean offline: bila sesi gagal dimulai atau klaim gagal karena jaringan, kuis tetap selesai dan XP Level tetap tersimpan, tetapi XP Peringkat sesi itu tidak tercatat.
- **Sumber XP Peringkat** (semua divalidasi RPC server):
  - Kuis tata bahasa (`source = quiz`, `ref = bab`): **10 XP per jawaban benar**, bonus **+20 XP** bila sempurna (contoh 10/10 = 120 XP).
  - Kuis kanji (`source = kanji_quiz`, `ref = bab`): **12 XP per jawaban benar**, bonus **+20 XP** bila sempurna.
  - Tantangan harian (`source = daily_challenge`, `ref = null`, 25 soal): **8 XP per jawaban benar**, tanpa bonus sempurna; hanya memberi XP sekali per tanggal (Asia/Jakarta) per level.
  - Materi baru Bab 1–50 yang pertama kali dibaca: **15 XP Peringkat sekali per bab per level** (maksimal **10 klaim materi ber-XP per hari**). Kuis kana tidak memberi XP Peringkat.
  - **Tidak ada bonus XP dari streak** dan tidak ada sumber `streak_bonus`.
- **Batas harian**: maksimum **1.500 XP Peringkat per hari** (zona Asia/Jakarta). Jika klaim melewati sisa kuota, server hanya memberi sebagian (partial award); klaim 0 XP tidak dicatat sebagai event. Batas dan peringkat mingguan direset pukul **00.00 WIB setiap Senin** (tanpa cron job; dihitung dari `created_at`/`completed_at` UTC).
- **Tier** (berdasarkan total XP Peringkat sepanjang waktu): **Perunggu (0)**, **Perak (500)**, **Emas (2.000)**, **Safir (6.000)**, **Berlian (15.000)**. Ambang hanya didefinisikan di server (`public.rank_tiers()`, `public.rank_tier_for_xp`); frontend tidak menyalin angka ambang. Lencana tier tampil di profil dan di samping username papan peringkat; popup animasi kecil muncul saat klaim membuat pengguna naik tier.
- **Papan peringkat** (halaman baru, tombol ikon piala di topbar dan tombol **Papan peringkat** di hero):
  - Tab **Minggu ini** (XP sejak Senin 00.00 WIB) dan **Sepanjang waktu**, masing-masing **top 50** pengguna dengan XP > 0; seri diurutkan siapa yang lebih dulu mencapai XP, lalu username.
  - Baris milik sendiri ditandai; kartu **Peringkatmu** menampilkan peringkat minggu ini/sepanjang waktu, XP, tier, dan sisa XP menuju tier berikutnya dari `get_my_rank()`.
  - Hitung mundur reset mingguan ke Senin 00.00 WIB; data dimuat ulang saat layar dibuka, setelah klaim kuis/materi, saat tab diganti, dan saat minggu berganti.
  - Tamu melihat ajakan masuk tanpa error; pengguna tanpa username tetap bisa melihat daftar (peringkat mereka `null`) dan mendapat ajakan melengkapi profil. Email dan `user_id` tidak pernah dikirim/ditampilkan.
- **Pesan ramah**: batas harian tercapai, klaim ganda, materi harian sudah 10, terlalu cepat (anti-cheat durasi minimal 2 detik per soal), sesi kedaluwarsa, rate limit, sesi kuis tidak ditemukan, fitur belum tersedia, atau koneksi gagal — semuanya dijelaskan tanpa membatalkan XP Level.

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
- Pengaturan suara, furigana, tema, dan mode tampilan materi tersimpan di `localStorage`; reset progres hanya menghapus level yang sedang aktif dan streak harian global (saat login, reset juga menghapus salinan cloud level aktif).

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

> Google Fonts dan pustaka Supabase dimuat dari CDN. Tanpa koneksi internet, aplikasi tetap berjalan sebagai tamu dengan font fallback sistem; login dan sinkronisasi progres memerlukan internet (perubahan lokal tetap disimpan dan dicoba ulang saat online). `localStorage` bekerja baik pada `file://` maupun server lokal.

---

## Setup Login Google & Supabase

Tanpa langkah ini, tombol **Masuk dengan Google** tetap tampil dan mode tamu berjalan normal; saat diklik akan muncul panduan singkat. Login juga tidak akan memblokir fitur belajar jika CDN gagal dimuat atau sesi kedaluwarsa.

### 1. Membuat project Supabase

1. Masuk ke [supabase.com](https://supabase.com) lalu buat project baru (pilih region terdekat, mis. Singapore).
2. Tunggu hingga project siap, lalu buka **Project Settings → API** (atau **Data API**). Catat dua nilai:
   - **Project URL** — bentuknya `https://<project-ref>.supabase.co`.
   - **anon / publishable key** — kunci publik untuk browser. **Jangan pernah** memakai `service_role` key di frontend; generator konfigurasi akan menolak key bertipe `service_role`.

### 2. Menjalankan skema database (`supabase/schema.sql`, `supabase/progress.sql`, `supabase/ranked-xp.sql`)

> **Urutan wajib:** jalankan `supabase/schema.sql` → `supabase/progress.sql` → `supabase/ranked-xp.sql`. Ketiganya idempoten dan aman dijalankan ulang. `ranked-xp.sql` membutuhkan tabel `profiles` dari `schema.sql` serta tidak bergantung pada `progress.sql`, tetapi urutan ini menjaga seluruh skema konsisten.

1. Di dashboard Supabase, buka **SQL Editor → New query**.
2. Salin seluruh isi `supabase/schema.sql` dari proyek ini, tempel, lalu klik **Run**.
3. Skrip aman dijalankan ulang. Skrip membuat tabel `public.profiles`, constraint username `^[a-z0-9_]{3,20}$`, kolom `avatar_id` default `'default'`, mengaktifkan **Row Level Security**, serta mengatur policy dan hak akses kolom:
   - **SELECT** untuk `authenticated` atas kolom `id`, `username`, `avatar_id` saja (untuk kebutuhan tampilan/leaderboard; email dan nama asli di `auth.users` tidak pernah ikut terbaca).
   - **INSERT** hanya untuk baris dengan `id = auth.uid()`.
   - **UPDATE** hanya untuk baris milik sendiri (`using` dan `with check` `auth.uid() = id`), sehingga `id` tidak bisa dipindahkan ke pengguna lain.
   - **DELETE** tidak diizinkan dari client (tidak ada policy maupun grant delete). Baris terhapus otomatis saat akun auth dihapus (`ON DELETE CASCADE`).
4. Buat query baru lagi, salin seluruh isi `supabase/progress.sql`, lalu klik **Run**. Skrip ini idempoten dan membuat tabel `public.user_progress` untuk sinkronisasi progres:
   - Kolom `user_id uuid primary key references auth.users(id) on delete cascade`, `data jsonb not null default '{}'`, `updated_at timestamptz not null default now()`.
   - Constraint `user_progress_data_size` menolak payload lebih dari **500.000 byte** (`octet_length(data::text) <= 500000`).
   - Trigger `BEFORE UPDATE` mengisi `updated_at = now()` dari server (waktu client tidak dipercaya).
   - RLS aktif. Hanya role `authenticated` yang diberi grant kolom minimal: SELECT (`user_id`, `data`, `updated_at`), INSERT (`user_id`, `data`), UPDATE (`data`). Role `anon` tidak diberi akses sama sekali.
   - Policy SELECT/INSERT/UPDATE hanya untuk baris dengan `auth.uid() = user_id`; tidak ada policy atau grant DELETE sehingga penghapusan dari client ditolak (baris ikut terhapus lewat cascade saat akun dihapus).
5. Buat query baru lagi, salin seluruh isi `supabase/ranked-xp.sql`, lalu klik **Run** (langkah terakhir dari urutan `schema.sql` → `progress.sql` → `ranked-xp.sql`). Skrip idempoten ini membuat:
   - tabel `public.quiz_sessions` dan `public.xp_events` beserta constraint dan index;
   - RLS aktif dengan hak `SELECT` milik sendiri saja untuk `authenticated`; tidak ada grant/policy INSERT, UPDATE, atau DELETE dari client, dan `anon` tidak punya akses;
   - fungsi `public.rank_tiers()` sebagai satu-satunya sumber ambang tier, helper internal, serta enam RPC `SECURITY DEFINER` dengan `set search_path = ''` yang hanya boleh dieksekusi `authenticated`: `start_quiz_session`, `award_quiz_xp`, `award_material_xp`, `get_weekly_leaderboard`, `get_alltime_leaderboard`, dan `get_my_rank`.
   - detail perilaku, daftar RPC, dan checklist pengujian ada di [XP Peringkat, Tier & Papan Peringkat (Tahap 4)](#xp-peringkat-tier--papan-peringkat-tahap-4).
6. Opsional: buka **Table Editor** untuk memastikan tabel `profiles`, `user_progress`, `quiz_sessions`, dan `xp_events` ada dan RLS aktif.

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
7. Klik **Keluar** → dialog menjelaskan salinan cloud aman dan menawarkan **Pertahankan data lokal** atau **Hapus data lokal lalu keluar**. Pilih pertahankan: kembali ke mode tamu dengan progres lokal utuh. Pilih hapus: progres lokal dibersihkan setelah perubahan tertunda berhasil disimpan ke cloud (bila gagal, data lokal dipertahankan dan muncul peringatan). Hapus/kedaluwarsakan sesi (mis. logout dari tab lain atau token rusak) → muncul pemberitahuan sesi berakhir tanpa memblokir mode tamu.
8. Uji sinkronisasi dasar: setelah login, indikator topbar menampilkan **Menyimpan...** lalu **Tersinkron** setelah perubahan (debounce ±3 detik). Muat ulang halaman atau login di browser lain dengan akun yang sama → progres N5/N4, skor terbaik, riwayat harian, streak, dan pengaturan ikut tergabung. Pelajari materi berbeda di dua browser lalu samakan → hasilnya gabungan, bukan salinan salah satu sisi.

### 7. Checklist pengujian sinkronisasi & RLS `user_progress`

1. **Tamu**: tanpa login, pelajari materi/kuis lalu buka DevTools → Network. Tidak boleh ada request ke tabel `user_progress` dan indikator sinkron tidak tampil.
2. **Gabung data tamu pertama kali login**: pelajari beberapa materi N5/N4 sebagai tamu, login, lalu cek di browser lain atau perangkat lain (akun sama) → data tamu ikut tergabung ke cloud.
3. **Perangkat bersama**: login akun A, buka materi/kuis, keluar dengan memilih **Pertahankan data lokal**, lalu login akun B. Harus muncul dialog terkunci **Gabungkan data di perangkat ini ke akun ini** / **Mulai bersih untuk akun ini**; pilih salah satu dan pastikan pilihan itu yang dijalankan, sedangkan data cloud akun B tidak terhapus.
4. **Konflik & offline**: aktifkan mode offline di DevTools, belajar beberapa langkah, pastikan indikator **Offline** dan data lokal tetap tersimpan. Aktifkan online kembali → status berubah menjadi menyimpan lalu tersinkron dan perubahan masuk ke cloud. Untuk uji konflik dua tab/perangkat, ubah progres hampir bersamaan lalu pastikan tidak ada data yang hilang (merge, bukan menimpa).
5. **Reset**: login, pilih level N4, reset progres → hanya N4 (lokal + cloud) dan streak yang dihapus; N5 tetap utuh di kedua tempat. Dialog login hanya menawarkan **Reset di perangkat ini DAN di cloud** atau **Batal**.
6. **Logout**: uji ketiga pilihan (Batal, Pertahankan data lokal, Hapus data lokal lalu keluar). Saat offline, pilih hapus → data lokal harus dipertahankan dengan peringatan bahwa perubahan belum tersimpan ke cloud. Login akun yang sama lagi → data cloud dipulihkan.
7. **RLS & batas ukuran dari Console browser** (jalankan setelah login sebagai pengguna A; ganti `<uuid-pengguna-B>` dengan UUID pengguna lain):
   ```js
   // 1) Baca baris sendiri harus berhasil
   const user = (await authState.client.auth.getUser()).data.user;
   const own = await authState.client
     .from("user_progress")
     .select("user_id, data, updated_at")
     .eq("user_id", user.id)
     .maybeSingle();
   console.log("baca sendiri", own);

   // 2) Baca baris pengguna lain harus 0 baris / null (RLS)
   const other = await authState.client
     .from("user_progress")
     .select("user_id, data")
     .eq("user_id", "<uuid-pengguna-B>")
     .maybeSingle();
   console.log("baca pengguna lain (harus null)", other);

   // 3) Update baris pengguna lain harus 0 baris / error RLS
   const hack = await authState.client
     .from("user_progress")
     .update({ data: { v: 1 } })
     .eq("user_id", "<uuid-pengguna-B>")
     .select("user_id, updated_at");
   console.log("update pengguna lain (harus ditolak/kosong)", hack);

   // 4) DELETE ditolak (tidak ada grant/policy delete)
   const del = await authState.client
     .from("user_progress")
     .delete()
     .eq("user_id", user.id)
     .select("user_id");
   console.log("delete (harus ditolak)", del);

   // 5) Payload > 500.000 byte ditolak constraint (23514)
   const big = { v: 1, blob: "x".repeat(500001) };
   const oversize = await authState.client
     .from("user_progress")
     .update({ data: big })
     .eq("user_id", user.id)
     .select("updated_at");
   console.log("payload terlalu besar (harus error 23514)", oversize);
   ```
8. **Akses anonim**: setelah logout (tidak ada sesi), panggil REST API dengan anon key saja; harus ditolak (tidak ada grant untuk `anon`):
   ```js
   const anonRes = await fetch(
     `${window.NIHONGO_CONFIG.supabaseUrl}/rest/v1/user_progress?select=user_id,data`,
     {
       headers: {
         apikey: window.NIHONGO_CONFIG.supabaseAnonKey,
         Authorization: `Bearer ${window.NIHONGO_CONFIG.supabaseAnonKey}`
       }
     }
   );
   console.log("akses anon (harus ditolak)", anonRes.status, await anonRes.text());
   ```
9. **Catatan verifikasi live**: pengujian RLS SQL di atas membutuhkan akun pengguna asli (atau Supabase Auth lokal) dan tidak dijalankan otomatis oleh repo ini karena tidak ada `service_role`/kredensial admin yang disimpan di proyek.

---

## XP Peringkat, Tier & Papan Peringkat (Tahap 4)

### Dua jenis XP

| | **XP Level** | **XP Peringkat** |
|---|---|---|
| Sumber perhitungan | `localStorage` di perangkat (`app.js`) | Hanya server Supabase lewat RPC (`supabase/ranked-xp.sql`) |
| Untuk tamu | Ya, penuh | Tidak (ajakan login, tanpa error) |
| Offline | Tetap dihitung | Tidak ada antrean; kuis tetap selesai tanpa XP Peringkat |
| Dipakai untuk | Level belajar (Pemula s.d. Legenda), statistik profil | Papan peringkat mingguan/sepanjang waktu dan tier |
| Tersimpan di | Key lokal per level + snapshot `user_progress` | Tabel `public.xp_events` (sumber kebenaran) |
| Reset progres | Ikut direset untuk level aktif (dan cloud) | Tidak ikut direset; riwayat XP Peringkat tetap di server |

### Skema database (`supabase/ranked-xp.sql`)

- **`public.quiz_sessions`**: `id uuid` (PK), `user_id uuid` (FK `auth.users` cascade), `source text` (`quiz`, `kanji_quiz`, `daily_challenge`), `level text` (`n5`, `n4`), `ref text`, `total_questions int`, `started_at timestamptz default now()`, `completed_at timestamptz` (NULL = belum diklaim). Check constraint membatasi `source`, `level`, dan `total_questions > 0`; index parsial `(user_id, started_at) where completed_at is null` untuk menghitung sesi terbuka.
- **`public.xp_events`**: `id uuid` (PK), `user_id uuid`, `source text` (`quiz`, `kanji_quiz`, `daily_challenge`, `material_read`), `level text`, `amount int > 0`, `idempotency_key text`, `created_at timestamptz default now()`, unique `(user_id, idempotency_key)`. Index `(created_at)` dan `(user_id, created_at)` mendukung batas harian serta leaderboard. Klaim 0 XP tidak pernah dimasukkan sebagai event.
- Kedua tabel: RLS aktif, `revoke all` dari `public`/`anon`/`authenticated`, lalu hanya `grant select` ke `authenticated`; policy SELECT memakai `auth.uid() = user_id`. Tidak ada policy/grant tulis untuk client — penulisan hanya lewat RPC `SECURITY DEFINER` yang `revoke` dari `public`/`anon`/`authenticated` lalu `grant execute` hanya ke `authenticated`. Helper internal (`rank_tiers`, `rank_tier_for_xp`, `ranked_xp_between`, `ranked_rank_between`) tidak dapat dipanggil client.

### RPC publik (hanya untuk `authenticated`, semua `SECURITY DEFINER` dengan `search_path = ''`)

| RPC | Parameter | Hasil / perilaku |
|---|---|---|
| `start_quiz_session` | `p_source text, p_level text, p_ref text, p_total_questions int` | Mengembalikan `uuid` sesi. Validasi source/level; total wajib `10` untuk `quiz`/`kanji_quiz` atau `25` untuk `daily_challenge`; `p_ref` daily dipaksa `null`; menolak bila sudah ada 5 sesi terbuka berumur ≤ 2 jam (advisory lock per pengguna). |
| `award_quiz_xp` | `p_session_id uuid, p_correct_count int` | JSONB: `xp_diberikan`, `total_xp_hari_ini`, `batas_tercapai`, `total_xp_minggu_ini`, `sudah_diklaim`, `harian_sudah_diklaim`. Hanya sesi milik pemanggil, umur ≤ 2 jam, waktu ≥ `total_questions × 2 detik`, `0 ≤ correct ≤ total`. Rumus server: `quiz = correct×10 (+20 sempurna)`, `kanji_quiz = correct×12 (+20 sempurna)`, `daily_challenge = correct×8` tanpa bonus sempurna. Tantangan harian hanya memberi XP sekali per tanggal/level (Asia/Jakarta); klaim ulang mengembalikan 0 + `sudah_diklaim` tanpa menambah event. Batas **1.500 XP/hari** Asia/Jakarta diberi sebagian (partial) bila melewati sisa kuota; sesi tetap ditandai selesai. |
| `award_material_xp` | `p_level text, p_bab int` | JSONB: `xp_diberikan`, `total_xp_hari_ini`, `batas_tercapai`, `total_xp_minggu_ini`, `sudah_diklaim`, `batas_materi_harian`. Bab valid `n5` 1–25 atau `n4` 26–50; memberi **15 XP** sekali per bab per level (`material:<level>:<bab>`), maksimal **10 klaim materi ber-XP per hari**. Urutan evaluasi: `sudah_diklaim` → `batas_materi_harian` → `batas_tercapai`; ikut batas harian 1.500 dan memberi sebagian bila perlu. |
| `get_weekly_leaderboard()` | — | Top 50 XP Peringkat minggu berjalan (mulai Senin 00.00 Asia/Jakarta): `peringkat, username, avatar_id, tier, total_xp_minggu_ini`. Hanya XP > 0 dan profil ber-username; seri diurutkan XP tertinggi, lalu waktu paling awal mencapai XP, lalu username. `tier` selalu dihitung dari total sepanjang waktu. |
| `get_alltime_leaderboard()` | — | Format sama untuk sepanjang waktu, kolom XP `total_xp_sepanjang_waktu`. |
| `get_my_rank()` | — | `peringkat_minggu_ini`, `xp_minggu_ini`, `peringkat_sepanjang_waktu`, `xp_sepanjang_waktu`, `tier`, `tier_berikutnya`, `xp_menuju_tier_berikutnya`. Peringkat bisa `null` (belum ada XP / username belum diisi); `xp_menuju_tier_berikutnya` `null` di tier tertinggi. |

- RPC tidak pernah mengembalikan email, nama asli, atau `user_id`; leaderboard hanya mengekspos `username`, `avatar_id`, `tier`, dan total XP.
- **Tier** dihitung di server dari `public.rank_tiers()`: **Perunggu 0**, **Perak 500**, **Emas 2.000**, **Safir 6.000**, **Berlian 15.000** XP Peringkat sepanjang waktu. Frontend hanya memakai nama tier dari server dan tidak menyalin ambang.
- Minggu dimulai Senin 00.00 **Asia/Jakarta**; reset terjadi otomatis karena query memakai rentang `created_at` (tidak ada cron/cleanup job).

### Integrasi frontend (`rank.js`)

- Modul terpisah `rank.js` dimuat setelah `auth.js`; `app.js` dan `auth.js` memanggil hook opsional (`NihongoRank.onScreenChange`, `onQuizStart`, `onQuizEnd`, `onMaterialRead`, `onProfileLoaded`, `onProfileRender`, `onAuthSignedOut`) dengan penjagaan bila modul/`.rpc` belum tersedia.
- `startQuiz` memetakan `grammar → quiz` (`ref` bab), `kanji → kanji_quiz` (`ref` bab), `daily → daily_challenge` (`ref` null, 25 soal). `endQuiz` memanggil `award_quiz_xp` dan menampilkan `+N XP Peringkat` **hanya dari respons server**; kuis kana tidak memanggil RPC dan hanya menampilkan catatan bahwa kana tidak memberi XP Peringkat.
- Membaca materi baru (bukan kana) memanggil `award_material_xp` hanya jika belum pernah dibaca di perangkat; toast menampilkan XP, klaim ganda, batas 10 materi/hari, batas 1.500/hari, atau info offline.
- Papan peringkat: tab **Minggu ini** / **Sepanjang waktu**, hitung mundur ke Senin 00.00 WIB (memuat ulang saat minggu berganti), top 50, sorotan baris sendiri, kartu **Peringkatmu**, status loading/error/retry, empty state ramah, dan ajakan login untuk tamu tanpa error.
- Profil: lencana tier dan ringkasan XP Peringkat di `#profile-rank` (terpisah dari empat kartu statistik lokal yang sudah ada). `nn_rank_tier_v1` menyimpan tier terakhir per pengguna hanya untuk memicu popup **Naik tier** saat klaim membuat tier meningkat; key ini tidak dihapus oleh reset progres maupun logout.
- Pesan error dipetakan ke bahasa Indonesia: batas harian, klaim ganda, materi sudah diklaim/batas harian, klaim terlalu cepat (`RANKED_TOO_FAST`), rate limit, sesi login kedaluwarsa (`handleExpiredAuthSession`), sesi kuis kedaluwarsa/tidak ditemukan, fitur belum tersedia (`PGRST202`), dan gangguan jaringan.

### Keterbatasan anti-curang (wajib diketahui)

Server memvalidasi kepemilikan sesi, umur sesi, waktu pengerjaan minimum, rentang jumlah benar, rumus XP, idempotensi, serta batas harian/materi. Namun **jumlah jawaban benar tetap dilaporkan oleh browser** — soal dan kunci jawaban berada di kode frontend, sehingga server tidak dapat membuktikan bahwa jawaban dipilih dengan jujur. Sistem ini mempersempit peluang penyalahgunaan (klaim ganda, spam sesi, klaim instan, dan panen XP materi), tetapi **bukan jaminan anti-cheat mutlak**. Validasi penuh memerlukan bank soal dan penilaian di server (di luar cakupan Tahap 4).

### Checklist verifikasi manual (Tahap 4)

1. **SQL**: jalankan `supabase/schema.sql` → `supabase/progress.sql` → `supabase/ranked-xp.sql` di SQL Editor tanpa error (ulangi sekali lagi untuk memastikan idempoten). Pastikan tabel `quiz_sessions` dan `xp_events` ada, RLS aktif, dan hanya enam RPC publik yang dapat dieksekusi `authenticated`.
2. **Tamu**: buka aplikasi tanpa login → tombol piala/hero **Papan peringkat** menampilkan ajakan login tanpa error; tidak ada request RPC; selesaikan kuis dan baca materi → XP Level tetap bertambah, tidak ada error/XP Peringkat.
3. **Kuis login**: login akun A, selesaikan kuis tata bahasa → layar hasil menampilkan `+N XP Peringkat` sesuai `10×benar (+20 jika sempurna)` dan batas 1.500; cek baris `xp_events` dan `quiz_sessions.completed_at` terisi. Ulangi klaim sesi yang sama (mis. lewat Console `authState.client.rpc("award_quiz_xp", {...})`) → `xp_diberikan: 0`, `sudah_diklaim: true`.
4. **Anti-cheat & error**: selesaikan kuis terlalu cepat (< 2 detik/soal) → pesan terlalu cepat dan XP Level tetap ada; panggil `award_quiz_xp` dengan `p_correct_count` negatif/> total → error validasi; sesi > 2 jam → `RANKED_SESSION_EXPIRED`; buka banyak kuis tanpa menyelesaikan (≥ 5 sesi terbuka) → `RANKED_TOO_MANY_OPEN`.
5. **Tantangan harian & kanji**: selesaikan tantangan harian → XP `8×benar`; ulangi di hari/level yang sama → `harian_sudah_diklaim: true`, 0 XP; ganti level tetap boleh klaim terpisah. Kuis kanji → `12×benar (+20 jika sempurna)`. Kuis kana → catatan non-peringkat tanpa RPC.
6. **Materi**: login lalu buka bab baru pertama kali → toast `+15 XP Peringkat`; buka ulang bab itu → tidak ada klaim baru (`sudah_diklaim`); buka 11 bab baru dalam sehari → klaim ke-11 mendapat batas 10 materi/hari; membuka materi kana tidak memanggil RPC.
7. **Batas harian 1.500**: capai total mendekati 1.500 (bisa dengan beberapa sesi kuis atau fixture SQL di akun uji), lalu klaim berikutnya → hanya sisa kuota yang diberikan (`xp_diberikan` parsial) dan pesan batas harian muncul; setelah 00.00 WIB kuota pulih.
8. **Leaderboard**: dengan dua akun ber-username, selesaikan kuis di akun A dan B → tab **Minggu ini** dan **Sepanjang waktu** menampilkan top 50 terurut, baris sendiri tersorot, lencana tier sesuai total sepanjang waktu, kartu **Peringkatmu** menampilkan peringkat/XP/sisa menuju tier berikutnya, dan hitung mundur menuju Senin 00.00 WIB. Akun tanpa username tidak muncul di daftar (peringkatnya `null` + ajakan melengkapi profil).
9. **Tier & profil**: capai ambang 500 XP → popup **Naik tier** muncul dan profil menampilkan lencana **Perak**; verifikasi ambang 2.000 (Emas), 6.000 (Safir), 15.000 (Berlian) di `rank_tiers()`. Empat kartu statistik profil lokal dan teks tanpa email/nama asli tetap seperti Tahap 3.
10. **Offline/sesi**: aktifkan offline lalu selesaikan kuis sebagai pengguna login → kuis selesai, XP Level tersimpan, muncul catatan XP Peringkat tidak tercatat (tanpa antrean); kedaluwarsakan sesi → muncul pesan sesi berakhir, mode tamu kembali, dan reset/logout tidak menghapus XP Peringkat maupun key tier.
11. **RLS & privasi**: dari Console browser sebagai pengguna login, `.from("xp_events").select("*")` hanya mengembalikan baris milik sendiri; INSERT/UPDATE/DELETE langsung ditolak; request tanpa sesi (`anon`) ditolak; panggilan RPC tidak pernah memuat email/nama asli/`user_id` pengguna lain.
12. **Reset progres**: reset level aktif sebagai pengguna login → progres lokal+cloud level itu terhapus, tetapi leaderboard, tier, dan XP Peringkat di server tetap ada.

---

## Struktur Proyek

```text
projek_baru/
├── index.html                # Struktur layar, modal, toast, urutan script
├── style.css                 # Tema, komponen, animasi, responsif
├── app.js                    # Navigasi, level, render menu, materi, kuis, progres
├── sync-core.js              # Fungsi murni normalisasi, migrasi, dan merge progres
├── sync.js                   # Sinkronisasi progres ke Supabase (khusus login)
├── auth.js                   # Login Google, onboarding, profil, logout, statistik profil
├── rank.js                   # XP Peringkat: papan peringkat, kartu peringkat, lencana tier, klaim kuis/materi
├── config.js                 # DIHASILKAN scripts/generate-config.js (gitignored)
├── .env.example              # Contoh isi SUPABASE_URL & SUPABASE_ANON_KEY
├── .gitignore / .vercelignore
├── scripts/
│   ├── generate-config.js    # Membaca env/.env → menulis config.js (tanpa dependency)
│   └── test-sync-core.js     # Tes Node untuk aturan merge/normalisasi sync-core.js
├── supabase/
│   ├── schema.sql            # Tabel public.profiles, constraint, RLS policy, komentar
│   ├── progress.sql          # Tabel public.user_progress, trigger, RLS, hak akses
│   └── ranked-xp.sql         # Tabel quiz_sessions/xp_events, tier, RPC XP Peringkat & leaderboard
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
<script defer src="sync-core.js"></script>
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
<script defer src="sync.js"></script>
<script defer src="auth.js"></script>
<script defer src="rank.js"></script>
```

`data/core.js` mendefinisikan objek `materiDatabase` dan `questionsDatabase` yang kosong, metadata bab, data kana, serta kamus `furiganaReadings`. File di `data/materi/` dan `data/soal/` menambahkan entri ke objek tersebut, lalu `app.js` memakai semuanya. `sync-core.js` adalah modul fungsi murni yang dipakai bersama oleh `app.js`, `sync.js`, dan tes Node. `sync.js` dipasang setelah `app.js` (memakai helper `LEVEL_CONFIG`, `getSettings`, `renderMain`, dsb.) dan sebelum `auth.js` (memanggil `window.NihongoSync.handleAuthSession`). `config.js` (dihasilkan dari env) mengisi `window.NIHONGO_CONFIG`; `auth.js` dimuat setelah `app.js` karena memakai helper global seperti `byId`, `storageRead`, `getStreakView`, `LEVEL_CONFIG`, `openModal`, dan `showToast`. `rank.js` dimuat terakhir setelah `auth.js` karena membaca `authState` dan memakai helper `showScreen`, `byId`, `showToast`, `getAuthAvatar`, serta `handleExpiredAuthSession`; hook di `app.js`/`auth.js` dijaga dengan `typeof` sehingga aplikasi tetap berjalan bila `rank.js` belum tersedia. Script kecil di `<head>` menerapkan tema dan status furigana dari `localStorage` sebelum halaman digambar.

---

## Alur Aplikasi

```text
Menu Utama
 ├─ Kartu kana harian (flip, N5 & N4)
 ├─ Ringkasan progres + level + Lanjutkan
 ├─ Tantangan Harian 25 soal (tema berganti tiap hari)
 ├─ Papan Peringkat → Minggu ini / Sepanjang waktu (khusus login untuk data)
 ├─ Buku Materi → Daftar Materi → Pembaca Materi → Kuis bab
 └─ Arcade Kuis → Pilih Kuis ─┬─ Kuis Tata Bahasa / Kana
                              ├─ Kuis Kanji (25 bab per level)
                              └─ Tantangan Harian
                                       └─ Arena Kuis → Layar Hasil
                                                       └─ Ulangi / Pilih kuis lain / Baca ulang
```

Perpindahan layar memakai class `.is-active` pada salah satu dari delapan elemen `.screen`; body menyimpan layar aktif di `data-screen`. Setiap layar baru menggulir halaman ke atas dan memfokuskan heading-nya. Saat berpindah layar, `showScreen()` memanggil hook `NihongoRank.onScreenChange(id)` yang menyalakan/mematikan hitung mundur dan memuat data papan peringkat.

Aksi UI memakai **event delegation** lewat atribut `data-action` (mis. `show-materi-menu`, `open-materi`, `start-quiz`, `answer`, `next-question`). Tidak ada `onclick` inline di HTML.

---

## Panduan File

### index.html

Delapan layar utama:

| Layar | ID | Ditampilkan oleh |
|---|---|---|
| Menu utama | `main-menu-screen` | `init()`, `goHome()` |
| Daftar materi | `materi-menu-screen` | `showMateriMenu()` |
| Pembaca materi | `materi-content-screen` | `showMateri(key)` |
| Daftar kuis | `quiz-menu-screen` | `showQuizMenu()` |
| Daftar kuis kanji | `kanji-menu-screen` | `showKanjiMenu()` |
| Arena kuis | `quiz-screen` | `startQuiz(type, key)` |
| Hasil kuis | `result-screen` | `endQuiz()` |
| Papan peringkat | `leaderboard-screen` | `NihongoRank.open()` (tombol piala topbar / hero) |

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
| `result-stats`, `result-best`, `daily-reward`, `result-ranked-xp`, `confetti-layer` | Statistik, rekor, bonus harian, pesan XP Peringkat, konfeti |
| `leaderboard-screen`, `leaderboard-stat`, `leaderboard-tabs`, `rank-countdown-value`, `leaderboard-status`, `leaderboard-list` | Layar papan peringkat, tab mingguan/sepanjang waktu, hitung mundur reset Senin 00.00 WIB, status/daftar top 50 |
| `my-rank-card`, `profile-rank`, `tier-up-popup` | Kartu Peringkatmu, ringkasan tier di panel profil, popup animasi naik tier |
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
- `.leaderboard-*`, `.rank-countdown`, `.my-rank-*`, `.tier-badge`, `.tier-legend`, `.rank-rules-card`, `.rank-state--*`, `.ranked-result`, `.profile-rank`, `.tier-up-popup`, `.rank-spinner` — XP Peringkat, papan peringkat, lencana tier, dan popup naik tier (termasuk varian mode gelap).
- `.screen`, `.is-active` — kontrol tampilan layar.

Breakpoint: `1040px` (tombol papan peringkat topbar disembunyikan), `980px` (layout papan peringkat menumpuk), `820px` (tombol auth menyusut jadi ikon), `760px`, `560px`, `480px`, `360px`, plus `@media (prefers-reduced-motion: reduce)`.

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
| `activeQuizAttemptId` | `0` | Nomor urut attempt kuis lokal; dikirim ke hook `NihongoRank.onQuizStart/onQuizEnd` agar klaim XP Peringkat tidak tertukar saat mengulang kuis |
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
| Penyimpanan | `storageRead/Write/Remove`, `getSettings`, `saveSettings`, `getReadMateri`, `getBestScores`, `saveBestScore`, `getLevelSyncMeta/saveLevelSyncMeta`, `getGlobalSyncMeta/saveGlobalSyncMeta`, `getLocalDailyChallenge`, `getDailyRecord`, `getDailyXp`, `updateDailyRecord` |
| Statistik | `getLearnerStats`, `getReadKeys`, `countReadMateri`, `countReadChapters`, `resetProgressData` |
| Navigasi | `showScreen`, `goHome`, `showMateriMenu`, `showQuizMenu`, `showKanjiMenu` |
| Modal & notifikasi | `openModal`, `closeModal`, `confirmModal`, `secondaryModal`, `showToast`, `launchConfetti` |
| Menu utama | `getDailyKana`, `renderDailyKana`, `renderMainProgress`, `renderLevelCard`, `renderContinueCard`, `renderDailyChallenge`, `renderMain` |
| Menu materi/kuis | `renderMateriMenu/List`, `renderQuizMenu/List`, `renderKanjiMenu/List`, `setMenuRange`, `handleSearchInput`, `clearSearch` |
| Pembaca | `normalizeMateriContent`, `buildMateriSections`, `classifyMateriSection`, `buildReaderToc`, `showMateri`, `prevMateri`, `nextMateri`, `updateReadingProgress`, `updateReaderCta` |
| Furigana | `createFuriganaFragment`, `createDictionaryFragment`, `furiganizeTextNode`, `applyFurigana`, `applyFuriganaToMateri`, `syncFuriganaButtons`, `toggleFurigana`, `harvestFuriganaReadings` |
| Mode tampilan | `isMateriSectionVisible`, `syncReaderToc`, `syncMateriLayoutButtons`, `applyMateriLayout`, `setMateriLayout` |
| Ekstraksi kanji | `getKanjiByChapter`, `getKanjiPool`, `createKanjiQuestion`, `buildKanjiQuestions` |
| Kuis | `startQuiz`, `buildKanaQuestions`, `showQuestion`, `checkAnswer`, `nextQuestion`, `endQuiz`, `retryQuiz`, `requestExitQuiz` |
| Tantangan harian | `getDailyTheme`, `getLocalDailyChallenge`, `getDailyRecord`, `getDailyXp`, `updateDailyRecord`, `buildGrammarDailyPool`, `buildKanjiQuestionSet`, `buildDailyQuestions` |
| Streak harian | `getLocalDateString`, `getYesterdayKey`, `getStreakData`, `saveStreakData`, `getStreakView`, `recordStreakXp`, `registerActiveDay`, `renderStreak`, `renderStreakPanel`, `toggleStreakPanel`, `closeStreakPanel`, `showStreakPopup` |
| Pengaturan | `syncTheme`, `toggleTheme`, `syncSoundButtons`, `toggleSound` |
| Lainnya | `playSfx`, `requestReset`, `resetProgressData`, `clearAllLearningData`, `nowIsoTimestamp`, `handleGlobalKeydown`, `init`, `warmCaches` |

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
- Integrasi Tahap 4 bersifat hook opsional: `showScreen()` → `NihongoRank.onScreenChange(id)`, `startQuiz()` → `onQuizStart(...)` setelah state kuis direset, `endQuiz()` → `onQuizEnd(...)` tepat setelah `showScreen("result-screen")`, dan `showMateri()` → `onMaterialRead({ level, bab })` hanya bila `!wasRead` dan bukan kana. Bila `rank.js` belum dimuat, hook dilewati tanpa error. XP Level tidak diubah oleh integrasi ini.
- `saveSettings()`, `markMateriRead()`, `saveBestScore()`, `registerActiveDay()`, `updateDailyRecord()`, dan `resetProgressData()` memperbarui penanda waktu sinkron (`settingsAt`, `lastMateriAt`, `resetAt`, `streakResetAt`) lalu memanggil `window.NihongoSync` (`noteSettingsChanged`, `noteProgressChanged`, `onLevelReset`) bila modul sinkron sudah dimuat.
- `requestReset()` menampilkan dialog berbeda untuk tamu dan pengguna login: tamu cukup reset perangkat level aktif, sedangkan pengguna login hanya mendapat tombol **Reset di perangkat ini DAN di cloud** + **Batal** karena reset cloud akan disinkronkan.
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
| Profil | Panel menampilkan avatar, `@username`, dan statistik lokal; form inline untuk `update` username/avatar; tombol **Keluar** membuka dialog konfirmasi |
| Keluar | Dialog menjelaskan salinan cloud tetap aman: **Pertahankan data lokal** (logout biasa), **Hapus data lokal lalu keluar**, atau **Batal**. Pilihan hapus memanggil `NihongoSync.flushForLogout()` dulu; bila masih ada perubahan tertunda yang gagal disimpan, data lokal dipertahankan dan pengguna diberi peringatan |
| Error duplikat | Kode PostgreSQL `23505` atau pesan unique constraint diterjemahkan menjadi "Username sudah dipakai. Coba yang lain." |
| Error RLS | Kode `42501` / pesan row-level security diterjemahkan menjadi pesan agar tabel dan policy SQL diperiksa |
| Sesi kedaluwarsa | Error JWT/401 memicu `handleExpiredAuthSession()`: state direset, overlay ditutup, toast peringatan, dan pengguna kembali ke mode tamu |
| Error jaringan | Toast/pesan gagal koneksi dengan langkah coba lagi; submit tidak menghapus input |

**Statistik profil**

`getAuthProfileStats()` menjumlahkan data lokal kedua level tanpa mengubah `activeLevel`:

- `totalXp` = (materi dibaca valid × 15) + (total jawaban benar terbaik × 10) + bonus XP tantangan harian dari riwayat ringkas (`bestScore`, `total`, `xpEarned`, `attempts`) + `legacyXp` migrasi, untuk N5 + N4. Rumusnya disamakan dengan `getLearnerStats()` di `app.js`.
- `chapters` = jumlah bab unik valid yang sudah dibaca dari 50 bab (N5 1–25, N4 26–50; kana tidak dihitung sebagai bab).
- `currentStreak` dan `longestStreak` diambil dari `getStreakView()` (data global `nn_streak`).

**Privasi & keamanan**

- Semua query `profiles` memakai daftar kolom eksplisit `id, username, avatar_id`. `email`, `user_metadata.full_name`, dan `user_metadata.avatar_url` tidak pernah dibaca atau ditampilkan.
- Ketersediaan username dicek dengan `select("id").eq("username", username).maybeSingle()`; jika baris ditemukan dan `id` bukan milik sendiri, username dianggap terpakai.
- Submit tetap mengandalkan unique constraint di database; error balapan (dua pengguna menyimpan bersamaan) ditangani lewat `23505`.
- `id` selalu diambil dari `auth.uid()` sesi, bukan input pengguna.
- `resetAuthSessionState()` dan `handleAuthStateChange()` memberi tahu `NihongoSync.handleAuthSignedOut()` / `handleAuthSession(user)` agar timer dan sesi sinkron dihentikan atau dimulai sesuai status login. `resetAuthSessionState()` juga memanggil hook `NihongoRank.onAuthSignedOut()`; `renderAuthProfile()` memanggil `onProfileRender()`; dan `loadAuthProfile()` yang berhasil memanggil `onProfileLoaded()`. Hook ini opsional dan tidak mengubah alur login/profil Tahap 3.

### rank.js

Modul mandiri untuk seluruh fitur XP Peringkat (Tahap 4) yang dimuat setelah `auth.js`. Tidak pernah memanggil RPC saat tamu atau saat `authState.client.rpc` tidak tersedia, sehingga mode tamu, offline, dan pengujian mock tetap bebas error.

- **State & API**: `window.NihongoRank` mengekspos `open`, `onScreenChange`, `onQuizStart`, `onQuizEnd`, `onMaterialRead`, `onProfileLoaded`, `onProfileRender`, `onAuthSignedOut`. Semua hasil RPC dinormalisasi (array/scalar/objek) dan dijaga nomor urut (`seq`) agar respons lama tidak menimpa tampilan baru.
- **Klaim kuis**: `onQuizStart` menyimpan sesi aktif (source, ref, level, total, promise `start_quiz_session`) untuk grammar/kanji/daily; kana ditandai non-peringkat. Bila `start_quiz_session` gagal, kuis tetap berjalan dan pesan ramah ditampilkan; `onQuizEnd` menunggu promise start, memanggil `award_quiz_xp` (hanya untuk attempt yang masih aktif), lalu menampilkan XP Peringkat dari respons server. Klaim ulang, batas harian, terlalu cepat, sesi kedaluwarsa, rate limit, fitur belum tersedia, dan gangguan jaringan dipetakan ke pesan masing-masing; setelah XP > 0 papan peringkat diinvalidasi dan `get_my_rank` dimuat ulang.
- **Klaim materi**: `onMaterialRead` hanya dipanggil untuk bab baru (bukan kana) dan pengguna login dengan `.rpc`; menampilkan toast hasil klaim (`15 XP`, sudah diklaim, batas 10 materi/hari, batas 1.500/hari) dengan throttle pesan offline.
- **Papan peringkat**: state tab `weekly`/`alltime`, cache per tab, hitung mundur ke Senin 00.00 WIB (`getNextWeekReset`), rollover minggu otomatis, render top 50, sorotan baris sendiri berdasarkan username profil (case-insensitive), lencana tier, kartu **Peringkatmu** dari `get_my_rank`, error/retry, empty state, dan ajakan login untuk tamu. `onAuthSignedOut` membatalkan cache, menandai kuis aktif sebagai `auth_lost` (tanpa kehilangan attempt tamu/kana), dan mempertahankan cache tier.
- **Tier**: urutan nama `Perunggu → Perak → Emas → Safir → Berlian` untuk komparasi naik tier; ambang tetap hanya di server. `nn_rank_tier_v1` (`{ userId, tier }`) dipakai untuk mendeteksi kenaikan tier saat klaim berhasil dan memicu `#tier-up-popup`; tidak dihapus reset progres/logout.
- **Profil**: `#profile-rank` menampilkan lencana tier, total XP Peringkat sepanjang waktu, peringkat sepanjang waktu, dan sisa XP menuju tier berikutnya dari server (`xp_menuju_tier_berikutnya`/`tier_berikutnya`), atau pesan netral bila RPC belum tersedia. Tidak menampilkan email/nama asli.

### sync-core.js dan sync.js

**`sync-core.js`** — modul fungsi murni tanpa DOM/localStorage/jaringan, diekspor sebagai `NihongoSyncCore` (global browser) dan `module.exports` (Node):

- `normalizeTimestamp`, `normalizeSettings`, `normalizeDailyCompact`, `normalizeDailyChallenge`, `normalizeProgressData` menormalkan dan memvalidasi snapshot JSON berversi.
- `migrateLegacyDailyChallenge(legacyRecord, totalXp)` memigrasikan data tantangan harian lama ke riwayat ringkas (`{ history, legacyXp }`).
- `mergeProgressData(localRaw, cloudRaw)` menjalankan seluruh aturan merge per level/streak/pengaturan; `mergeLevel` menangani union materi, skor terbaik, riwayat harian, `lastMateriAt`, dan `resetAt` terbaru; `mergeStreak` menangani `lastActiveDate` terbaru, nilai lebih tinggi, `activeDays` 60 hari terakhir, dan `resetAt`.
- `buildLocalDailyRecord`, `getDailyThemeId`, `getDailyXpTotal`, `getDailyPercent` dipakai `app.js` dan `sync.js` agar format lokal dan cloud selalu konsisten.
- Tes Node: `node scripts/test-sync-core.js` (12 kasus merge/normalisasi/migrasi).

**`sync.js`** — modul sinkronisasi runtime yang dipasang sebagai `window.NihongoSync`:

- Mode tamu: seluruh fungsi no-op saat tidak ada sesi; tidak ada panggilan Supabase, indikator status disembunyikan.
- Snapshot lokal dibaca/ditulis lewat `readLocalSnapshot`/`writeLocalSnapshot` dengan mempertahankan key `localStorage` yang sudah ada; cloud disimpan pada `public.user_progress` (`user_id`, `data`, `updated_at`).
- Sinkronisasi awal saat login memuat baris cloud (SELECT `data, updated_at`), menggabungkan dengan data lokal, menulis hasil merge ke lokal, lalu upload bila berbeda. Belum ada baris → INSERT; balapan duplikat `23505` → fetch → merge → update.
- Perubahan lokal memicu debounce 3 detik; flush juga dipanggil saat `visibilitychange` (hidden) dan `pagehide`.
- Simpan memakai UPDATE optimistis `.eq("user_id", userId).eq("updated_at", state.baseUpdatedAt).select("updated_at").maybeSingle()`. Jika 0 baris, ambil cloud, merge ulang, tulis lokal, lalu ulangi maksimal 3 kali.
- Error jaringan/offline: status **Offline** atau **Gagal menyimpan (akan dicoba lagi)**, data lokal tidak diubah, retry backoff 4 detik berlipat hingga 60 detik dan dipercepat saat event `online`. Error sesi kedaluwarsa (kode `PGRST301`/401) memanggil `handleExpiredAuthSession()` dan berhenti ke mode tamu.
- Perangkat bersama memakai `nn_last_user_id`: pengguna berbeda + data lokal berisi memunculkan modal terkunci; pengguna tamu sebelumnya diizinkan merge otomatis.
- API publik: `noteProgressChanged`, `noteSettingsChanged`, `onLevelReset`, `handleAuthSession`, `handleAuthSignedOut`, `flushForLogout`, `getStatus`, plus `_readLocalSnapshot`/`_writeLocalSnapshot` untuk pengujian.

### supabase/schema.sql, supabase/progress.sql, supabase/ranked-xp.sql, dan scripts/generate-config.js

**`supabase/schema.sql`** — dijalankan sekali di SQL Editor Supabase (idempoten):

- Tabel `public.profiles`: `id uuid primary key references auth.users(id) on delete cascade`, `username text not null unique` dengan check `^[a-z0-9_]{3,20}$`, `avatar_id text not null default 'default'`, `created_at timestamptz not null default now()`.
- `enable row level security`, `revoke all ... from public, anon, authenticated`, lalu grant kolom spesifik ke `authenticated`: select `(id, username, avatar_id)`, insert `(id, username, avatar_id)`, update `(username, avatar_id)` — tidak ada grant delete.
- Policy: `profiles_select_authenticated` (select untuk authenticated, `using (true)`, hanya kolom yang di-grant yang terbaca), `profiles_insert_own` (`with check (auth.uid() = id)`), `profiles_update_own` (`using` dan `with check` `auth.uid() = id`). Tidak ada policy delete sehingga default-deny.
- Setiap tabel, kolom, dan policy diberi komentar `comment on ...` berbahasa Indonesia.

**`supabase/progress.sql`** — dijalankan setelah `schema.sql`, juga idempoten:

- Tabel `public.user_progress`: `user_id uuid primary key references auth.users(id) on delete cascade`, `data jsonb not null default '{}'::jsonb`, `updated_at timestamptz not null default now()`.
- Constraint `user_progress_data_size`: `check (octet_length(data::text) <= 500000)` (sekitar 500 KB; mencegah penyalahgunaan penyimpanan).
- Trigger `user_progress_set_updated_at` (`BEFORE UPDATE`) memanggil `public.set_user_progress_updated_at()` yang mengisi `new.updated_at = now()` dari server. Fungsi trigger di-revoke dari `public`, `anon`, dan `authenticated`.
- RLS aktif. `revoke all` dari `public, anon, authenticated`, lalu grant minimal hanya ke `authenticated`: SELECT (`user_id, data, updated_at`), INSERT (`user_id, data`), UPDATE (`data`). Tidak ada grant DELETE.
- Policy: `user_progress_select_own`, `user_progress_insert_own`, `user_progress_update_own` — semuanya `auth.uid() = user_id` (update memakai `using` dan `with check`). Tidak ada policy DELETE sehingga default-deny; `anon` tidak punya akses sama sekali.
- Semua tabel, kolom, fungsi, dan policy diberi komentar bahasa Indonesia.

**`supabase/ranked-xp.sql`** — dijalankan terakhir setelah `schema.sql` dan `progress.sql`, idempoten:

- Tabel `public.quiz_sessions` dan `public.xp_events` dengan constraint/check/index seperti dijelaskan pada bagian [XP Peringkat, Tier & Papan Peringkat (Tahap 4)](#xp-peringkat-tier--papan-peringkat-tahap-4).
- RLS aktif; hanya `SELECT` baris sendiri untuk `authenticated`; tidak ada grant/policy tulis; `anon` tanpa akses.
- `public.rank_tiers()` + helper internal `rank_tier_for_xp`, `ranked_xp_between`, `ranked_rank_between` (execute dicabut dari semua role client).
- Enam RPC publik `SECURITY DEFINER` (`set search_path = ''`, nama ter-skema penuh, menolak `auth.uid()` null): `start_quiz_session`, `award_quiz_xp`, `award_material_xp`, `get_weekly_leaderboard`, `get_alltime_leaderboard`, `get_my_rank`; `REVOKE EXECUTE` dari `public`/`anon`/`authenticated` lalu `GRANT EXECUTE` hanya ke `authenticated`.
- Semua tabel, kolom, fungsi, dan index diberi komentar berbahasa Indonesia, termasuk peringatan keterbatasan anti-curang.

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

**XP Peringkat (server, khusus login)**

- **XP Level** di atas tetap dihitung lokal untuk semua pengguna (termasuk tamu/offline). **XP Peringkat** adalah nilai terpisah yang hanya dicatat server lewat RPC di `supabase/ranked-xp.sql` dan dipakai untuk leaderboard serta tier.
- Rumus: kuis tata bahasa `benar×10` + bonus `20` bila sempurna; kuis kanji `benar×12` + bonus `20` bila sempurna; tantangan harian `benar×8` tanpa bonus sempurna (sekali per hari per level); materi baru Bab 1–50 `15` sekali per bab (maks. 10 klaim materi per hari). Kuis kana dan streak tidak memberi XP Peringkat.
- Batas harian **1.500 XP Peringkat** per pengguna (Asia/Jakarta, reset 00.00 WIB); klaim yang melebihi sisa kuota diberi sebagian. Minggu leaderboard dimulai Senin 00.00 WIB. Tier: Perunggu 0, Perak 500, Emas 2.000, Safir 6.000, Berlian 15.000 (total sepanjang waktu, sumber tunggal `public.rank_tiers()`).
- Server memvalidasi kepemilikan sesi, umur sesi ≤ 2 jam, waktu minimum 2 detik/soal, rentang jumlah benar, idempotensi, dan batas harian. **Keterbatasan**: jumlah benar tetap dilaporkan browser, jadi server tidak dapat membuktikan kejujuran jawaban; ini bukan anti-cheat mutlak. Detail dan checklist ada di [XP Peringkat, Tier & Papan Peringkat (Tahap 4)](#xp-peringkat-tier--papan-peringkat-tahap-4).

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
| `n5-daily-challenge-v2` | Rekor tantangan harian N5 hari ini (turunan dari riwayat harian): tanggal, tema, skor terbaik, status lulus/sempurna, XP, dan jumlah percobaan |
| `n4-daily-challenge-v2` | Rekor tantangan harian N4 hari ini dengan struktur yang sama |
| `n5-daily-challenge-history-v1` | Riwayat tantangan harian N5 ringkas: `{ "history": { "YYYY-MM-DD": { "bestScore", "total", "xpEarned", "attempts" } }, "legacyXp": 0 }` |
| `n4-daily-challenge-history-v1` | Riwayat tantangan harian N4 ringkas dengan struktur yang sama |
| `n5-daily-challenge-v2-total` | Total XP tantangan harian N5 (turunan jumlah `xpEarned` riwayat + `legacyXp`) untuk perhitungan level |
| `n4-daily-challenge-v2-total` | Total XP tantangan harian N4 dengan perhitungan yang sama |
| `n5-sync-meta-v1` | Metadata sinkron level N5: `{ "resetAt": null/ISO, "lastMateriAt": null/ISO }` |
| `n4-sync-meta-v1` | Metadata sinkron level N4 dengan struktur yang sama |
| `nn-sync-meta-v1` | Metadata sinkron global: `{ "settingsAt": null/ISO, "streakResetAt": null/ISO }` |
| `nn_last_user_id` | UUID akun terakhir yang login di perangkat ini (deteksi perangkat bersama; tidak dihapus saat reset progres) |
| `nn_streak` | Streak harian global: `{ "current": 0, "longest": 0, "lastActiveDate": null, "activeDays": [] }` (maks. 60 tanggal terakhir) |
| `nn_streak_xp` | Akumulator XP hari ini untuk aturan hari aktif: `{ "date": "YYYY-MM-DD", "xp": 0 }` (tidak disinkronkan) |
| `nn_rank_tier_v1` | Cache tier XP Peringkat terakhir `{ "userId": "<uuid>", "tier": "Perunggu" }` untuk mendeteksi kenaikan tier dan memicu animasi; bukan sumber data leaderboard dan **tidak dihapus** saat reset progres maupun logout |

Perilaku:

- Membuka materi otomatis menandainya sudah dibaca dan memperbarui riwayat lanjutkan pada level tersebut, sekaligus mencatat `lastMateriAt`.
- Progres bab dihitung dari **25 bab per level**. Tabel kana (khusus N5) punya cap sendiri dan tetap memberi XP, tetapi tidak menambah hitungan bab.
- Data tantangan harian lama (`n5-daily-challenge-v2` / `n4-daily-challenge-v2` + total) dimigrasikan otomatis ke riwayat ringkas `...-history-v1` saat pertama kali dibaca, tanpa menghilangkan total XP lama (`legacyXp`).
- Reset progres hanya memproses level yang sedang aktif: materi dibaca, skor, riwayat lanjutkan, riwayat harian, dan total XP harian level itu, ditambah streak harian global (`nn_streak`, `nn_streak_xp`). Reset juga menulis `resetAt` level dan `streakResetAt` agar data cloud/perangkat lain yang lebih lama tidak menghidupkan kembali progres. **Pengaturan suara, tema, furigana, mode tampilan materi, level aktif, dan level lain tetap disimpan.** Saat login, reset juga dikirim ke cloud untuk level aktif dan streak; saat tamu hanya berlaku lokal.
- Jika `localStorage` diblokir, aplikasi tetap berjalan untuk sesi tersebut tanpa menyimpan progres.

**Format snapshot cloud (`public.user_progress.data`, JSON berversi)**

```json
{
  "v": 1,
  "levels": {
    "n5": {
      "resetAt": null,
      "readMateri": ["1"],
      "bestScores": { "grammar-1": { "score": 8, "total": 10 } },
      "lastMateri": 1,
      "lastMateriAt": "2026-12-20T00:00:00.000Z",
      "dailyChallenge": {
        "history": {
          "2026-12-20": { "bestScore": 20, "total": 25, "xpEarned": 500, "attempts": 1 }
        },
        "legacyXp": 0
      }
    },
    "n4": {
      "resetAt": "2026-12-23T10:10:04.093Z",
      "readMateri": [],
      "bestScores": {},
      "lastMateri": null,
      "lastMateriAt": null,
      "dailyChallenge": { "history": {}, "legacyXp": 0 }
    }
  },
  "streak": {
    "resetAt": null,
    "current": 1,
    "longest": 1,
    "lastActiveDate": "2026-12-20",
    "activeDays": ["2026-12-20"]
  },
  "settings": {
    "sound": true,
    "furigana": true,
    "theme": "light",
    "materiLayout": "gabungan"
  },
  "settingsAt": "2026-12-19T12:00:00.000Z"
}
```

- XP/level tidak disimpan sebagai angka utama; dihitung ulang dari data dasar setelah normalize/merge.
- `resetAt` per level dan streak memakai waktu paling baru (newest wins); `settingsAt` juga newest wins (pengaturan dari sisi yang terakhir diubah).
- Riwayat harian tidak dipangkas oleh aplikasi (hanya menyimpan empat field ringkas per tanggal) agar tetap di bawah batas 500.000 byte; batas tetap ditegakkan constraint database.
- Snapshot ini bukan sumber kebenaran leaderboard; XP Peringkat, tier, dan papan peringkat dicatat terpisah di server melalui `supabase/ranked-xp.sql` (`quiz_sessions`/`xp_events`) dan tidak ikut direset, di-merge, atau dihapus oleh sinkronisasi progres Tahap 3.

**Penyimpanan sesi Supabase (terpisah dari progres belajar)**

| Key (dibuat otomatis oleh supabase-js) | Isi |
|---|---|
| `sb-<project-ref>-auth-token` | Sesi Supabase (access/refresh token) agar login bertahan setelah refresh |
| `sb-<project-ref>-auth-token-code-verifier` | Verifier PKCE sementara selama proses OAuth |

Sesi login dipakai untuk autentikasi dan sinkronisasi progres. Menghapus sesi (mis. kedaluwarsa) tidak menghapus progres belajar lokal; saat logout pengguna memilih apakah data lokal dipertahankan atau dihapus.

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

- **Aplikasi belajar statis + auth dan sinkronisasi opsional**: seluruh fitur belajar berjalan di browser tanpa login. Login Google, profil, dan sinkronisasi progres opsional memakai Supabase (Auth + tabel `profiles` dan `user_progress`); tidak ada server aplikasi sendiri.
- **Progres lokal + cloud**: tamu menyimpan progres di `localStorage` perangkat. Setelah login, data dasar progres disinkronkan ke `public.user_progress` (maks. 500.000 byte) dengan merge per level, penjaga `updated_at`, retry offline, dan backoff. Data cloud ini bukan sumber kebenaran leaderboard; XP Peringkat dicatat terpisah di `public.xp_events` melalui RPC tervalidasi server (`supabase/ranked-xp.sql`).
- **Anti-cheat XP Peringkat**: server memvalidasi sesi, durasi minimum, rentang jawaban benar, idempotensi, dan batas harian, tetapi **jumlah jawaban benar tetap berasal dari browser** sehingga sistem tidak kebal kecurangan. Papan peringkat hanya mengekspos username, avatar, tier, dan total XP (tanpa email/`user_id`). Lihat [Keterbatasan anti-curang](#keterbatasan-anti-curang-wajib-diketahui).
- **Tidak disinkronkan**: level aktif (`nihongo-active-level`) dan akumulator `nn_streak_xp` tetap perangkat. XP Peringkat tidak disimpan di snapshot lokal dan tidak memiliki antrean offline; sesi login memakai key `sb-*` milik supabase-js. `nn_rank_tier_v1` hanya cache animasi tier dan tidak ikut reset/logout.
- **Verifikasi SQL live**: file `supabase/schema.sql`, `supabase/progress.sql`, dan `supabase/ranked-xp.sql` perlu dijalankan manual di SQL Editor dengan urutan tersebut; repo tidak menyimpan `service_role` atau kredensial admin. Checklist pengujian RLS/batas ukuran ada di [Setup Login Google & Supabase](#setup-login-google--supabase), dan checklist XP Peringkat/leaderboard ada di [XP Peringkat, Tier & Papan Peringkat (Tahap 4)](#xp-peringkat-tier--papan-peringkat-tahap-4).
- **Tes**: aturan merge murni diuji dengan `node scripts/test-sync-core.js`; pengujian browser (Playwright) dijalankan terpisah terhadap server lokal port 8123.
- **Tanpa bundler**: tidak ada npm, bundler, atau kompilasi. Supabase JS dimuat dari CDN, sedangkan `config.js` dihasilkan oleh skrip Node bawaan (`scripts/generate-config.js`) dari environment variable.
- **Furigana berbasis kamus**: teks Jepang tanpa bacaan dalam kurung memakai kamus `furiganaReadings`. Bila menambah kosakata/kanji baru, tambahkan bacaan yang sesuai agar cakupan ruby tetap penuh. Bacaan dalam kurung tetap diprioritaskan.
- **Font eksternal**: Google Fonts dimuat via CDN; fallback sistem dipakai bila offline.
- **Soal kana digenerate ulang** setiap sesi, sehingga huruf, urutan soal, dan posisi jawaban berubah.
- **Konten original**: materi dan soal adalah ringkasan serta latihan yang ditulis sendiri, bukan reproduksi teks buku.
- **Cakupan level**: N5 = Bab 1–25 (Minna no Nihongo I) dan N4 = Bab 26–50 (Minna no Nihongo II). Materi level lain di luar cakupan belum tersedia.
- **Keamanan konten**: materi dimasukkan via `innerHTML`; sumbernya string statis yang dikelola sendiri, bukan input pengguna.
- Aplikasi memakai JavaScript modern (arrow function, template literal, `const`/`let`) dan ditujukan untuk browser modern.
