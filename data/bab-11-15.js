/* ============================================================
   MATERI & SOAL BAB 11–15
   Ringkasan belajar mandiri Minna no Nihongo I (edisi 2).
   ============================================================ */

materiDatabase[11] = `
    <h3>📝 Bab 11: Angka & Kata Penghitung</h3>
    <p>Bab ini melatih penggunaan kata penghitung (counter) sesuai bentuk benda, menyebut jumlah, menanyakan durasi, dan menyatakan frekuensi kegiatan.</p>

    <h4>📚 Kosakata Kunci</h4>
    <ul class="vocab-list">
        <li><b>一つ (ひとつ - hitotsu)</b> — satu (benda umum)</li>
        <li><b>二つ (ふたつ - futatsu)</b> — dua</li>
        <li><b>三つ (みっつ - mittsu)</b> — tiga</li>
        <li><b>四つ (よっつ - yottsu)</b> — empat</li>
        <li><b>五つ (いつつ - itsutsu)</b> — lima</li>
        <li><b>六つ (むっつ - muttsu)</b> — enam</li>
        <li><b>七つ (ななつ - nanatsu)</b> — tujuh</li>
        <li><b>八つ (やっつ - yattsu)</b> — delapan</li>
        <li><b>九つ (ここのつ - kokonotsu)</b> — sembilan</li>
        <li><b>十 (とお - too)</b> — sepuluh</li>
        <li><b>〜人 (にん - nin)</b> — penghitung orang</li>
        <li><b>〜枚 (まい - mai)</b> — penghitung benda tipis (kertas, kemeja)</li>
        <li><b>〜台 (だい - dai)</b> — penghitung mesin / kendaraan</li>
        <li><b>〜回 (かい - kai)</b> — kali</li>
        <li><b>〜冊 (さつ - satsu)</b> — penghitung buku</li>
        <li><b>〜本 (ほん - hon)</b> — penghitung benda panjang</li>
        <li><b>〜個 (こ - ko)</b> — penghitung benda kecil</li>
        <li><b>どのくらい</b> — berapa lama / seberapa</li>
        <li><b>ぐらい</b> — kira-kira</li>
        <li><b>だけ</b> — hanya</li>
        <li><b>お願いします (おねがいします)</b> — tolong / mohon</li>
    </ul>

    <h4>🧩 Pola Kalimat</h4>
    <ul>
        <li><b>N を + jumlah + ください / お願いします</b> — meminta sejumlah benda.<br><i>りんごを二つください。</i> (Tolong beri dua apel.)</li>
        <li><b>Kata penghitung</b> — disesuaikan dengan jenis benda.<br><i>切手を5枚ください。</i> / <i>車が3台あります。</i></li>
        <li><b>どのくらい + ぐらい</b> — menanyakan dan menyatakan perkiraan jumlah/durasi.<br><i>家から駅までどのくらいかかりますか。…10分ぐらいです。</i></li>
        <li><b>Periode に + frekuensi</b> — menyatakan frekuensi.<br><i>1週間に2回日本語を勉強します。</i> (Belajar bahasa Jepang 2 kali seminggu.)</li>
        <li><b>N だけ</b> — “hanya N”.<br><i>水だけください。</i> (Tolong beri air saja.)</li>
    </ul>

    <h4>💬 Percakapan Contoh</h4>
    <p><i>A: すみません、りんごを二つください。<br>
    B: はい、二つですね。ほかに何か。<br>
    A: 切手も5枚お願いします。<br>
    B: はい、どうぞ。</i></p>

    <h4>📌 Catatan</h4>
    <ul>
        <li>Penghitung <b>つ</b> berlaku untuk 1–10 secara umum. Di atas 10 biasanya memakai penghitung khusus.</li>
        <li><b>1人</b> dibaca <b>ひとり</b>, <b>2人</b> dibaca <b>ふたり</b>; selebihnya memakai にん.</li>
        <li>Pilih penghitung sesuai benda: kertas/kemeja <b>枚</b>, kendaraan/mesin <b>台</b>, buku <b>冊</b>, benda panjang <b>本</b>.</li>
    </ul>
`;

