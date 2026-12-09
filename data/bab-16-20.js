/* ============================================================
   MATERI & SOAL BAB 16–20
   Ringkasan belajar mandiri Minna no Nihongo I (edisi 2).
   ============================================================ */

materiDatabase[16] = `
    <h3>📝 Bab 16: Urutan Kegiatan</h3>
    <p>Bab ini melatih penyambungan beberapa kegiatan dalam satu kalimat, menyatakan kegiatan setelah sesuatu, dan menggabungkan kata sifat.</p>

    <h4>📚 Kosakata Kunci</h4>
    <ul class="vocab-list">
        <li><b>元気 (げんき - genki)</b> — sehat / semangat</li>
        <li><b>風邪 (かぜ - kaze)</b> — masuk angin / flu</li>
        <li><b>熱 (ねつ - netsu)</b> — demam</li>
        <li><b>歯 (は - ha)</b> — gigi</li>
        <li><b>お腹 (おなか - onaka)</b> — perut</li>
        <li><b>頭 (あたま - atama)</b> — kepala</li>
        <li><b>痛い (いたい - itai)</b> — sakit</li>
        <li><b>具合 (ぐあい - guai)</b> — kondisi kesehatan</li>
        <li><b>薬 (くすり - kusuri)</b> — obat</li>
        <li><b>病院 (びょういん - byouin)</b> — rumah sakit</li>
        <li><b>温泉 (おんせん - onsen)</b> — mata air panas</li>
        <li><b>旅行 (りょこう - ryokou)</b> — perjalanan</li>
        <li><b>疲れる (つかれる - tsukareru)</b> — lelah</li>
        <li><b>休む (やすむ - yasumu)</b> — beristirahat</li>
        <li><b>寝る (ねる - neru)</b> — tidur</li>
        <li><b>起きる (おきる - okiru)</b> — bangun</li>
        <li><b>洗う (あらう - arau)</b> — mencuci</li>
        <li><b>磨く (みがく - migaku)</b> — menyikat / menggosok</li>
        <li><b>どうやって</b> — dengan cara apa</li>
        <li><b>お元気ですか</b> — apa kabar?</li>
    </ul>

    <h4>🧩 Pola Kalimat</h4>
    <ul>
        <li><b>V-て、V-て、〜</b> — menyebutkan kegiatan berurutan.<br><i>朝起きて、顔を洗って、朝ご飯を食べます。</i> (Bangun, cuci muka, lalu sarapan.)</li>
        <li><b>V-てから</b> — “setelah melakukan …”.<br><i>仕事が終わってから、家へ帰ります。</i> (Setelah pekerjaan selesai, pulang.)</li>
        <li><b>Kata sifat-i: 〜くて</b> — menggabungkan dua sifat.<br><i>この部屋は広くて明るいです。</i> (Kamar ini luas dan terang.)</li>
        <li><b>Kata sifat-na / kata benda: 〜で</b><br><i>この公園は静かできれいです。</i> (Taman ini tenang dan indah.)</li>
        <li><b>どうやって</b> — menanyakan cara.<br><i>駅までどうやって行きますか。</i> (Bagaimana cara pergi ke stasiun?)</li>
    </ul>

    <h4>💬 Percakapan Contoh</h4>
    <p><i>A: お元気ですか。<br>
    B: はい、元気です。毎朝6時に起きて、顔を洗って、朝ご飯を食べます。<br>
    A: それから?<br>
    B: 仕事へ行きます。仕事が終わってから、日本語を勉強します。</i></p>

    <h4>📌 Catatan</h4>
    <ul>
        <li><b>てから</b> menekankan bahwa kegiatan pertama sudah selesai sebelum kegiatan kedua.</li>
        <li>Bentuk て kata sifat-i: <b>広い → 広くて</b>; kata sifat-na: <b>静か → 静かで</b>.</li>
        <li><b>どうやって</b> menanyakan cara, sedangkan <b>どうして</b> menanyakan alasan.</li>
    </ul>
`;

