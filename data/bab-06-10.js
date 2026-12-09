/* ============================================================
   MATERI & SOAL BAB 6–10
   Ringkasan belajar mandiri Minna no Nihongo I (edisi 2).
   Contoh kalimat dan percakapan ditulis orisinal untuk latihan.
   ============================================================ */

materiDatabase[6] = `
    <h3>📝 Bab 6: Ajakan & Kegiatan Bersama</h3>
    <p>Bab ini melatih cara mengajak orang lain melakukan sesuatu, menerima ajakan, dan menolak dengan sopan.</p>

    <h4>📚 Kosakata Kunci</h4>
    <ul class="vocab-list">
        <li><b>一緒に (いっしょに - issho ni)</b> — bersama-sama</li>
        <li><b>映画 (えいが - eiga)</b> — film</li>
        <li><b>見る (みる - miru)</b> — menonton / melihat</li>
        <li><b>食べる (たべる - taberu)</b> — makan</li>
        <li><b>飲む (のむ - nomu)</b> — minum</li>
        <li><b>行く (いく - iku)</b> — pergi</li>
        <li><b>時間 (じかん - jikan)</b> — waktu</li>
        <li><b>予定 (よてい - yotei)</b> — rencana / jadwal</li>
        <li><b>週末 (しゅうまつ - shuumatsu)</b> — akhir pekan</li>
        <li><b>今日 (きょう - kyou)</b> — hari ini</li>
        <li><b>明日 (あした - ashita)</b> — besok</li>
        <li><b>ちょっと</b> — sebentar / agak</li>
        <li><b>いいですね</b> — kedengarannya bagus</li>
        <li><b>残念 (ざんねん - zannen)</b> — sayang sekali</li>
        <li><b>また今度 (またこんど - mata kondo)</b> — lain kali</li>
    </ul>

    <h4>🧩 Pola Kalimat</h4>
    <ul>
        <li><b>V-ませんか</b> — mengajak dengan sopan.<br><i>週末、映画を見ませんか。</i> (Akhir pekan, mau menonton film?)</li>
        <li><b>V-ましょう</b> — “mari kita …”; dipakai untuk menerima ajakan atau mengajak dengan tegas.<br><i>ええ、行きましょう。</i> (Ya, mari pergi.)</li>
        <li><b>V-ましょうか</b> — “bagaimana kalau kita …?”; ajakan yang sedikit lebih hati-hati.<br><i>少し休みましょうか。</i> (Bagaimana kalau kita istirahat sebentar?)</li>
        <li><b>一緒に</b> — “bersama-sama”, biasanya diletakkan sebelum kata kerja.<br><i>一緒に昼ご飯を食べませんか。</i> (Mau makan siang bersama?)</li>
    </ul>

    <h4>💬 Percakapan Contoh</h4>
    <p><i>A: 明日、一緒に映画を見ませんか。<br>
    B: いいですね。何時からですか。<br>
    A: 2時からどうですか。<br>
    B: はい、行きましょう。</i></p>

    <h4>📌 Catatan</h4>
    <ul>
        <li>Untuk menolak ajakan, hindari “いいえ” secara langsung. Gunakan <b>すみません、ちょっと…</b> atau <b>残念ですが、用事があります</b>.</li>
        <li><b>ましょうか</b> juga bisa berarti “mau saya bantu?” pada konteks yang berbeda. Perhatikan situasinya.</li>
    </ul>
`;

