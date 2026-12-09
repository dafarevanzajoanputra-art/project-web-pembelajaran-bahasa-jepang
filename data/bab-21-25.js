/* ============================================================
   MATERI & SOAL BAB 21–25
   Ringkasan belajar mandiri Minna no Nihongo I (edisi 2).
   ============================================================ */

materiDatabase[21] = `
    <h3>📝 Bab 21: Pengalaman</h3>
    <p>Bab ini membahas cara menyatakan pengalaman yang pernah dilakukan, termasuk pengalaman yang belum pernah dan yang sudah sering dilakukan.</p>

    <h4>📚 Kosakata Kunci</h4>
    <ul class="vocab-list">
        <li><b>すき焼き (すきやき - sukiyaki)</b> — sukiyaki</li>
        <li><b>体験 (たいけん - taiken)</b> — pengalaman (langsung)</li>
        <li><b>経験 (けいけん - keiken)</b> — pengalaman</li>
        <li><b>一度 (いちど - ichido)</b> — sekali</li>
        <li><b>何度も (なんども - nandomo)</b> — berkali-kali</li>
        <li><b>まだ</b> — belum</li>
        <li><b>もう</b> — sudah</li>
        <li><b>外国 (がいこく - gaikoku)</b> — negara asing</li>
        <li><b>海外 (かいがい - kaigai)</b> — luar negeri</li>
        <li><b>旅行 (りょこう - ryokou)</b> — perjalanan</li>
        <li><b>温泉 (おんせん - onsen)</b> — mata air panas</li>
        <li><b>乗る (のる - noru)</b> — naik (kendaraan)</li>
        <li><b>見る (みる - miru)</b> — menonton / melihat</li>
        <li><b>行く (いく - iku)</b> — pergi</li>
        <li><b>食べる (たべる - taberu)</b> — makan</li>
        <li><b>飲む (のむ - nomu)</b> — minum</li>
        <li><b>富士山 (ふじさん - Fujisan)</b> — Gunung Fuji</li>
        <li><b>京都 (きょうと - Kyouto)</b> — Kyoto</li>
        <li><b>大阪 (おおさか - Oosaka)</b> — Osaka</li>
        <li><b>北海道 (ほっかいどう - Hokkaidou)</b> — Hokkaido</li>
    </ul>

    <h4>🧩 Pola Kalimat</h4>
    <ul>
        <li><b>V-たことがあります</b> — “pernah melakukan …”.<br><i>私はすき焼きを食べたことがあります。</i> (Saya pernah makan sukiyaki.)</li>
        <li><b>V-たことがありません</b> — “belum pernah melakukan …”.<br><i>一度も日本へ行ったことがありません。</i> (Belum pernah sama sekali ke Jepang.)</li>
        <li><b>V-たことがありますか</b> — menanyakan pengalaman.<br><i>富士山に登ったことがありますか。</i> (Pernah mendaki Gunung Fuji?)</li>
        <li><b>一度も + negatif</b> — “sama sekali belum/tidak pernah”.</li>
        <li><b>何度も</b> — “berkali-kali”.<br><i>何度もこの映画を見たことがあります。</i> (Sudah berkali-kali menonton film ini.)</li>
    </ul>

    <h4>💬 Percakapan Contoh</h4>
    <p><i>A: すき焼きを食べたことがありますか。<br>
    B: はい、一度食べたことがあります。<br>
    A: どうでしたか。<br>
    B: とてもおいしかったです。また食べたいです。</i></p>

    <h4>📌 Catatan</h4>
    <ul>
        <li>Pola ini memakai bentuk <b>た</b> + <b>ことがあります</b>, bukan bentuk kamus.</li>
        <li>Untuk pengalaman negatif, gunakan <b>ことがありません</b> atau <b>ことがないです</b>.</li>
        <li><b>一度も</b> harus dipasangkan dengan bentuk negatif.</li>
    </ul>
`;