questionsDatabase[16] = [
    { q: "朝起きて、顔を (＿＿)、朝ご飯を食べます。 (Mencuci muka lalu sarapan)", options: ["A. 洗って", "B. 洗う", "C. 洗い", "D. 洗った"], correct: 0, exp: "Bentuk て untuk urutan kegiatan: 洗って." },
    { q: "仕事が終わっ (＿＿) から、家へ帰ります。 (Setelah pekerjaan selesai)", options: ["A. で", "B. て", "C. に", "D. は"], correct: 1, exp: "終わる → 終わって; てから = setelah." },
    { q: "この部屋は広 (＿＿) 明るいです。 (Luas dan terang)", options: ["A. く", "B. くて", "C. い", "D. で"], correct: 1, exp: "Kata sifat-i + くて untuk menggabungkan." },
    { q: "この公園は静か (＿＿) きれいです。 (Tenang dan indah)", options: ["A. くて", "B. に", "C. で", "D. な"], correct: 2, exp: "Kata sifat-na + で untuk menggabungkan." },
    { q: "駅まで (＿＿) 行きますか。 (Menanyakan cara pergi)", options: ["A. どうして", "B. いつ", "C. だれ", "D. どうやって"], correct: 3, exp: "どうやって = dengan cara apa." },
    { q: "朝ご飯を食べて (＿＿) 歯を磨きます。 (Setelah makan)", options: ["A. まで", "B. から", "C. より", "D. だけ"], correct: 1, exp: "てから = setelah." },
    { q: "この料理は安くて (＿＿)。 (Murah dan enak)", options: ["A. おいしいです", "B. おいしくてです", "C. おいしいくてです", "D. おいしです"], correct: 0, exp: "Sifat kedua tetap bentuk biasa: おいしいです." },
    { q: "「V-てから」の意味は (＿＿).", options: ["A. sebelum melakukan", "B. setelah melakukan", "C. sambil melakukan", "D. tanpa melakukan"], correct: 1, exp: "てから = setelah melakukan." },
    { q: "昨日は疲れていて、(＿＿)。 (Karena lelah, tidur cepat)", options: ["A. 早く寝ました", "B. 早く寝てください", "C. 早く寝ますか", "D. 早く寝たいです"], correct: 0, exp: "Kalimat lampau memakai 寝ました." },
    { q: "天気がよくて、(＿＿)。 (Cuaca baik dan terasa nyaman)", options: ["A. 気持ちがいいくてです", "B. 気持ちがよくです", "C. 気持ちがいいです", "D. 気持ちがいいでした"], correct: 2, exp: "Predikat akhir memakai bentuk sekarang: いいです." }
];