questionsDatabase[6] = [
    { q: "週末、一緒に映画を (＿＿) か。 (Mengajak menonton film)", options: ["A. 見ません", "B. 見ます", "C. 見ました", "D. 見て"], correct: 0, exp: "Ajakan sopan memakai V-ませんか." },
    { q: "A: 一緒に昼ご飯を食べませんか。 B: ええ、(＿＿)。 (Menerima ajakan)", options: ["A. 食べました", "B. 食べましょう", "C. 食べません", "D. 食べたい"], correct: 1, exp: "Menerima ajakan dengan V-ましょう." },
    { q: "少し休み (＿＿) か。 (Mengajak istirahat)", options: ["A. ません", "B. ました", "C. ましょう", "D. たい"], correct: 2, exp: "V-ましょうか = bagaimana kalau kita ...?" },
    { q: "明日は予定が (＿＿)。 (Menyatakan ada rencana)", options: ["A. います", "B. です", "C. なります", "D. あります"], correct: 3, exp: "予定があります = ada rencana." },
    { q: "映画は何時 (＿＿) 始まりますか。 (Menanyakan waktu mulai)", options: ["A. から", "B. まで", "C. に", "D. で"], correct: 0, exp: "から menandai titik awal." },
    { q: "A: 今日はちょっと…。 B: 残念ですね。また (＿＿)。 (Menunda ke lain kali)", options: ["A. 今日", "B. 今度", "C. 明日", "D. 時間"], correct: 1, exp: "また今度 = lain kali." },
    { q: "週末、友達と映画を (＿＿) に行きます。 (Pergi untuk menonton)", options: ["A. 見る", "B. 見て", "C. 見", "D. 見ます"], correct: 2, exp: "Bentuk masu tanpa ます + に 行きます menyatakan tujuan." },
    { q: "「すみません、今はちょっと…」 adalah ungkapan untuk (＿＿).", options: ["A. menerima ajakan", "B. menolak ajakan dengan halus", "C. mengucapkan terima kasih", "D. meminta maaf karena terlambat"], correct: 1, exp: "Ungkapan ini menolak ajakan secara tidak langsung." },
    { q: "V-ましょう berarti (＿＿).", options: ["A. jangan lakukan", "B. sudah dilakukan", "C. mari kita lakukan", "D. ingin melakukan"], correct: 2, exp: "ましょう = mari kita lakukan." },
    { q: "来週の日曜日は (＿＿) ですか。 (Menanyakan ketersediaan waktu)", options: ["A. 暇な", "B. 暇に", "C. 暇の", "D. 暇"], correct: 3, exp: "暇 adalah kata sifat na, sehingga bentuk predikatnya 暇です." }
];

materiDatabase[7] = `
    <h3>📝 Bab 7: Memberi & Menerima</h3>
    <p>Bab ini membahas kata kerja untuk memberi dan menerima benda, arah pemberian, serta penggunaan alat dalam suatu kegiatan.</p>

    <h4>📚 Kosakata Kunci</h4>
    <ul class="vocab-list">
        <li><b>あげます (agemasu)</b> — memberi (saya → orang lain)</li>
        <li><b>もらいます (moraimasu)</b> — menerima</li>
        <li><b>くれます (kuremasu)</b> — memberi (orang lain → saya)</li>
        <li><b>プレゼント (purezento)</b> — hadiah</li>
        <li><b>花 (はな - hana)</b> — bunga</li>
        <li><b>お菓子 (おかし - okashi)</b> — kue / kudapan</li>
        <li><b>本 (ほん - hon)</b> — buku</li>
        <li><b>切符 (きっぷ - kippu)</b> — tiket</li>
        <li><b>はし (hashi)</b> — sumpit</li>
        <li><b>スプーン (supuun)</b> — sendok</li>
        <li><b>フォーク (fooku)</b> — garpu</li>
        <li><b>ナイフ (naifu)</b> — pisau</li>
        <li><b>コップ (koppu)</b> — gelas</li>
        <li><b>お茶 (おちゃ - ocha)</b> — teh</li>
        <li><b>もう</b> — sudah</li>
        <li><b>まだ</b> — belum</li>
        <li><b>ごめんください</b> — permisi (saat masuk rumah)</li>
        <li><b>どうぞ</b> — silakan</li>
    </ul>

    <h4>🧩 Pola Kalimat</h4>
    <ul>
        <li><b>N を あげます</b> — memberi benda kepada orang lain.<br><i>私は友達に花をあげました。</i> (Saya memberi bunga kepada teman.)</li>
        <li><b>N を もらいます</b> — menerima benda; penerima menjadi subjek.<br><i>私は友達に本をもらいました。</i> (Saya menerima buku dari teman.)</li>
        <li><b>N を くれます</b> — orang lain memberi benda kepada saya.<br><i>友達は私にCDをくれました。</i> (Teman memberi saya CD.)</li>
        <li><b>もう + V-ました / まだです</b> — menyatakan “sudah” dan “belum”.<br><i>もう昼ご飯を食べましたか。…いいえ、まだです。</i></li>
        <li><b>N で + V</b> — menggunakan alat atau sarana.<br><i>はしでご飯を食べます。</i> (Makan nasi dengan sumpit.)</li>
    </ul>

    <h4>💬 Percakapan Contoh</h4>
    <p><i>A: ごめんください。<br>
    B: あ、いらっしゃい。どうぞ。<br>
    A: これ、お土産です。どうぞ。<br>
    B: まあ、どうもありがとうございます。</i></p>

    <h4>📌 Catatan</h4>
    <ul>
        <li><b>あげます</b> dan <b>くれます</b> sama-sama berarti “memberi”, tetapi arahnya berbeda. Pada <b>あげます</b>, pemberi menjadi subjek; pada <b>くれます</b>, penerimanya adalah saya.</li>
        <li>Untuk menerima, gunakan <b>もらいます</b>. Partikel <b>に</b> menandai pemberi.</li>
        <li><b>ごめんください</b> dipakai saat bertamu atau masuk ke rumah orang, bukan untuk meminta maaf.</li>
    </ul>
`;