questionsDatabase[21] = [
    { q: "私はすき焼きを (＿＿) ことがあります。 (Pernah makan sukiyaki)", options: ["A. 食べた", "B. 食べる", "C. 食べて", "D. 食べます"], correct: 0, exp: "Pengalaman: V-た + ことがあります." },
    { q: "富士山に (＿＿) ことがありますか。 (Pernah mendaki Fuji?)", options: ["A. 登る", "B. 登った", "C. 登って", "D. 登ります"], correct: 1, exp: "Pengalaman memakai bentuk た: 登った." },
    { q: "一度も日本へ (＿＿) ことがありません。 (Belum pernah ke Jepang)", options: ["A. 行く", "B. 行って", "C. 行った", "D. 行きます"], correct: 2, exp: "Pola negatif pengalaman: 行ったことがありません." },
    { q: "「〜たことがあります」は (＿＿) を表します。", options: ["A. pengalaman", "B. rencana", "C. keharusan", "D. larangan"], correct: 0, exp: "Pola ini menyatakan pengalaman." },
    { q: "何度もこの映画を (＿＿) ことがあります。 (Berkali-kali menonton)", options: ["A. 見る", "B. 見て", "C. 見た", "D. 見ます"], correct: 2, exp: "Pengalaman: 見たことがあります." },
    { q: "京都へ行った (＿＿) がありますか。 (Pernah ke Kyoto?)", options: ["A. こと", "B. もの", "C. の", "D. ところ"], correct: 0, exp: "Polanya たことがあります." },
    { q: "まだすき焼きを (＿＿) ことがありません。 (Belum pernah makan sukiyaki)", options: ["A. 食べた", "B. 食べる", "C. 食べて", "D. 食べます"], correct: 0, exp: "まだ + 食べたことがありません." },
    { q: "「一度も」はどんな形と一緒に使いますか。", options: ["A. negatif", "B. positif", "C. pertanyaan", "D. imperatif"], correct: 0, exp: "一度も + bentuk negatif." },
    { q: "私は海外へ (＿＿) ことがありません。 (Belum pernah ke luar negeri)", options: ["A. 行く", "B. 行った", "C. 行って", "D. 行きます"], correct: 1, exp: "Pengalaman negatif: 行ったことがありません." },
    { q: "田中さんは北海道に (＿＿) ことがありますか。 (Pernah ke Hokkaido?)", options: ["A. 行く", "B. 行った", "C. 行って", "D. 行きます"], correct: 1, exp: "Pertanyaan pengalaman: 行ったことがありますか." }
];