materiDatabase[17] = `
    <h3>📝 Bab 17: Bentuk ない & Keharusan</h3>
    <p>Bab ini membahas bentuk negatif kata kerja (bentuk ない), larangan halus, keharusan, dan hal yang tidak perlu dilakukan.</p>

    <h4>📚 Kosakata Kunci</h4>
    <ul class="vocab-list">
        <li><b>痛い (いたい - itai)</b> — sakit</li>
        <li><b>風邪 (かぜ - kaze)</b> — flu</li>
        <li><b>熱 (ねつ - netsu)</b> — demam</li>
        <li><b>頭 (あたま - atama)</b> — kepala</li>
        <li><b>歯 (は - ha)</b> — gigi</li>
        <li><b>お腹 (おなか - onaka)</b> — perut</li>
        <li><b>喉 (のど - nodo)</b> — tenggorokan</li>
        <li><b>腕 (うで - ude)</b> — lengan</li>
        <li><b>足 (あし - ashi)</b> — kaki</li>
        <li><b>指 (ゆび - yubi)</b> — jari</li>
        <li><b>目 (め - me)</b> — mata</li>
        <li><b>耳 (みみ - mimi)</b> — telinga</li>
        <li><b>鼻 (はな - hana)</b> — hidung</li>
        <li><b>薬 (くすり - kusuri)</b> — obat</li>
        <li><b>病院 (びょういん - byouin)</b> — rumah sakit</li>
        <li><b>医者 (いしゃ - isha)</b> — dokter</li>
        <li><b>注射 (ちゅうしゃ - chuusha)</b> — suntikan</li>
        <li><b>どうしましたか</b> — ada apa? / kenapa?</li>
        <li><b>具合 (ぐあい - guai)</b> — kondisi</li>
        <li><b>無理 (むり - muri)</b> — memaksakan diri</li>
    </ul>

    <h4>🧩 Pola Kalimat</h4>
    <ul>
        <li><b>Bentuk ない</b> — bentuk negatif biasa. Kelompok 1: bunyi u → a + ない (書く → 書かない). Kelompok 2: buang る + ない (食べる → 食べない). Tidak beraturan: する → しない, くる → こない, ある → ない.</li>
        <li><b>V-ないでください</b> — “tolong jangan …”.<br><i>ここに座らないでください。</i> (Tolong jangan duduk di sini.)</li>
        <li><b>V-なければなりません</b> — “harus …”.<br><i>薬を飲まなければなりません。</i> (Harus minum obat.)</li>
        <li><b>V-なくてもいいです</b> — “tidak perlu …”.<br><i>明日来なくてもいいです。</i> (Besok tidak perlu datang.)</li>
        <li><b>Bagian tubuh + が痛いです</b> — menyatakan sakit.<br><i>頭が痛いです。</i> (Kepala sakit.)</li>
    </ul>

    <h4>💬 Percakapan Contoh</h4>
    <p><i>A: どうしましたか。<br>
    B: 頭が痛いです。熱もあります。<br>
    A: 薬を飲まなければなりません。ゆっくり休んでください。<br>
    B: ありがとうございます。</i></p>

    <h4>📌 Catatan</h4>
    <ul>
        <li><b>ないでください</b> adalah larangan yang sopan; bentuk yang lebih tegas adalah <b>てはいけません</b>.</li>
        <li><b>なければなりません</b> sering disingkat menjadi <b>なきゃ</b> dalam percakapan santai.</li>
        <li><b>なくてもいいです</b> = tidak perlu, bukan “tidak boleh”.</li>
    </ul>
`;

questionsDatabase[17] = [
    { q: "ここに (＿＿) ください。 (Tolong jangan duduk di sini)", options: ["A. 座らないで", "B. 座らなくて", "C. 座らない", "D. 座らなかった"], correct: 0, exp: "V-ないでください = tolong jangan." },
    { q: "明日は来 (＿＿) いいです。 (Besok tidak perlu datang)", options: ["A. ないても", "B. なくても", "C. なくて", "D. ないで"], correct: 1, exp: "なくてもいいです = tidak perlu." },
    { q: "薬を (＿＿) なりません。 (Harus minum obat)", options: ["A. 飲むなければ", "B. 飲みなければ", "C. 飲まなければ", "D. 飲まないければ"], correct: 2, exp: "飲む → 飲まない → 飲まなければなりません." },
    { q: "頭 (＿＿) 痛いです。 (Kepala sakit)", options: ["A. を", "B. に", "C. で", "D. が"], correct: 3, exp: "Bagian tubuh + が痛いです." },
    { q: "どうしましたか。…風邪 (＿＿) ひきました。 (Masuk angin)", options: ["A. が", "B. を", "C. に", "D. で"], correct: 1, exp: "風邪をひきます = masuk angin/flu." },
    { q: "「〜ないでください」の意味は (＿＿).", options: ["A. jangan lakukan", "B. mohon lakukan", "C. tidak perlu", "D. harus lakukan"], correct: 0, exp: "ないでください = jangan lakukan." },
    { q: "明日は日曜日ですから、早く (＿＿) いいです。 (Tidak perlu bangun cepat)", options: ["A. 起きないても", "B. 起きなくて", "C. 起きなくても", "D. 起きないで"], correct: 2, exp: "起きる → 起きない → 起きなくてもいい." },
    { q: "毎日薬を (＿＿) なりません。 (Harus minum obat setiap hari)", options: ["A. 飲むなければ", "B. 飲まなければ", "C. 飲みなければ", "D. 飲まないければ"], correct: 1, exp: "Bentuk ない 飲まない + ければなりません." },
    { q: "のど (＿＿) 痛いです。 (Tenggorokan sakit)", options: ["A. を", "B. に", "C. が", "D. で"], correct: 2, exp: "Bagian tubuh + が痛い." },
    { q: "ここでタバコを (＿＿) ください。 (Tolong jangan merokok)", options: ["A. 吸まないで", "B. 吸みないで", "C. 吸わなくて", "D. 吸わないで"], correct: 3, exp: "吸う → 吸わない → 吸わないでください." }
];