questionsDatabase[11] = [
    { q: "りんごを (＿＿) ください。 (Minta dua apel)", options: ["A. 二つ", "B. 二枚", "C. 二台", "D. 二人"], correct: 0, exp: "Buah memakai penghitung つ." },
    { q: "切手を5 (＿＿) ください。 (Minta lima perangko)", options: ["A. 人", "B. 枚", "C. 台", "D. 冊"], correct: 1, exp: "Perangko adalah benda tipis → 枚." },
    { q: "車が3 (＿＿) あります。 (Ada tiga mobil)", options: ["A. 枚", "B. 本", "C. 台", "D. 冊"], correct: 2, exp: "Kendaraan/mesin memakai 台." },
    { q: "1週間に2 (＿＿) 日本語を勉強します。 (Dua kali seminggu)", options: ["A. 人", "B. 枚", "C. 台", "D. 回"], correct: 3, exp: "回 = kali." },
    { q: "家から駅までどのくらいかかりますか。…10分 (＿＿) です。 (Sekitar 10 menit)", options: ["A. ぐらい", "B. だけ", "C. から", "D. まで"], correct: 0, exp: "ぐらい = kira-kira." },
    { q: "水 (＿＿) ください。 (Hanya air)", options: ["A. ぐらい", "B. だけ", "C. しか", "D. まで"], correct: 1, exp: "だけ = hanya." },
    { q: "Penghitung untuk benda tipis seperti kertas adalah (＿＿).", options: ["A. 台", "B. 本", "C. 枚", "D. 冊"], correct: 2, exp: "枚 untuk benda tipis." },
    { q: "Penghitung untuk orang adalah (＿＿).", options: ["A. 枚", "B. 台", "C. 回", "D. 人"], correct: 3, exp: "人 = penghitung orang." },
    { q: "Bacaan untuk 1人 dan 2人 adalah (＿＿).", options: ["A. ひとり・ふたり", "B. いちにん・ににん", "C. ひとつ・ふたつ", "D. いちじん・にじん"], correct: 0, exp: "1人 = ひとり, 2人 = ふたり." },
    { q: "「これ、お願いします」di toko berarti (＿＿).", options: ["A. tolong jangan ini", "B. saya mau ini", "C. ini mahal", "D. ini milik saya"], correct: 1, exp: "Ungkapan untuk memesan/meminta barang yang ditunjuk." }
];