materiDatabase[22] = `
    <h3>📝 Bab 22: Saran & Dugaan</h3>
    <p>Bab ini membahas cara memberi saran, menyarankan hal yang sebaiknya dihindari, serta menyatakan dugaan dengan でしょう dan かもしれません.</p>

    <h4>📚 Kosakata Kunci</h4>
    <ul class="vocab-list">
        <li><b>運動 (うんどう - undou)</b> — olahraga</li>
        <li><b>毎日 (まいにち - mainichi)</b> — setiap hari</li>
        <li><b>健康 (けんこう - kenkou)</b> — kesehatan</li>
        <li><b>体 (からだ - karada)</b> — tubuh</li>
        <li><b>野菜 (やさい - yasai)</b> — sayur</li>
        <li><b>果物 (くだもの - kudamono)</b> — buah</li>
        <li><b>肉 (にく - niku)</b> — daging</li>
        <li><b>甘いもの (あまいもの - amaimono)</b> — makanan manis</li>
        <li><b>タバコ (tabako)</b> — rokok</li>
        <li><b>お酒 (おさけ - osake)</b> — minuman beralkohol</li>
        <li><b>寝る (ねる - neru)</b> — tidur</li>
        <li><b>休む (やすむ - yasumu)</b> — beristirahat</li>
        <li><b>病院 (びょういん - byouin)</b> — rumah sakit</li>
        <li><b>薬 (くすり - kusuri)</b> — obat</li>
        <li><b>風邪 (かぜ - kaze)</b> — flu</li>
        <li><b>たぶん</b> — mungkin</li>
        <li><b>きっと</b> — pasti</li>
        <li><b>でしょう</b> — kemungkinan besar</li>
        <li><b>かもしれません</b> — mungkin saja</li>
        <li><b>ほうがいい</b> — sebaiknya</li>
    </ul>

    <h4>🧩 Pola Kalimat</h4>
    <ul>
        <li><b>V-たほうがいいです</b> — menyarankan melakukan sesuatu.<br><i>毎日運動したほうがいいです。</i> (Sebaiknya olahraga setiap hari.)</li>
        <li><b>V-ないほうがいいです</b> — menyarankan tidak melakukan sesuatu.<br><i>あまりお酒を飲まないほうがいいです。</i> (Sebaiknya jangan terlalu banyak minum alkohol.)</li>
        <li><b>〜でしょう</b> — “kemungkinan besar / mungkin”.<br><i>明日は雨が降るでしょう。</i> (Besok kemungkinan besar hujan.)</li>
        <li><b>〜かもしれません</b> — “mungkin saja” (kemungkinan lebih kecil).<br><i>彼は来ないかもしれません。</i> (Dia mungkin tidak datang.)</li>
    </ul>

    <h4>💬 Percakapan Contoh</h4>
    <p><i>A: 最近、体の調子がよくないです。<br>
    B: 毎日運動したほうがいいですよ。<br>
    A: でも、忙しいですから…<br>
    B: じゃあ、エレベーターを使わないで、階段を歩いたほうがいいです。<br>
    A: なるほど。やってみます。</i></p>

    <h4>📌 Catatan</h4>
    <ul>
        <li>Pola saran memakai bentuk <b>た</b>, bukan bentuk kamus: <b>運動したほうがいい</b>.</li>
        <li><b>でしょう</b> lebih yakin daripada <b>かもしれません</b>.</li>
        <li>Untuk saran yang lebih halus, tambahkan <b>よ</b> atau gunakan <b>〜たらどうですか</b> (Bab 25).</li>
    </ul>
`;

questionsDatabase[22] = [
    { q: "毎日運動 (＿＿) ほうがいいです。 (Sebaiknya olahraga setiap hari)", options: ["A. した", "B. する", "C. して", "D. します"], correct: 0, exp: "Saran memakai bentuk た: 運動したほうがいい." },
    { q: "あまりお酒を (＿＿) ほうがいいです。 (Sebaiknya jangan banyak minum)", options: ["A. 飲む", "B. 飲まない", "C. 飲んで", "D. 飲みます"], correct: 1, exp: "Saran negatif: ないほうがいい." },
    { q: "明日は雨が (＿＿) でしょう。 (Besok kemungkinan hujan)", options: ["A. 降ります", "B. 降って", "C. 降る", "D. 降った"], correct: 2, exp: "でしょう memakai bentuk biasa 降る." },
    { q: "彼は来ない (＿＿) しれません。 (Mungkin dia tidak datang)", options: ["A. が", "B. を", "C. に", "D. かも"], correct: 3, exp: "かもしれません = mungkin saja." },
    { q: "「〜たほうがいいです」の意味は (＿＿).", options: ["A. sebaiknya melakukan", "B. sebaiknya tidak melakukan", "C. harus melakukan", "D. tidak perlu melakukan"], correct: 0, exp: "たほうがいい = sebaiknya melakukan." },
    { q: "「〜ないほうがいいです」の意味は (＿＿).", options: ["A. sebaiknya melakukan", "B. sebaiknya tidak melakukan", "C. harus melakukan", "D. boleh melakukan"], correct: 1, exp: "ないほうがいい = sebaiknya tidak melakukan." },
    { q: "早く (＿＿) ほうがいいですよ。 (Sebaiknya tidur cepat)", options: ["A. 寝る", "B. 寝て", "C. 寝た", "D. 寝ます"], correct: 2, exp: "寝たほうがいい = sebaiknya tidur." },
    { q: "野菜を (＿＿) ほうがいいです。 (Sebaiknya makan sayur)", options: ["A. 食べる", "B. 食べて", "C. 食べます", "D. 食べた"], correct: 3, exp: "Saran: 食べたほうがいい." },
    { q: "「〜でしょう」は (＿＿) を表します。", options: ["A. dugaan", "B. larangan", "C. permintaan", "D. pengalaman"], correct: 0, exp: "でしょう menyatakan dugaan." },
    { q: "明日は (＿＿) かもしれません。 (Mungkin besok dingin)", options: ["A. 寒いです", "B. 寒い", "C. 寒くて", "D. 寒かった"], correct: 1, exp: "かもしれません memakai bentuk biasa 寒い." }
];