materiDatabase[18] = `
    <h3>📝 Bab 18: Bentuk Kamus & Kemampuan</h3>
    <p>Bab ini memperkenalkan bentuk kamus (dictionary form), cara menyatakan kemampuan, menominalkan kata kerja, urutan waktu, dan cara melakukan sesuatu.</p>

    <h4>📚 Kosakata Kunci</h4>
    <ul class="vocab-list">
        <li><b>趣味 (しゅみ - shumi)</b> — hobi</li>
        <li><b>特技 (とくぎ - tokugi)</b> — keahlian khusus</li>
        <li><b>写真 (しゃしん - shashin)</b> — foto</li>
        <li><b>撮る (とる - toru)</b> — mengambil foto</li>
        <li><b>絵 (え - e)</b> — gambar / lukisan</li>
        <li><b>描く (かく - kaku)</b> — menggambar</li>
        <li><b>歌 (うた - uta)</b> — lagu</li>
        <li><b>歌う (うたう - utau)</b> — menyanyi</li>
        <li><b>楽器 (がっき - gakki)</b> — alat musik</li>
        <li><b>ピアノ (piano)</b> — piano</li>
        <li><b>ギター (gitaa)</b> — gitar</li>
        <li><b>バイオリン (baiorin)</b> — biola</li>
        <li><b>料理 (りょうり - ryouri)</b> — masakan</li>
        <li><b>作る (つくる - tsukuru)</b> — membuat</li>
        <li><b>泳ぐ (およぐ - oyogu)</b> — berenang</li>
        <li><b>釣り (つり - tsuri)</b> — memancing</li>
        <li><b>読書 (どくしょ - dokusho)</b> — membaca buku</li>
        <li><b>読む (よむ - yomu)</b> — membaca</li>
        <li><b>集める (あつめる - atsumeru)</b> — mengumpulkan</li>
        <li><b>〜かた</b> — cara melakukan</li>
        <li><b>まえに</b> — sebelum</li>
    </ul>

    <h4>🧩 Pola Kalimat</h4>
    <ul>
        <li><b>Bentuk kamus</b> — bentuk dasar kata kerja, dipakai sebelum こと, まえに, dan dalam percakapan santai. Contoh: 食べる, 行く, する, くる.</li>
        <li><b>V-ることができます</b> — “bisa melakukan …”.<br><i>日本語を話すことができます。</i> (Bisa berbicara bahasa Jepang.)</li>
        <li><b>V-ること</b> — menominalkan kata kerja.<br><i>私の趣味は写真を撮ることです。</i> (Hobi saya adalah mengambil foto.)</li>
        <li><b>V-dictionary / N の + まえに</b> — “sebelum …”.<br><i>寝るまえに本を読みます。</i> (Membaca buku sebelum tidur.)</li>
        <li><b>V-stem + かた</b> — “cara melakukan …”.<br><i>料理の作り方を教えてください。</i> (Tolong ajari cara memasak.)</li>
    </ul>

    <h4>💬 Percakapan Contoh</h4>
    <p><i>A: 趣味は何ですか。<br>
    B: 写真を撮ることです。<br>
    A: どこで写真を撮りますか。<br>
    B: 休みの日は公園へ行って、花の写真を撮ります。</i></p>

    <h4>📌 Catatan</h4>
    <ul>
        <li><b>ことができます</b> menyatakan kemampuan; objeknya biasanya memakai partikel <b>が</b> atau <b>を</b> tergantung kata kerja.</li>
        <li><b>まえに</b> selalu diikuti bentuk kamus, bukan bentuk た: <b>寝るまえに</b>, bukan 寝たまえに.</li>
        <li><b>かた</b> ditempelkan pada bentuk masu tanpa ます: <b>作り方</b>, <b>使い方</b>.</li>
    </ul>
`;