materiDatabase[12] = `
    <h3>📝 Bab 12: Masa Lalu & Perbandingan</h3>
    <p>Bab ini membahas bentuk lampau kata sifat dan kata benda, serta cara membandingkan dua hal dan menyatakan yang paling.</p>

    <h4>📚 Kosakata Kunci</h4>
    <ul class="vocab-list">
        <li><b>お祭り (おまつり - omatsuri)</b> — festival</li>
        <li><b>花火 (はなび - hanabi)</b> — kembang api</li>
        <li><b>試合 (しあい - shiai)</b> — pertandingan</li>
        <li><b>映画 (えいが - eiga)</b> — film</li>
        <li><b>音楽会 (おんがくかい - ongakukai)</b> — konser musik</li>
        <li><b>展覧会 (てんらんかい - tenrankai)</b> — pameran</li>
        <li><b>旅行 (りょこう - ryokou)</b> — perjalanan</li>
        <li><b>温泉 (おんせん - onsen)</b> — mata air panas</li>
        <li><b>お茶 (おちゃ - ocha)</b> — teh</li>
        <li><b>お菓子 (おかし - okashi)</b> — kue</li>
        <li><b>とても</b> — sangat</li>
        <li><b>たいへん</b> — sangat / berat</li>
        <li><b>少し (すこし - sukoshi)</b> — sedikit</li>
        <li><b>まあまあ</b> — lumayan</li>
        <li><b>あまり</b> — tidak terlalu (dengan negatif)</li>
        <li><b>ぜんぜん</b> — sama sekali (dengan negatif)</li>
        <li><b>どうでしたか</b> — bagaimana (lampau)</li>
        <li><b>一番 (いちばん - ichiban)</b> — paling</li>
        <li><b>より</b> — daripada</li>
    </ul>

    <h4>🧩 Pola Kalimat</h4>
    <ul>
        <li><b>Kata sifat-i lampau: 〜かったです / 〜くなかったです</b><br><i>昨日のテストは難しかったです。</i> (Ujian kemarin sulit.) / <i>寒くなかったです。</i> (Tidak dingin.)</li>
        <li><b>Kata sifat-na / kata benda lampau: 〜でした / 〜じゃありませんでした</b><br><i>お祭りはにぎやかでした。</i> (Festivalnya ramai.)</li>
        <li><b>N より N のほうが 〜</b> — membandingkan dua hal.<br><i>夏より冬のほうが好きです。</i> (Saya lebih suka musim dingin daripada musim panas.)</li>
        <li><b>N で一番 〜</b> — paling … di antara cakupan tertentu.<br><i>日本で一番高い山は富士山です。</i> (Gunung tertinggi di Jepang adalah Fuji.)</li>
        <li><b>〜はどうでしたか</b> — menanyakan kesan tentang kejadian lampau.<br><i>旅行はどうでしたか。…とても楽しかったです。</i></li>
    </ul>

    <h4>💬 Percakapan Contoh</h4>
    <p><i>A: 昨日のお祭りはどうでしたか。<br>
    B: とてもにぎやかでした。花火もきれいでした。<br>
    A: 人が多かったですか。<br>
    B: はい、たくさんいました。</i></p>

    <h4>📌 Catatan</h4>
    <ul>
        <li><b>いい</b> → lampau <b>よかったです</b>; negatif lampau <b>よくなかったです</b>.</li>
        <li>Kata sifat-na dan kata benda memakai pola yang sama pada bentuk lampau: <b>でした</b>.</li>
        <li>Pada perbandingan, <b>より</b> menandai pembanding: “A より B のほうが …” = B lebih … daripada A.</li>
    </ul>
`;

questionsDatabase[12] = [
    { q: "昨日のテストは (＿＿)。 (Ujian kemarin sulit)", options: ["A. 難しかったです", "B. 難しいでした", "C. 難しくでした", "D. 難しいかったです"], correct: 0, exp: "Kata sifat-i lampau: 〜かったです." },
    { q: "お祭りは (＿＿)。 (Festivalnya ramai)", options: ["A. にぎやかかったです", "B. にぎやかでした", "C. にぎやかくでした", "D. にぎやかいでした"], correct: 1, exp: "Kata sifat-na lampau: 〜でした." },
    { q: "夏 (＿＿) 冬のほうが好きです。 (Lebih suka musim dingin daripada musim panas)", options: ["A. から", "B. まで", "C. より", "D. ほど"], correct: 2, exp: "A より B のほうが = B lebih ... daripada A." },
    { q: "日本 (＿＿) 一番高い山は富士山です。 (Gunung tertinggi di Jepang)", options: ["A. に", "B. を", "C. が", "D. で"], correct: 3, exp: "Cakupan untuk 一番 memakai で." },
    { q: "旅行はどうでしたか。…とても (＿＿)。 (Perjalanannya sangat menyenangkan)", options: ["A. 楽しかったです", "B. 楽しいでした", "C. 楽しくでした", "D. 楽しいかったです"], correct: 0, exp: "楽しい → 楽しかったです." },
    { q: "この店の料理はあの店 (＿＿) おいしいです。 (Lebih enak daripada toko itu)", options: ["A. から", "B. より", "C. まで", "D. で"], correct: 1, exp: "より = daripada." },
    { q: "「いい」の過去否定は (＿＿) です。", options: ["A. いいじゃありませんでした", "B. いくなかったです", "C. よくなかったです", "D. よくないでした"], correct: 2, exp: "いい → よくなかったです." },
    { q: "昨日は (＿＿) でした。 (Kemarin saya luang)", options: ["A. 暇な", "B. 暇に", "C. 暇の", "D. 暇"], correct: 3, exp: "Kata benda/na-adj + でした: 暇でした." },
    { q: "「一番」の意味は (＿＿).", options: ["A. paling", "B. lebih", "C. kurang", "D. sama"], correct: 0, exp: "一番 = paling." },
    { q: "京都は東京 (＿＿) 静かです。 (Kyoto lebih tenang daripada Tokyo)", options: ["A. が", "B. より", "C. を", "D. に"], correct: 1, exp: "より menandai pembanding." }
];