materiDatabase[23] = `
    <h3>📝 Bab 23: Menawarkan Bantuan</h3>
    <p>Bab ini membahas cara menawarkan bantuan dan menyatakan bahwa seseorang melakukan sesuatu untuk orang lain (bentuk て + あげる / くれる / もらう).</p>

    <h4>📚 Kosakata Kunci</h4>
    <ul class="vocab-list">
        <li><b>手伝う (てつだう - tetsudau)</b> — membantu</li>
        <li><b>お手伝い (おてつだい - otetsudai)</b> — bantuan</li>
        <li><b>掃除 (そうじ - souji)</b> — bersih-bersih</li>
        <li><b>洗濯 (せんたく - sentaku)</b> — mencuci pakaian</li>
        <li><b>料理 (りょうり - ryouri)</b> — masakan</li>
        <li><b>荷物 (にもつ - nimotsu)</b> — barang bawaan</li>
        <li><b>運ぶ (はこぶ - hakobu)</b> — membawa / mengangkut</li>
        <li><b>貸す (かす - kasu)</b> — meminjamkan</li>
        <li><b>借りる (かりる - kariru)</b> — meminjam</li>
        <li><b>教える (おしえる - oshieru)</b> — mengajari</li>
        <li><b>覚える (おぼえる - oboeru)</b> — mengingat / menghafal</li>
        <li><b>送る (おくる - okuru)</b> — mengantar / mengirim</li>
        <li><b>迎える (むかえる - mukaeru)</b> — menjemput</li>
        <li><b>作る (つくる - tsukuru)</b> — membuat</li>
        <li><b>買う (かう - kau)</b> — membeli</li>
        <li><b>あげる</b> — memberi (saya → orang lain)</li>
        <li><b>くれる</b> — memberi (orang lain → saya)</li>
        <li><b>もらう</b> — menerima</li>
        <li><b>ましょうか</b> — bagaimana kalau saya …?</li>
        <li><b>お願いします</b> — tolong / mohon</li>
    </ul>

    <h4>🧩 Pola Kalimat</h4>
    <ul>
        <li><b>V-ましょうか</b> — menawarkan bantuan.<br><i>荷物を持ちましょうか。</i> (Mau saya bawakan barangnya?)</li>
        <li><b>V-てあげます</b> — melakukan sesuatu untuk orang lain.<br><i>私は友達に本を貸してあげました。</i> (Saya meminjamkan buku kepada teman.)</li>
        <li><b>V-てくれます</b> — orang lain melakukan sesuatu untuk saya.<br><i>友達は私を駅まで送ってくれました。</i> (Teman mengantar saya sampai stasiun.)</li>
        <li><b>V-てもらいます</b> — menerima bantuan dari orang lain.<br><i>私は先生に日本語を教えてもらいました。</i> (Saya diajari bahasa Jepang oleh guru.)</li>
    </ul>

    <h4>💬 Percakapan Contoh</h4>
    <p><i>A: 荷物が重いですね。持ちましょうか。<br>
    B: すみません、お願いします。<br>
    A: いいえ、どういたしまして。<br>
    B: 本当に助かりました。ありがとうございます。</i></p>

    <h4>📌 Catatan</h4>
    <ul>
        <li><b>てあげます</b>: subjek memberi bantuan kepada orang lain. <b>てくれます</b>: orang lain memberi bantuan kepada saya. <b>てもらいます</b>: saya menerima bantuan.</li>
        <li>Perhatikan arah pemberi dan penerima; ini menentukan pilihan kata kerja.</li>
        <li><b>ましょうか</b> adalah cara sopan menawarkan bantuan.</li>
    </ul>
`;