questionsDatabase[7] = [
    { q: "私は友達 (＿＿) 花をあげました。 (Memberi bunga kepada teman)", options: ["A. に", "B. を", "C. で", "D. が"], correct: 0, exp: "Partikel に menandai penerima." },
    { q: "私は田中さん (＿＿) 本をもらいました。 (Menerima buku dari Tanaka)", options: ["A. を", "B. に", "C. へ", "D. で"], correct: 1, exp: "Pada もらいます, pemberi ditandai partikel に." },
    { q: "友達は私 (＿＿) CDをくれました。 (Teman memberi saya CD)", options: ["A. を", "B. で", "C. に", "D. と"], correct: 2, exp: "Partikel に menandai penerima, yaitu saya." },
    { q: "もう昼ご飯を食べましたか。…いいえ、(＿＿)。 (Menjawab belum)", options: ["A. まだです", "B. もうです", "C. まだ食べます", "D. もう食べました"], correct: 0, exp: "Belum = まだです." },
    { q: "はし (＿＿) ご飯を食べます。 (Makan dengan sumpit)", options: ["A. に", "B. で", "C. を", "D. が"], correct: 1, exp: "Partikel で menunjukkan alat." },
    { q: "これは友達 (＿＿) もらったプレゼントです。 (Hadiah dari teman)", options: ["A. を", "B. で", "C. に", "D. が"], correct: 2, exp: "Pemberi pada もらう ditandai に." },
    { q: "私は毎年友達に年賀状を (＿＿)。 (Saya mengirim kartu tahun baru)", options: ["A. もらいます", "B. くれます", "C. います", "D. あげます"], correct: 3, exp: "Saya memberi → あげます." },
    { q: "Arah kata kerja あげます adalah (＿＿).", options: ["A. pemberi → penerima", "B. penerima → pemberi", "C. saya menerima", "D. orang lain memberi saya"], correct: 0, exp: "あげます: subjek memberi kepada orang lain." },
    { q: "Subjek kata kerja くれます adalah (＿＿).", options: ["A. saya memberi orang lain", "B. orang lain memberi saya", "C. saya menerima", "D. saya meminta"], correct: 1, exp: "くれます: orang lain memberi kepada saya." },
    { q: "「ごめんください」はどんなときに使いますか。", options: ["A. 家を出るとき", "B. 電話を切るとき", "C. 人の家を訪ねて入るとき", "D. 食事の前"], correct: 2, exp: "ごめんください = permisi saat bertamu." }
];

