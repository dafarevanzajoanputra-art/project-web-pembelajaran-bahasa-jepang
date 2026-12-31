# Nihongo Notebook — Belajar N5 & N4

Aplikasi web statis untuk belajar bahasa Jepang level N5 dan N4 dengan suasana **buku catatan washi + arcade kuis**. Isinya: tabel Hiragana/Katakana, ringkasan tata bahasa Bab 1–50, 500 soal tata bahasa (250 N5 + 250 N4), 50 kuis kanji, tantangan harian per level, furigana ruby untuk seluruh materi, tiga mode tampilan materi, mode gelap, sistem nyawa, combo, XP, streak harian, cap belajar, sinkronisasi progres ke akun Google (opsional), **XP Peringkat, tier, dan papan peringkat top 50** (Tahap 4), **topbar ringkas dengan menu aplikasi** (Tahap 5 - Langkah 0), serta **ekonomi Koin: Toko Koin, Inventaris frame/tema, Streak Freeze, dan foto Google opsional** (Tahap 5), dan **Liga Mingguan dengan promosi/degradasi tier serta layar hasil sekali lihat** (Tahap 5).

Dibuat dengan **HTML, CSS, dan JavaScript murni** — tanpa framework maupun bundler. Login Google dan sinkronisasi cloud opsional memakai **Supabase** (dimuat via CDN); tanpa login, seluruh fitur belajar tetap berjalan penuh sebagai tamu dan data tamu otomatis digabung ke akun saat login pertama. Created by **Dava Revanza Joan Putra**.

> Cakupan: **N5 = Bab 1–25** dari *Minna no Nihongo I edisi 2*; **N4 = Bab 26–50** dari *Minna no Nihongo II edisi 2*. Tombol level di topbar mengganti seluruh isi aplikasi, dan progres kedua level disimpan terpisah. Seluruh materi ditulis ulang sebagai ringkasan belajar mandiri dan **bukan salinan buku**.

## Daftar Isi