questionsDatabase[23] = [
    { q: "荷物を (＿＿) しましょうか。 (Mau saya bawakan?)", options: ["A. 持ち", "B. 持つ", "C. 持って", "D. 持った"], correct: 0, exp: "V-stem + ましょうか: 持ちましょうか." },
    { q: "私は友達に本を (＿＿) あげました。 (Meminjamkan buku)", options: ["A. 貸す", "B. 貸して", "C. 貸し", "D. 貸した"], correct: 1, exp: "てあげます: 貸してあげました." },
    { q: "友達は私を駅まで (＿＿) くれました。 (Teman mengantar saya)", options: ["A. 送る", "B. 送り", "C. 送って", "D. 送った"], correct: 2, exp: "てくれます: 送ってくれました." },
    { q: "私は先生に日本語を (＿＿) もらいました。 (Saya diajari guru)", options: ["A. 教える", "B. 教え", "C. 教えた", "D. 教えて"], correct: 3, exp: "てもらいます: 教えてもらいました." },
    { q: "「てあげます」の向きは (＿＿).", options: ["A. saya melakukan untuk orang lain", "B. orang lain melakukan untuk saya", "C. saya menerima", "D. orang lain menerima"], correct: 0, exp: "てあげる: saya → orang lain." },
    { q: "「てくれます」の向きは (＿＿).", options: ["A. saya melakukan untuk orang lain", "B. orang lain melakukan untuk saya", "C. saya menerima", "D. saya meminta"], correct: 1, exp: "てくれる: orang lain → saya." },
    { q: "「てもらいます」の向きは (＿＿).", options: ["A. saya memberi bantuan", "B. orang lain menerima", "C. saya menerima bantuan", "D. orang lain memberi saya"], correct: 2, exp: "てもらう: saya menerima bantuan." },
    { q: "お手伝い (＿＿) か。 (Mau saya bantu?)", options: ["A. します", "B. して", "C. した", "D. しましょう"], correct: 3, exp: "お手伝いしましょうか = mau saya bantu?" },
    { q: "田中さんが荷物を (＿＿) くれました。 (Tanaka membawakan barang)", options: ["A. 運んで", "B. 運ぶ", "C. 運び", "D. 運んだ"], correct: 0, exp: "てくれます: 運んでくれました." },
    { q: "「お手伝いしましょうか」の意味は (＿＿).", options: ["A. mau Anda bantu?", "B. mau saya bantu?", "C. saya sudah bantu", "D. jangan bantu"], correct: 1, exp: "ましょうか menawarkan bantuan." }
];