materiDatabase[8] = `
    <h3>📝 Bab 8: Kata Sifat</h3>
    <p>Bab ini memperkenalkan dua jenis kata sifat bahasa Jepang: kata sifat-i (い形容詞) dan kata sifat-na (な形容詞), termasuk bentuk negatif dan penggunaannya dalam kalimat.</p>

    <h4>📚 Kosakata Kunci</h4>
    <ul class="vocab-list">
        <li><b>大きい (おおきい - ookii)</b> — besar</li>
        <li><b>小さい (ちいさい - chiisai)</b> — kecil</li>
        <li><b>新しい (あたらしい - atarashii)</b> — baru</li>
        <li><b>古い (ふるい - furui)</b> — lama / tua</li>
        <li><b>いい (ii)</b> — baik / bagus</li>
        <li><b>悪い (わるい - warui)</b> — buruk</li>
        <li><b>暑い (あつい - atsui)</b> — panas (cuaca)</li>
        <li><b>寒い (さむい - samui)</b> — dingin (cuaca)</li>
        <li><b>熱い (あつい - atsui)</b> — panas (benda)</li>
        <li><b>冷たい (つめたい - tsumetai)</b> — dingin (benda)</li>
        <li><b>おいしい (oishii)</b> — enak</li>
        <li><b>忙しい (いそがしい - isogashii)</b> — sibuk</li>
        <li><b>楽しい (たのしい - tanoshii)</b> — menyenangkan</li>
        <li><b>安い (やすい - yasui)</b> — murah</li>
        <li><b>高い (たかい - takai)</b> — mahal / tinggi</li>
        <li><b>きれい (kirei)</b> — cantik / bersih (na-adj)</li>
        <li><b>静か (しずか - shizuka)</b> — tenang (na-adj)</li>
        <li><b>にぎやか (nigiyaka)</b> — ramai (na-adj)</li>
        <li><b>有名 (ゆうめい - yuumei)</b> — terkenal (na-adj)</li>
        <li><b>どんな</b> — yang seperti apa</li>
    </ul>

    <h4>🧩 Pola Kalimat</h4>
    <ul>
        <li><b>Kata sifat-i / na + です</b> — bentuk sekarang positif.<br><i>この部屋は広いです。</i> (Kamar ini luas.) / <i>この公園は静かです。</i> (Taman ini tenang.)</li>
        <li><b>Kata sifat-i: 〜くないです / 〜くありません</b><br><i>この料理はおいしくないです。</i> (Masakan ini tidak enak.)</li>
        <li><b>Kata sifat-na: 〜じゃありません</b><br><i>この部屋はきれいじゃありません。</i> (Kamar ini tidak bersih.)</li>
        <li><b>とても / あまり</b> — “sangat” / “tidak terlalu”.<br><i>とても忙しいです。</i> / <i>あまり忙しくないです。</i></li>
        <li><b>〜が、〜</b> — “tetapi”.<br><i>この店は安いですが、おいしいです。</i> (Toko ini murah, tetapi enak.)</li>
        <li><b>どんな + N</b> — “N yang seperti apa”.<br><i>どんな料理が好きですか。</i> (Masakan seperti apa yang kamu suka?)</li>
    </ul>

    <h4>💬 Percakapan Contoh</h4>
    <p><i>A: ごめんください。<br>
    B: いらっしゃい。どうぞ。<br>
    A: わあ、大きい家ですね。<br>
    B: いいえ、古い家ですよ。でも、静かでいいところです。</i></p>

    <h4>📌 Catatan</h4>
    <ul>
        <li>Kata <b>いい</b> tidak beraturan: bentuk negatifnya <b>よくないです</b>, bukan “いくない”.</li>
        <li><b>きれい</b> berakhiran -i, tetapi termasuk kata sifat-na: <b>きれいな部屋</b>.</li>
        <li><b>あまり</b> harus dipasangkan dengan bentuk negatif.</li>
    </ul>
`;

questionsDatabase[8] = [
    { q: "この部屋は (＿＿)。 (Menyatakan kamar luas)", options: ["A. 広いです", "B. 広くです", "C. 広いでした", "D. 広かったです"], correct: 0, exp: "Kata sifat-i + です untuk bentuk sekarang." },
    { q: "昨日は寒 (＿＿) です。 (Menyatakan kemarin dingin)", options: ["A. く", "B. かった", "C. い", "D. の"], correct: 1, exp: "Bentuk lampau kata sifat-i: 〜かったです." },
    { q: "この料理はあまり (＿＿)。 (Tidak terlalu enak)", options: ["A. おいしいです", "B. おいしかったです", "C. おいしくないです", "D. おいしくです"], correct: 2, exp: "あまり + bentuk negatif." },
    { q: "きれい (＿＿) 部屋ですね。 (Kamar yang bersih)", options: ["A. の", "B. い", "C. に", "D. な"], correct: 3, exp: "きれい adalah kata sifat-na, sehingga memakai な sebelum kata benda." },
    { q: "田中さんは (＿＿) 人です。 (Orang yang baik hati)", options: ["A. 親切な", "B. 親切い", "C. 親切の", "D. 親切に"], correct: 0, exp: "親切 adalah kata sifat-na." },
    { q: "この店は安い (＿＿)、おいしいです。 (Murah, tetapi enak)", options: ["A. から", "B. が", "C. ので", "D. で"], correct: 1, exp: "Partikel が menghubungkan dua hal yang kontras." },
    { q: "「いい」の過去形は (＿＿) です。 (Bentuk lampau dari ii)", options: ["A. いかったです", "B. いいでした", "C. よかったです", "D. よくでした"], correct: 2, exp: "いい → よかったです." },
    { q: "「あまり」は否定形と一緒に使うと (＿＿) という意味です。", options: ["A. sangat", "B. sedikit", "C. sama sekali", "D. tidak terlalu"], correct: 3, exp: "あまり + negatif = tidak terlalu." },
    { q: "どんな料理が好きですか。 (Menjawab masakan pedas)", options: ["A. 辛い料理が好きです", "B. 辛い料理を好きです", "C. 辛い料理に好きです", "D. 辛い料理で好きです"], correct: 0, exp: "好き memakai partikel が." },
    { q: "この公園は (＿＿) です。 (Taman ini tenang)", options: ["A. 静かい", "B. 静か", "C. 静かの", "D. 静かに"], correct: 1, exp: "静か adalah kata sifat-na: 静かです." }
];