materiDatabase[13] = `
    <h3>📝 Bab 13: Keinginan</h3>
    <p>Bab ini membahas cara menyatakan keinginan memiliki benda dan keinginan melakukan sesuatu, serta tujuan pergi ke suatu tempat.</p>

    <h4>📚 Kosakata Kunci</h4>
    <ul class="vocab-list">
        <li><b>欲しい (ほしい - hoshii)</b> — ingin memiliki</li>
        <li><b>〜たい</b> — ingin melakukan</li>
        <li><b>旅行 (りょこう - ryokou)</b> — perjalanan</li>
        <li><b>買い物 (かいもの - kaimono)</b> — belanja</li>
        <li><b>食事 (しょくじ - shokuji)</b> — makan / santapan</li>
        <li><b>散歩 (さんぽ - sanpo)</b> — jalan-jalan</li>
        <li><b>泳ぐ (およぐ - oyogu)</b> — berenang</li>
        <li><b>見る (みる - miru)</b> — menonton / melihat</li>
        <li><b>食べる (たべる - taberu)</b> — makan</li>
        <li><b>飲む (のむ - nomu)</b> — minum</li>
        <li><b>会う (あう - au)</b> — bertemu</li>
        <li><b>乗る (のる - noru)</b> — naik (kendaraan)</li>
        <li><b>降りる (おりる - oriru)</b> — turun (kendaraan)</li>
        <li><b>別々に (べつべつに - betsubetsu ni)</b> — terpisah</li>
        <li><b>一緒に (いっしょに - issho ni)</b> — bersama-sama</li>
        <li><b>お腹 (おなか - onaka)</b> — perut</li>
        <li><b>喉 (のど - nodo)</b> — tenggorokan</li>
        <li><b>疲れる (つかれる - tsukareru)</b> — lelah</li>
        <li><b>メニュー (menyuu)</b> — menu</li>
        <li><b>注文 (ちゅうもん - chuumon)</b> — pesanan</li>
    </ul>

    <h4>🧩 Pola Kalimat</h4>
    <ul>
        <li><b>N が ほしいです</b> — ingin memiliki benda.<br><i>新しい車がほしいです。</i> (Saya ingin mobil baru.)</li>
        <li><b>V-たいです</b> — ingin melakukan sesuatu (bentuk masu tanpa ます + たい).<br><i>日本へ行きたいです。</i> (Saya ingin pergi ke Jepang.)</li>
        <li><b>V-たくないです</b> — tidak ingin melakukan.<br><i>今日は出かけたくないです。</i> (Hari ini tidak ingin keluar.)</li>
        <li><b>V-stem + に 行きます / 来ます / 帰ります</b> — pergi/ datang/ pulang untuk melakukan sesuatu.<br><i>映画を見に行きます。</i> (Pergi untuk menonton film.)</li>
        <li><b>別々に</b> — “secara terpisah”.<br><i>別々にお願いします。</i> (Tolong dipisah / sendiri-sendiri.)</li>
    </ul>

    <h4>💬 Percakapan Contoh</h4>
    <p><i>A: 何が食べたいですか。<br>
    B: 私は寿司が食べたいです。<br>
    A: 私は天ぷらにします。<br>
    B: じゃあ、別々にお願いします。</i></p>

    <h4>📌 Catatan</h4>
    <ul>
        <li><b>ほしい</b> dan <b>たい</b> biasanya dipakai untuk keinginan diri sendiri. Untuk menanyakan keinginan orang lain, gunakan bentuk pertanyaan dengan hati-hati.</li>
        <li><b>たい</b> berubah seperti kata sifat-i: <b>たいです</b>, <b>たくないです</b>, <b>たかったです</b>.</li>
        <li>Pada pola tujuan, gunakan bentuk masu tanpa ます: <b>見に行きます</b>, bukan 見るに行きます.</li>
    </ul>
`;