questionsDatabase[18] = [
    { q: "私の趣味は写真を (＿＿) ことです。 (Hobi mengambil foto)", options: ["A. 撮る", "B. 撮り", "C. 撮って", "D. 撮った"], correct: 0, exp: "Sebelum こと memakai bentuk kamus: 撮る." },
    { q: "日本語を (＿＿) ことができます。 (Bisa berbicara Jepang)", options: ["A. 話し", "B. 話す", "C. 話して", "D. 話した"], correct: 1, exp: "Bentuk kamus 話す + ことができます." },
    { q: "寝る (＿＿) に本を読みます。 (Sebelum tidur)", options: ["A. あと", "B. から", "C. まえ", "D. まで"], correct: 2, exp: "まえに = sebelum." },
    { q: "料理の (＿＿) 方を教えてください。 (Cara memasak)", options: ["A. 作る", "B. 作って", "C. 作った", "D. 作り"], correct: 3, exp: "Bentuk masu tanpa ます + 方: 作り方." },
    { q: "ここで写真を撮る (＿＿) ができますか。 (Bisakah mengambil foto?)", options: ["A. こと", "B. もの", "C. の", "D. ところ"], correct: 0, exp: "こと menominalkan kata kerja." },
    { q: "「〜かた」の意味は (＿＿).", options: ["A. waktu melakukan", "B. cara melakukan", "C. tempat melakukan", "D. orang yang melakukan"], correct: 1, exp: "かた = cara melakukan." },
    { q: "私の趣味は音楽を (＿＿) ことです。 (Hobi mendengarkan musik)", options: ["A. 聞き", "B. 聞いて", "C. 聞く", "D. 聞いた"], correct: 2, exp: "Bentuk kamus 聞く + こと." },
    { q: "学校へ (＿＿) まえに、朝ご飯を食べます。 (Sebelum pergi ke sekolah)", options: ["A. 行き", "B. 行って", "C. 行った", "D. 行く"], correct: 3, exp: "まえに memakai bentuk kamus." },
    { q: "Bentuk kamus dari 食べます adalah (＿＿).", options: ["A. 食べる", "B. 食べ", "C. 食べた", "D. 食べない"], correct: 0, exp: "食べます → 食べる." },
    { q: "田中さんの (＿＿) は何ですか。 (Apa hobi Tanaka?)", options: ["A. 興味", "B. 趣味", "C. 好み", "D. 楽しい"], correct: 1, exp: "趣味 = hobi." }
];