materiDatabase[9] = `
    <h3>📝 Bab 9: Kesukaan & Kemampuan</h3>
    <p>Bab ini membahas cara menyatakan kesukaan, kebisaan, pemahaman, kepemilikan, serta alasan menggunakan partikel から.</p>

    <h4>📚 Kosakata Kunci</h4>
    <ul class="vocab-list">
        <li><b>好き (すき - suki)</b> — suka</li>
        <li><b>嫌い (きらい - kirai)</b> — tidak suka</li>
        <li><b>上手 (じょうず - jouzu)</b> — pandai / mahir</li>
        <li><b>下手 (へた - heta)</b> — tidak pandai</li>
        <li><b>わかります (wakarimasu)</b> — mengerti</li>
        <li><b>あります (arimasu)</b> — ada / memiliki</li>
        <li><b>料理 (りょうり - ryouri)</b> — masakan</li>
        <li><b>音楽 (おんがく - ongaku)</b> — musik</li>
        <li><b>スポーツ (supootsu)</b> — olahraga</li>
        <li><b>野球 (やきゅう - yakyuu)</b> — bisbol</li>
        <li><b>サッカー (sakkaa)</b> — sepak bola</li>
        <li><b>テニス (tenisu)</b> — tenis</li>
        <li><b>歌 (うた - uta)</b> — lagu</li>
        <li><b>ピアノ (piano)</b> — piano</li>
        <li><b>ギター (gitaa)</b> — gitar</li>
        <li><b>時間 (じかん - jikan)</b> — waktu</li>
        <li><b>お金 (おかね - okane)</b> — uang</li>
        <li><b>用事 (ようじ - youji)</b> — urusan</li>
        <li><b>約束 (やくそく - yakusoku)</b> — janji</li>
        <li><b>残念 (ざんねん - zannen)</b> — sayang sekali</li>
        <li><b>どうして</b> — mengapa</li>
    </ul>

    <h4>🧩 Pola Kalimat</h4>
    <ul>
        <li><b>N が 好きです / 嫌いです</b> — menyatakan kesukaan.<br><i>私は音楽が好きです。</i> (Saya suka musik.)</li>
        <li><b>N が 上手です / 下手です</b> — menyatakan kemahiran.<br><i>田中さんは料理が上手です。</i> (Tanaka pandai memasak.)</li>
        <li><b>N が わかります</b> — memahami sesuatu.<br><i>私は日本語が少しわかります。</i> (Saya sedikit mengerti bahasa Jepang.)</li>
        <li><b>N が あります</b> — memiliki / ada.<br><i>時間があります。</i> (Ada waktu.)</li>
        <li><b>〜から</b> — “karena”.<br><i>用事がありますから、行きません。</i> (Karena ada urusan, saya tidak pergi.)</li>
        <li><b>どうして</b> — menanyakan alasan; jawab dengan 〜から.</li>
    </ul>

    <h4>💬 Percakapan Contoh</h4>
    <p><i>A: 趣味は何ですか。<br>
    B: 音楽です。私はクラシックが好きです。<br>
    A: ピアノも弾きますか。<br>
    B: いいえ、あまり上手じゃありません。</i></p>

    <h4>📌 Catatan</h4>
    <ul>
        <li>Kata <b>好き</b>, <b>嫌い</b>, <b>上手</b>, <b>下手</b>, dan <b>わかります</b> memakai partikel <b>が</b>, bukan を.</li>
        <li><b>あまり</b> + negatif = “tidak terlalu”.</li>
        <li>Jangan gunakan 上手 untuk memuji kemampuan diri sendiri; gunakan ungkapan yang lebih rendah hati.</li>
    </ul>
`;