materiDatabase[24] = `
    <h3>📝 Bab 24: Meminta Bantuan</h3>
    <p>Bab ini membahas cara meminta bantuan dengan sopan menggunakan てくれませんか dan てもらえませんか, serta tanggapan yang sesuai.</p>

    <h4>📚 Kosakata Kunci</h4>
    <ul class="vocab-list">
        <li><b>手伝う (てつだう - tetsudau)</b> — membantu</li>
        <li><b>教える (おしえる - oshieru)</b> — mengajari</li>
        <li><b>貸す (かす - kasu)</b> — meminjamkan</li>
        <li><b>送る (おくる - okuru)</b> — mengantar / mengirim</li>
        <li><b>待つ (まつ - matsu)</b> — menunggu</li>
        <li><b>持つ (もつ - motsu)</b> — membawa / memegang</li>
        <li><b>開ける (あける - akeru)</b> — membuka</li>
        <li><b>閉める (しめる - shimeru)</b> — menutup</li>
        <li><b>使う (つかう - tsukau)</b> — menggunakan</li>
        <li><b>コピー (kopii)</b> — salinan / fotokopi</li>
        <li><b>資料 (しりょう - shiryou)</b> — dokumen / bahan</li>
        <li><b>会議 (かいぎ - kaigi)</b> — rapat</li>
        <li><b>準備 (じゅんび - junbi)</b> — persiapan</li>
        <li><b>手伝い (てつだい - tetsudai)</b> — bantuan</li>
        <li><b>お願い (おねがい - onegai)</b> — permintaan</li>
        <li><b>助ける (たすける - tasukeru)</b> — menolong</li>
        <li><b>忙しい (いそがしい - isogashii)</b> — sibuk</li>
        <li><b>都合 (つごう - tsugou)</b> — keadaan / kesempatan</li>
        <li><b>大丈夫 (だいじょうぶ - daijoubu)</b> — tidak apa-apa</li>
    </ul>

    <h4>🧩 Pola Kalimat</h4>
    <ul>
        <li><b>V-てくれませんか</b> — “maukah Anda melakukan … untuk saya?” (permintaan sopan).<br><i>この荷物を持ってくれませんか。</i> (Maukah Anda membawakan barang ini?)</li>
        <li><b>V-てもらえませんか</b> — permintaan yang lebih tidak langsung / sopan.<br><i>日本語を教えてもらえませんか。</i> (Bisakah Anda mengajari saya bahasa Jepang?)</li>
        <li><b>V-てくれますか</b> — bentuk pertanyaan langsung namun tetap sopan.<br><i>ちょっと待ってくれますか。</i> (Bisa tunggu sebentar?)</li>
        <li><b>Tanggapan:</b> いいですよ / もちろんです / すみません、ちょっと…</li>
    </ul>

    <h4>💬 Percakapan Contoh</h4>
    <p><i>A: すみません、この資料をコピーしてくれませんか。<br>
    B: いいですよ。何部必要ですか。<br>
    A: 10部お願いします。<br>
    B: わかりました。会議の準備を手伝ってもらえませんか。<br>
    A: もちろんです。</i></p>

    <h4>📌 Catatan</h4>
    <ul>
        <li><b>てくれませんか</b> dan <b>てもらえませんか</b> sama-sama meminta bantuan; yang kedua terasa lebih sopan/tidak langsung.</li>
        <li>Untuk menolak permintaan, gunakan <b>すみません、今はちょっと…</b> agar tidak terdengar kasar.</li>
        <li>Setelah dibantu, ucapkan <b>ありがとうございます</b> atau <b>助かりました</b>.</li>
    </ul>
`;