materiDatabase[19] = `
    <h3>📝 Bab 19: Bentuk た & Kebiasaan</h3>
    <p>Bab ini memperkenalkan bentuk lampau biasa (bentuk た), penggunaan たり〜たり untuk menyebut beberapa kegiatan, dan あとで untuk menyatakan “setelah”.</p>

    <h4>📚 Kosakata Kunci</h4>
    <ul class="vocab-list">
        <li><b>ダイエット (daietto)</b> — diet</li>
        <li><b>運動 (うんどう - undou)</b> — olahraga</li>
        <li><b>散歩 (さんぽ - sanpo)</b> — jalan-jalan</li>
        <li><b>ジョギング (jogingu)</b> — joging</li>
        <li><b>水泳 (すいえい - suiei)</b> — renang</li>
        <li><b>食事 (しょくじ - shokuji)</b> — makan</li>
        <li><b>お菓子 (おかし - okashi)</b> — kue / camilan</li>
        <li><b>甘い (あまい - amai)</b> — manis</li>
        <li><b>辛い (からい - karai)</b> — pedas</li>
        <li><b>始める (はじめる - hajimeru)</b> — memulai</li>
        <li><b>続ける (つづける - tsuzukeru)</b> — melanjutkan</li>
        <li><b>痩せる (やせる - yaseru)</b> — menjadi kurus</li>
        <li><b>太る (ふとる - futoru)</b> — menjadi gemuk</li>
        <li><b>野菜 (やさい - yasai)</b> — sayur</li>
        <li><b>果物 (くだもの - kudamono)</b> — buah</li>
        <li><b>肉 (にく - niku)</b> — daging</li>
        <li><b>魚 (さかな - sakana)</b> — ikan</li>
        <li><b>お酒 (おさけ - osake)</b> — minuman beralkohol</li>
        <li><b>タバコ (tabako)</b> — rokok</li>
        <li><b>健康 (けんこう - kenkou)</b> — kesehatan</li>
    </ul>

    <h4>🧩 Pola Kalimat</h4>
    <ul>
        <li><b>Bentuk た</b> — bentuk lampau biasa. Kelompok 1: 書く → 書いた, 飲む → 飲んだ, 話す → 話した. Kelompok 2: 食べる → 食べた. Tidak beraturan: する → した, くる → きた, 行く → 行った.</li>
        <li><b>V-たり、V-たりします</b> — menyebutkan beberapa kegiatan sebagai contoh.<br><i>週末は掃除をしたり、買い物をしたりします。</i> (Akhir pekan melakukan hal seperti bersih-bersih dan belanja.)</li>
        <li><b>V-たあとで</b> — “setelah melakukan …”.<br><i>ご飯を食べたあとで、薬を飲みます。</i> (Setelah makan, minum obat.)</li>
        <li><b>N の あとで</b> — “setelah N”.<br><i>仕事のあとで、運動します。</i> (Setelah kerja, olahraga.)</li>
    </ul>

    <h4>💬 Percakapan Contoh</h4>
    <p><i>A: ダイエットはいつから始めますか。<br>
    B: あしたから始めます。<br>
    A: 何をしますか。<br>
    B: 毎日走ったり、野菜を食べたりします。甘いものは食べたあとで、少しだけにします。</i></p>

    <h4>📌 Catatan</h4>
    <ul>
        <li><b>たり〜たり</b> tidak menunjukkan urutan pasti; kegiatan bisa dilakukan bergantian.</li>
        <li><b>あとで</b> menekankan setelah kegiatan pertama selesai. Bandingkan dengan <b>てから</b> yang lebih menekankan urutan.</li>
        <li>Bentuk た juga dipakai untuk pengalaman pada Bab 21.</li>
    </ul>
`;