questionsDatabase[9] = [
    { q: "私は日本語 (＿＿) 少しわかります。 (Sedikit mengerti bahasa Jepang)", options: ["A. を", "B. に", "C. が", "D. で"], correct: 2, exp: "わかります memakai partikel が." },
    { q: "田中さんは料理 (＿＿) 上手です。 (Pandai memasak)", options: ["A. が", "B. を", "C. に", "D. で"], correct: 0, exp: "上手 memakai partikel が." },
    { q: "音楽 (＿＿) 好きです。 (Suka musik)", options: ["A. を", "B. が", "C. に", "D. で"], correct: 1, exp: "好き memakai partikel が." },
    { q: "どうして行きませんか。…用事 (＿＿) ありますから。 (Karena ada urusan)", options: ["A. を", "B. に", "C. で", "D. が"], correct: 3, exp: "あります memakai partikel が untuk benda yang ada." },
    { q: "私はあまり歌 (＿＿) 上手じゃありません。 (Tidak terlalu pandai bernyanyi)", options: ["A. が", "B. を", "C. に", "D. で"], correct: 0, exp: "上手/下手 memakai が." },
    { q: "「残念です」の意味は (＿＿).", options: ["A. senang sekali", "B. sayang sekali", "C. terima kasih", "D. permisi"], correct: 1, exp: "残念 = sayang sekali." },
    { q: "田中さんはテニスが (＿＿)。 (Tidak pandai tenis)", options: ["A. 下手いです", "B. 下手くないです", "C. 下手です", "D. 下手にです"], correct: 2, exp: "下手 adalah kata sifat-na: 下手です." },
    { q: "私はお金 (＿＿) ありません。 (Tidak punya uang)", options: ["A. を", "B. に", "C. で", "D. が"], correct: 3, exp: "あります memakai が." },
    { q: "「時間がありませんから、行きません」の「から」は (＿＿) という意味です。", options: ["A. karena", "B. tetapi", "C. setelah", "D. sebelum"], correct: 0, exp: "から menyatakan alasan." },
    { q: "日本語が (＿＿) わかります。 (Kira-kira mengerti sebagian besar)", options: ["A. とても", "B. だいたい", "C. あまり", "D. ぜんぜん"], correct: 1, exp: "だいたい = kira-kira/sebagian besar." }
];