questionsDatabase[13] = [
    { q: "新しい車 (＿＿) ほしいです。 (Ingin mobil baru)", options: ["A. が", "B. を", "C. に", "D. で"], correct: 0, exp: "ほしい memakai partikel が." },
    { q: "日本へ (＿＿) です。 (Ingin pergi ke Jepang)", options: ["A. 行ほしい", "B. 行きたい", "C. 行たい", "D. 行くたい"], correct: 1, exp: "V-stem + たい: 行きたい." },
    { q: "何 (＿＿) 食べたいですか。 (Ingin makan apa)", options: ["A. が", "B. に", "C. を", "D. で"], correct: 2, exp: "Objek kata kerja tetap memakai を." },
    { q: "映画を (＿＿) に行きます。 (Pergi untuk menonton film)", options: ["A. 見る", "B. 見て", "C. 見ます", "D. 見"], correct: 3, exp: "Bentuk masu tanpa ます + に 行きます." },
    { q: "「別々に」の意味は (＿＿).", options: ["A. terpisah", "B. bersama", "C. cepat", "D. pelan"], correct: 0, exp: "別々に = secara terpisah." },
    { q: "のどが渇きましたから、水が (＿＿)。 (Ingin minum air)", options: ["A. 飲みほしいです", "B. 飲みたいです", "C. 飲むたいです", "D. 飲みたくです"], correct: 1, exp: "V-stem + たい: 飲みたい." },
    { q: "Bentuk negatif dari 行きたいです adalah (＿＿).", options: ["A. 行たくないです", "B. 行かないたいです", "C. 行きたくないです", "D. 行ほしくないです"], correct: 2, exp: "たい → たくない." },
    { q: "友達に (＿＿) たいです。 (Ingin bertemu teman)", options: ["A. 会う", "B. 会って", "C. 会います", "D. 会い"], correct: 3, exp: "V-stem 会い + たい." },
    { q: "日本へ日本語を (＿＿) 来ました。 (Datang untuk belajar bahasa Jepang)", options: ["A. 勉強しに", "B. 勉強するに", "C. 勉強してに", "D. 勉強しますに"], correct: 0, exp: "Tujuan memakai bentuk masu tanpa ます + に." },
    { q: "Pada pola N が ほしいです, partikel yang menandai objek keinginan adalah (＿＿).", options: ["A. を", "B. が", "C. に", "D. で"], correct: 1, exp: "ほしい memakai が." }
];