- [Fitur](#fitur)
- [Menjalankan Aplikasi](#menjalankan-aplikasi)
- [Setup Login Google & Supabase](#setup-login-google--supabase)
- [XP Peringkat, Tier & Papan Peringkat (Tahap 4)](#xp-peringkat-tier--papan-peringkat-tahap-4)
- [Ekonomi: Koin, Toko Perk & Streak Freeze (Tahap 5)](#ekonomi-koin-toko-perk--streak-freeze-tahap-5)
- [Tema suasana (Tahap 5)](#tema-suasana-tahap-5)
- [Liga Mingguan (Tahap 5)](#liga-mingguan-tahap-5)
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
  - [avatar.js dan economy.js](#avatarjs-dan-economyjs)
  - [themes.js, themes.css, dan supabase/themes-activate.sql](#themesjs-themescss-dan-supabasathemes-activatesql)
  - [sync-core.js dan sync.js](#sync-corejs-dan-syncjs)
  - [supabase/schema.sql, supabase/progress.sql, supabase/ranked-xp.sql, supabase/economy.sql, supabase/league.sql, supabase/themes-activate.sql, dan scripts/generate-config.js](#supabaseschemasql-supabaseprogresssql-supabaseranked-xpsql-supabaseeconomysql-supabaseleaguesql-supabasathemes-activatesql-dan-scriptgenerate-configjs)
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
- Tombol **ふりがな** di menu Pengaturan untuk menampilkan/menyembunyikan furigana; pilihan tersimpan di `localStorage`. Saat dimatikan, seluruh `rt` disembunyikan, termasuk di mode Kosakata.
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

- **Baris streak (ikon api + angka)** di menu bagian Status. Api menyala saat hari ini sudah aktif dan abu-abu saat belum.
- Hari dianggap aktif jika pengguna **menyelesaikan minimal 1 sesi kuis sampai layar hasil** atau **mengumpulkan minimal 20 XP** pada hari itu.
- Panel streak (klik ikon api) menampilkan streak saat ini, streak terpanjang, jumlah Streak Freeze yang dimiliki, 7 hari terakhir dengan centang/tanda hari yang dilindungi, dan pesan penyemangat.
- Popup animasi **🔥 Streak N hari!** muncul saat streak bertambah.
- Perhitungan memakai **tanggal lokal perangkat** (`getLocalDateString()`), bukan UTC. Jika jam perangkat mundur, data tidak diubah.
- **Streak Freeze** (khusus pengguna login yang memilikinya): saat kamu melewatkan **tepat 1 hari**, aplikasi memanggil RPC `use_streak_freeze(p_date)` untuk tanggal kemarin (Asia/Jakarta). Bila berhasil, satu freeze berkurang, hari kemarin dicatat di `frozenDays`, streak dilanjutkan, dan muncul notifikasi **"Streak Freeze menyelamatkan apimu!"**. Jika melewatkan **2 hari atau lebih**, atau tidak punya freeze, atau offline/RPC gagal, streak putus seperti biasa dan pengguna mendapat penjelasan ramah. Tamu dan offline tidak pernah memakai freeze.
- Data disimpan di `nn_streak` (`current`, `longest`, `lastActiveDate`, `activeDays` maks. 60 hari, dan `frozenDays` maks. 60 hari), akumulator XP harian di `nn_streak_xp`. `frozenDays` ikut digabung union saat sinkronisasi streak. Streak bersifat global untuk kedua level, disinkronkan ke akun saat login, dan ikut dihapus saat reset progres. **Koin, inventaris, dan perlengkapan (frame, tema, Streak Freeze) tidak ikut terhapus oleh reset.**

### Login Google & profil (opsional)

- Tombol **Masuk dengan Google** di menu bagian Akun. Tanpa login, seluruh materi, kuis, XP, streak, dan pengaturan tetap dapat dipakai penuh (mode tamu).
- Login memakai **Supabase Auth** (Google OAuth, alur PKCE) melalui `@supabase/supabase-js` dari CDN.
- Setelah login pertama kali (belum punya baris `public.profiles`), muncul **layar onboarding** untuk memilih:
  - **Username unik** 3–20 karakter, hanya huruf kecil, angka, dan underscore (`^[a-z0-9_]{3,20}$`). Ketersediaan dicek otomatis ke Supabase; username tidak valid atau sudah dipakai ditolak dengan pesan berbahasa Indonesia.
  - **Avatar preset** (16 pilihan emoji: Sakura, Rubah, Kucing, Panda, dan lainnya). Tidak ada fitur upload foto.
- Tombol onboarding **Nanti saja** menutup layar tanpa menyimpan; tombol profil di menu menampilkan **Lengkapi profil** dan dapat dipakai kapan saja. Onboarding tidak muncul lagi setelah profil tersimpan.
- Tombol **Profil** di menu menampilkan avatar dan `@username`, dengan tombol **Keluar** di bagian paling bawah menu. Panel profil berisi:
  - avatar, username, dan identitas akun (tanpa email/nama asli);
  - statistik dasar dari data lokal perangkat yang sudah digabung dengan cloud saat login: **total XP N5 + N4**, **streak saat ini**, **streak terpanjang**, dan **jumlah bab selesai dari 50 bab**;
  - form **edit profil** untuk mengubah username (validasi dan cek ketersediaan sama), avatar preset, dan toggle **Tampilkan foto Google sebagai avatar** (default nonaktif);
  - frame avatar yang sedang dipasang tampil di avatar profil, menu/topbar, papan peringkat, dan Toko (satu komponen `avatar.js`);
  - tombol **Keluar** yang membuka dialog pilihan: pertahankan data lokal atau hapus data lokal lalu keluar, dengan penjelasan bahwa salinan cloud tetap aman.
- **Foto Google (opsional, default mati)**: kolom `profiles.show_google_avatar` default `false`. Saat diaktifkan, URL foto diambil server hanya dari `auth.identities` dengan provider `google` dan hanya diterima bila berawalan `https://lh3.googleusercontent.com/`; gambar ditampilkan dengan `<img referrerpolicy="no-referrer">`. Bila foto gagal dimuat, avatar kembali ke emoji preset. Klien tidak pernah membaca `user_metadata` atau email.
- State yang ditangani: loading saat memeriksa sesi/profil/username, error jaringan dengan tombol coba lagi, serta **sesi kedaluwarsa** yang mengembalikan pengguna ke mode tamu dengan pemberitahuan.
- Privasi: hanya `username`, `avatar_id`, dan `show_google_avatar` yang disimpan di tabel profil dan dapat dibaca pengguna terautentikasi lain (kolom `id` untuk identifikasi baris sendiri); URL foto Google hanya dikembalikan oleh RPC leaderboard lewat helper server yang memeriksa izin `show_google_avatar`, provider `google`, dan domain `lh3.googleusercontent.com`. Aplikasi tidak pernah menampilkan email atau nama asli pengguna lain. Statistik profil dihitung ulang dari data lokal yang sudah disinkronkan, bukan disimpan sebagai angka XP di server.

### Sinkronisasi progres ke akun (Tahap 3)

- Hanya aktif saat login. Mode tamu berjalan penuh tanpa memanggil Supabase dari modul sinkronisasi dan indikator sinkron tersembunyi.
- Data dasar yang disinkronkan adalah snapshot JSON berversi (`v: 1`): materi dibaca, skor terbaik, materi terakhir, riwayat tantangan harian ringkas (`bestScore`, `total`, `xpEarned`, `attempts`), streak, pengaturan, dan penanda waktu (`settingsAt`, `resetAt` per level/streak, `lastMateriAt`). Level aktif (`nihongo-active-level`) dan akumulator `nn_streak_xp` sengaja tidak disinkronkan karena bersifat perangkat.
- XP dan level selalu dihitung ulang dari data dasar hasil merge, bukan dari angka total XP yang disimpan.
- **Aturan merge** (per level N5/N4 terpisah): materi dibaca = union; skor terbaik = rasio lebih tinggi (bila sama, skor lebih tinggi); riwayat harian digabung per tanggal dengan persentase lebih tinggi lalu skor lebih tinggi, sementara `xpEarned`/`attempts` diambil maksimum; materi terakhir memakai `lastMateriAt` terbaru (null dianggap paling lama; bila sama, pilih lokal); streak memakai `lastActiveDate` terbaru, lalu nilai lebih tinggi; `activeDays` = union, urut, 60 hari terakhir; reset dengan `resetAt` terbaru menang dan mengosongkan bagian lama; pengaturan memakai `settingsAt` terbaru.
- **Perangkat bersama**: ID pengguna terakhir disimpan di `nn_last_user_id`. Jika pengguna sebelumnya adalah tamu (belum pernah login), data lokal langsung digabung otomatis. Jika akun berbeda dan data lokal masih berisi, muncul dialog terkunci **Gabungkan data di perangkat ini ke akun ini** atau **Mulai bersih untuk akun ini** (data cloud akun baru tidak terhapus).
- **Saat belajar**: perubahan lokal disimpan optimistis dan dikirim dengan jeda 3 detik; saat tab disembunyikan/ditutup (`visibilitychange`/`pagehide`) perubahan yang tertunda langsung di-flush. UPDATE memakai penjaga `updated_at` yang terakhir dibaca; jika 0 baris berubah (perangkat lain menulis lebih dulu), data cloud diambil, digabung ulang, lalu dicoba lagi maksimal 3 kali. Balapan insert (`23505`) ditangani dengan fetch → merge → update.
- **Offline/error**: data lokal tidak pernah dikorbankan. Indikator di menu (bagian Status) menampilkan **Tersinkron**, **Menyimpan...**, **Gagal menyimpan (akan dicoba lagi)**, atau **Offline**; saat gagal/offline, tombol menu di topbar menampilkan titik kecil sebagai peringatan. Saat online kembali, antrean dikirim ulang dengan backoff eksponensial (4 detik berlipat hingga 60 detik). Sesi kedaluwarsa mengembalikan aplikasi ke mode tamu tanpa menghapus data lokal.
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
- **Tier** (sejak Tahap 5 berasal dari **Liga Mingguan** server, bukan lagi dihitung dari total XP seumur hidup): **Perunggu**, **Perak**, **Emas**, **Safir**, **Berlian**. Urutan dan ambang awal Tahap 4 (`public.rank_tiers()`, `public.rank_tier_for_xp`) hanya dipakai server untuk menyemai tier pengguna lama saat `league.sql` pertama kali dijalankan; pengguna baru mulai dari Perunggu. Frontend tidak menyalin ambang dan tidak lagi menampilkan progres "XP menuju tier berikutnya" maupun popup kenaikan tier dari klaim XP.
- **Papan peringkat** (halaman baru, menu Navigasi **Papan peringkat** dan tombol **Papan peringkat** di hero):
  - Tab **Minggu ini** (Liga Mingguan: peserta ber-username dengan minimal **100 XP Peringkat** sejak Senin 00.00 WIB, top 50 satu papan) dan **Sepanjang waktu**, top 50; seri diurutkan siapa yang lebih dulu mencapai XP, lalu username.
  - Baris liga menampilkan lencana tier status liga, penanda zona naik (hijau, panah atas, teks) dan zona turun (merah, panah bawah, teks); Berlian di zona atas dan Perunggu di zona bawah memakai teks bertahan tanpa panah.
  - Kartu **Peringkatmu** menampilkan peringkat minggu ini/sepanjang waktu, XP, tier liga, status peserta, jumlah peserta, kuota naik/turun, zona, atau kekurangan XP untuk ikut liga. Setelah minggu diproses, layar hasil sekali lihat menampilkan peringkat, XP, hasil naik/tetap/turun, dan hadiah koin.
  - Hitung mundur reset mingguan ke Senin 00.00 WIB; data dimuat ulang saat layar dibuka, setelah klaim kuis/materi, saat tab diganti, saat minggu berganti, dan setelah layar hasil ditutup.
  - Tamu melihat ajakan masuk tanpa error; pengguna tanpa username tetap bisa melihat daftar (peringkat mereka `null`) dan mendapat ajakan melengkapi profil. Email dan `user_id` tidak pernah dikirim/ditampilkan. Detail aturan ada di [Liga Mingguan (Tahap 5)](#liga-mingguan-tahap-5).
- **Pesan ramah**: batas harian tercapai, klaim ganda, materi harian sudah 10, terlalu cepat (anti-cheat durasi minimal 2 detik per soal), sesi kedaluwarsa, rate limit, sesi kuis tidak ditemukan, fitur belum tersedia, atau koneksi gagal — semuanya dijelaskan tanpa membatalkan XP Level.

### Topbar & menu aplikasi (Tahap 5 - Langkah 0)

- **Topbar hanya berisi** judul/brand, tombol level **N5/N4**, tombol menu strip tiga (`#menu-toggle-btn`), dan — **hanya saat login** — saldo Koin (`#topbar-coin`) di samping tombol ganti level. Tamu tidak melihat saldo koin. Saldo di topbar adalah cermin dari server (bukan dihitung dari localStorage).
- Semua kontrol lama dipindahkan ke **menu aplikasi** (`#app-menu`) tanpa mengubah ID atau logika tombolnya:
  - **Akun**: tombol **Masuk dengan Google** atau tombol profil (avatar + nama) di paling atas;
  - **Status**: streak harian (panel 7 hari terbuka inline di dalam menu), XP Level, dan status sinkron;
  - **Navigasi**: Menu utama, Buku materi, Arcade kuis, Papan peringkat, **Toko Koin**, dan **Inventaris**;
  - **Pengaturan**: toggle Furigana, Suara, dan Mode gelap;
  - **Utilitas**: Reset progres belajar;
  - **Keluar** di paling bawah, hanya tampil saat login.
- **Perilaku**: di desktop menu berupa dropdown; di layar ≤ 760px berupa panel geser dari kanan dengan backdrop dan kunci scroll halaman. Menu tertutup saat klik di luar, menekan `Esc`, memilih halaman/aksi navigasi, atau memilih akun; toggle pengaturan dan panel streak tidak menutup menu. `Esc` pertama menutup panel streak lebih dulu bila sedang terbuka.
- **Aksesibilitas**: tombol asli dengan `aria-label`, `aria-expanded`, `aria-controls`, fokus awal ke menu, focus trap `Tab`/`Shift+Tab`, pemulihan fokus ke tombol menu saat ditutup, dan area sentuh minimal 44px. Label tombol menu ikut menyebut status offline/gagal sinkron.
- **Tampilan sempit**: topbar tetap muat di lebar 360px tanpa overflow horizontal.

### Tampilan & pengaturan

- **Mode gelap/cerah** dengan tombol di menu Pengaturan. Pilihan tema, furigana, dan mode tampilan materi disimpan, serta tema dan furigana diterapkan sebelum CSS dimuat agar tidak berkedip.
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

### 2. Menjalankan skema database (`supabase/schema.sql`, `supabase/progress.sql`, `supabase/ranked-xp.sql`, `supabase/economy.sql`, `supabase/league.sql`, `supabase/themes-activate.sql`)

> **Urutan wajib:** jalankan `supabase/schema.sql` → `supabase/progress.sql` → `supabase/ranked-xp.sql` → `supabase/economy.sql` → `supabase/league.sql`. Kelimanya idempoten dan aman dijalankan ulang **dalam urutan itu**. `ranked-xp.sql` membutuhkan tabel `profiles` dari `schema.sql`; `economy.sql` membutuhkan `profiles` dan `xp_events` serta mengganti tipe kembalian RPC leaderboard; `league.sql` membutuhkan `economy.sql` (termasuk `coin_ledger`, `user_equipment`, dan helper avatar) dan mengganti RPC leaderboard/peringkat dengan bentuk liga, sehingga `league.sql` **wajib dijalankan paling akhir** di antara kelima skrip skema.
>
> **Aktivasi tema (opsional, setelah tema lolos pratinjau):** jalankan `supabase/themes-activate.sql`. File ini bukan migrasi skema; isinya hanya `update public.shop_items set aktif = true where kategori = 'tema'`, sehingga aman dijalankan setelah `league.sql`. Menjalankan ulang `economy.sql` akan mengembalikan `aktif = false` untuk semua tema, jadi jalankan lagi `themes-activate.sql` sesudahnya.
>
> **Jangan menjalankan ulang `ranked-xp.sql` atau `economy.sql` setelah `league.sql`**, karena keduanya akan menimpa RPC leaderboard/peringkat versi liga. Bila perlu mengulang setup dari awal, ulangi seluruh urutan dari `schema.sql` sampai `league.sql`.
>
> **Project uji terpisah:** siapkan project Supabase khusus uji (jangan dipakai data produksi), jalankan urutan yang sama `schema.sql` → `progress.sql` → `ranked-xp.sql` → `economy.sql` → `league.sql`, lalu jalankan `supabase/league.test.sql` di SQL Editor project uji tersebut. File tes berjalan di dalam transaksi berisi fixture uji dan diakhiri `ROLLBACK`, sehingga data uji tidak tertinggal; tetap jalankan hanya di project uji, bukan project produksi.

1. Di dashboard Supabase, buka **SQL Editor → New query**.
2. Salin seluruh isi `supabase/schema.sql` dari proyek ini, tempel, lalu klik **Run**.
3. Skrip aman dijalankan ulang. Skrip membuat tabel `public.profiles`, constraint username `^[a-z0-9_]{3,20}$`, kolom `avatar_id` default `'default'`, kolom `show_google_avatar` default `false` (juga ditambahkan lewat `ALTER TABLE ... ADD COLUMN IF NOT EXISTS` untuk database lama), mengaktifkan **Row Level Security**, serta mengatur policy dan hak akses kolom:
   - **SELECT** untuk `authenticated` atas kolom `id`, `username`, `avatar_id`, `show_google_avatar` saja (untuk kebutuhan tampilan/leaderboard; email dan nama asli di `auth.users` tidak pernah ikut terbaca).
   - **INSERT** hanya untuk baris dengan `id = auth.uid()`.
   - **UPDATE** hanya untuk baris milik sendiri (`using` dan `with check` `auth.uid() = id`) atas kolom `username`, `avatar_id`, dan `show_google_avatar`, sehingga `id` tidak bisa dipindahkan ke pengguna lain.
   - **DELETE** tidak diizinkan dari client (tidak ada policy maupun grant delete). Baris terhapus otomatis saat akun auth dihapus (`ON DELETE CASCADE`).
4. Buat query baru lagi, salin seluruh isi `supabase/progress.sql`, lalu klik **Run**. Skrip ini idempoten dan membuat tabel `public.user_progress` untuk sinkronisasi progres:
   - Kolom `user_id uuid primary key references auth.users(id) on delete cascade`, `data jsonb not null default '{}'`, `updated_at timestamptz not null default now()`.
   - Constraint `user_progress_data_size` menolak payload lebih dari **500.000 byte** (`octet_length(data::text) <= 500000`).
   - Trigger `BEFORE UPDATE` mengisi `updated_at = now()` dari server (waktu client tidak dipercaya).
   - RLS aktif. Hanya role `authenticated` yang diberi grant kolom minimal: SELECT (`user_id`, `data`, `updated_at`), INSERT (`user_id`, `data`), UPDATE (`data`). Role `anon` tidak diberi akses sama sekali.
   - Policy SELECT/INSERT/UPDATE hanya untuk baris dengan `auth.uid() = user_id`; tidak ada policy atau grant DELETE sehingga penghapusan dari client ditolak (baris ikut terhapus lewat cascade saat akun dihapus).
5. Buat query baru lagi, salin seluruh isi `supabase/ranked-xp.sql`, lalu klik **Run**. Skrip idempoten ini membuat:
   - tabel `public.quiz_sessions` dan `public.xp_events` beserta constraint dan index;
   - RLS aktif dengan hak `SELECT` milik sendiri saja untuk `authenticated`; tidak ada grant/policy INSERT, UPDATE, atau DELETE dari client, dan `anon` tidak punya akses;
   - fungsi `public.rank_tiers()` sebagai satu-satunya sumber ambang tier, helper internal, serta enam RPC `SECURITY DEFINER` dengan `set search_path = ''` yang hanya boleh dieksekusi `authenticated`: `start_quiz_session`, `award_quiz_xp`, `award_material_xp`, `get_weekly_leaderboard`, `get_alltime_leaderboard`, dan `get_my_rank`.
   - detail perilaku, daftar RPC, dan checklist pengujian ada di [XP Peringkat, Tier & Papan Peringkat (Tahap 4)](#xp-peringkat-tier--papan-peringkat-tahap-4).
6. Buat query baru lagi, salin seluruh isi `supabase/economy.sql`, lalu klik **Run** (harus sebelum `league.sql`). Skrip idempoten ini membuat:
   - kolom `profiles.show_google_avatar` (jika belum ada) beserta grant kolomnya;
   - lima tabel ekonomi `public.shop_items`, `public.coin_ledger`, `public.inventory`, `public.user_equipment`, dan `public.streak_freeze_uses` beserta constraint, index, seed 16 item (semua tema `aktif = false`), RLS aktif, `REVOKE` dari `public`/`anon`/`authenticated`, `GRANT SELECT` hanya ke `authenticated`, dan policy SELECT minimal (item aktif untuk `shop_items`, baris sendiri untuk tabel lain);
   - helper internal `coin_for_xp`, `coin_balance_for`, `ranked_google_avatar_url`, serta RPC `SECURITY DEFINER` (`set search_path = ''`, menolak `auth.uid()` null dengan `42501`, advisory lock per pengguna) `get_my_coin_balance`, `get_my_shop`, `buy_item`, `equip_item`, `unequip_item`, `use_streak_freeze`;
   - pembaruan `award_quiz_xp` dan `award_material_xp` (`CREATE OR REPLACE`) yang menulis `coin_ledger` di transaksi yang sama dan mengembalikan `koin_diberikan` + `saldo_koin`, serta leaderboard baru dengan `frame_item_id` dan `avatar_url`.
   - detail perilaku, daftar item/harga, daftar RPC, dan checklist pengujian ada di [Ekonomi: Koin, Toko Perk & Streak Freeze (Tahap 5)](#ekonomi-koin-toko-perk--streak-freeze-tahap-5).
7. Buat query baru lagi, salin seluruh isi `supabase/league.sql`, lalu klik **Run** (langkah **terakhir**; jangan jalankan ulang `ranked-xp.sql`/`economy.sql` sesudahnya). Skrip idempoten ini membuat:
   - enam tabel liga `public.league_state`, `public.league_profiles`, `public.league_weeks`, `public.league_entries`, `public.league_results`, dan `public.league_tier_history` dengan RLS aktif, tanpa hak tulis client, dan `GRANT SELECT` minimal hanya untuk baris milik sendiri pada empat tabel yang relevan;
   - pembaruan constraint `coin_ledger_alasan_check` yang menambahkan alasan `league_reward` (tanpa mengubah rumus koin kuis/materi/beli);
   - helper internal pemrosesan minggu (tidak dapat dipanggil client), RPC baru `get_my_league_result` dan `mark_league_result_seen`, serta `DROP`/`CREATE` ulang `get_weekly_leaderboard`, `get_alltime_leaderboard`, dan `get_my_rank` dalam bentuk liga;
   - aktivasi liga berjangkar pada minggu berjalan saat file dijalankan: pengguna lama disemai dari tier Tahap 4, pengguna baru mulai dari Perunggu.
   - detail aturan, tabel, RPC, dan checklist pengujian ada di [Liga Mingguan (Tahap 5)](#liga-mingguan-tahap-5).
8. Opsional - aktivasi tema: setelah kelima skrip skema berhasil dan tampilan tema sudah lolos pratinjau, buat query baru, salin seluruh isi `supabase/themes-activate.sql`, lalu klik **Run**. Skrip ini hanya mengubah `shop_items.aktif` menjadi `true` untuk `kategori = 'tema'` (lima tema: Sakura, Gakkou, Washitsu, Matsuri, Suizokukan) sehingga tema bisa dibeli dan dipasang lewat RPC. Tidak perlu menjalankan ulang `league.sql` atau skrip lain setelahnya.
9. Opsional: buka **Table Editor** untuk memastikan tabel `profiles`, `user_progress`, `quiz_sessions`, `xp_events`, `shop_items`, `coin_ledger`, `inventory`, `user_equipment`, `streak_freeze_uses`, `league_state`, `league_profiles`, `league_weeks`, `league_entries`, `league_results`, dan `league_tier_history` ada dan RLS aktif; setelah `themes-activate.sql`, kelima baris tema di `shop_items` memiliki `aktif = true`.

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
8. Uji sinkronisasi dasar: setelah login, buka menu lalu lihat indikator di bagian Status menampilkan **Menyimpan...** lalu **Tersinkron** setelah perubahan (debounce ±3 detik). Muat ulang halaman atau login di browser lain dengan akun yang sama → progres N5/N4, skor terbaik, riwayat harian, streak, dan pengaturan ikut tergabung. Pelajari materi berbeda di dua browser lalu samakan → hasilnya gabungan, bukan salinan salah satu sisi.

### 7. Checklist pengujian sinkronisasi & RLS `user_progress`

1. **Tamu**: tanpa login, pelajari materi/kuis lalu buka DevTools → Network. Tidak boleh ada request ke tabel `user_progress` dan indikator sinkron di menu tidak tampil.
2. **Gabung data tamu pertama kali login**: pelajari beberapa materi N5/N4 sebagai tamu, login, lalu cek di browser lain atau perangkat lain (akun sama) → data tamu ikut tergabung ke cloud.
3. **Perangkat bersama**: login akun A, buka materi/kuis, keluar dengan memilih **Pertahankan data lokal**, lalu login akun B. Harus muncul dialog terkunci **Gabungkan data di perangkat ini ke akun ini** / **Mulai bersih untuk akun ini**; pilih salah satu dan pastikan pilihan itu yang dijalankan, sedangkan data cloud akun B tidak terhapus.
4. **Konflik & offline**: aktifkan mode offline di DevTools, belajar beberapa langkah, pastikan indikator **Offline** di menu dan titik peringatan di tombol menu serta data lokal tetap tersimpan. Aktifkan online kembali → status berubah menjadi menyimpan lalu tersinkron dan perubahan masuk ke cloud. Untuk uji konflik dua tab/perangkat, ubah progres hampir bersamaan lalu pastikan tidak ada data yang hilang (merge, bukan menimpa).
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
| `get_weekly_leaderboard()` | — | **Bentuk final dari `league.sql`** (lihat [Liga Mingguan](#liga-mingguan-tahap-5)): top 50 peserta liga minggu berjalan — `peringkat, username, avatar_id, frame_item_id, avatar_url, tier, total_xp_minggu_ini, liga_zona`. Peserta = ber-username dan minimal 100 XP Peringkat minggu itu; seri diurutkan XP tertinggi, lalu waktu paling awal mencapai XP, lalu username. `tier` = tier status liga, `liga_zona` = zona tampilan efektif. |
| `get_alltime_leaderboard()` | — | Top 50 sepanjang waktu dengan kolom `frame_item_id`, `avatar_url`, dan `tier` status liga saat ini; kolom XP `total_xp_sepanjang_waktu`. Tidak memuat `liga_zona`. |
| `get_my_rank()` | — | **Bentuk final dari `league.sql`**: `peringkat_minggu_ini, xp_minggu_ini, peringkat_sepanjang_waktu, xp_sepanjang_waktu, tier, liga_minggu, liga_terdaftar, liga_jumlah_peserta, liga_min_xp, liga_xp_kurang, liga_naik, liga_turun, liga_zona`. Tidak ada lagi `tier_berikutnya`/`xp_menuju_tier_berikutnya`. Peringkat minggu ini `null` bila belum peserta liga; `liga_xp_kurang` menunjukkan kekurangan XP untuk mencapai 100. |

- RPC tidak pernah mengembalikan email, nama asli, atau `user_id`; leaderboard hanya mengekspos `username`, `avatar_id`, `frame_item_id`, `avatar_url` aman, `tier`, `liga_zona`, dan total XP.
- **Tier** sejak `league.sql` adalah status liga yang disimpan di `public.league_profiles` dan berubah lewat promosi/degradasi mingguan. Ambang Tahap 4 di `public.rank_tiers()` (**Perunggu 0**, **Perak 500**, **Emas 2.000**, **Safir 6.000**, **Berlian 15.000**) hanya dipakai untuk menyemai tier awal pengguna lama saat aktivasi; pengguna baru mulai dari Perunggu. Frontend hanya memakai nama tier dari server dan tidak menyalin ambang.
- Minggu dimulai Senin 00.00 **Asia/Jakarta**. Sejak `league.sql`, RPC leaderboard/peringkat/hasil memanggil pemroses minggu server (tanpa cron) yang memproses minggu lalu secara berurutan dan idempoten; lihat [Liga Mingguan](#liga-mingguan-tahap-5).

### Integrasi frontend (`rank.js`)

- Modul terpisah `rank.js` dimuat setelah `auth.js`; `app.js` dan `auth.js` memanggil hook opsional (`NihongoRank.onScreenChange`, `onQuizStart`, `onQuizEnd`, `onMaterialRead`, `onProfileLoaded`, `onProfileRender`, `onAuthSignedOut`) dengan penjagaan bila modul/`.rpc` belum tersedia.
- `startQuiz` memetakan `grammar → quiz` (`ref` bab), `kanji → kanji_quiz` (`ref` bab), `daily → daily_challenge` (`ref` null, 25 soal). `endQuiz` memanggil `award_quiz_xp` dan menampilkan `+N XP Peringkat` **hanya dari respons server**; kuis kana tidak memanggil RPC dan hanya menampilkan catatan bahwa kana tidak memberi XP Peringkat.
- Membaca materi baru (bukan kana) memanggil `award_material_xp` hanya jika belum pernah dibaca di perangkat; toast menampilkan XP, klaim ganda, batas 10 materi/hari, batas 1.500/hari, atau info offline.
- Papan peringkat: tab **Minggu ini** / **Sepanjang waktu**, hitung mundur ke Senin 00.00 WIB (memuat ulang dan memeriksa hasil liga saat minggu berganti), top 50, sorotan baris sendiri, kartu **Peringkatmu** dengan status peserta/zona liga, status loading/error/retry, empty state ramah, dan ajakan login untuk tamu tanpa error.
- Profil: lencana tier liga dan ringkasan XP Peringkat di `#profile-rank` (terpisah dari empat kartu statistik lokal yang sudah ada). Cache `nn_rank_tier_v1` dan popup lama **Naik tier** dari klaim XP sudah dihapus; kenaikan/penurunan tier hanya diumumkan lewat layar hasil liga sekali lihat dari server.
- Pesan error dipetakan ke bahasa Indonesia: batas harian, klaim ganda, materi sudah diklaim/batas harian, klaim terlalu cepat (`RANKED_TOO_FAST`), rate limit, sesi login kedaluwarsa (`handleExpiredAuthSession`), sesi kuis kedaluwarsa/tidak ditemukan, fitur belum tersedia (`PGRST202`), dan gangguan jaringan.

### Keterbatasan anti-curang (wajib diketahui)

Server memvalidasi kepemilikan sesi, umur sesi, waktu pengerjaan minimum, rentang jumlah benar, rumus XP, idempotensi, serta batas harian/materi. Namun **jumlah jawaban benar tetap dilaporkan oleh browser** — soal dan kunci jawaban berada di kode frontend, sehingga server tidak dapat membuktikan bahwa jawaban dipilih dengan jujur. Sistem ini mempersempit peluang penyalahgunaan (klaim ganda, spam sesi, klaim instan, dan panen XP materi), tetapi **bukan jaminan anti-cheat mutlak**. Validasi penuh memerlukan bank soal dan penilaian di server (di luar cakupan Tahap 4).

### Checklist verifikasi manual (Tahap 4)

1. **SQL**: jalankan `supabase/schema.sql` → `supabase/progress.sql` → `supabase/ranked-xp.sql` → `supabase/economy.sql` → `supabase/league.sql` di SQL Editor tanpa error (ulangi seluruh urutan sekali lagi untuk memastikan idempoten; `league.sql` wajib terakhir dan jangan menjalankan ulang `ranked-xp.sql`/`economy.sql` sesudahnya). Pastikan tabel `quiz_sessions`, `xp_events`, lima tabel ekonomi, dan enam tabel liga ada, RLS aktif, dan hanya RPC publik yang di-grant yang dapat dieksekusi `authenticated`.
2. **Tamu**: buka aplikasi tanpa login → tombol menu **Papan peringkat** / hero **Papan peringkat** menampilkan ajakan login tanpa error; tidak ada request RPC; selesaikan kuis dan baca materi → XP Level tetap bertambah, tidak ada error/XP Peringkat.
3. **Kuis login**: login akun A, selesaikan kuis tata bahasa → layar hasil menampilkan `+N XP Peringkat` sesuai `10×benar (+20 jika sempurna)` dan batas 1.500; cek baris `xp_events` dan `quiz_sessions.completed_at` terisi. Ulangi klaim sesi yang sama (mis. lewat Console `authState.client.rpc("award_quiz_xp", {...})`) → `xp_diberikan: 0`, `sudah_diklaim: true`.
4. **Anti-cheat & error**: selesaikan kuis terlalu cepat (< 2 detik/soal) → pesan terlalu cepat dan XP Level tetap ada; panggil `award_quiz_xp` dengan `p_correct_count` negatif/> total → error validasi; sesi > 2 jam → `RANKED_SESSION_EXPIRED`; buka banyak kuis tanpa menyelesaikan (≥ 5 sesi terbuka) → `RANKED_TOO_MANY_OPEN`.
5. **Tantangan harian & kanji**: selesaikan tantangan harian → XP `8×benar`; ulangi di hari/level yang sama → `harian_sudah_diklaim: true`, 0 XP; ganti level tetap boleh klaim terpisah. Kuis kanji → `12×benar (+20 jika sempurna)`. Kuis kana → catatan non-peringkat tanpa RPC.
6. **Materi**: login lalu buka bab baru pertama kali → toast `+15 XP Peringkat`; buka ulang bab itu → tidak ada klaim baru (`sudah_diklaim`); buka 11 bab baru dalam sehari → klaim ke-11 mendapat batas 10 materi/hari; membuka materi kana tidak memanggil RPC.
7. **Batas harian 1.500**: capai total mendekati 1.500 (bisa dengan beberapa sesi kuis atau fixture SQL di akun uji), lalu klaim berikutnya → hanya sisa kuota yang diberikan (`xp_diberikan` parsial) dan pesan batas harian muncul; setelah 00.00 WIB kuota pulih.
8. **Leaderboard**: dengan dua akun ber-username dan minimal 100 XP Peringkat minggu ini, buka tab **Minggu ini** dan **Sepanjang waktu** → top 50 terurut, baris sendiri tersorot, lencana tier status liga, penanda zona naik/turun, kartu **Peringkatmu** menampilkan status peserta/zona, dan hitung mundur menuju Senin 00.00 WIB. Akun tanpa username atau <100 XP tidak muncul di papan mingguan dan mendapat ajakan yang sesuai. Detail verifikasi liga ada di [Checklist verifikasi manual Liga Mingguan](#checklist-verifikasi-manual-liga-mingguan).
9. **Tier & profil**: setelah minggu diproses, tier dari `league_profiles` tampil di profil dan papan; tidak ada lagi popup **Naik tier** saat klaim XP atau teks sisa XP menuju tier berikutnya. Pengguna lama mendapat tier awal Tahap 4 saat `league.sql` aktif; pengguna baru mulai dari Perunggu. Empat kartu statistik profil lokal dan teks tanpa email/nama asli tetap seperti Tahap 3.
10. **Offline/sesi**: aktifkan offline lalu selesaikan kuis sebagai pengguna login → kuis selesai, XP Level tersimpan, muncul catatan XP Peringkat tidak tercatat (tanpa antrean); kedaluwarsakan sesi → muncul pesan sesi berakhir, mode tamu kembali, dan reset/logout tidak menghapus XP Peringkat maupun status liga.
11. **RLS & privasi**: dari Console browser sebagai pengguna login, `.from("xp_events").select("*")` hanya mengembalikan baris milik sendiri; INSERT/UPDATE/DELETE langsung ditolak; request tanpa sesi (`anon`) ditolak; panggilan RPC tidak pernah memuat email/nama asli/`user_id` pengguna lain.
12. **Reset progres**: reset level aktif sebagai pengguna login → progres lokal+cloud level itu terhapus, tetapi leaderboard, tier, dan XP Peringkat di server tetap ada.

---

## Ekonomi: Koin, Toko Perk & Streak Freeze (Tahap 5)

### Prinsip & rumus koin

- **Koin hanya untuk pengguna login.** Tamu tetap bisa belajar penuh tanpa login; di layar **Toko Koin** tamu melihat pratinjau katalog dan ajakan masuk, tanpa tombol beli dan tanpa panggilan RPC. Koin **tidak pernah bisa dibeli dengan uang asli**.
- **Rumus:** `koin = floor(xp_diberikan / 10)`, di mana `xp_diberikan` adalah **XP Peringkat yang benar-benar diberikan server** setelah batas harian 1.500 XP/hari (termasuk pemberian sebagian/partial). Contoh baseline: 1 kuis tata bahasa sempurna = 120 XP = **12 koin**; tantangan harian sempurna = 200 XP = **20 koin**; materi baru = 15 XP = **1 koin**.
- **Klaim ulang tidak memberi koin lagi.** Setiap baris `coin_ledger` memakai `ref_key` idempoten: `session:<id sesi>` untuk kuis (alasan ledger `quiz`, `kanji_quiz`, `daily_challenge`), `material:<level>:<bab>` untuk materi (`material_read`), dan `purchase:<uuid>` untuk belanja (`purchase`). Satu transaksi XP + koin ditulis dalam transaksi database yang sama.
- **Tidak ada bonus koin dari streak atau milestone**, dan tidak ada koin untuk kuis kana (kana tidak memberi XP Peringkat).
- **Saldo = `SUM(delta)` di `coin_ledger`.** Tidak ada angka saldo yang disimpan di `localStorage` sebagai sumber kebenaran; `localStorage` hanya cache tampilan per pengguna (`nn_economy_v1:<userId>`) dan tidak pernah masuk `user_progress`. Tamu tidak pernah memanggil RPC ekonomi.
- **Perkiraan waktu:** dengan ritme 1 hari = 3 kuis tata bahasa sempurna (36 koin) + tantangan harian sempurna (20 koin) + 1 materi baru (1 koin) = **57 koin/hari**, seluruh frame (3.100 koin) ±55 hari, seluruh tema (2.900 koin) ±51 hari, total semua item termasuk 1 Streak Freeze (6.120 koin) ±108 hari.

### Daftar item & harga (sumber: seed `supabase/shop_items`)

| ID | Nama | Kategori | Harga (Koin) | Maks dimiliki | Status awal |
|---|---|---|---:|---:|---|
| `streak_freeze` | Streak Freeze | `streak` (consumable) | 120 | 2 | aktif |
| `frame_sakura` | Frame Sakura | `frame` (cosmetic) | 200 | 1 | aktif |
| `frame_bambu` | Frame Bambu | `frame` (cosmetic) | 200 | 1 | aktif |
| `frame_ombak` | Frame Ombak | `frame` (cosmetic) | 250 | 1 | aktif |
| `frame_daruma` | Frame Daruma | `frame` (cosmetic) | 250 | 1 | aktif |
| `frame_torii` | Frame Torii | `frame` (cosmetic) | 300 | 1 | aktif |
| `frame_lampion` | Frame Lampion | `frame` (cosmetic) | 300 | 1 | aktif |
| `frame_bangau` | Frame Bangau | `frame` (cosmetic) | 350 | 1 | aktif |
| `frame_koi` | Frame Koi | `frame` (cosmetic) | 350 | 1 | aktif |
| `frame_usagi` | Frame Usagi | `frame` (cosmetic) | 400 | 1 | aktif |
| `frame_fuji` | Frame Fuji | `frame` (cosmetic) | 500 | 1 | aktif |
| `theme_sakura` | Tema Sakura | `tema` (cosmetic) | 500 | 1 | **nonaktif** |
| `theme_gakkou` | Tema Gakkou | `tema` (cosmetic) | 500 | 1 | **nonaktif** |
| `theme_washitsu` | Tema Washitsu | `tema` (cosmetic) | 600 | 1 | **nonaktif** |
| `theme_matsuri` | Tema Matsuri | `tema` (cosmetic) | 600 | 1 | **nonaktif** |
| `theme_suizokukan` | Tema Suizokukan | `tema` (cosmetic) | 700 | 1 | **nonaktif** |

- **Seed tema `aktif = false`.** Tema belum boleh dijual/dipasang sebelum lolos pratinjau. Item nonaktif tetap tampil di Toko dengan tombol beli nonaktif **Belum tersedia**, ditambah tombol pratinjau **Coba 10 detik** untuk semua tema (lihat [Tema suasana (Tahap 5)](#tema-suasana-tahap-5)); server juga menolak pembelian/pemasangan item nonaktif dengan alasan `item_tidak_aktif`. Untuk menjual dan mengaktifkan tema, jalankan `supabase/themes-activate.sql` **setelah** `league.sql` (lihat langkah 8 pada bagian setup database).
- **Frame avatar** adalah SVG/CSS buatan sendiri (tanpa teks di dalam SVG), dirender oleh satu komponen bersama `avatar.js` sehingga tampil konsisten dan tidak menutupi wajah pada ukuran kecil.
- Streak Freeze bersifat consumable: dimiliki maksimal 2, dipakai otomatis, dan jumlah tersisa tampil di panel streak serta Inventaris.

### Streak Freeze

- Dibeli di Toko Koin (120 koin, maksimal 2 tersimpan). Server menyimpan pemakaian per tanggal di `public.streak_freeze_uses` (primary key `(user_id, freeze_date)`), sehingga pemakaian di tanggal yang sama idempoten.
- Saat pengguna login membuka aplikasi dan terdeteksi **tepat 1 hari terlewat** (hari aktif terakhir = kemarin lusa), aplikasi memanggil `use_streak_freeze(p_date)` dengan `p_date` = tanggal kemarin menurut **Asia/Jakarta** (divalidasi server). Jika berhasil: satu freeze berkurang, hari kemarin masuk `frozenDays` di data streak lokal + snapshot cloud, streak berlanjut, dan muncul toast **"Streak Freeze menyelamatkan apimu!"**.
- Jika **2 hari atau lebih** terlewat: streak putus dan freeze **tidak** dipakai. Jika freeze habis (`freeze_habis`), tanggal tidak valid (`tanggal_tidak_valid`), atau RPC gagal/offline: streak mengikuti perilaku normal dan aplikasi menampilkan penjelasan ramah. Tamu tidak pernah memakai Streak Freeze.
- `frozenDays` dinormalisasi di `sync-core.js` (daftar tanggal unik `YYYY-MM-DD`) dan digabung union maksimal 60 hari terakhir saat merge streak; panel streak menandai hari yang dilindungi.
- Reset progres belajar menghapus streak (termasuk riwayat `frozenDays`), tetapi **tidak** menghapus sisa Streak Freeze, koin, frame, atau tema.

### Foto Google sebagai avatar (opsional)

- Kolom `profiles.show_google_avatar` bertipe boolean, default `false`, dan dapat diubah pemilik lewat toggle di panel profil (form mengirim `show_google_avatar`).
- URL foto **hanya** diambil server lewat helper internal `ranked_google_avatar_url` dari `auth.identities` dengan provider `google`, dan hanya diterima bila berawalan `https://lh3.googleusercontent.com/`. Client tidak pernah membaca `user_metadata`/email.
- Leaderboard dan Toko/Inventaris menerima `avatar_url` hanya bila `show_google_avatar` aktif. Gambar dirender dengan `<img referrerpolicy="no-referrer">` di dalam `avatar.js`; jika gagal dimuat, kelas `.is-photo-failed` menyembunyikan foto dan avatar emoji preset kembali tampil. URL di luar domain aman atau `frame_item_id` yang tidak dikenal diabaikan (fallback preset tanpa frame).

### RPC ekonomi & perubahan RPC Tahap 4 (`supabase/economy.sql`)

Semua RPC publik adalah `SECURITY DEFINER`, `set search_path = ''`, memakai nama tabel penuh berskema, menolak `auth.uid()` null dengan `errcode 42501`, mengunci per pengguna dengan `pg_advisory_xact_lock(hashtext(user_id::text))`, dan hanya diberi `GRANT EXECUTE` ke role `authenticated`.

| RPC | Parameter | Hasil / perilaku |
|---|---|---|
| `get_my_coin_balance()` | — | `bigint` saldo koin dari `SUM(coin_ledger.delta)` milik pemanggil. |
| `get_my_shop()` | — | JSONB `saldo_koin`, `frame_item_id`, `tema_item_id`, `jumlah_freeze`, `avatar_url`, `items[{id, nama, deskripsi, harga, tipe, kategori, maks_dimiliki, aktif, dimiliki, terpasang}]`, dan `riwayat[{delta, alasan, ref_key, created_at}]` maksimal 10 transaksi terakhir. |
| `buy_item(p_item_id text)` | id item | JSONB `sukses`, `alasan` (`item_tidak_ditemukan`, `item_tidak_aktif`, `sudah_dimiliki`, `batas_kepemilikan`, `koin_kurang`), `item_id`, `saldo_koin`, `harga`, `jumlah_dimiliki`, dan `transaksi{delta, alasan, created_at}` tanpa `ref_key`. Menulis `coin_ledger` (`purchase:<uuid>`) + `inventory` dalam satu transaksi. |
| `equip_item(p_item_id text)` | id item | JSONB `sukses`, `alasan` (`item_tidak_ditemukan`, `bukan_kosmetik`, `item_tidak_aktif`, `belum_dimiliki`), `item_id`, `frame_item_id`, `tema_item_id`. Hanya item kosmetik aktif yang sudah dimiliki. |
| `unequip_item(p_kategori text)` | `frame`/`tema` | JSONB `sukses`, `alasan` (`kategori_tidak_valid`), `kategori`, `frame_item_id`, `tema_item_id`. |
| `use_streak_freeze(p_date date)` | tanggal kemarin (Asia/Jakarta) | JSONB `sukses`, `alasan` (`tanggal_tidak_valid`, `sudah_dilindungi`, `freeze_habis`), `sudah_dilindungi`, `baru_dipakai`, `freeze_date`, `jumlah_freeze`. Validasi tanggal, mengunci per pengguna, mengurangi stok freeze, dan mencatat `streak_freeze_uses`. |
| `award_quiz_xp(p_session_id uuid, p_correct_count int)` | sesi & jumlah benar | Bentuk sama seperti Tahap 4, ditambah `koin_diberikan` dan `saldo_koin`. Menulis baris `xp_events` dan `coin_ledger` (`session:<id>`) dalam transaksi yang sama; klaim ulang mengembalikan 0 XP dan 0 koin. |
| `award_material_xp(p_level text, p_bab int)` | level & bab | Bentuk sama seperti Tahap 4, ditambah `koin_diberikan` dan `saldo_koin`. `coin_ledger` memakai `material:<level>:<bab>`. |
| `get_weekly_leaderboard()` / `get_alltime_leaderboard()` | — | Kolom baru `frame_item_id` dan `avatar_url` (aman, hanya bila `show_google_avatar` aktif) di samping kolom Tahap 4; tetap tanpa email/`user_id`/nama asli. Client melakukan normalisasi backward-compatible untuk baris lama tanpa kolom tersebut. |

Helper internal `coin_for_xp(bigint)`, `coin_balance_for(uuid)`, dan `ranked_google_avatar_url(uuid)` di-`REVOKE` dari semua role client (tidak dapat dipanggil langsung dari browser). `award_quiz_xp` dan `award_material_xp` ditulis ulang dengan `CREATE OR REPLACE`; leaderboard di-`DROP` lalu dibuat ulang. Karena itu **`economy.sql` dijalankan setelah `ranked-xp.sql` dan sebelum `league.sql`**; menjalankan ulang `ranked-xp.sql` setelah `economy.sql` akan gagal karena tipe kembalian leaderboard sudah berubah, dan menjalankan ulang `economy.sql` setelah `league.sql` akan menimpa RPC leaderboard/peringkat versi liga.

### Keamanan database (`supabase/economy.sql`)

- Tabel baru: `public.shop_items`, `public.coin_ledger` (unique `(user_id, ref_key)`, check tanda delta vs alasan), `public.inventory` (PK `(user_id, item_id)`, `jumlah >= 0`), `public.user_equipment` (PK `user_id`, FK item frame/tema), dan `public.streak_freeze_uses` (PK `(user_id, freeze_date)`).
- Semua tabel: **RLS aktif**, `REVOKE ALL` dari `public`, `anon`, `authenticated`, lalu `GRANT SELECT` hanya ke `authenticated` dengan policy:
  - `shop_items_select_active`: hanya baris `aktif = true` (tema nonaktif tidak terbaca client);
  - `coin_ledger_select_own`, `inventory_select_own`, `user_equipment_select_own`, `streak_freeze_uses_select_own`: hanya baris `auth.uid() = user_id`.
- **Tidak ada** policy/GRANT `INSERT`, `UPDATE`, atau `DELETE` untuk client pada kelima tabel; role `anon` tidak punya akses sama sekali. Client tidak dapat menulis langsung ke `coin_ledger`, `inventory`, `user_equipment`, atau `streak_freeze_uses`; satu-satunya jalan adalah RPC.
- `public.profiles`: ditambah kolom `show_google_avatar boolean not null default false` (di `economy.sql` juga ada `ALTER TABLE ... ADD COLUMN IF NOT EXISTS`), dengan `GRANT SELECT/UPDATE` kolom itu ke `authenticated`. `schema.sql` disinkronkan agar instalasi baru langsung memiliki kolom tersebut.

### Integrasi frontend (`avatar.js` & `economy.js`)

- **`avatar.js`** — komponen avatar bersama (`window.NihongoAvatar`): 16 preset emoji, 10 frame SVG buatan sendiri tanpa teks, validasi URL foto aman (`isSafePhotoUrl`), dan `render({ avatarId, frameId, photoUrl, showGoogleAvatar, size, className })` dengan ukuran `sm|md|lg|fill`. Dipakai di menu/topbar, panel profil, papan peringkat, Toko, dan Inventaris. Event `error` pada foto ditangkap (capture) untuk menandai `.is-photo-failed`.
- **`economy.js`** — modul `window.NihongoEconomy` (IIFE): katalog 16 item (semua tema `aktif: false`), layar `#shop-screen`/`#shop-root` dan `#inventory-screen`/`#inventory-root`, tombol saldo topbar, serta cache tampilan `nn_economy_v1:<userId>`.
  - API internal: `openShop`, `openInventory`, `onScreenChange`, `onAuthChanged`, `onAuthSignedOut`, `onProfileUpdated`, `setBalanceFromServer`, `setFreezeCount`, `getFreezeCount`, `getSelfAvatarExtras`, `canUseStreakFreeze`, `useStreakFreeze`, `refresh`, dan `_state` (untuk pengujian).
  - **Toko**: kartu item dengan status (dimiliki, terpasang, nonaktif, batas kepemilikan, koin kurang), konfirmasi modal sebelum beli, tombol nonaktif saat proses berjalan, umpan balik toast, dan riwayat 10 transaksi terakhir. Galat RPC diterjemahkan ke pesan bahasa Indonesia yang ramah; ada status error + **Coba lagi**. Setiap kartu tema memiliki tombol **Coba 10 detik** untuk pratinjau lokal tanpa RPC.
  - **Inventaris**: hanya item yang dimiliki; tombol **Pasang**/**Lepas** untuk frame dan tema (sesuai kategori), ringkasan perlengkapan terpasang, dan jumlah Streak Freeze. Setelah tema terpasang, `economy.js` memanggil `NihongoThemes.apply(tema_item_id)` dari data server sehingga tampilan tema langsung berganti; melepas tema atau keluar akun mengembalikan tampilan dasar.
  - **Tamu**: katalog tetap tampil sebagai pratinjau dengan ajakan **Masuk dengan Google**; tidak ada tombol beli/pasang dan tidak ada panggilan RPC (tombol **Coba 10 detik** tetap berfungsi lokal). Semua teks UI berbahasa Indonesia.
  - **Hasil kuis**: `rank.js` menampilkan `+N Koin` berdampingan dengan `+N XP Peringkat` hanya dari payload server (`koin_diberikan`, `saldo_koin`); toast materi menambahkan `Kamu juga mendapat +N Koin.` dan saldo topbar diperbarui dari `saldo_koin`.
  - **Reset progres**: koin, inventaris, frame, tema, dan perlengkapan tidak terhapus. Teks konfirmasi reset menjelaskan hal ini agar tidak menyesatkan.

### Tema suasana (Tahap 5)

Tema adalah kosmetik visual yang **hanya mengubah tampilan**, bukan struktur HTML atau aturan belajar. Implementasi terdiri dari `themes.css` (variabel warna, gaya komponen, partikel, penyesuaian komponen liga/ekonomi), `themes.js` (runtime `window.NihongoThemes`), dan `supabase/themes-activate.sql` (aktivasi seed).

| ID item | Skin (`data-skin`) | Mode | Partikel | Ciri utama |
|---|---|---|---|---|
| `theme_sakura` | `sakura` | terang/gelap | 9 kelopak jatuh | Kartu membulat merah muda, latar langit pagi, stamp bunga, lonceng lembut |
| `theme_gakkou` | `gakkou` | malam | 8 debu kapur | Papan tulis hijau, judul kapur, garis putus-putus, bel sekolah |
| `theme_washitsu` | `washitsu` | terang/gelap | 4 daun bambu | Kertas washi, garis tatami, menu gulungan, cap hanko, ketukan bambu |
| `theme_matsuri` | `matsuri` | malam | 3 kembang api | Langit malam, lampion, tombol papan kios, taiko |
| `theme_suizokukan` | `suizokukan` | malam | 9 ikan/gelembung | Biru laut, kartu kaca, gelembung naik, bunyi gelembung |

- **Pemuatan**: `index.html` memuat font **Zen Kurenaido** (untuk skin Gakkou), `themes.css` setelah `style.css`, dan `themes.js` setelah `rank.js` **sebelum** `economy.js`. `themes.js` memakai helper global dari `app.js` (`getSettings`, `getAudioContext`, `playTone`, `playSfx`, `showToast`) sehingga tetap berjalan saat offline.
- **Penerapan**: tema aktif berasal dari server (`get_my_shop().tema_item_id`, tabel `user_equipment`), lalu diterapkan lewat `NihongoThemes.apply(id)` setiap saldo/auth diperbarui di `economy.js`. `themes.js` menyimpan salinan `nn_skin` di `localStorage` hanya untuk mencegah kedip saat muat ulang; data server tetap sumber kebenaran. Tamu dan pengguna yang keluar akun tidak memakai tema (`apply(null)` membersihkan `data-skin`, partikel, dan cache); pengguna dengan tema terpasang melihat tampilan langsung berganti tanpa reload.
- **Mode malam**: skin `gakkou`, `matsuri`, dan `suizokukan` memaksa mode gelap selama aktif dan memulihkan pilihan terang/gelap pengguna saat tema dilepas/dipratinjau. Partikel `.skin-fx` berada di lapisan `pointer-events: none` dan disembunyikan saat `prefers-reduced-motion: reduce`.
- **Pratinjau 10 detik**: setiap kartu tema di Toko (milik tamu maupun login, aktif maupun nonaktif) memiliki tombol **Coba 10 detik**. Pratinjau hanya lokal: memanggil `NihongoThemes.preview(id)`, menampilkan toast "Pratinjau tema selama 10 detik.", memainkan bunyi khas tema bila suara aktif, tidak memanggil RPC, tidak mengubah `localStorage`/inventaris/koin, lalu otomatis kembali ke tema terpasang (atau tampilan dasar) setelah 10 detik.
- **Bunyi**: saat tema aktif dan suara aktif, bunyi `correct`/`win` diganti bunyi khas tema melalui pembungkus `playSfx`; efek suara lain dan tema nonaktif tetap berperilaku normal.
- **Aktivasi**: seed `economy.sql` membuat semua tema `aktif = false`. Setelah tema lolos pratinjau, jalankan `supabase/themes-activate.sql` (aman setelah `league.sql` karena hanya `update public.shop_items set aktif = true where kategori = 'tema'`). Setelah itu pembelian/pemasangan lewat RPC biasa (`buy_item`/`equip_item`) baru diizinkan; RPC tetap menolak item nonaktif. Bila `economy.sql` dijalankan ulang, seed mengembalikan tema ke `aktif = false`, jadi jalankan lagi `themes-activate.sql` sesudahnya. `themes-activate.sql` tidak mengubah RLS, grant, atau fungsi liga.

### Kenapa tidak ada perk yang memengaruhi XP

Perk yang menambah/melipatgandakan XP, mengubah hasil kuis, atau memberi bonus koin dari streak/milestone sengaja **tidak dibuat**. Alasannya:

1. **Keadilan papan peringkat** — XP Peringkat dan tier dibandingkan antar pengguna; menjual/memberi pengali XP akan membuat peringkat ditentukan oleh koin, bukan belajar.
2. **Koin mengikuti XP yang benar-benar diberikan server** — rasio tetap `floor(xp_diberikan / 10)` setelah batas harian. Perk XP akan merusak hubungan satu arah ini dan membuka peluang panen koin berlipat.
3. **Ekonomi tanpa uang asli** — koin tidak bisa dibeli, sehingga item hanya boleh berupa kosmetik (frame, tema) dan kenyamanan (Streak Freeze) yang tidak mengubah penilaian belajar.

### Checklist verifikasi manual (Tahap 5)

1. **SQL**: jalankan `supabase/schema.sql` → `supabase/progress.sql` → `supabase/ranked-xp.sql` → `supabase/economy.sql` → `supabase/league.sql` tanpa error. Pastikan 5 tabel ekonomi ada, RLS aktif, `shop_items` hanya mengembalikan item `aktif = true` untuk `authenticated`, dan tidak ada grant tulis untuk client.
2. **Tamu**: tanpa login, saldo koin tidak tampil di topbar; menu **Toko Koin** menampilkan 16 item sebagai pratinjau tanpa tombol beli + ajakan masuk; **Inventaris** menampilkan ajakan masuk; tidak ada request RPC di DevTools.
3. **Belanja**: login → saldo topbar tampil → beli Streak Freeze (120) → saldo, inventaris, dan riwayat 10 transaksi terakhir berubah; coba item dengan saldo kurang, item nonaktif (tema), item yang sudah dimiliki, dan freeze saat sudah 2/2 → pesan ramah sesuai. Cek klaim ulang sesi kuis yang sama tidak menambah koin (`coin_ledger` unique `(user_id, ref_key)`).
4. **Inventaris, avatar & tema**: pasang/lepas frame → tampil di avatar menu/topbar, profil, dan papan peringkat; ganti frame menggantikan yang lama. Semua tema nonaktif tetap bisa dipratinjau lewat **Coba 10 detik** (tamu maupun login, tanpa RPC, kembali otomatis); setelah `themes-activate.sql` dijalankan, beli/pasang tema aktif lewat Toko/Inventaris → `data-skin` dan partikel muncul, mode malam dipulihkan saat tema dilepas/keluar, cache `nn_skin` hanya sementara.
5. **Streak Freeze**: siapkan streak dengan `lastActiveDate` kemarin lusa dan ≥1 freeze → buka aplikasi → toast **"Streak Freeze menyelamatkan apimu!"**, streak lanjut, `frozenDays` berisi kemarin, jumlah freeze berkurang; tanpa freeze → streak putus dengan penjelasan; terlewat 2+ hari → streak putus dan freeze tidak terpakai.
6. **Foto Google**: aktifkan toggle di profil → avatar memakai foto dari `lh3.googleusercontent.com` dengan `referrerpolicy="no-referrer"`; matikan → kembali ke emoji. Pesan `show_google_avatar = false` di akun lain → leaderboard tidak mengirim URL foto.
7. **Reset**: reset progres level → materi/skor/streak level itu terhapus, tetapi saldo koin, isi inventaris, frame/tema terpasang, dan sisa Streak Freeze tetap ada.
8. **RLS dari Console browser**: `coin_ledger`, `inventory`, `user_equipment`, `streak_freeze_uses` hanya mengembalikan baris sendiri; `insert/update/delete` langsung ditolak; `anon` ditolak; `shop_items` tidak memperlihatkan tema nonaktif.

---

## Liga Mingguan (Tahap 5)

### Aturan & aktivasi

- **Status tier liga** (`Perunggu`, `Perak`, `Emas`, `Safir`, `Berlian`) disimpan di server pada `public.league_profiles` dan hanya berubah lewat pemrosesan minggu. Tier tidak lagi dihitung dari total XP seumur hidup.
- **Aktivasi**: `league.sql` menjangkar liga ke minggu berjalan saat file pertama kali dijalankan (`league_state.activated_week_start`). Minggu sebelum aktivasi tidak pernah diproses. Pengguna yang sudah punya profil saat aktivasi mendapat tier awal = tier Tahap 4 mereka saat itu (dari total `xp_events` lewat `rank_tier_for_xp`); pengguna baru mulai dari **Perunggu** (trigger `league_profiles_after_profile_insert`). Menjalankan ulang `league.sql` tidak mereset tier atau menggeser jangkar aktivasi.
- **Peserta minggu itu** = pengguna ber-username dengan **minimal 100 XP Peringkat** pada minggu tersebut. XP di bawah 100 atau tanpa username tidak ikut papan, tidak naik, dan tidak turun; tier mereka tidak berubah. Peserta yang sudah memenuhi syarat tetap tercatat untuk minggu itu meskipun peringkatnya berubah.
- **Satu papan untuk semua peserta** (tanpa grup), top 50 ditampilkan. N = jumlah peserta di papan minggu itu. Jumlah naik = jumlah turun = `min(3, floor(N / 2))`:
  - N = 0/1 → 0 naik, 0 turun; N = 2 → 1 naik, 1 turun; N = 3 → 1 naik, 1 turun; N = 4 → 2 naik, 2 turun; N = 5 → 2 naik, 2 turun; N = 6 → 3 naik, 3 turun; N ≥ 7 → 3 naik, 3 turun (tengah aman).
  - **Berlian tidak bisa naik** dan **Perunggu tidak bisa turun**; posisi tetap dihitung dan jatah tidak digeser ke pengguna lain.
- **Zona tampilan efektif** (`liga_zona`): `naik` (hijau, panah atas, teks "Naik"), `turun` (merah, panah bawah, teks "Turun"), `bertahan_berlian` (Berlian di zona atas → teks "Bertahan di Berlian" tanpa panah), `bertahan_perunggu` (Perunggu di zona bawah → teks "Bertahan di Perunggu" tanpa panah), atau string kosong untuk zona aman/tidak peserta.
- **Urutan & tie-break** sama dengan leaderboard mingguan Tahap 4: `total_xp` menurun, lalu `max(created_at)` paling awal mencapai total tersebut, lalu `username` menaik.
- **Minggu** berakhir Senin 00.00 **Asia/Jakarta**. Tidak ada cron: pemrosesan dipicu saat RPC `get_weekly_leaderboard`, `get_alltime_leaderboard`, `get_my_rank`, atau `get_my_league_result` pertama kali dipanggil di minggu baru. Minggu yang terlewat diproses berurutan dari minggu tertua, sehingga perubahan tier berantai dengan benar.
- **Hadiah koin** untuk peringkat 1–3: **100, 60, 40 koin** (satu-satunya sumber angka: `public.league_rewards()`), hanya jika papan memiliki **minimal 4 peserta**. Ditulis sekali ke `coin_ledger` dengan `alasan = 'league_reward'`, `ref_key = 'league_reward:YYYY-MM-DD'` (unique per pengguna), dan label riwayat **"Hadiah liga"**. Rumus koin kuis/materi/pembelian tidak diubah.

### Skema & keamanan (`supabase/league.sql`)

- **`public.league_state`**: baris tunggal (`id = 1`) berisi `activated_at` dan `activated_week_start`.
- **`public.league_profiles`**: `user_id` (PK, FK `auth.users` cascade), `tier` (check lima tier), `updated_at`.
- **`public.league_weeks`**: `week_start date` (PK, Senin Asia/Jakarta), `participant_count`, `processed_at` (penanda minggu sudah diproses sekali), `created_at`.
- **`public.league_entries`**: peserta per minggu, PK `(week_start, user_id)`, `tier_at_start`, `joined_at`.
- **`public.league_results`**: histori hasil per minggu, PK `(week_start, user_id)`, `peringkat`, `xp`, `jumlah_peserta`, `tier_sebelum`, `tier_sesudah`, `hasil` (`naik`/`tetap`/`turun`), `hadiah_koin`, `sudah_dilihat_at`, `created_at`.
- **`public.league_tier_history`**: riwayat perubahan tier nyata per minggu, PK `(week_start, user_id)`, `tier_sebelum`, `tier_sesudah`, `hasil`, `created_at`.
- **RLS & grant**: keenam tabel memakai RLS aktif. `REVOKE ALL` dari `public`, `anon`, dan `authenticated`; `GRANT SELECT` hanya ke `authenticated` untuk `league_profiles`, `league_entries`, `league_results`, dan `league_tier_history` dengan policy baris milik sendiri (`auth.uid() = user_id`). `league_state` dan `league_weeks` murni internal (tanpa grant client). Tidak ada policy/grant `INSERT`, `UPDATE`, atau `DELETE` untuk client; `anon` tidak punya akses.
- Constraint `coin_ledger_alasan_check` diperbarui idempoten untuk menambahkan `league_reward` di samping alasan ekonomi yang sudah ada.
- Semua fungsi liga `SECURITY DEFINER` dengan `set search_path = ''` dan nama tabel/fungsi berskema penuh. Helper konfigurasi/pemrosesan (`league_config`, `league_rewards`, `league_week_start`, `league_tier_step`, `league_zone_for`, `league_rank_for`, `league_ensure_profile`, trigger profil, `league_ensure_week`, `league_ensure_entries`, `league_process_week`, `league_sync`) di-`REVOKE` dari semua role client sehingga tidak bisa dipanggil dari browser. Hanya lima RPC publik yang diberi `GRANT EXECUTE` ke `authenticated`.

### Pemrosesan minggu & idempotensi

- `league_sync(now())` mengambil `pg_advisory_xact_lock(hashtext('nihongo_league'))`, memastikan penanda minggu berjalan ada, lalu memproses setiap minggu `activated_week_start` sampai minggu sebelum minggu berjalan yang `processed_at`-nya masih `NULL`, berurutan. `league_process_week` mengunci baris `league_weeks` dengan `FOR UPDATE`; bila `processed_at` sudah terisi, minggu dilewati.
- Dalam satu minggu, server menghitung ulang peringkat peserta, menentukan naik/turun dengan batas tier, menulis `league_results` (unik per minggu/pengguna), memperbarui `league_profiles`, mencatat `league_tier_history` hanya saat tier benar-benar berubah, dan menulis hadiah `coin_ledger` dengan `ON CONFLICT DO NOTHING`. Pemanggilan bersamaan diserialisasi advisory lock, sehingga satu minggu tidak diproses dua kali dan hadiah tidak dobel.
- Setelah minggu lama diproses, `league_sync` memperbarui daftar peserta minggu berjalan (menambah peserta baru yang mencapai 100 XP; peserta lama tidak dihapus).

### RPC liga (hanya `authenticated`, `SECURITY DEFINER`, `set search_path = ''`)

| RPC | Parameter | Hasil / perilaku |
|---|---|---|
| `get_weekly_leaderboard()` | — | Top 50 peserta minggu berjalan: `peringkat, username, avatar_id, frame_item_id, avatar_url, tier, total_xp_minggu_ini, liga_zona`. Memicu `league_sync`. Tidak memuat email, nama asli, atau `user_id`. |
| `get_alltime_leaderboard()` | — | Top 50 sepanjang waktu dengan `frame_item_id`, `avatar_url`, `tier` status liga saat ini; kolom XP `total_xp_sepanjang_waktu`. Memicu `league_sync`. |
| `get_my_rank()` | — | `peringkat_minggu_ini, xp_minggu_ini, peringkat_sepanjang_waktu, xp_sepanjang_waktu, tier, liga_minggu, liga_terdaftar, liga_jumlah_peserta, liga_min_xp, liga_xp_kurang, liga_naik, liga_turun, liga_zona`. Peringkat minggu ini mengikuti peringkat papan liga untuk peserta, atau `null` bila belum peserta (termasuk < 100 XP/tanpa username); `liga_xp_kurang` = kekurangan menuju 100 XP. |
| `get_my_league_result()` | — | JSONB `{ ada: false }` atau `{ ada: true, minggu, peringkat, xp, jumlah_peserta, tier_sebelum, tier_sesudah, hasil, hadiah_koin }` untuk **hasil terbaru yang belum dilihat**. Memicu `league_sync`. Hanya hasil terbaru yang ditampilkan; riwayat dan hadiah semua minggu tetap tersimpan di `league_results`/`coin_ledger`. |
| `mark_league_result_seen(p_week_start date)` | tanggal Senin minggu hasil | Menandai hasil milik pemanggil dengan `week_start <= p_week_start` yang belum dilihat sebagai sudah dilihat (idempoten, memakai advisory lock per pengguna). Mengembalikan JSONB `{ sukses, minggu, ditandai }`; tidak mengubah riwayat, tier, atau hadiah. |

### Integrasi frontend (`rank.js`, `index.html`, `style.css`)

- Lencana tier di **profil** (`#profile-rank`), **papan peringkat**, dan kartu **Peringkatmu** memakai `tier` status liga dari server. Progres "XP menuju tier berikutnya" dan popup/cache tier Tahap 4 sudah dihapus.
- Papan **Minggu ini** menampilkan peserta liga (minimal 100 XP + username), lencana zona naik (hijau, ↑, teks) / turun (merah, ↓, teks), pesan bertahan tanpa panah untuk Berlian di atas dan Perunggu di bawah, serta hitung mundur ke Senin 00.00 WIB. Kartu **Peringkatmu** menampilkan tier, jumlah peserta, kuota naik/turun, dan penjelasan zona; non-peserta melihat ajakan melengkapi username atau teks **"Kumpulkan N XP lagi untuk ikut liga minggu ini"**.
- **Layar hasil sekali lihat** (`#league-result-root`): saat pengguna membuka papan/profil, setelah minggu berganti, atau saat aplikasi dimuat, `rank.js` memanggil `get_my_league_result` dan menampilkan modal berisi peringkat, XP, hasil naik/tetap/turun, perubahan tier, dan hadiah koin. Judul modal menjadi pemberitahuan sekali lihat **"Naik ke …"** / **"Turun ke …"** / **"Tetap di …"**. Menutup modal (tombol **Mengerti**, klik backdrop, atau `Esc`) memanggil `mark_league_result_seen`, lalu menyegarkan saldo/riwayat ekonomi, peringkat, dan papan. Modal responsif hingga lebar 360px dan tidak tampil untuk tamu.
- Tamu dan mode tanpa `.rpc` tetap tidak pernah memanggil RPC liga; seluruh alur belajar offline tetap berjalan.

### Checklist verifikasi manual (Liga Mingguan)

1. **SQL project uji**: jalankan `schema.sql` → `progress.sql` → `ranked-xp.sql` → `economy.sql` → `league.sql`, lalu jalankan `supabase/league.test.sql` di SQL Editor project uji terpisah. Tes berjalan dalam satu transaksi, mencetak laporan PASS/FAIL, dan diakhiri `ROLLBACK`; fixture uji tidak tertinggal. Jangan menjalankan ulang `ranked-xp.sql`/`economy.sql` setelah `league.sql`.
2. **Aktivasi**: pengguna lama dengan XP seumur hidup tertentu memiliki tier awal sama dengan tier Tahap 4; pengguna yang mendaftar setelah `league.sql` mendapat Perunggu. Menjalankan ulang `league.sql` tidak mengubah tier/jangkar aktivasi.
3. **Aturan N**: verifikasi hasil naik/turun untuk N = 0, 1, 2, 3, 4, 5, 6, 7, 10, 30, 31 (termasuk batas `min(3, floor(N/2))`, Berlian tidak naik, Perunggu tidak turun, XP < 100 tidak masuk, tanpa username tidak masuk, peserta bawah 100 tidak berubah tier).
4. **Hadiah**: papan ≥ 4 peserta memberi 100/60/40 koin sekali untuk peringkat 1–3 dengan `alasan = 'league_reward'` dan `ref_key = 'league_reward:YYYY-MM-DD'`; papan < 4 peserta tidak memberi hadiah; pemanggilan berulang/bersamaan tidak memproses minggu atau memberi hadiah dua kali.
5. **Pergantian minggu**: dengan fixture waktu, minggu terlewat diproses berurutan dan tiap minggu `processed_at` terisi sekali; panggilan `get_my_league_result` mengembalikan hasil terbaru; `mark_league_result_seen` membuat panggilan berikutnya `ada=false`.
6. **Keamanan**: dari Console browser sebagai pengguna login, `select` ke tabel liga hanya mengembalikan baris sendiri; `insert/update/delete` ke tabel liga ditolak; memanggil helper internal seperti `league_process_week`/`league_sync`/`league_ensure_entries` ditolak; `anon` tidak punya akses.
7. **UI**: papan menampilkan zona naik/turun dan pesan bertahan tanpa panah, kartu peringkat menampilkan status peserta/non-peserta, modal hasil muncul sekali setelah minggu diproses dengan judul **Naik ke …**/**Turun ke …**, menutup modal menandai sudah dilihat, dan tidak muncul lagi setelah reload. Uji lebar 360px dan mode tamu tanpa error/RPC.
8. **Regresi**: semua tes Tahap 1–5 lama tetap lulus (kuis, streak, sinkronisasi, reset, ekonomi, leaderboard); XP Level tamu/offline tidak berubah.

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
├── rank.js                   # XP Peringkat & Liga Mingguan: papan peringkat, zona, hasil sekali lihat, klaim kuis/materi
├── themes.js                 # Runtime tema suasana: terapkan cache/server, partikel, pratinjau 10 detik, bunyi tema
├── themes.css                # Gaya lima tema suasana + penyesuaian komponen liga/ekonomi
├── avatar.js                 # Komponen avatar bersama: preset, frame SVG buatan sendiri, foto Google aman
├── economy.js                # Ekonomi: koin topbar, Toko Koin, Inventaris, Streak Freeze, riwayat, hook tema
├── config.js                 # DIHASILKAN scripts/generate-config.js (gitignored)
├── .env.example              # Contoh isi SUPABASE_URL & SUPABASE_ANON_KEY
├── .gitignore / .vercelignore
├── scripts/
│   ├── generate-config.js    # Membaca env/.env → menulis config.js (tanpa dependency)
│   └── test-sync-core.js     # Tes Node untuk aturan merge/normalisasi sync-core.js
├── supabase/
│   ├── schema.sql            # Tabel public.profiles (termasuk show_google_avatar), constraint, RLS policy, komentar
│   ├── progress.sql          # Tabel public.user_progress, trigger, RLS, hak akses
│   ├── ranked-xp.sql         # Tabel quiz_sessions/xp_events, tier, RPC XP Peringkat & leaderboard
│   ├── economy.sql           # 5 tabel ekonomi, seed 16 item, RLS, RPC koin/toko/freeze, pembaruan XP & leaderboard
│   ├── league.sql            # 6 tabel liga, RLS, pemroses minggu, RPC liga & hasil sekali lihat (jalankan terakhir)
│   ├── league.test.sql       # Tes SQL transaksional liga (ROLLBACK) untuk project uji terpisah
│   └── themes-activate.sql   # Aktivasi seed tema (aktif = true) setelah lolos pratinjau; aman setelah league.sql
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
<script defer src="avatar.js"></script>
<script defer src="auth.js"></script>
<script defer src="rank.js"></script>
<script defer src="themes.js"></script>
<script defer src="economy.js"></script>
```

`data/core.js` mendefinisikan objek `materiDatabase` dan `questionsDatabase` yang kosong, metadata bab, data kana, serta kamus `furiganaReadings`. File di `data/materi/` dan `data/soal/` menambahkan entri ke objek tersebut, lalu `app.js` memakai semuanya. `sync-core.js` adalah modul fungsi murni yang dipakai bersama oleh `app.js`, `sync.js`, dan tes Node. `sync.js` dipasang setelah `app.js` (memakai helper `LEVEL_CONFIG`, `getSettings`, `renderMain`, dsb.) dan sebelum `auth.js` (memanggil `window.NihongoSync.handleAuthSession`). `config.js` (dihasilkan dari env) mengisi `window.NIHONGO_CONFIG`; `avatar.js` dimuat sebelum `auth.js` karena mendefinisikan `window.NihongoAvatar` yang dipakai `auth.js`, `rank.js`, dan `economy.js`. `auth.js` dimuat setelah `app.js` karena memakai helper global seperti `byId`, `storageRead`, `getStreakView`, `LEVEL_CONFIG`, `openModal`, dan `showToast`. `rank.js` dimuat setelah `auth.js` karena membaca `authState` dan memakai helper `showScreen`, `byId`, `showToast`, `getAuthAvatar`, serta `handleExpiredAuthSession`; `themes.js` dimuat setelah `rank.js` dan sebelum `economy.js` karena mengekspos `window.NihongoThemes` serta membungkus `playSfx` untuk bunyi tema, lalu `economy.js` memuat terakhir setelah `themes.js` karena memakai helper global, `NihongoAvatar`, `NihongoThemes`, dan `NihongoAuth.refreshAvatars`, serta dipanggil oleh hook di `app.js`/`auth.js`/`rank.js`. Hook di `app.js`/`auth.js`/`rank.js`/`economy.js` dijaga dengan `typeof` sehingga aplikasi tetap berjalan bila modul belum tersedia. Script kecil di `<head>` menerapkan mode terang/gelap dan status furigana dari `localStorage` sebelum halaman digambar; tema suasana (`data-skin`) diterapkan setelahnya oleh `themes.js` memakai cache `nn_skin`, lalu disinkronkan dengan tema milik akun oleh `economy.js`.

---

## Alur Aplikasi

```text
Menu Utama
 ├─ Kartu kana harian (flip, N5 & N4)
 ├─ Ringkasan progres + level + Lanjutkan
 ├─ Tantangan Harian 25 soal (tema berganti tiap hari)
 ├─ Papan Peringkat → Minggu ini / Sepanjang waktu (khusus login untuk data)
 ├─ Toko Koin → katalog Streak Freeze / Frame / Tema, beli via konfirmasi (khusus login)
 ├─ Inventaris → pasang/lepas frame & tema yang dimiliki (khusus login)
 ├─ Buku Materi → Daftar Materi → Pembaca Materi → Kuis bab
 └─ Arcade Kuis → Pilih Kuis ─┬─ Kuis Tata Bahasa / Kana
                              ├─ Kuis Kanji (25 bab per level)
                              └─ Tantangan Harian
                                       └─ Arena Kuis → Layar Hasil
                                                       └─ Ulangi / Pilih kuis lain / Baca ulang
```

Perpindahan layar memakai class `.is-active` pada salah satu dari sepuluh elemen `.screen`; body menyimpan layar aktif di `data-screen`. Setiap layar baru menggulir halaman ke atas dan memfokuskan heading-nya. Saat berpindah layar, `showScreen()` memanggil hook `NihongoRank.onScreenChange(id)` (menyalakan/mematikan hitung mundur dan memuat data papan peringkat) dan `NihongoEconomy.onScreenChange(id)` (merender/memuat ulang Toko atau Inventaris).

Aksi UI memakai **event delegation** lewat atribut `data-action` (mis. `show-materi-menu`, `open-materi`, `start-quiz`, `answer`, `next-question`) atau `data-economy-action` untuk aksi Toko/Inventaris (`open-shop`, `buy`, `equip`, `unequip`, `retry-shop`). Tidak ada `onclick` inline di HTML.

---

## Panduan File

### index.html

Sepuluh layar utama:

| Layar | ID | Ditampilkan oleh |
|---|---|---|
| Menu utama | `main-menu-screen` | `init()`, `goHome()` |
| Daftar materi | `materi-menu-screen` | `showMateriMenu()` |
| Pembaca materi | `materi-content-screen` | `showMateri(key)` |
| Daftar kuis | `quiz-menu-screen` | `showQuizMenu()` |
| Daftar kuis kanji | `kanji-menu-screen` | `showKanjiMenu()` |
| Arena kuis | `quiz-screen` | `startQuiz(type, key)` |
| Hasil kuis | `result-screen` | `endQuiz()` |
| Papan peringkat | `leaderboard-screen` | `NihongoRank.open()` (menu Navigasi **Papan peringkat** / hero) |
| Toko Koin | `shop-screen` | `NihongoEconomy.openShop()` (topbar saldo koin / menu Navigasi **Toko Koin**) |
| Inventaris | `inventory-screen` | `NihongoEconomy.openInventory()` (menu Navigasi **Inventaris**) |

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
| `my-rank-card`, `profile-rank`, `league-result-root`, `league-result-body`, `league-result-close` | Kartu Peringkatmu dengan status/zona liga, ringkasan tier liga di panel profil, dan modal hasil liga sekali lihat (tombol Mengerti) |
| `topbar-coin`, `topbar-coin-value` | Tombol saldo Koin di topbar (hanya tampil saat login; klik membuka Toko) |
| `shop-screen`, `shop-root`, `shop-balance` | Layar Toko Koin, wadah katalog/riwayat/status, dan saldo di header Toko |
| `inventory-screen`, `inventory-root` | Layar Inventaris dan wadah perlengkapan yang dimiliki |
| `modal-root`, `modal-title`, `modal-message`, `modal-confirm` | Modal konfirmasi kustom |
| `menu-toggle-btn`, `app-menu`, `app-menu-backdrop`, `menu-logout-group`, `menu-xp-level`, `menu-xp-value` | Tombol menu strip tiga, panel menu aplikasi (dropdown desktop / panel geser mobile), backdrop, grup logout, dan ringkasan XP Level di menu |
| `auth-login-btn`, `auth-login-label`, `auth-profile-btn`, `auth-profile-avatar`, `auth-profile-name` | Tombol login Google / tombol profil di menu bagian Akun |
| `auth-onboarding`, `onboarding-form`, `onboarding-username`, `onboarding-avatars` | Layar onboarding username + avatar |
| `profile-root`, `profile-username`, `profile-avatar`, `profile-stats` | Panel profil dan statistik |
| `profile-form`, `profile-username-input`, `profile-avatars`, `profile-show-google-avatar` | Form edit profil di panel profil, termasuk toggle foto Google |
| `toast-root` | Notifikasi ringkas |

Topbar menampilkan brand, tombol level, saldo Koin (`#topbar-coin`, hanya saat login), dan tombol menu; tombol level menampilkan level aktif dan mengganti seluruh isi aplikasi ke level lain. Tombol streak, tema, furigana, suara, reset, login/profil, papan peringkat, Toko Koin, Inventaris, serta navigasi berada di menu aplikasi. Semuanya memakai `data-action`; tombol toggle disinkronkan lewat `aria-pressed`, sedangkan tombol streak dan tombol menu memakai `aria-expanded`. Tombol menu memakai `aria-controls="app-menu"` dan label yang menyebut status offline/gagal sinkron.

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

- `.app-shell`, `.topbar`, `.brand`, `.icon-btn`, `.level-btn`, `.menu-toggle-btn`, `.app-menu`, `.app-menu-backdrop`, `.menu-group`, `.menu-item`, `.menu-setting`, `.menu-status-row`, `.streak-*` — kerangka, bilah atas, menu aplikasi, dan streak harian.
- `.home-hero`, `.daily-kana`, `.float-kana`, `.vertical-mark` — hero dan kartu kana.
- `.dashboard`, `.progress-card`, `.ring-*`, `.level-card`, `.continue-card` — ringkasan belajar.
- `.mode-grid`, `.mode-card` — dua pintu masuk utama.
- `.menu-toolbar`, `.search-wrap`, `.filter-tabs`, `.lesson-card`, `.badge` — menu materi/kuis.
- `.reader-*`, `.reader-layout`, `.layout-option`, `.materi-section`, `.content`, `.kana-table`, `.vocab-panel`, `.table-scroll` — pembaca materi dan mode tampilan.
- `.game-hud`, `.heart`, `.question-card`, `.option-btn`, `.explanation` — arena kuis.
- `.result-*`, `.confetti` — layar hasil.
- `.modal-*`, `.toast-*` — dialog dan notifikasi.
- `.auth-btn`, `.auth-profile-btn`, `.auth-modal-root`, `.auth-card`, `.auth-form`, `.auth-input`, `.auth-avatars`, `.auth-avatar-option`, `.auth-stats`, `.auth-error`, `.auth-loading` — login, onboarding, panel profil, dan avatar picker.
- `.leaderboard-*`, `.rank-countdown`, `.my-rank-*`, `.my-rank-league*`, `.tier-badge`, `.tier-legend`, `.rank-rules-card`, `.rank-state--*`, `.ranked-result`, `.profile-rank`, `.league-zone*`, `.leaderboard-row.is-zone-up/down`, `.league-result-*`, `.rank-spinner` - XP Peringkat, papan peringkat, lencana tier, zona naik/turun, dan modal hasil liga sekali lihat (termasuk varian mode gelap).
- `.topbar-coin`, `.topbar-coin-icon`, `.topbar-coin-value` — tombol saldo Koin di topbar.
- `.avatar`, `.avatar--sm/md/lg/fill`, `.avatar-disc`, `.avatar-emoji`, `.avatar-photo`, `.avatar-frame-svg`, `.is-photo-failed` — komponen avatar bersama (preset, foto Google, frame SVG) di semua ukuran.
- `.ranked-coin-gain`, `.streak-freeze-info`, `.streak-day.is-frozen` — `+N Koin` di hasil kuis dan informasi/tanda hari dilindungi Streak Freeze.
- `.economy-*`, `.shop-*`, `.coin-history*`, `.auth-toggle-field` — layar Toko Koin, kartu item, konfirmasi/busy state, riwayat koin, banner tamu, toggle foto Google.
- `.screen`, `.is-active` — kontrol tampilan layar.

Breakpoint: `980px` (layout papan peringkat menumpuk), `760px` (menu berubah dari dropdown menjadi panel geser kanan + backdrop, tombol auth dan baris menu memakai lebar penuh), `560px` (penyesuaian topbar/menu), `480px`, `360px`, plus `@media (prefers-reduced-motion: reduce)`.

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
| Navigasi | `showScreen`, `goHome`, `showMateriMenu`, `showQuizMenu`, `showKanjiMenu` (juga memanggil hook `NihongoRank.onScreenChange` dan `NihongoEconomy.onScreenChange`) |
| Modal & notifikasi | `openModal`, `closeModal`, `confirmModal`, `secondaryModal`, `showToast`, `launchConfetti` |
| Menu utama | `getDailyKana`, `renderDailyKana`, `renderMainProgress`, `renderLevelCard`, `renderContinueCard`, `renderDailyChallenge`, `renderMain` |
| Menu materi/kuis | `renderMateriMenu/List`, `renderQuizMenu/List`, `renderKanjiMenu/List`, `setMenuRange`, `handleSearchInput`, `clearSearch` |
| Pembaca | `normalizeMateriContent`, `buildMateriSections`, `classifyMateriSection`, `buildReaderToc`, `showMateri`, `prevMateri`, `nextMateri`, `updateReadingProgress`, `updateReaderCta` |
| Furigana | `createFuriganaFragment`, `createDictionaryFragment`, `furiganizeTextNode`, `applyFurigana`, `applyFuriganaToMateri`, `syncFuriganaButtons`, `toggleFurigana`, `harvestFuriganaReadings` |
| Mode tampilan | `isMateriSectionVisible`, `syncReaderToc`, `syncMateriLayoutButtons`, `applyMateriLayout`, `setMateriLayout` |
| Ekstraksi kanji | `getKanjiByChapter`, `getKanjiPool`, `createKanjiQuestion`, `buildKanjiQuestions` |
| Kuis | `startQuiz`, `buildKanaQuestions`, `showQuestion`, `checkAnswer`, `nextQuestion`, `endQuiz`, `retryQuiz`, `requestExitQuiz` |
| Tantangan harian | `getDailyTheme`, `getLocalDailyChallenge`, `getDailyRecord`, `getDailyXp`, `updateDailyRecord`, `buildGrammarDailyPool`, `buildKanjiQuestionSet`, `buildDailyQuestions` |
| Streak harian | `getLocalDateString`, `getYesterdayKey`, `getStreakData`, `saveStreakData`, `getStreakView`, `recordStreakXp`, `registerActiveDay`, `completeStreakDay`, `normalizeStreakDayList`, `streakDateKeyUtc`, `streakDaysBetween`, `renderStreak`, `renderStreakPanel`, `toggleStreakPanel`, `closeStreakPanel`, `showStreakPopup` |
| Pengaturan | `syncTheme`, `toggleTheme`, `syncSoundButtons`, `toggleSound` |
| Menu aplikasi | `isAppMenuOpen`, `syncMenuToggleLabel`, `renderMenuStatus`, `getAppMenuFocusable`, `trapAppMenuFocus`, `openAppMenu`, `closeAppMenu`, `toggleAppMenu`, `setMenuSyncAlert` |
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
- `registerActiveDay()` bersifat async dan menangani **Streak Freeze**: bila pengguna login, tepat 1 hari terlewat (selisih tanggal UTC 2 hari), dan `NihongoEconomy.useStreakFreeze(kemarin)` berhasil, streak dilanjutkan lewat `completeStreakDay({ freezeDate })`, `frozenDays` (union, maks. 60) disimpan dan disinkronkan, lalu toast **"Streak Freeze menyelamatkan apimu!"** muncul. Bila freeze habis/gagal/offline atau 2+ hari terlewat, streak diputus seperti biasa dengan pesan ramah; tamu dan offline tidak memanggil RPC. Flag `streakFreezePending` mencegah pemanggilan ganda.
- Integrasi Tahap 4 bersifat hook opsional: `showScreen()` → `NihongoRank.onScreenChange(id)`, `startQuiz()` → `onQuizStart(...)` setelah state kuis direset, `endQuiz()` → `onQuizEnd(...)` tepat setelah `showScreen("result-screen")`, dan `showMateri()` → `onMaterialRead({ level, bab })` hanya bila `!wasRead` dan bukan kana. Bila `rank.js` belum dimuat, hook dilewati tanpa error. XP Level tidak diubah oleh integrasi ini.
- `saveSettings()`, `markMateriRead()`, `saveBestScore()`, `registerActiveDay()`, `updateDailyRecord()`, dan `resetProgressData()` memperbarui penanda waktu sinkron (`settingsAt`, `lastMateriAt`, `resetAt`, `streakResetAt`) lalu memanggil `window.NihongoSync` (`noteSettingsChanged`, `noteProgressChanged`, `onLevelReset`) bila modul sinkron sudah dimuat.
- `requestReset()` menampilkan dialog berbeda untuk tamu dan pengguna login: tamu cukup reset perangkat level aktif, sedangkan pengguna login hanya mendapat tombol **Reset di perangkat ini DAN di cloud** + **Batal** karena reset cloud akan disinkronkan. Teks konfirmasi menyatakan bahwa **Koin, inventaris, dan perlengkapan (frame, tema, Streak Freeze) tetap aman**; reset hanya menghapus materi/skor/harian/streak level aktif dan tidak menyentuh data ekonomi (`nn_economy_v1:<userId>` maupun tabel server).
- `Esc` saat kuis aktif membuka modal konfirmasi keluar; `Esc` saat panel streak terbuka menutup panel tersebut lebih dulu, dan `Esc` berikutnya menutup menu aplikasi sambil mengembalikan fokus ke `#menu-toggle-btn`.
- Menu aplikasi: aksi di dalam menu yang bukan toggle pengaturan/streak menutup menu sebelum aksi dijalankan; `showScreen()` juga menutup menu sehingga perpindahan halaman selalu menutupnya. Saat menu terbuka, `Tab`/`Shift+Tab` dijebak di dalam menu, klik di luar/backdrop menutup menu, dan fokus awal dipindahkan ke panel menu. `renderMenuStatus()` memperbarui ringkasan XP Level di menu.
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
| Profil | Panel menampilkan avatar (preset/foto Google + frame terpasang), `@username`, dan statistik lokal; form inline untuk `update` username/avatar dan toggle **Tampilkan foto Google sebagai avatar** (`show_google_avatar`); tombol **Keluar** membuka dialog konfirmasi |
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

- Semua query `profiles` memakai daftar kolom eksplisit `id, username, avatar_id, show_google_avatar`. `email`, `user_metadata.full_name`, dan `user_metadata.avatar_url` tidak pernah dibaca atau ditampilkan. URL foto Google untuk ditampilkan hanya berasal dari RPC server (validasi provider `google` di `auth.identities` dan awalan `https://lh3.googleusercontent.com/`).
- Ketersediaan username dicek dengan `select("id").eq("username", username).maybeSingle()`; jika baris ditemukan dan `id` bukan milik sendiri, username dianggap terpakai.
- Submit tetap mengandalkan unique constraint di database; error balapan (dua pengguna menyimpan bersamaan) ditangani lewat `23505`.
- `id` selalu diambil dari `auth.uid()` sesi, bukan input pengguna.
- `resetAuthSessionState()` dan `handleAuthStateChange()` memberi tahu `NihongoSync.handleAuthSignedOut()` / `handleAuthSession(user)` agar timer dan sesi sinkron dihentikan atau dimulai sesuai status login. `resetAuthSessionState()` juga memanggil hook `NihongoRank.onAuthSignedOut()` dan `NihongoEconomy.onAuthSignedOut()`; `handleAuthStateChange()` memanggil `NihongoEconomy.onAuthChanged(user)`; setelah profil tersimpan memanggil `NihongoEconomy.onProfileUpdated()`; `renderAuthProfile()` memanggil `onProfileRender()`; dan `loadAuthProfile()` yang berhasil memanggil `onProfileLoaded()`. Hook ini opsional dan tidak mengubah alur login/profil Tahap 3.
- Avatar di tombol profil/menu (`#auth-profile-avatar`), avatar onboarding, dan avatar panel profil (`#profile-avatar`) dirender lewat komponen bersama `NihongoAvatar.render` (preset, frame terpasang dari ekonomi, foto Google bila `show_google_avatar` aktif, fallback emoji bila foto gagal). `window.NihongoAuth.refreshAvatars()` menyalin ulang opsi dari `NihongoEconomy.getSelfAvatarExtras()`.
- `renderAuthArea()` menampilkan/menyembunyikan grup tombol **Keluar** di paling bawah menu (`#menu-logout-group`) mengikuti status login. `focusAuthTrigger()` memfokuskan tombol login/profil di dalam menu bila menu terbuka; bila menu tertutup, fokus diarahkan ke `#menu-toggle-btn`.

### rank.js

Modul mandiri untuk seluruh fitur XP Peringkat (Tahap 4) dan Liga Mingguan (Tahap 5) yang dimuat setelah `auth.js`. Tidak pernah memanggil RPC saat tamu atau saat `authState.client.rpc` tidak tersedia, sehingga mode tamu, offline, dan pengujian mock tetap bebas error.

- **State & API**: `window.NihongoRank` mengekspos `open`, `onScreenChange`, `onQuizStart`, `onQuizEnd`, `onMaterialRead`, `onProfileLoaded`, `onProfileRender`, `onAuthSignedOut`. Semua hasil RPC dinormalisasi (array/scalar/objek) dan dijaga nomor urut (`seq`) agar respons lama tidak menimpa tampilan baru.
- **Klaim kuis**: `onQuizStart` menyimpan sesi aktif (source, ref, level, total, promise `start_quiz_session`) untuk grammar/kanji/daily; kana ditandai non-peringkat. Bila `start_quiz_session` gagal, kuis tetap berjalan dan pesan ramah ditampilkan; `onQuizEnd` menunggu promise start, memanggil `award_quiz_xp` (hanya untuk attempt yang masih aktif), lalu menampilkan XP Peringkat dari respons server. Hasil kuis menampilkan `<span class="ranked-coin-gain">+N Koin</span>` **berdampingan** dengan `+N XP Peringkat` hanya bila `koin_diberikan > 0`, dan memperbarui saldo topbar lewat `NihongoEconomy.setBalanceFromServer(koin_diberikan, saldo_koin)`. Klaim ulang, batas harian, terlalu cepat, sesi kedaluwarsa, rate limit, fitur belum tersedia, dan gangguan jaringan dipetakan ke pesan masing-masing; setelah XP > 0 papan peringkat diinvalidasi dan `get_my_rank` dimuat ulang.
- **Klaim materi**: `onMaterialRead` hanya dipanggil untuk bab baru (bukan kana) dan pengguna login dengan `.rpc`; menampilkan toast hasil klaim (`15 XP`, sudah diklaim, batas 10 materi/hari, batas 1.500/hari) dengan throttle pesan offline. Bila `koin_diberikan > 0`, toast menambahkan `Kamu juga mendapat +N Koin.` dan saldo topbar diperbarui.
- **Papan peringkat**: state tab `weekly`/`alltime`, cache per tab, hitung mundur ke Senin 00.00 WIB (`getNextWeekReset`), rollover minggu otomatis, render top 50, sorotan baris sendiri berdasarkan username profil (case-insensitive), kartu **Peringkatmu** dari `get_my_rank`, error/retry, empty state, dan ajakan login untuk tamu. Baris memakai komponen avatar bersama (`NihongoAvatar.render`) dengan `frame_item_id` dan `avatar_url`; `normalizeLeaderboardRows` tetap kompatibel dengan baris lama tanpa kolom opsional. Tab mingguan menampilkan lencana zona (`naik`/`turun` dengan panah+warna+teks, atau pesan bertahan tanpa panah) dan empty state khusus peserta liga; `normalizeMyRank` memetakan field liga baru.
- **Liga & hasil sekali lihat**: fungsi `maybeCheckLeagueResult` memanggil `get_my_league_result` saat papan/profil dibuka, saat aplikasi dimuat, dan saat minggu berganti (dengan `force` agar hasil minggu baru tidak terlewat bila aplikasi tetap terbuka). Modal `#league-result-root` menampilkan peringkat, XP, hasil naik/tetap/turun, perubahan tier, dan hadiah koin; judul berfungsi sebagai pemberitahuan **"Naik ke …"**/**"Turun ke …"**/**"Tetap di …"**. Menutup modal memanggil `mark_league_result_seen`, lalu `NihongoEconomy.refresh()`, `requestMyRank()`, dan memuat ulang papan. `resetLeagueResultState` dipanggil saat logout. Tier, lencana, dan status zona hanya berasal dari server; cache/popup tier Tahap 4 sudah dihapus.
- **Profil**: `#profile-rank` menampilkan lencana tier status liga, total XP Peringkat sepanjang waktu, dan peringkat sepanjang waktu, atau pesan netral bila RPC belum tersedia. Tidak menampilkan email/nama asli dan tidak lagi menampilkan teks sisa XP menuju tier berikutnya.

### avatar.js dan economy.js

**`avatar.js`** — modul IIFE yang mengekspos `window.NihongoAvatar`:

- `FRAME_IDS`, `frameLabel`, `isFrame`, `isSafePhotoUrl`, `getPreset`, dan `render({ avatarId, frameId, photoUrl, showGoogleAvatar, size, className })`.
- 10 frame SVG buatan sendiri (tanpa teks) dirender sebagai lapisan `.avatar-frame-svg` di sekeliling `.avatar-disc` (78% ukuran avatar) sehingga wajah/emoji tetap jelas pada ukuran kecil; 16 preset avatar emoji bawaan.
- `isSafePhotoUrl` hanya menerima URL `https://lh3.googleusercontent.com/...`; foto dirender sebagai `<img class="avatar-photo" referrerpolicy="no-referrer" loading="lazy" decoding="async">`. Listener `error` fase capture menandai `.avatar.is-photo-failed` sehingga foto disembunyikan dan emoji preset tampil.
- Ukuran `sm`, `md`, `lg`, `fill`; dipakai oleh menu/topbar, panel profil, papan peringkat, kartu Toko, dan Inventaris.

**`economy.js`** — modul IIFE `window.NihongoEconomy`:

- **Katalog lokal** `CATALOG` berisi 16 item (semua tema `aktif: false`) sebagai fallback pratinjau tamu dan saat RPC belum tersedia; saat login, data server (`get_my_shop`) menggantikan status/harga aktif.
- **API**: `openShop`, `openInventory`, `onScreenChange`, `onAuthChanged`, `onAuthSignedOut`, `onProfileUpdated`, `setBalanceFromServer`, `setFreezeCount`, `getFreezeCount`, `getSelfAvatarExtras`, `canUseStreakFreeze`, `useStreakFreeze`, `refresh`, `_state`.
- **Layar**: `#shop-root` (saldo, banner tamu, katalog per kategori, status/aksi item, riwayat 10 transaksi terakhir) dan `#inventory-root` (ringkasan perlengkapan + item dimiliki dengan tombol Pasang/Lepas). Event delegasi `[data-economy-action]`: `open-shop`, `buy`, `equip`, `unequip`, `retry-shop`. Setiap kartu tema juga merender tombol `[data-theme-preview]` **Coba 10 detik** (klik ditangani `themes.js`).
- **Integrasi tema**: `updateTopbarCoin()` memanggil `window.NihongoThemes.apply(user ? currentData()?.tema_item_id : null)` (dijaga `typeof` dan `try/catch`) sehingga tema terpasang dari server langsung diterapkan, sementara tamu/keluar akun melepas tema. `currentData()` yang mengembalikan `null`/belum dimuat tidak menghapus cache tema sebelum data server tiba.
- **Alur beli**: tombol Beli → modal konfirmasi (nama, harga, saldo, kepemilikan) → `buy_item`; saat proses berjalan tombol nonaktif (`state.busy`); sukses memperbarui saldo topbar, kartu, dan riwayat; semua alasan gagal server (`item_tidak_ditemukan`, `item_tidak_aktif`, `sudah_dimiliki`, `batas_kepemilikan`, `koin_kurang`) dan error jaringan diterjemahkan menjadi pesan bahasa Indonesia yang ramah.
- **Cache tampilan**: `nn_economy_v1:<userId>` menyimpan salinan tampilan terakhir (saldo, item, riwayat, perlengkapan) per pengguna. Key ini hanya cache, tidak masuk `user_progress`, tidak pernah dipakai tamu, dan tidak dihapus oleh reset progres. Tamu tidak pernah memanggil RPC (hanya pengguna login dengan `client.rpc`) dan tidak melihat tombol beli/pasang.
- **Streak Freeze**: `useStreakFreeze(dateKey)` memanggil `use_streak_freeze` hanya untuk pengguna login dengan `client.rpc`, mengembalikan `{ ok, baruDipakai, sudahDilindungi, freezeDate, jumlahFreeze }` atau `{ ok: false, reason, jumlahFreeze }`; `setFreezeCount` juga menyinkronkan item `streak_freeze` di katalog dan memicu `renderStreak()` agar jumlah freeze di panel streak langsung terbarui.

### themes.js, themes.css, dan supabase/themes-activate.sql

**`themes.js`** - modul IIFE kecil (dimuat setelah `rank.js`, sebelum `economy.js`) yang mengekspos `window.NihongoThemes = { apply, preview }`:

- `THEMES` memetakan lima ID item tema ke `{ skin, night, notes, wave, particles, length/rise }`; konfigurasi visualnya ada di `themes.css`.
- `apply(id)`: `undefined` berarti data akun belum dimuat (biarkan tema saat ini); `null`/ID tak dikenal melepas tema. ID valid menyimpan cache `nn_skin` (dalam `try/catch`) dan menerapkan `data-skin` + partikel `.skin-fx` bila tidak sedang pratinjau.
- `preview(id)`: menampilkan tema sementara, memainkan bunyi khas (bila suara aktif), menampilkan toast "Pratinjau tema selama 10 detik.", lalu mengembalikan tema terpasang setelah 10 detik. Tidak menulis `nn_skin` dan tidak memanggil RPC.
- `decorate()` membuat ulang lapisan partikel `.skin-fx` (`aria-hidden`); `MutationObserver` pada `data-theme` menjaga skin malam tetap gelap dan memulihkan preferensi terang/gelap saat tema dilepas.
- `playSfx` dibungkus: `correct`/`win` memakai bunyi tema aktif bila ada dan suara aktif; efek lain diteruskan ke implementasi asli `app.js`.

**`themes.css`** - dimuat setelah `style.css`: variabel warna tiap `data-skin` (termasuk varian `[data-theme="dark"]` untuk Sakura/Washitsu), bentuk kartu/tombol/stamp/menu/topbar khas tema, animasi partikel (kelopak, debu kapur, daun bambu, kembang api, ikan/gelembung), aturan `prefers-reduced-motion`, serta blok **Penyesuaian komponen Tahap 4-5** untuk kartu liga (`leaderboard-row`, `my-rank-card`, `rank-rules-card`, `rank-countdown`) dan `shop-card` agar tetap terbaca di semua skin. Font `Zen Kurenaido` dimuat dari Google Fonts di `index.html` untuk skin Gakkou.

**`supabase/themes-activate.sql`** - satu perintah idempoten `update public.shop_items set aktif = true where kategori = 'tema';` (aman dijalankan setelah `league.sql`, tidak menyentuh tabel/fungsi liga). Jalankan setelah tema lolos pratinjau; ulangi bila `economy.sql` dijalankan ulang karena seed mengembalikan tema ke `aktif = false`.

### sync-core.js dan sync.js

**`sync-core.js`** — modul fungsi murni tanpa DOM/localStorage/jaringan, diekspor sebagai `NihongoSyncCore` (global browser) dan `module.exports` (Node):

- `normalizeTimestamp`, `normalizeSettings`, `normalizeDailyCompact`, `normalizeDailyChallenge`, `normalizeProgressData` menormalkan dan memvalidasi snapshot JSON berversi.
- `migrateLegacyDailyChallenge(legacyRecord, totalXp)` memigrasikan data tantangan harian lama ke riwayat ringkas (`{ history, legacyXp }`).
- `mergeProgressData(localRaw, cloudRaw)` menjalankan seluruh aturan merge per level/streak/pengaturan; `mergeLevel` menangani union materi, skor terbaik, riwayat harian, `lastMateriAt`, dan `resetAt` terbaru; `mergeStreak` menangani `lastActiveDate` terbaru, nilai lebih tinggi, `activeDays` 60 hari terakhir, `frozenDays` (union, 60 hari terakhir) saat `resetAt` sama, dan `resetAt`.
- `normalizeProgressData` menormalkan `streak.frozenDays` lewat `normalizeDateList` (tanggal valid `YYYY-MM-DD`, unik, urut, dipangkas); snapshot tanpa `frozenDays` tetap kompatibel (dianggap `[]`).
- `buildLocalDailyRecord`, `getDailyThemeId`, `getDailyXpTotal`, `getDailyPercent` dipakai `app.js` dan `sync.js` agar format lokal dan cloud selalu konsisten.
- Tes Node: `node scripts/test-sync-core.js` (12 kasus merge/normalisasi/migrasi).

**`sync.js`** — modul sinkronisasi runtime yang dipasang sebagai `window.NihongoSync`:

- Mode tamu: seluruh fungsi no-op saat tidak ada sesi; tidak ada panggilan Supabase, indikator status disembunyikan.
- Snapshot lokal dibaca/ditulis lewat `readLocalSnapshot`/`writeLocalSnapshot` dengan mempertahankan key `localStorage` yang sudah ada; cloud disimpan pada `public.user_progress` (`user_id`, `data`, `updated_at`).
- Sinkronisasi awal saat login memuat baris cloud (SELECT `data, updated_at`), menggabungkan dengan data lokal, menulis hasil merge ke lokal, lalu upload bila berbeda. Belum ada baris → INSERT; balapan duplikat `23505` → fetch → merge → update.
- Perubahan lokal memicu debounce 3 detik; flush juga dipanggil saat `visibilitychange` (hidden) dan `pagehide`.
- Simpan memakai UPDATE optimistis `.eq("user_id", userId).eq("updated_at", state.baseUpdatedAt).select("updated_at").maybeSingle()`. Jika 0 baris, ambil cloud, merge ulang, tulis lokal, lalu ulangi maksimal 3 kali.
- Error jaringan/offline: status **Offline** atau **Gagal menyimpan (akan dicoba lagi)**, data lokal tidak diubah, retry backoff 4 detik berlipat hingga 60 detik dan dipercepat saat event `online`. Error sesi kedaluwarsa (kode `PGRST301`/401) memanggil `handleExpiredAuthSession()` dan berhenti ke mode tamu. `renderSyncStatus()` memanggil `setMenuSyncAlert(alert, status)` sehingga kegagalan/offline menyalakan titik kecil di tombol menu dan memperbarui label aksesibilitasnya.
- Perangkat bersama memakai `nn_last_user_id`: pengguna berbeda + data lokal berisi memunculkan modal terkunci; pengguna tamu sebelumnya diizinkan merge otomatis.
- API publik: `noteProgressChanged`, `noteSettingsChanged`, `onLevelReset`, `handleAuthSession`, `handleAuthSignedOut`, `flushForLogout`, `getStatus`, plus `_readLocalSnapshot`/`_writeLocalSnapshot` untuk pengujian.
- `readLocalSnapshot`/`writeLocalSnapshot` ikut membawa `streak.frozenDays`; `refreshUiAfterSnapshot` dan `refreshLocalUiOnly` memanggil `renderStreak()` agar panel streak (termasuk jumlah freeze dan hari dilindungi) ikut segar setelah merge.

### supabase/schema.sql, supabase/progress.sql, supabase/ranked-xp.sql, supabase/economy.sql, supabase/league.sql, supabase/themes-activate.sql, dan scripts/generate-config.js

**`supabase/schema.sql`** — dijalankan sekali di SQL Editor Supabase (idempoten):

- Tabel `public.profiles`: `id uuid primary key references auth.users(id) on delete cascade`, `username text not null unique` dengan check `^[a-z0-9_]{3,20}$`, `avatar_id text not null default 'default'`, `show_google_avatar boolean not null default false`, `created_at timestamptz not null default now()`. Untuk database lama, `alter table public.profiles add column if not exists show_google_avatar boolean not null default false;` ditambahkan.
- `enable row level security`, `revoke all ... from public, anon, authenticated`, lalu grant kolom spesifik ke `authenticated`: select `(id, username, avatar_id, show_google_avatar)`, insert `(id, username, avatar_id)`, update `(username, avatar_id, show_google_avatar)` — tidak ada grant delete.
- Policy: `profiles_select_authenticated` (select untuk authenticated, `using (true)`, hanya kolom yang di-grant yang terbaca), `profiles_insert_own` (`with check (auth.uid() = id)`), `profiles_update_own` (`using` dan `with check` `auth.uid() = id`). Tidak ada policy delete sehingga default-deny.
- Setiap tabel, kolom, dan policy diberi komentar `comment on ...` berbahasa Indonesia.

**`supabase/progress.sql`** — dijalankan setelah `schema.sql`, juga idempoten:

- Tabel `public.user_progress`: `user_id uuid primary key references auth.users(id) on delete cascade`, `data jsonb not null default '{}'::jsonb`, `updated_at timestamptz not null default now()`.
- Constraint `user_progress_data_size`: `check (octet_length(data::text) <= 500000)` (sekitar 500 KB; mencegah penyalahgunaan penyimpanan).
- Trigger `user_progress_set_updated_at` (`BEFORE UPDATE`) memanggil `public.set_user_progress_updated_at()` yang mengisi `new.updated_at = now()` dari server. Fungsi trigger di-revoke dari `public`, `anon`, dan `authenticated`.
- RLS aktif. `revoke all` dari `public, anon, authenticated`, lalu grant minimal hanya ke `authenticated`: SELECT (`user_id, data, updated_at`), INSERT (`user_id, data`), UPDATE (`data`). Tidak ada grant DELETE.
- Policy: `user_progress_select_own`, `user_progress_insert_own`, `user_progress_update_own` — semuanya `auth.uid() = user_id` (update memakai `using` dan `with check`). Tidak ada policy DELETE sehingga default-deny; `anon` tidak punya akses sama sekali.
- Semua tabel, kolom, fungsi, dan policy diberi komentar bahasa Indonesia.

**`supabase/ranked-xp.sql`** — dijalankan setelah `schema.sql` dan `progress.sql`, **sebelum** `economy.sql`, idempoten:

- Tabel `public.quiz_sessions` dan `public.xp_events` dengan constraint/check/index seperti dijelaskan pada bagian [XP Peringkat, Tier & Papan Peringkat (Tahap 4)](#xp-peringkat-tier--papan-peringkat-tahap-4).
- RLS aktif; hanya `SELECT` baris sendiri untuk `authenticated`; tidak ada grant/policy tulis; `anon` tanpa akses.
- `public.rank_tiers()` + helper internal `rank_tier_for_xp`, `ranked_xp_between`, `ranked_rank_between` (execute dicabut dari semua role client).
- Enam RPC publik `SECURITY DEFINER` (`set search_path = ''`, nama ter-skema penuh, menolak `auth.uid()` null): `start_quiz_session`, `award_quiz_xp`, `award_material_xp`, `get_weekly_leaderboard`, `get_alltime_leaderboard`, `get_my_rank`; `REVOKE EXECUTE` dari `public`/`anon`/`authenticated` lalu `GRANT EXECUTE` hanya ke `authenticated`. Bentuk RPC `award_*` dan leaderboard kemudian diperbarui oleh `economy.sql`; RPC leaderboard/peringkat kembali diperbarui oleh `league.sql` (dijalankan terakhir).
- Semua tabel, kolom, fungsi, dan index diberi komentar berbahasa Indonesia, termasuk peringatan keterbatasan anti-curang.

**`supabase/economy.sql`** — dijalankan setelah `schema.sql`, `progress.sql`, dan `ranked-xp.sql`, serta **sebelum** `league.sql`, idempoten (dengan urutan itu):

- Kolom `profiles.show_google_avatar` dan grant kolomnya (aman untuk database lama maupun baru).
- Lima tabel ekonomi (`shop_items`, `coin_ledger`, `inventory`, `user_equipment`, `streak_freeze_uses`) + seed 16 item; semua RLS aktif, `REVOKE ALL` dari `public`/`anon`/`authenticated`, `GRANT SELECT` hanya ke `authenticated`, policy SELECT minimal (lihat [Keamanan database](#keamanan-database-supabaseeconomysql)).
- Helper internal `coin_for_xp`, `coin_balance_for`, `ranked_google_avatar_url` dan RPC publik `get_my_coin_balance`, `get_my_shop`, `buy_item`, `equip_item`, `unequip_item`, `use_streak_freeze`; semua `SECURITY DEFINER` dengan `set search_path = ''`, nama tabel penuh berskema, menolak `auth.uid()` null (`42501`), advisory lock per pengguna, dan `GRANT EXECUTE` hanya ke `authenticated`.
- `CREATE OR REPLACE` untuk `award_quiz_xp` dan `award_material_xp` (menulis `coin_ledger` dalam transaksi yang sama dan mengembalikan `koin_diberikan` + `saldo_koin`); `DROP` lalu `CREATE` ulang `get_weekly_leaderboard`/`get_alltime_leaderboard` dengan kolom `frame_item_id` dan `avatar_url`.
- detail lengkap ada di [Ekonomi: Koin, Toko Perk & Streak Freeze (Tahap 5)](#ekonomi-koin-toko-perk--streak-freeze-tahap-5).

**`supabase/league.sql`** — dijalankan **terakhir** setelah `schema.sql`, `progress.sql`, `ranked-xp.sql`, dan `economy.sql`, idempoten hanya dalam urutan itu:

- Enam tabel liga (`league_state`, `league_profiles`, `league_weeks`, `league_entries`, `league_results`, `league_tier_history`), RLS aktif, `REVOKE ALL` dari `public`/`anon`/`authenticated`, `GRANT SELECT` hanya ke `authenticated` untuk empat tabel dengan policy baris sendiri; tanpa hak tulis client.
- Memperbarui `coin_ledger_alasan_check` untuk menambahkan `league_reward` tanpa mengubah perhitungan koin lain.
- Helper internal (konfigurasi, zona, peringkat, pemrosesan minggu, advisory lock), trigger profil baru, serta RPC `get_weekly_leaderboard`, `get_alltime_leaderboard`, `get_my_rank`, `get_my_league_result`, dan `mark_league_result_seen`; semua `SECURITY DEFINER` dengan `set search_path = ''` dan nama ter-skema penuh.
- Aktivasi menjangkar minggu berjalan dan menyemai tier pengguna lama dari tier Tahap 4; pengguna baru mulai Perunggu. Detail lengkap ada di [Liga Mingguan (Tahap 5)](#liga-mingguan-tahap-5).
- **`supabase/league.test.sql`** adalah suite tes SQL transaksional (fixture uji + laporan PASS/FAIL + `ROLLBACK`) yang dijalankan manual di project Supabase uji terpisah setelah kelima skrip di atas.

**`supabase/themes-activate.sql`** - aktivasi seed tema, bukan migrasi skema:

- Isinya `update public.shop_items set aktif = true where kategori = 'tema';` (idempoten, tanpa DDL, tanpa menyentuh RLS/grant/fungsi liga).
- Jalankan **setelah** kelima skrip skema dan setelah tema lolos pratinjau; aman dijalankan setelah `league.sql` karena hanya memperbarui baris `shop_items`. RPC `buy_item`/`equip_item` tetap memvalidasi `aktif = true`.
- Jika `economy.sql` dijalankan ulang, seed `on conflict (id) do update` mengembalikan `aktif = false` untuk semua tema; jalankan lagi `themes-activate.sql` sesudahnya (tanpa perlu mengulang `league.sql`).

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
- **Koin (Tahap 5, khusus login)**: `koin = floor(xp_diberikan / 10)` dari XP Peringkat yang benar-benar diberikan server pada transaksi yang sama (`coin_ledger` idempoten per `session:<id>`/`material:<level>:<bab>`); klaim ulang 0 koin, kuis kana 0 koin, tanpa bonus koin dari streak/milestone. Koin hanya dipakai di Toko (Streak Freeze, frame, tema); tidak ada item yang menambah XP atau mengubah hasil kuis. Detail di [Ekonomi: Koin, Toko Perk & Streak Freeze (Tahap 5)](#ekonomi-koin-toko-perk--streak-freeze-tahap-5).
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
| `nn_streak` | Streak harian global: `{ "current": 0, "longest": 0, "lastActiveDate": null, "activeDays": [], "frozenDays": [] }` (masing-masing array maks. 60 tanggal terakhir) |
| `nn_streak_xp` | Akumulator XP hari ini untuk aturan hari aktif: `{ "date": "YYYY-MM-DD", "xp": 0 }` (tidak disinkronkan) |
| `nn_economy_v1:<userId>` | Cache tampilan ekonomi per pengguna (saldo, item, riwayat, perlengkapan, jumlah freeze). **Bukan sumber kebenaran**, tidak pernah masuk `user_progress`, tidak dipakai tamu, dan **tidak dihapus** oleh reset progres maupun logout. Status liga dan penanda hasil liga sudah dilihat **tidak disimpan di localStorage** (seluruhnya di server). |

Perilaku:

- Membuka materi otomatis menandainya sudah dibaca dan memperbarui riwayat lanjutkan pada level tersebut, sekaligus mencatat `lastMateriAt`.
- Progres bab dihitung dari **25 bab per level**. Tabel kana (khusus N5) punya cap sendiri dan tetap memberi XP, tetapi tidak menambah hitungan bab.
- Data tantangan harian lama (`n5-daily-challenge-v2` / `n4-daily-challenge-v2` + total) dimigrasikan otomatis ke riwayat ringkas `...-history-v1` saat pertama kali dibaca, tanpa menghilangkan total XP lama (`legacyXp`).
- Reset progres hanya memproses level yang sedang aktif: materi dibaca, skor, riwayat lanjutkan, riwayat harian, dan total XP harian level itu, ditambah streak harian global (`nn_streak`, `nn_streak_xp`). Reset juga menulis `resetAt` level dan `streakResetAt` agar data cloud/perangkat lain yang lebih lama tidak menghidupkan kembali progres. **Pengaturan suara, tema, furigana, mode tampilan materi, level aktif, level lain, serta seluruh data ekonomi (koin, inventaris, frame/tema terpasang, Streak Freeze, cache `nn_economy_v1:<userId>`) tetap disimpan.** Teks konfirmasi reset menyebut bahwa koin, inventaris, dan perlengkapan tetap aman. Saat login, reset juga dikirim ke cloud untuk level aktif dan streak; saat tamu hanya berlaku lokal.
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
    "activeDays": ["2026-12-20"],
    "frozenDays": ["2026-12-19"]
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
- Snapshot ini bukan sumber kebenaran leaderboard; XP Peringkat, tier, dan papan peringkat dicatat terpisah di server melalui `supabase/ranked-xp.sql` (`quiz_sessions`/`xp_events`) dan tidak ikut direset, di-merge, atau dihapus oleh sinkronisasi progres Tahap 3. Demikian juga koin, inventaris, perlengkapan, dan pemakaian Streak Freeze dicatat di server lewat `supabase/economy.sql`; `nn_economy_v1:<userId>` hanyalah cache tampilan lokal dan tidak pernah masuk snapshot `user_progress`.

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

- **Aplikasi belajar statis + auth dan sinkronisasi opsional**: seluruh fitur belajar berjalan di browser tanpa login. Login Google, profil, dan sinkronisasi progres opsional memakai Supabase (Auth + tabel `profiles` dan `user_progress`); ekonomi koin memakai lima tabel tambahan di `supabase/economy.sql`; Liga Mingguan memakai enam tabel tambahan di `supabase/league.sql`. Tabel ekonomi dan liga hanya ditulis lewat RPC server. Tidak ada server aplikasi sendiri.
- **Progres lokal + cloud**: tamu menyimpan progres di `localStorage` perangkat. Setelah login, data dasar progres disinkronkan ke `public.user_progress` (maks. 500.000 byte) dengan merge per level, penjaga `updated_at`, retry offline, dan backoff. Data cloud ini bukan sumber kebenaran leaderboard; XP Peringkat dicatat terpisah di `public.xp_events` melalui RPC tervalidasi server (`supabase/ranked-xp.sql`), dan koin dicatat di `public.coin_ledger` melalui RPC `supabase/economy.sql`.
- **Anti-cheat XP Peringkat & koin**: server memvalidasi sesi, durasi minimum, rentang jawaban benar, idempotensi (`session:<id>`/`material:<level>:<bab>`/`purchase:<uuid>`), dan batas harian, tetapi **jumlah jawaban benar tetap berasal dari browser** sehingga sistem tidak kebal kecurangan. Koin selalu diturunkan dari XP Peringkat yang benar-benar diberikan server (tanpa bonus streak/milestone, tanpa item pengali XP, tanpa pembelian koin dengan uang asli). Papan peringkat hanya mengekspos username, avatar (preset/frame/foto Google aman), tier, dan total XP (tanpa email/`user_id`). Lihat [Keterbatasan anti-curang](#keterbatasan-anti-curang-wajib-diketahui).
- **Tidak disinkronkan**: level aktif (`nihongo-active-level`), akumulator `nn_streak_xp`, dan cache tampilan ekonomi `nn_economy_v1:<userId>` tetap perangkat. XP Peringkat, data ekonomi, status liga, dan status hasil liga sudah dilihat tidak disimpan di snapshot progres dan tidak memiliki antrean offline; sesi login memakai key `sb-*` milik supabase-js.
- **Verifikasi SQL live**: file `supabase/schema.sql`, `supabase/progress.sql`, `supabase/ranked-xp.sql`, `supabase/economy.sql`, dan `supabase/league.sql` perlu dijalankan manual di SQL Editor **dengan urutan tersebut** (`league.sql` terakhir; jangan menjalankan ulang `ranked-xp.sql`/`economy.sql` sesudahnya); repo tidak menyimpan `service_role` atau kredensial admin. Setelah tema lolos pratinjau, jalankan `supabase/themes-activate.sql` (aman setelah `league.sql`; jalankan lagi bila `economy.sql` diulang). `supabase/league.test.sql` dijalankan manual di project uji terpisah setelahnya dan berakhir dengan `ROLLBACK`. Checklist pengujian RLS/batas ukuran ada di [Setup Login Google & Supabase](#setup-login-google--supabase), checklist XP Peringkat/leaderboard ada di [XP Peringkat, Tier & Papan Peringkat (Tahap 4)](#xp-peringkat-tier--papan-peringkat-tahap-4), checklist ekonomi & tema ada di [Ekonomi: Koin, Toko Perk & Streak Freeze (Tahap 5)](#ekonomi-koin-toko-perk--streak-freeze-tahap-5) dan [Tema suasana (Tahap 5)](#tema-suasana-tahap-5), dan checklist liga ada di [Liga Mingguan (Tahap 5)](#liga-mingguan-tahap-5).
- **Tes**: aturan merge murni diuji dengan `node scripts/test-sync-core.js`; sintaks semua file JS diuji dengan `node --check`; pengujian browser (Playwright, termasuk audit ekonomi dan liga) dijalankan terpisah terhadap server lokal port 8123. Tes SQL `league.test.sql` memerlukan project Supabase uji karena tidak ada Postgres lokal di repo ini.
- **Tanpa bundler**: tidak ada npm, bundler, atau kompilasi. Supabase JS dimuat dari CDN, sedangkan `config.js` dihasilkan oleh skrip Node bawaan (`scripts/generate-config.js`) dari environment variable.
- **Furigana berbasis kamus**: teks Jepang tanpa bacaan dalam kurung memakai kamus `furiganaReadings`. Bila menambah kosakata/kanji baru, tambahkan bacaan yang sesuai agar cakupan ruby tetap penuh. Bacaan dalam kurung tetap diprioritaskan.
- **Font eksternal**: Google Fonts dimuat via CDN; fallback sistem dipakai bila offline.
- **Soal kana digenerate ulang** setiap sesi, sehingga huruf, urutan soal, dan posisi jawaban berubah.
- **Konten original**: materi dan soal adalah ringkasan serta latihan yang ditulis sendiri, bukan reproduksi teks buku.
- **Cakupan level**: N5 = Bab 1–25 (Minna no Nihongo I) dan N4 = Bab 26–50 (Minna no Nihongo II). Materi level lain di luar cakupan belum tersedia.
- **Keamanan konten**: materi dimasukkan via `innerHTML`; sumbernya string statis yang dikelola sendiri, bukan input pengguna.
- Aplikasi memakai JavaScript modern (arrow function, template literal, `const`/`let`) dan ditujukan untuk browser modern.