questionsDatabase[19] = [
    { q: "週末は掃除を (＿＿)、買い物をしたりします。 (Menyebut beberapa kegiatan)", options: ["A. したり", "B. して", "C. する", "D. した"], correct: 0, exp: "Pola たり〜たり: したり." },
    { q: "ご飯を (＿＿) あとで、薬を飲みます。 (Setelah makan)", options: ["A. 食べる", "B. 食べた", "C. 食べて", "D. 食べます"], correct: 1, exp: "あとで memakai bentuk た: 食べたあとで." },
    { q: "仕事の (＿＿) で、運動します。 (Setelah kerja)", options: ["A. まえ", "B. から", "C. あと", "D. まで"], correct: 2, exp: "N の あとで = setelah N." },
    { q: "「〜たり〜たりします」の使い方は (＿＿).", options: ["A. menyebutkan beberapa kegiatan", "B. menyatakan urutan pasti", "C. menyatakan sebab akibat", "D. menyatakan larangan"], correct: 0, exp: "たり〜たり menyebut beberapa kegiatan sebagai contoh." },
    { q: "昨日は映画を見 (＿＿)、買い物をしました。 (Melakukan beberapa kegiatan)", options: ["A. て", "B. た", "C. る", "D. たり"], correct: 3, exp: "Pola たり〜たり: 見たり." },
    { q: "薬を飲ん (＿＿) あとで、寝ます。 (Setelah minum obat)", options: ["A. で", "B. だ", "C. た", "D. て"], correct: 1, exp: "飲む → 飲んだ + あとで." },
    { q: "朝ご飯を食べた (＿＿) で、歯を磨きます。 (Setelah sarapan)", options: ["A. まえ", "B. から", "C. あと", "D. まで"], correct: 2, exp: "あとで = setelah." },
    { q: "夏休みは旅行 (＿＿)、泳いだりしました。 (Beberapa kegiatan)", options: ["A. して", "B. する", "C. した", "D. したり"], correct: 3, exp: "旅行する → 旅行したり." },
    { q: "パーティーで歌っ (＿＿)、踊ったりしました。 (Menyanyi dan menari)", options: ["A. たり", "B. て", "C. た", "D. る"], correct: 0, exp: "歌う → 歌った → 歌ったり." },
    { q: "「食べたあとで」の意味は (＿＿).", options: ["A. sebelum makan", "B. sambil makan", "C. setelah makan", "D. tanpa makan"], correct: 2, exp: "たあとで = setelah melakukan." }
];

materiDatabase[20] = `
    <h3>📝 Bab 20: Bentuk Biasa & Pendapat</h3>
    <p>Bab ini membahas bentuk biasa (普通形) yang dipakai dalam percakapan santai, serta cara menyampaikan pendapat dan kutipan dengan と思います dan と言います.</p>

    <h4>📚 Kosakata Kunci</h4>
    <ul class="vocab-list">
        <li><b>夏休み (なつやすみ - natsuyasumi)</b> — libur musim panas</li>
        <li><b>予定 (よてい - yotei)</b> — rencana</li>
        <li><b>旅行 (りょこう - ryokou)</b> — perjalanan</li>
        <li><b>帰る (かえる - kaeru)</b> — pulang</li>
        <li><b>国 (くに - kuni)</b> — negara / kampung halaman</li>
        <li><b>家族 (かぞく - kazoku)</b> — keluarga</li>
        <li><b>友達 (ともだち - tomodachi)</b> — teman</li>
        <li><b>海 (うみ - umi)</b> — laut</li>
        <li><b>山 (やま - yama)</b> — gunung</li>
        <li><b>泳ぐ (およぐ - oyogu)</b> — berenang</li>
        <li><b>登る (のぼる - noboru)</b> — mendaki</li>
        <li><b>計画 (けいかく - keikaku)</b> — rencana</li>
        <li><b>思う (おもう - omou)</b> — berpikir / merasa</li>
        <li><b>言う (いう - iu)</b> — mengatakan</li>
        <li><b>多分 (たぶん - tabun)</b> — mungkin</li>
        <li><b>きっと</b> — pasti</li>
        <li><b>どう思いますか</b> — bagaimana pendapat Anda?</li>
        <li><b>普通形 (ふつうけい - futsuukei)</b> — bentuk biasa</li>
    </ul>

    <h4>🧩 Pola Kalimat</h4>
    <ul>
        <li><b>Bentuk biasa (普通形)</b> — dipakai dalam percakapan santai dan sebelum と思います / と言います.</li>
        <li><b>V-る / V-ない / V-た / V-なかった</b> — contoh: 行く, 行かない, 行った, 行かなかった.</li>
        <li><b>Kata sifat-i:</b> 高い / 高くない / 高かった / 高くなかった. <b>Kata sifat-na:</b> 静かだ / 静かじゃない / 静かだった / 静かじゃなかった.</li>
        <li><b>〜と思います</b> — “saya pikir / saya rasa …”.<br><i>明日は雨が降ると思います。</i> (Saya pikir besok akan hujan.)</li>
        <li><b>〜と言います</b> — mengutip ucapan.<br><i>田中さんは「明日行きます」と言いました。</i> (Tanaka berkata, “Besok saya pergi.”)</li>
    </ul>

    <h4>💬 Percakapan Contoh</h4>
    <p><i>A: 夏休みは何をしますか。<br>
    B: 国へ帰ると思います。<br>
    A: そうですか。家族に会いますか。<br>
    B: はい。友達にも会いたいです。</i></p>

    <h4>📌 Catatan</h4>
    <ul>
        <li>Sebelum <b>と思います</b>, gunakan bentuk biasa, bukan です/ます: <b>降ると思います</b>, bukan 降りますと思います.</li>
        <li><b>と言います</b> memakai partikel <b>と</b> untuk menandai kutipan.</li>
        <li>Bentuk biasa juga dipakai saat berbicara dengan teman dekat atau keluarga.</li>
    </ul>
`;