materiDatabase[14] = `
    <h3>📝 Bab 14: Bentuk て & Permintaan</h3>
    <p>Bab ini memperkenalkan bentuk て (te-form), cara meminta seseorang melakukan sesuatu, serta menyatakan kegiatan yang sedang berlangsung.</p>

    <h4>📚 Kosakata Kunci</h4>
    <ul class="vocab-list">
        <li><b>曲がる (まがる - magaru)</b> — berbelok</li>
        <li><b>まっすぐ</b> — lurus</li>
        <li><b>右 (みぎ - migi)</b> — kanan</li>
        <li><b>左 (ひだり - hidari)</b> — kiri</li>
        <li><b>角 (かど - kado)</b> — sudut / tikungan</li>
        <li><b>信号 (しんごう - shingou)</b> — lampu lalu lintas</li>
        <li><b>橋 (はし - hashi)</b> — jembatan</li>
        <li><b>道 (みち - michi)</b> — jalan</li>
        <li><b>止める (とめる - tomeru)</b> — menghentikan</li>
        <li><b>渡る (わたる - wataru)</b> — menyeberang</li>
        <li><b>歩く (あるく - aruku)</b> — berjalan kaki</li>
        <li><b>走る (はしる - hashiru)</b> — berlari</li>
        <li><b>急ぐ (いそぐ - isogu)</b> — bergegas</li>
        <li><b>番 (ばん - ban)</b> — nomor</li>
        <li><b>目 (め - me)</b> — urutan / mata</li>
        <li><b>駅 (えき - eki)</b> — stasiun</li>
        <li><b>タクシー (takushii)</b> — taksi</li>
        <li><b>運転手 (うんてんしゅ - untenshu)</b> — pengemudi</li>
        <li><b>降りる (おりる - oriru)</b> — turun</li>
    </ul>

    <h4>🧩 Pola Kalimat</h4>
    <ul>
        <li><b>Bentuk て</b> — bentuk sambung kata kerja. Kelompok 1: う/つ/る → って, む/ぶ/ぬ → んで, く → いて, ぐ → いで, す → して. Kelompok 2: る → て. Tidak beraturan: する → して, くる → きて, 行く → 行って.</li>
        <li><b>V-てください</b> — meminta dengan sopan.<br><i>ここで止めてください。</i> (Tolong berhenti di sini.)</li>
        <li><b>V-ています</b> — kegiatan sedang berlangsung.<br><i>今、雨が降っています。</i> (Sekarang sedang hujan.)</li>
        <li><b>〜まで</b> — sampai / hingga.<br><i>駅まで歩いて行きます。</i> (Pergi sampai stasiun dengan berjalan kaki.)</li>
        <li><b>道を + V</b> — melewati suatu rute.<br><i>この道をまっすぐ行ってください。</i> (Tolong lurus mengikuti jalan ini.)</li>
    </ul>

    <h4>💬 Percakapan Contoh</h4>
    <p><i>A: すみません、梅田まで行ってください。<br>
    B: はい、わかりました。<br>
    A: 次の角を右へ曲がってください。<br>
    B: はい。あそこに銀行がありますね。<br>
    A: ええ。その前で止めてください。</i></p>

    <h4>📌 Catatan</h4>
    <ul>
        <li>Bentuk て tidak memiliki makna waktu sendiri; maknanya tergantung pola yang mengikutinya.</li>
        <li><b>ています</b> bisa berarti “sedang melakukan” atau “berada dalam keadaan” (lihat Bab 15).</li>
        <li><b>〜てください</b> terdengar langsung. Untuk situasi sangat sopan, gunakan ungkapan lain seperti 〜ていただけませんか (dipelajari nanti).</li>
    </ul>
`;