questionsDatabase[24] = [
    { q: "この荷物を (＿＿) くれませんか。 (Minta bantuan membawa barang)", options: ["A. 持って", "B. 持つ", "C. 持ち", "D. 持った"], correct: 0, exp: "V-てくれませんか: 持ってくれませんか." },
    { q: "日本語を (＿＿) もらえませんか。 (Minta diajari bahasa Jepang)", options: ["A. 教える", "B. 教えて", "C. 教え", "D. 教えた"], correct: 1, exp: "V-てもらえませんか: 教えてもらえませんか." },
    { q: "ちょっと (＿＿) くれますか。 (Bisa tunggu sebentar?)", options: ["A. 待つ", "B. 待ち", "C. 待って", "D. 待った"], correct: 2, exp: "V-てくれますか: 待ってくれますか." },
    { q: "「〜てくれませんか」は (＿＿) ときに使います。", options: ["A. menawarkan bantuan", "B. melarang", "C. menyatakan pengalaman", "D. meminta bantuan dengan sopan"], correct: 3, exp: "てくれませんか = permintaan bantuan sopan." },
    { q: "コピーを (＿＿) もらえますか。 (Minta tolong fotokopi)", options: ["A. 取って", "B. 取る", "C. 取り", "D. 取った"], correct: 0, exp: "てもらえますか: 取ってもらえますか." },
    { q: "友達が手伝って (＿＿)、ありがとう。 (Teman membantu saya)", options: ["A. あげて", "B. くれて", "C. もらって", "D. して"], correct: 1, exp: "てくれて = orang lain melakukan untuk saya." },
    { q: "「〜てもらえませんか」は「〜てくれませんか」より (＿＿).", options: ["A. meminta diri sendiri", "B. menyuruh dengan kasar", "C. sopan dan tidak langsung", "D. melarang"], correct: 2, exp: "てもらえませんか terasa lebih sopan." },
    { q: "この資料を (＿＿) くれますか。 (Bisa kirim dokumen ini?)", options: ["A. 送る", "B. 送り", "C. 送った", "D. 送って"], correct: 3, exp: "V-てくれますか: 送ってくれますか." },
    { q: "先生に (＿＿) もらえませんか。 (Minta bertanya kepada guru)", options: ["A. 聞いて", "B. 聞く", "C. 聞き", "D. 聞いた"], correct: 0, exp: "てもらえませんか: 聞いてもらえませんか." },
    { q: "「手伝ってくれますか」の意味は (＿＿).", options: ["A. maukah saya membantu kamu?", "B. maukah kamu membantu saya?", "C. saya sudah membantu", "D. jangan membantu"], correct: 1, exp: "てくれますか = maukah kamu membantu saya?" }
];

materiDatabase[25] = `
    <h3>📝 Bab 25: Syarat & Konsesi</h3>
    <p>Bab ini membahas pola たら untuk menyatakan “jika/kalau” dan ても untuk menyatakan “meskipun”, serta cara memberi saran dengan たらどうですか.</p>

    <h4>📚 Kosakata Kunci</h4>
    <ul class="vocab-list">
        <li><b>慣れる (なれる - nareru)</b> — terbiasa</li>
        <li><b>生活 (せいかつ - seikatsu)</b> — kehidupan</li>
        <li><b>日本 (にほん - Nihon)</b> — Jepang</li>
        <li><b>文化 (ぶんか - bunka)</b> — budaya</li>
        <li><b>習慣 (しゅうかん - shuukan)</b> — kebiasaan</li>
        <li><b>温泉 (おんせん - onsen)</b> — mata air panas</li>
        <li><b>料理 (りょうり - ryouri)</b> — masakan</li>
        <li><b>食べる (たべる - taberu)</b> — makan</li>
        <li><b>住む (すむ - sumu)</b> — tinggal</li>
        <li><b>働く (はたらく - hataraku)</b> — bekerja</li>
        <li><b>勉強 (べんきょう - benkyou)</b> — belajar</li>
        <li><b>友達 (ともだち - tomodachi)</b> — teman</li>
        <li><b>できる</b> — bisa</li>
        <li><b>大丈夫 (だいじょうぶ - daijoubu)</b> — tidak apa-apa</li>
        <li><b>心配 (しんぱい - shinpai)</b> — khawatir</li>
        <li><b>もし</b> — jika / seandainya</li>
        <li><b>〜たら</b> — jika / ketika</li>
        <li><b>〜ても</b> — meskipun</li>
        <li><b>一度 (いちど - ichido)</b> — sekali</li>
        <li><b>経験 (けいけん - keiken)</b> — pengalaman</li>
    </ul>

    <h4>🧩 Pola Kalimat</h4>
    <ul>
        <li><b>V-たら / Kata sifat + たら</b> — “jika/kalau” atau “ketika” setelah kondisi terpenuhi.<br><i>日本に来たら、連絡してください。</i> (Kalau sudah datang ke Jepang, hubungi saya.)</li>
        <li><b>V-ても</b> — “meskipun / walaupun”.<br><i>雨が降っても、試合をします。</i> (Meskipun hujan, pertandingan tetap dilakukan.)</li>
        <li><b>V-たらどうですか</b> — memberi saran.<br><i>日本語を勉強したらどうですか。</i> (Bagaimana kalau belajar bahasa Jepang?)</li>
        <li><b>N に 慣れる</b> — terbiasa dengan sesuatu.<br><i>日本の生活に慣れました。</i> (Sudah terbiasa dengan kehidupan di Jepang.)</li>
    </ul>

    <h4>💬 Percakapan Contoh</h4>
    <p><i>A: 日本の生活に慣れましたか。<br>
    B: はい、だいぶ慣れました。でも、最初は大変でした。<br>
    A: そうですか。何か困ったことがあったら、言ってください。<br>
    B: ありがとうございます。もし時間があったら、一緒に温泉に行きませんか。<br>
    A: いいですね。行きましょう。</i></p>

    <h4>📌 Catatan</h4>
    <ul>
        <li><b>たら</b> dibentuk dari bentuk た + ら: 行く → 行った → 行ったら.</li>
        <li><b>ても</b> dibentuk dari bentuk て + も: 降る → 降って → 降っても.</li>
        <li><b>たらどうですか</b> adalah saran yang cukup langsung; untuk situasi formal gunakan ungkapan yang lebih sopan.</li>
    </ul>
`;