questionsDatabase[20] = [
    { q: "明日は雨が (＿＿) と思います。 (Saya pikir besok hujan)", options: ["A. 降る", "B. 降ります", "C. 降って", "D. 降った"], correct: 0, exp: "Sebelum と思います memakai bentuk biasa 降る." },
    { q: "田中さんは「明日行きます」 (＿＿) 言いました。 (Mengutip ucapan)", options: ["A. を", "B. と", "C. に", "D. で"], correct: 1, exp: "Partikel と untuk kutipan." },
    { q: "夏休みは国へ (＿＿) と思います。 (Saya pikir akan pulang kampung)", options: ["A. 帰ります", "B. 帰って", "C. 帰る", "D. 帰った"], correct: 2, exp: "Bentuk biasa 帰る + と思います." },
    { q: "Bentuk biasa dari 行きません adalah (＿＿).", options: ["A. 行きません", "B. 行かなかった", "C. 行って", "D. 行かない"], correct: 3, exp: "行きません → 行かない." },
    { q: "Bentuk biasa dari 行きました adalah (＿＿).", options: ["A. 行った", "B. 行きました", "C. 行く", "D. 行かない"], correct: 0, exp: "行きました → 行った." },
    { q: "この料理は (＿＿) と思います。 (Saya pikir masakan ini enak)", options: ["A. おいしいです", "B. おいしい", "C. おいしかったです", "D. おいしくて"], correct: 1, exp: "Sebelum と思います memakai bentuk biasa おいしい." },
    { q: "「普通形」は主に (＿＿) 使います。", options: ["A. hanya dalam tulisan resmi", "B. hanya untuk kata benda", "C. dalam percakapan santai", "D. hanya bentuk lampau"], correct: 2, exp: "普通形 dipakai dalam percakapan santai." },
    { q: "A: 週末は何をしますか。 B: 友達と遊ぶ (＿＿)。 (Saya pikir akan bermain dengan teman)", options: ["A. と思って", "B. と思い", "C. と思いました", "D. と思います"], correct: 3, exp: "Pendapat memakai と思います." },
    { q: "「〜と言います」は (＿＿) 使います。", options: ["A. mengutip ucapan", "B. menyatakan keinginan", "C. membandingkan", "D. melarang"], correct: 0, exp: "と言います = mengatakan bahwa." },
    { q: "Bentuk biasa dari 食べませんでした adalah (＿＿).", options: ["A. 食べませんでした", "B. 食べない", "C. 食べなかった", "D. 食べた"], correct: 2, exp: "食べませんでした → 食べなかった." }
];