questionsDatabase[14] = [
    { q: "ここで (＿＿) ください。 (Tolong berhenti di sini)", options: ["A. 止めて", "B. 止める", "C. 止め", "D. 止まった"], correct: 0, exp: "V-てください: 止めてください." },
    { q: "次の角を右へ (＿＿) ください。 (Tolong belok kanan)", options: ["A. 曲がる", "B. 曲がって", "C. 曲がり", "D. 曲がった"], correct: 1, exp: "Bentuk て dari 曲がる = 曲がって." },
    { q: "今、雨が (＿＿)。 (Sedang hujan)", options: ["A. 降ります", "B. 降りました", "C. 降っています", "D. 降ってください"], correct: 2, exp: "ています menyatakan sedang berlangsung." },
    { q: "駅まで (＿＿) 行きます。 (Pergi dengan berjalan kaki)", options: ["A. 歩く", "B. 歩き", "C. 歩いた", "D. 歩いて"], correct: 3, exp: "Bentuk て: 歩いて." },
    { q: "この道をまっすぐ (＿＿) ください。 (Tolong lurus)", options: ["A. 行って", "B. 行く", "C. 行き", "D. 行った"], correct: 0, exp: "行く → 行って." },
    { q: "「〜てください」の意味は (＿＿).", options: ["A. jangan lakukan", "B. mohon lakukan", "C. sudah dilakukan", "D. ingin melakukan"], correct: 1, exp: "てください = mohon lakukan." },
    { q: "すみません、写真を (＿＿) ください。 (Tolong ambil foto)", options: ["A. 撮る", "B. 撮り", "C. 撮って", "D. 撮った"], correct: 2, exp: "撮る → 撮って." },
    { q: "バスを (＿＿) ください。 (Tolong turun dari bus)", options: ["A. 降りる", "B. 降り", "C. 降りた", "D. 降りて"], correct: 3, exp: "降りる → 降りて." },
    { q: "「本を読んでいます」の意味は (＿＿).", options: ["A. sedang membaca buku", "B. sudah membaca buku", "C. akan membaca buku", "D. tidak membaca buku"], correct: 0, exp: "ています = sedang." },
    { q: "梅田まで (＿＿) 行ってください。 (Pergi dengan taksi)", options: ["A. タクシーを", "B. タクシーで", "C. タクシーに", "D. タクシーが"], correct: 1, exp: "Alat transportasi memakai で." }
];

materiDatabase[15] = `
    <h3>📝 Bab 15: Izin & Larangan</h3>
    <p>Bab ini melatih penggunaan bentuk て untuk menyatakan keadaan, meminta izin, dan menyatakan larangan.</p>

    <h4>📚 Kosakata Kunci</h4>
    <ul class="vocab-list">
        <li><b>天気 (てんき - tenki)</b> — cuaca</li>
        <li><b>雨 (あめ - ame)</b> — hujan</li>
        <li><b>雪 (ゆき - yuki)</b> — salju</li>
        <li><b>風 (かぜ - kaze)</b> — angin</li>
        <li><b>晴れ (はれ - hare)</b> — cerah</li>
        <li><b>曇り (くもり - kumori)</b> — berawan</li>
        <li><b>結婚 (けっこん - kekkon)</b> — pernikahan</li>
        <li><b>住む (すむ - sumu)</b> — tinggal</li>
        <li><b>知る (しる - shiru)</b> — tahu</li>
        <li><b>持つ (もつ - motsu)</b> — memiliki / membawa</li>
        <li><b>病気 (びょうき - byouki)</b> — sakit</li>
        <li><b>熱 (ねつ - netsu)</b> — demam</li>
        <li><b>薬 (くすり - kusuri)</b> — obat</li>
        <li><b>病院 (びょういん - byouin)</b> — rumah sakit</li>
        <li><b>髪 (かみ - kami)</b> — rambut</li>
        <li><b>眼鏡 (めがね - megane)</b> — kacamata</li>
        <li><b>写真 (しゃしん - shashin)</b> — foto</li>
        <li><b>撮る (とる - toru)</b> — mengambil (foto)</li>
        <li><b>お天気 (おてんき - otenki)</b> — cuaca (sopan)</li>
    </ul>

    <h4>🧩 Pola Kalimat</h4>
    <ul>
        <li><b>V-ています (keadaan)</b> — menyatakan keadaan yang berlanjut.<br><i>東京に住んでいます。</i> (Tinggal di Tokyo.) / <i>田中さんは結婚しています。</i> (Tanaka sudah menikah.)</li>
        <li><b>知っています / 知りません</b> — “tahu” / “tidak tahu”. Bentuk negatifnya bukan 知っていません.</li>
        <li><b>V-てもいいですか</b> — meminta izin.<br><i>この部屋に入ってもいいですか。</i> (Bolehkah saya masuk ke kamar ini?)</li>
        <li><b>V-てはいけません</b> — menyatakan larangan.<br><i>ここで写真を撮ってはいけません。</i> (Dilarang mengambil foto di sini.)</li>
        <li><b>〜ね</b> — meminta persetujuan / mengonfirmasi.<br><i>いいお天気ですね。</i> (Cuacanya bagus, ya.)</li>
    </ul>

    <h4>💬 Percakapan Contoh</h4>
    <p><i>A: いいお天気ですね。<br>
    B: ええ。あ、あの人が田中さんですか。<br>
    A: いいえ、田中さんは眼鏡をかけています。<br>
    B: そうですか。じゃあ、あの眼鏡の人が田中さんですね。</i></p>

    <h4>📌 Catatan</h4>
    <ul>
        <li><b>ています</b> pada Bab 14 berarti “sedang melakukan”; pada Bab 15 sering berarti “berada dalam keadaan”.</li>
        <li><b>知っています</b> = tahu, <b>知りません</b> = tidak tahu. Jangan memakai 知っていません.</li>
        <li><b>てはいけません</b> terdengar tegas, seperti aturan atau larangan resmi.</li>
    </ul>
`;