materiDatabase[10] = `
    <h3>📝 Bab 10: Keberadaan & Posisi</h3>
    <p>Bab ini membedakan kata kerja <b>あります</b> dan <b>います</b>, lalu melatih cara menyebutkan posisi benda, orang, dan hewan.</p>

    <h4>📚 Kosakata Kunci</h4>
    <ul class="vocab-list">
        <li><b>あります (arimasu)</b> — ada (benda mati / tanaman)</li>
        <li><b>います (imasu)</b> — ada (orang / hewan)</li>
        <li><b>上 (うえ - ue)</b> — atas</li>
        <li><b>下 (した - shita)</b> — bawah</li>
        <li><b>前 (まえ - mae)</b> — depan</li>
        <li><b>後ろ (うしろ - ushiro)</b> — belakang</li>
        <li><b>中 (なか - naka)</b> — dalam</li>
        <li><b>外 (そと - soto)</b> — luar</li>
        <li><b>隣 (となり - tonari)</b> — sebelah</li>
        <li><b>近く (ちかく - chikaku)</b> — dekat</li>
        <li><b>間 (あいだ - aida)</b> — antara</li>
        <li><b>机 (つくえ - tsukue)</b> — meja</li>
        <li><b>箱 (はこ - hako)</b> — kotak</li>
        <li><b>冷蔵庫 (れいぞうこ - reizouko)</b> — kulkas</li>
        <li><b>棚 (たな - tana)</b> — rak</li>
        <li><b>ベッド (beddo)</b> — tempat tidur</li>
        <li><b>庭 (にわ - niwa)</b> — halaman</li>
        <li><b>池 (いけ - ike)</b> — kolam</li>
        <li><b>木 (き - ki)</b> — pohon</li>
        <li><b>公園 (こうえん - kouen)</b> — taman</li>
        <li><b>犬 (いぬ - inu)</b> — anjing</li>
        <li><b>猫 (ねこ - neko)</b> — kucing</li>
        <li><b>子供 (こども - kodomo)</b> — anak</li>
    </ul>

    <h4>🧩 Pola Kalimat</h4>
    <ul>
        <li><b>Place に N が あります / います</b> — “di … ada …”.<br><i>机の上に本があります。</i> (Di atas meja ada buku.) / <i>公園に子供がいます。</i> (Di taman ada anak-anak.)</li>
        <li><b>N は Place に あります / います</b> — “N ada di …”.<br><i>猫はベッドの下にいます。</i> (Kucing ada di bawah tempat tidur.)</li>
        <li><b>N の 上 / 下 / 前 / 後ろ / 中 / 隣 / 近く</b> — posisi relatif.<br><i>会社の近くに駅があります。</i> (Di dekat kantor ada stasiun.)</li>
        <li><b>あります</b> untuk benda mati dan tumbuhan; <b>います</b> untuk orang dan hewan.</li>
    </ul>

    <h4>💬 Percakapan Contoh</h4>
    <p><i>A: すみません、駅はどこにありますか。<br>
    B: あの公園の隣にあります。<br>
    A: 公園の中に銀行もありますか。<br>
    B: いいえ、銀行は公園の前にあります。</i></p>

    <h4>📌 Catatan</h4>
    <ul>
        <li>Jangan tertukar: <b>本があります</b> (benda), tetapi <b>犬がいます</b> (makhluk hidup).</li>
        <li>Kata posisi diletakkan sebelum <b>に</b>: <b>机の上に</b>, <b>家の前に</b>.</li>
        <li><b>隣</b> berarti “sebelah”, sedangkan <b>近く</b> berarti “dekat” (area yang lebih luas).</li>
    </ul>
`;

questionsDatabase[10] = [
    { q: "机の上 (＿＿) 本があります。 (Di atas meja ada buku)", options: ["A. を", "B. で", "C. に", "D. が"], correct: 2, exp: "Partikel に menandai tempat keberadaan." },
    { q: "公園に子供 (＿＿) います。 (Di taman ada anak-anak)", options: ["A. が", "B. を", "C. に", "D. で"], correct: 0, exp: "Pola Place に N が います." },
    { q: "猫はベッドの下 (＿＿) います。 (Kucing di bawah tempat tidur)", options: ["A. を", "B. に", "C. で", "D. が"], correct: 1, exp: "Posisi + に untuk keberadaan." },
    { q: "冷蔵庫の中に (＿＿)。 (Di dalam kulkas ada makanan)", options: ["A. 食べ物がいます", "B. 食べ物はいます", "C. 食べ物にあります", "D. 食べ物があります"], correct: 3, exp: "Makanan adalah benda mati → あります." },
    { q: "会社の近くに駅 (＿＿) あります。 (Di dekat kantor ada stasiun)", options: ["A. が", "B. を", "C. に", "D. で"], correct: 0, exp: "N が あります untuk benda." },
    { q: "木の下に犬 (＿＿) います。 (Di bawah pohon ada anjing)", options: ["A. を", "B. が", "C. に", "D. で"], correct: 1, exp: "Hewan memakai います dan partikel が." },
    { q: "「あります」は (＿＿) に使います。", options: ["A. orang", "B. hewan", "C. benda mati", "D. manusia dan hewan"], correct: 2, exp: "あります untuk benda mati/tanaman." },
    { q: "「います」は (＿＿) に使います。", options: ["A. benda mati", "B. tanaman", "C. tempat", "D. orang dan hewan"], correct: 3, exp: "います untuk makhluk hidup." },
    { q: "ポストは駅の (＿＿) あります。 (Kotak pos di depan stasiun)", options: ["A. 前に", "B. 前", "C. 前で", "D. 前が"], correct: 0, exp: "駅の前にあります = ada di depan stasiun." },
    { q: "部屋に (＿＿) がいます。 (Di kamar ada Tanaka)", options: ["A. 本", "B. 田中さん", "C. 机", "D. 花"], correct: 1, exp: "Orang memakai います." }
];
