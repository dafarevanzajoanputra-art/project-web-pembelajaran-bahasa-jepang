# Nihongo Notebook — Belajar N5

Aplikasi web statis untuk belajar bahasa Jepang level N5 dengan suasana **buku catatan washi + arcade kuis**. Isinya: tabel Hiragana/Katakana, ringkasan tata bahasa Bab 1–25, 250 soal pilihan ganda, sistem nyawa, combo, XP, dan cap belajar.

Dibuat dengan **HTML, CSS, dan JavaScript murni** — tanpa framework, backend, maupun proses build.

> Cakupan: Bab 1–25 mengikuti **Minna no Nihongo I edisi 2**. Buku Minna no Nihongo II dimulai dari Bab 26, sehingga belum termasuk. Seluruh materi ditulis ulang sebagai ringkasan belajar mandiri dan **bukan salinan buku**.

## Daftar Isi

- [Fitur](#fitur)
- [Menjalankan Aplikasi](#menjalankan-aplikasi)
- [Struktur Proyek](#struktur-proyek)
- [Alur Aplikasi](#alur-aplikasi)
- [Panduan File](#panduan-file)
  - [index.html](#indexhtml)
  - [style.css](#stylecss)
  - [databases.js](#databasesjs)
  - [File data per rentang bab](#file-data-per-rentang-bab)
  - [app.js](#appjs)
- [Aturan Kuis & Penilaian](#aturan-kuis--penilaian)
- [Penyimpanan Progres](#penyimpanan-progres)
- [Format Data](#format-data)
- [Cara Menambah Konten](#cara-menambah-konten)
- [Catatan Teknis & Keterbatasan](#catatan-teknis--keterbatasan)

---

## Fitur

### Buku materi

- Tabel Hiragana & Katakana lengkap (46 huruf masing-masing) beserta romaji.
- Ringkasan **25 bab**: kosakata kunci, pola kalimat, percakapan contoh, dan catatan.
- Menu materi dengan **pencarian** dan **filter rentang bab** (Semua, Kana, Bab 1–5, 6–10, 11–15, 16–20, 21–25).
- Setiap bab yang pernah dibuka otomatis mendapat cap merah **読**.
- Pembaca materi menampilkan:
  - daftar isi otomatis dari subjudul;
  - bar progres bacaan yang mengikuti scroll;
  - cap **読了** saat pertama kali dibuka;
  - tombol **Sebelumnya / Berikutnya**;
  - tombol **kembali ke daftar materi** yang jelas di bagian atas dan bawah halaman;
  - ajakan langsung untuk mengerjakan kuis bab tersebut.
- Konten lama dinormalisasi saat dirender: judul ganda dan emoji heading dibersihkan, inline style dilepas, tabel dibungkus agar bisa digulir di layar kecil.

### Arcade kuis

- **Kuis kana**: 10 soal acak dari 46 huruf; 3 pengecoh diambil dari romaji lain pada aksara yang sama.
- **Kuis tata bahasa**: 10 soal per bab, total **250 soal**, masing-masing dengan penjelasan.
- Empat pilihan jawaban dengan penanda A–D buatan UI (prefiks `A.` pada data dilepas).
- Umpan balik animasi: jawaban benar berkedip hijau, jawaban salah bergetar, jawaban benar selalu ditandai.
- Kotak penjelasan berisi status, jawaban benar, dan penjelasan.
- **3 nyawa**, **combo** jawaban benar beruntun, dan skor.
- **Keyboard**: `1`–`4` untuk memilih jawaban, `Enter` untuk lanjut, `Esc` untuk keluar.
- Dialog konfirmasi keluar memakai modal kustom, bukan `alert`/`confirm`.

### Hasil & progres

- Layar hasil dengan cap: **満点** (sempurna), **合格** (lulus ≥ 70%), **再挑戦** (nyawa habis), atau **復習** (perlu diulang).
- Skor berjalan (count-up), statistik benar/salah/combo, dan badge **Rekor baru**.
- Konfeti saat sempurna atau memecahkan rekor (kecuali pengguna memilih reduced motion).
- **XP & level** dihitung dari materi yang dibaca dan total jawaban benar terbaik.
- Menu utama menampilkan ring progres 25 bab, level, dan tombol **Lanjutkan** ke materi terakhir.
- **Kartu kana harian** yang bisa dibalik untuk melihat romaji.
- Pengaturan suara dan reset progres tersimpan di `localStorage`.

### Tampilan & aksesibilitas

- Tema kertas washi, tinta, merah vermillion, dan aksen serif Jepang (**Shippori Mincho B1** + **Zen Kaku Gothic New**).
- Bayangan keras bergaya arcade, cap hanko, dan animasi perpindahan layar.
- Efek suara dibuat dengan Web Audio API (osilator), tanpa file audio eksternal.
- Responsif hingga lebar ponsel; target sentuh besar dan navigasi menumpuk di layar sempit.
- Mendukung `prefers-reduced-motion`: animasi dan smooth scroll dinonaktifkan.
- Fokus keyboard terlihat, heading layar difokuskan saat navigasi, dan modal memakai `role="dialog"` + `aria-modal`.

---

## Menjalankan Aplikasi

Tidak diperlukan instalasi atau proses build.

**Cara 1 — Langsung buka file**

Buka `index.html` di browser modern (Chrome, Edge, Firefox, atau Safari).

**Cara 2 — Server lokal (opsional)**

```bash
cd projek_baru
python -m http.server 8000
```

Lalu buka `http://localhost:8000`.

> Google Fonts dimuat dari CDN. Tanpa koneksi internet, aplikasi tetap berjalan dengan font fallback sistem. `localStorage` bekerja baik pada `file://` maupun server lokal.

---

## Struktur Proyek

```text
projek_baru/
├── index.html           # Struktur layar, modal, toast, urutan script
├── style.css            # Tema, komponen, animasi, responsif
├── databases.js         # Data kana, Bab 1–5, metadata bab & kana
├── app.js               # Navigasi, render menu, materi, kuis, progres
├── README.md
└── data/
    ├── bab-06-10.js     # Materi & 10 soal per bab (Bab 6–10)
    ├── bab-11-15.js     # Materi & 10 soal per bab (Bab 11–15)
    ├── bab-16-20.js     # Materi & 10 soal per bab (Bab 16–20)
    └── bab-21-25.js     # Materi & 10 soal per bab (Bab 21–25)
```

Urutan pemuatan script di `index.html` penting:

```html
<script src="databases.js"></script>
<script src="data/bab-06-10.js"></script>
<script src="data/bab-11-15.js"></script>
<script src="data/bab-16-20.js"></script>
<script src="data/bab-21-25.js"></script>
<script src="app.js"></script>
```

`databases.js` mendefinisikan `materiDatabase`, `questionsDatabase`, `chapterInfo`, dan data kana. File di `data/` menambahkan entri ke objek global tersebut, lalu `app.js` memakai semuanya.

---

## Alur Aplikasi

```text
Menu Utama
 ├─ Kartu kana harian (flip)
 ├─ Ringkasan progres + level + Lanjutkan
 ├─ Buku Materi → Daftar Materi → Pembaca Materi → Kuis bab
 └─ Arcade Kuis → Pilih Kuis → Arena Kuis → Layar Hasil
                                      └─ Ulangi / Pilih kuis lain / Baca ulang
```

Perpindahan layar memakai class `.is-active` pada satu dari enam elemen `.screen`; body menyimpan layar aktif di `data-screen`. Setiap layar baru menggulir halaman ke atas dan memfokuskan heading-nya.

Aksi UI memakai **event delegation** lewat atribut `data-action` (mis. `show-materi-menu`, `open-materi`, `start-quiz`, `answer`, `next-question`). Tidak ada `onclick` inline di HTML.

---

## Panduan File

### index.html

Enam layar utama:

| Layar | ID | Ditampilkan oleh |
|---|---|---|
| Menu utama | `main-menu-screen` | `init()`, `goHome()` |
| Daftar materi | `materi-menu-screen` | `showMateriMenu()` |
| Pembaca materi | `materi-content-screen` | `showMateri(key)` |
| Daftar kuis | `quiz-menu-screen` | `showQuizMenu()` |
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
| `materi-toc`, `reader-progress`, `reader-stamp`, `reader-cta` | Daftar isi, progres scroll, cap, ajakan kuis |
| `prev-materi-btn`, `next-materi-btn` | Navigasi materi |
| `quiz-search`, `quiz-tabs`, `quiz-list` | Pencarian, filter, dan daftar kuis |
| `quiz-title`, `quiz-mode-tag` | Identitas kuis aktif |
| `question-number`, `lives-display`, `combo-display`, `score-display` | HUD kuis |
| `quiz-progress` | Progres soal |
| `question-text`, `options-container`, `explanation-box` | Pertanyaan dan umpan balik |
| `result-title`, `correct-answer`, `explanation-text` | Status jawaban dan penjelasan |
| `next-btn` | Lanjut soal / lihat hasil |
| `result-stamp`, `result-summary`, `score-big`, `score-total`, `score-percent` | Layar hasil |
| `result-stats`, `result-best`, `confetti-layer` | Statistik, rekor, konfeti |
| `modal-root`, `modal-title`, `modal-message`, `modal-confirm` | Modal konfirmasi kustom |
| `toast-root` | Notifikasi ringkas |

Tombol suara muncul di topbar dan arena kuis; keduanya memakai `data-action="toggle-sound"` dan disinkronkan lewat `aria-pressed`.

### style.css

Design token utama di `:root`:

| Variabel | Kegunaan |
|---|---|
| `--paper`, `--paper-2`, `--paper-3` | Latar kertas dan panel |
| `--ink`, `--ink-2`, `--ink-3` | Hierarki teks tinta |
| `--red`, `--red-deep` | Vermillion, cap, aksi utama |
| `--moss`, `--gold`, `--orange` | Benar, cap sempurna, peringatan |
| `--line`, `--line-strong` | Garis dan border |
| `--font-display`, `--font-jp`, `--font-body` | Serif display, aksen Jepang, body |
| `--ease-out` | Kurva animasi standar |

Kelompok komponen:

- `.app-shell`, `.topbar`, `.brand`, `.icon-btn` — kerangka dan bilah atas.
- `.home-hero`, `.daily-kana`, `.float-kana`, `.vertical-mark` — hero dan kartu kana.
- `.dashboard`, `.progress-card`, `.ring-*`, `.level-card`, `.continue-card` — ringkasan belajar.
- `.mode-grid`, `.mode-card` — dua pintu masuk utama.
- `.menu-toolbar`, `.search-wrap`, `.filter-tabs`, `.lesson-card`, `.badge` — menu materi/kuis.
- `.reader-*`, `.content`, `.kana-table`, `.vocab-panel`, `.table-scroll` — pembaca materi.
- `.game-hud`, `.heart`, `.question-card`, `.option-btn`, `.explanation` — arena kuis.
- `.result-*`, `.confetti` — layar hasil.
- `.modal-*`, `.toast-*` — dialog dan notifikasi.
- `.screen`, `.is-active` — kontrol tampilan layar.

Breakpoint: `980px`, `760px`, `560px`, plus `@media (prefers-reduced-motion: reduce)`.

### databases.js

Data dasar dan metadata; tidak ada logika aplikasi.

| Variabel | Tipe | Isi |
|---|---|---|
| `hiraganaData` | `Array<{char, romaji}>` | 46 huruf Hiragana |
| `katakanaData` | `Array<{char, romaji}>` | 46 huruf Katakana |
| `materiDatabase` | `Object` | Materi kana dan Bab 1–5 (bab lain dari `data/`) |
| `questionsDatabase` | `Object` | Bank soal Bab 1–5 (bab lain dari `data/`) |
| `chapterInfo` | `Object` | Metadata 25 bab: `title`, `jp`, `topic` |
| `kanaInfo` | `Object` | Metadata materi kana: `title`, `jp`, `topic` |

Metadata menjadi sumber tunggal untuk menyusun menu, judul pembaca, dan label kuis.

### File data per rentang bab

| File | Isi |
|---|---|
| `data/bab-06-10.js` | `materiDatabase[6..10]`, `questionsDatabase[6..10]` |
| `data/bab-11-15.js` | `materiDatabase[11..15]`, `questionsDatabase[11..15]` |
| `data/bab-16-20.js` | `materiDatabase[16..20]`, `questionsDatabase[16..20]` |
| `data/bab-21-25.js` | `materiDatabase[21..25]`, `questionsDatabase[21..25]` |

File-file ini memakai assignment langsung ke objek global, bukan deklarasi ulang:

```js
materiDatabase[11] = `<h3>Bab 11 ...</h3>...`;

questionsDatabase[11] = [
    {
        q: "Soal ...",
        options: ["A. ...", "B. ...", "C. ...", "D. ..."],
        correct: 0,
        exp: "Penjelasan ..."
    }
];
```

Materi boleh memakai HTML statis. Saat dirender, `app.js` menghapus inline style, membungkus tabel dengan `.table-scroll`, dan membersihkan heading agar konsisten dengan desain baru.

### app.js

Berisi state, penyimpanan, navigasi, render, materi, kuis, dan event handling.

**State utama**

| Variabel | Nilai awal | Kegunaan |
|---|---|---|
| `currentQuestions` | `[]` | Soal sesi kuis aktif |
| `currentQuestionIndex` | `0` | Indeks soal |
| `lives` | `3` | Sisa nyawa |
| `score` | `0` | Jawaban benar |
| `combo`, `bestCombo` | `0` | Combo berjalan dan terbaik |
| `wrongAnswers` | `0` | Jumlah jawaban salah |
| `quizType` | `""` | `grammar` atau `kana` |
| `currentQuizIdentifier` | `null` | Nomor bab atau `hiragana`/`katakana` |
| `currentMateriKey` | `null` | Materi yang sedang dibuka |
| `lastQuiz` | `null` | Kuis terakhir untuk tombol ulangi |
| `ui` | objek | Filter dan kata kunci menu materi/kuis |

**Kelompok fungsi**

| Kelompok | Fungsi penting |
|---|---|
| Penyimpanan | `storageRead/Write/Remove`, `getSettings`, `getReadMateri`, `getBestScores`, `saveBestScore` |
| Statistik | `getLearnerStats`, `getReadKeys`, `countReadMateri`, `countReadChapters`, `resetProgressData` |
| Navigasi | `showScreen`, `goHome`, `showMateriMenu`, `showQuizMenu` |
| Modal & notifikasi | `openModal`, `closeModal`, `confirmModal`, `showToast`, `launchConfetti` |
| Menu utama | `getDailyKana`, `renderDailyKana`, `renderMainProgress`, `renderLevelCard`, `renderContinueCard`, `renderMain` |
| Menu materi/kuis | `renderMateriMenu/List`, `renderQuizMenu/List`, `setMenuRange`, `handleSearchInput`, `clearSearch` |
| Pembaca | `normalizeMateriContent`, `buildReaderToc`, `showMateri`, `prevMateri`, `nextMateri`, `updateReadingProgress`, `updateReaderCta` |
| Kuis | `startQuiz`, `buildKanaQuestions`, `showQuestion`, `checkAnswer`, `nextQuestion`, `endQuiz`, `retryQuiz`, `requestExitQuiz` |
| Lainnya | `playSfx`, `toggleSound`, `requestReset`, `handleGlobalKeydown`, `init` |

**Catatan perilaku**

- `startQuiz(1)` tetap didukung: parameter angka dianggap kuis grammar bab tersebut.
- Saat soal ditampilkan, pilihan dirender ulang dari data dan prefiks `A.`/`B.` dilepas.
- Klik ganda dicegah dengan flag `answered` dan `disabled` pada tombol.
- Kuis berakhir saat semua soal terjawab **atau** nyawa habis.
- `Esc` saat kuis aktif membuka modal konfirmasi keluar.
- Jika data soal kosong, toast peringatan muncul dan pengguna kembali ke menu kuis.

---

## Aturan Kuis & Penilaian

1. Kuis dimulai dengan **3 nyawa** dan skor **0**.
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
8. Skor terbaik disimpan per kategori (`kana-hiragana`, `kana-katakana`, `grammar-<bab>`) dan diperbarui bila rasio skor baru **lebih tinggi atau sama** dengan sebelumnya.

**XP & level**

- XP = `materi dibaca × 15` + `total jawaban benar terbaik × 10`. Di sini kana ikut dihitung sebagai satu materi.
- Ambang level: 0, 150, 400, 750, 1200, 1800, 2500 XP.
- Nama level: 初心者, 見習い, 学習者, 挑戦者, 達人, 師範, 伝説.

---

## Penyimpanan Progres

| Key | Isi |
|---|---|
| `n5-read-materi` | Array key materi yang sudah dibaca (`"kana"` atau angka bab) |
| `n5-best-scores` | Objek skor terbaik, mis. `{ "grammar-6": { "score": 9, "total": 10 } }` |
| `n5-last-materi` | Materi terakhir untuk tombol **Lanjutkan** |
| `n5-settings` | Pengaturan aplikasi, saat ini `{ "sound": true/false }` |

Perilaku:

- Membuka materi otomatis menandainya sudah dibaca dan memperbarui riwayat lanjutkan.
- Progres bab dihitung dari **25 bab**; tabel kana punya cap sendiri dan tetap memberi XP, tetapi tidak menambah hitungan bab.
- Reset progres menghapus tiga key progres; pengaturan suara tetap disimpan.
- Jika `localStorage` diblokir, aplikasi tetap berjalan untuk sesi tersebut tanpa menyimpan progres.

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
materiDatabase[nomorBab] = `<h3>Judul</h3><p>Isi materi...</p>`;
```

Konten berupa string HTML statis dan dimasukkan dengan `innerHTML`. Tag yang umum dipakai: `<h3>`, `<h4>`, `<p>`, `<ul class="vocab-list">`, `<table class="kana-table">`, `<b>`.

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
materiDatabase[26] = `
    <h3>Bab 26: Judul Materi</h3>
    <p>Isi materi...</p>
`;

chapterInfo[26] = {
    title: "Judul Singkat",
    jp: "フレーズ",
    topic: "Pola utama"
};
```

Tambahkan rentangnya ke `CHAPTER_RANGES` di `app.js` (mis. `[26, 30]`). Kartu menu muncul otomatis selama bab ada di `chapterInfo` dan rentang tersebut.

### 2. Menambah soal kuis bab baru

```js
questionsDatabase[26] = [
    {
        q: "Soal pertama...",
        options: ["A. ...", "B. ...", "C. ...", "D. ..."],
        correct: 0,
        exp: "Penjelasan..."
    }
];
```

Jumlah soal pada label kartu mengikuti isi array.

### 3. Menambah huruf kana

Tambahkan entri ke `hiraganaData` atau `katakanaData`:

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

- **Tanpa backend**: seluruh aplikasi berjalan di browser; tidak ada API, database server, atau autentikasi.
- **Progres lokal**: data tersimpan di `localStorage` perangkat dan bisa hilang jika data situs dibersihkan.
- **Tanpa build tool**: tidak ada npm, bundler, atau kompilasi.
- **Font eksternal**: Google Fonts dimuat via CDN; fallback sistem dipakai bila offline.
- **Soal kana digenerate ulang** setiap sesi, sehingga huruf, urutan soal, dan posisi jawaban berubah.
- **Konten original**: materi dan soal adalah ringkasan serta latihan yang ditulis sendiri, bukan reproduksi teks buku.
- **Cakupan N5**: Bab 1–25 mengikuti Minna no Nihongo I; materi N5 lain di luar cakupan belum tersedia.
- **Keamanan konten**: materi dimasukkan via `innerHTML`; sumbernya string statis yang dikelola sendiri, bukan input pengguna.
- Aplikasi memakai JavaScript modern (arrow function, template literal, `const`/`let`) dan ditujukan untuk browser modern.