questionsDatabase[15] = [
    { q: "東京に (＿＿)。 (Tinggal di Tokyo)", options: ["A. 住んでいます", "B. 住みます", "C. 住みました", "D. 住んでください"], correct: 0, exp: "ています menyatakan keadaan tinggal." },
    { q: "この部屋に入っ (＿＿) いいですか。 (Bolehkah masuk?)", options: ["A. ては", "B. ても", "C. て", "D. た"], correct: 1, exp: "てもいいですか = bolehkah." },
    { q: "ここで写真を撮っ (＿＿) いけません。 (Dilarang mengambil foto)", options: ["A. ても", "B. て", "C. ては", "D. た"], correct: 2, exp: "てはいけません = dilarang." },
    { q: "田中さんは結婚 (＿＿)。 (Tanaka sudah menikah)", options: ["A. します", "B. しました", "C. してあります", "D. しています"], correct: 3, exp: "結婚しています = sudah menikah." },
    { q: "田中さんを (＿＿) か。 (Apakah Anda tahu Tanaka?)", options: ["A. 知っています", "B. 知ります", "C. 知りです", "D. 知っていますです"], correct: 0, exp: "知っています = tahu." },
    { q: "いいお天気 (＿＿)。 (Cuacanya bagus, ya)", options: ["A. ますね", "B. ですね", "C. ですよ", "D. でしょうか"], correct: 1, exp: "〜ね meminta persetujuan." },
    { q: "「〜てはいけません」の意味は (＿＿).", options: ["A. boleh", "B. tidak perlu", "C. dilarang", "D. harus"], correct: 2, exp: "てはいけません = dilarang." },
    { q: "「〜てもいいですか」の意味は (＿＿).", options: ["A. haruskah saya ...?", "B. tidak bolehkah ...?", "C. sudahkah ...?", "D. bolehkah saya ...?"], correct: 3, exp: "てもいいですか = bolehkah saya ...?" },
    { q: "眼鏡を (＿＿)。 (Sedang memakai kacamata)", options: ["A. かけています", "B. かけてあります", "C. かけますか", "D. かけました"], correct: 0, exp: "かけています menyatakan keadaan memakai." },
    { q: "「雨が降っています」の意味は (＿＿).", options: ["A. akan hujan", "B. sedang hujan", "C. sudah hujan", "D. tidak hujan"], correct: 1, exp: "ています = sedang berlangsung." }
];