questionsDatabase[25] = [
    { q: "日本に (＿＿)、連絡してください。 (Kalau datang ke Jepang)", options: ["A. 来たら", "B. 来ても", "C. 来る", "D. 来て"], correct: 0, exp: "Kondisi: 来たら = kalau datang." },
    { q: "雨が (＿＿)、試合をします。 (Meskipun hujan)", options: ["A. 降ったら", "B. 降っても", "C. 降る", "D. 降って"], correct: 1, exp: "Konsesi: 降っても = meskipun hujan." },
    { q: "疲れ (＿＿)、休んでください。 (Kalau lelah)", options: ["A. ても", "B. て", "C. たら", "D. た"], correct: 2, exp: "疲れたら = kalau lelah." },
    { q: "日本語を勉強し (＿＿) どうですか。 (Saran belajar bahasa Jepang)", options: ["A. ても", "B. て", "C. た", "D. たら"], correct: 3, exp: "たらどうですか = bagaimana kalau." },
    { q: "「〜ても」の意味は (＿＿).", options: ["A. meskipun", "B. jika", "C. karena", "D. setelah"], correct: 0, exp: "ても = meskipun." },
    { q: "「〜たら」の意味は (＿＿).", options: ["A. meskipun", "B. karena", "C. setelah", "D. jika/kalau"], correct: 3, exp: "たら = jika/kalau." },
    { q: "もし時間が (＿＿)、映画を見ましょう。 (Kalau ada waktu)", options: ["A. あっても", "B. あったら", "C. ある", "D. あって"], correct: 1, exp: "あったら = kalau ada." },
    { q: "雨が降って (＿＿)、出かけます。 (Meskipun hujan)", options: ["A. たら", "B. て", "C. から", "D. も"], correct: 3, exp: "降っても = meskipun hujan." },
    { q: "日本人でも (＿＿) ことがあります。 (Bahkan orang Jepang kadang salah)", options: ["A. 間違える", "B. 間違えて", "C. 間違えた", "D. 間違えます"], correct: 0, exp: "Bentuk biasa 間違える + ことがあります." },
    { q: "日本の生活に (＿＿)。 (Sudah terbiasa kehidupan Jepang)", options: ["A. 慣りました", "B. 慣れました", "C. 慣ました", "D. 慣えました"], correct: 1, exp: "慣れる → 慣れました." }
];
