const hiraganaData = [
    {char: "あ", romaji: "a"}, {char: "い", romaji: "i"}, {char: "う", romaji: "u"}, {char: "え", romaji: "e"}, {char: "お", romaji: "o"},
    {char: "か", romaji: "ka"}, {char: "き", romaji: "ki"}, {char: "く", romaji: "ku"}, {char: "け", romaji: "ke"}, {char: "こ", romaji: "ko"},
    {char: "さ", romaji: "sa"}, {char: "し", romaji: "shi"}, {char: "す", romaji: "su"}, {char: "せ", romaji: "se"}, {char: "そ", romaji: "so"},
    {char: "た", romaji: "ta"}, {char: "ち", romaji: "chi"}, {char: "つ", romaji: "tsu"}, {char: "て", romaji: "te"}, {char: "と", romaji: "to"},
    {char: "な", romaji: "na"}, {char: "に", romaji: "ni"}, {char: "ぬ", romaji: "nu"}, {char: "ね", romaji: "ne"}, {char: "の", romaji: "no"},
    {char: "は", romaji: "ha"}, {char: "ひ", romaji: "hi"}, {char: "ふ", romaji: "fu"}, {char: "へ", romaji: "he"}, {char: "ほ", romaji: "ho"},
    {char: "ま", romaji: "ma"}, {char: "み", romaji: "mi"}, {char: "む", romaji: "mu"}, {char: "め", romaji: "me"}, {char: "も", romaji: "mo"},
    {char: "や", romaji: "ya"}, {char: "ゆ", romaji: "yu"}, {char: "よ", romaji: "yo"},
    {char: "ら", romaji: "ra"}, {char: "り", romaji: "ri"}, {char: "る", romaji: "ru"}, {char: "れ", romaji: "re"}, {char: "ろ", romaji: "ro"},
    {char: "わ", romaji: "wa"}, {char: "を", romaji: "wo"}, {char: "ん", romaji: "n"}
];
const katakanaData = [
    {char: "ア", romaji: "a"}, {char: "イ", romaji: "i"}, {char: "ウ", romaji: "u"}, {char: "エ", romaji: "e"}, {char: "オ", romaji: "o"},
    {char: "カ", romaji: "ka"}, {char: "キ", romaji: "ki"}, {char: "ク", romaji: "ku"}, {char: "ケ", romaji: "ke"}, {char: "コ", romaji: "ko"},
    {char: "サ", romaji: "sa"}, {char: "シ", romaji: "shi"}, {char: "ス", romaji: "su"}, {char: "セ", romaji: "se"}, {char: "ソ", romaji: "so"},
    {char: "タ", romaji: "ta"}, {char: "チ", romaji: "chi"}, {char: "ツ", romaji: "tsu"}, {char: "テ", romaji: "te"}, {char: "ト", romaji: "to"},
    {char: "ナ", romaji: "na"}, {char: "ニ", romaji: "ni"}, {char: "ヌ", romaji: "nu"}, {char: "ネ", romaji: "ne"}, {char: "ノ", romaji: "no"},
    {char: "ハ", romaji: "ha"}, {char: "ヒ", romaji: "hi"}, {char: "フ", romaji: "fu"}, {char: "ヘ", romaji: "he"}, {char: "ホ", romaji: "ho"},
    {char: "マ", romaji: "ma"}, {char: "ミ", romaji: "mi"}, {char: "ム", romaji: "mu"}, {char: "メ", romaji: "me"}, {char: "モ", romaji: "mo"},
    {char: "ヤ", romaji: "ya"}, {char: "ユ", romaji: "yu"}, {char: "ヨ", romaji: "yo"},
    {char: "ラ", romaji: "ra"}, {char: "リ", romaji: "ri"}, {char: "ル", romaji: "ru"}, {char: "レ", romaji: "re"}, {char: "ロ", romaji: "ro"},
    {char: "ワ", romaji: "wa"}, {char: "ヲ", romaji: "wo"}, {char: "ン", romaji: "n"}
];

// DATABASE MATERI (Bab 1 - 3)
const materiDatabase = {
    1: `
        <h3>📝 Bab 1: Perkenalan Diri & Tata Bahasa Dasar</h3>
        <p>Di bab pertama Minna no Nihongo, kita mempelajari cara memperkenalkan diri (Jikoshoukai), profesi, kewarganegaraan, dan partikel dasar.</p>
        
        <h4>1. Kosakata Bab 1 (Goi)</h4>
        <div class="materi-box" style="max-height: 200px; overflow-y: scroll; background-color: #f1f5f9;">
            <ul>
                <li><b>私 (わたし - Watashi):</b> Saya</li>
                <li><b>あなた (Anata):</b> Anda / Saudara</li>
                <li><b>あの人 (あのひと - Ano hito) / あの方 (あのかた - Ano kata):</b> Orang itu / Beliau</li>
                <li><b>～さん (~san):</b> Sdr/i. ~ (sapaan hormat)</li>
                <li><b>～人 (～じん - ~jin):</b> Orang ~ (kewarganegaraan)</li>
                <li><b>先生 (せんせい - Sensei):</b> Guru / Dosen (tidak dipakai untuk profesi diri sendiri)</li>
                <li><b>学生 (がくせい - Gakusei):</b> Mahasiswa / Siswa</li>
                <li><b>会社員 (かいしゃいん - Kaishain):</b> Pegawai perusahaan</li>
                <li><b>社員 (しゃいん - Shain):</b> Karyawan perusahaan</li>
                <li><b>医者 (いしゃ - Isha):</b> Dokter</li>
                <li><b>だれ / どなた (Dare / Donata):</b> Siapa / Siapa (halus)</li>
                <li><b>～歳 (～さい - ~sai):</b> Umur ~ tahun</li>
                <li><b>何歳 (なんさい - Nansai) / おいくつ (Oikutsu):</b> Umur berapa</li>
                <li><b>はい (Hai):</b> Ya</li>
                <li><b>いいえ (Iie):</b> Tidak / Bukan</li>
            </ul>
        </div>

        <h4>2. Pola Kalimat & Tata Bahasa</h4>
        <ul>
            <li><b>Partikel は (wa) - Penunjuk Topik</b><br>
            Digunakan setelah subjek utama kalimat.<br>
            • <b>私 (わたし)</b>は ミラーです。 (Saya adalah Miller.)</li>
            
            <li><b>Partikel も (mo) - "Juga"</b><br>
            Menggantikan 'は' jika subjek kedua memiliki predikat yang sama dengan subjek pertama.<br>
            • マリアさん<b>も</b> ブラジル<b>人 (じん)</b>です。 (Maria juga orang Brasil.)</li>

            <li><b>Partikel の (no) - Kepemilikan/Penjelas</b><br>
            Menghubungkan dua kata benda.<br>
            • IMC<b>の</b> <b>社員 (しゃいん)</b> (Karyawan IMC)</li>
        </ul>

        <h4>3. Percakapan Singkat (Kaiwa)</h4>
        <p><b>Judul: はじめまして (Perkenalkan)</b></p>
        <p><i>ミラー: はじめまして。マイク・ミラーです。アメリカから <b>来 (き)</b>ました。どうぞ よろしく。 (Perkenalkan. Saya Mike Miller. Saya datang dari Amerika Serikat. Senang berkenalan dengan Anda.)<br>
        さとう: <b>佐藤 (さとう)</b>です。どうぞ よろしく。 (Saya Sato. Senang berkenalan dengan Anda.)</i></p>
    `,

    2: `
        <h3>📝 Bab 2: Kata Tunjuk Benda (Kore, Sore, Are)</h3>
        <p>Pada bab ini, kita mempelajari bagaimana cara menunjuk benda mati di sekitar kita berdasarkan posisinya.</p>

        <h4>1. Kosakata Bab 2 (Goi)</h4>
        <div class="materi-box" style="max-height: 200px; overflow-y: scroll; background-color: #f1f5f9;">
            <ul>
                <li><b>これ (Kore):</b> ini</li>
                <li><b>それ (Sore):</b> itu</li>
                <li><b>あれ (Are):</b> itu (jauh)</li>
                <li><b>この～ (Kono ~):</b> ~ ini</li>
                <li><b>その～ (Sono ~):</b> ~ itu</li>
                <li><b>あの～ (Ano ~):</b> ~ itu jauh</li>
                <li><b>本 (ほん - Hon):</b> buku</li>
                <li><b>辞書 (じしょ - Jisho):</b> kamus</li>
                <li><b>雑誌 (ざっし - Zasshi):</b> majalah</li>
                <li><b>新聞 (しんぶん - Shinbun):</b> koran</li>
                <li><b>ノート (No-to):</b> buku tulis/catatan</li>
                <li><b>手帳 (てちょう - Techou):</b> buku agenda</li>
                <li><b>名刺 (めいし - Meishi):</b> kartu nama</li>
                <li><b>カード (Ka-do):</b> kartu</li>
                <li><b>鉛筆 (えんぴつ - Enpitsu):</b> pensil</li>
                <li><b>ボールペン (Bo-rupen):</b> pulpen</li>
                <li><b>シャープペンシル (Sha-pupenshiru):</b> pensil mekanik</li>
                <li><b>かぎ (Kagi):</b> kunci</li>
                <li><b>時計 (とけい - Tokei):</b> jam / arloji</li>
                <li><b>傘 (かさ - Kasa):</b> payung</li>
                <li><b>かばん (Kaban):</b> tas</li>
                <li><b>CD (Shi-di-):</b> CD</li>
                <li><b>テレビ (Terebi):</b> televisi</li>
                <li><b>ラジオ (Rajio):</b> radio</li>
                <li><b>カメラ (Kamera):</b> kamera</li>
                <li><b>コンピューター (Konpyu-ta-):</b> komputer</li>
                <li><b>車 (くるま - Kuruma):</b> mobil</li>
                <li><b>机 (つくえ - Tsukue):</b> meja, meja tulis</li>
                <li><b>いす (Isu):</b> kursi</li>
                <li><b>チョコレート (Chokore-to):</b> coklat</li>
                <li><b>コーヒー (Ko-hi-):</b> kopi</li>
                <li><b>お土産 (おみやげ - Omiyage):</b> oleh-oleh</li>
                <li><b>英語 (えいご - Eigo):</b> bahasa Inggris</li>
                <li><b>日本語 (にほんご - Nihongo):</b> bahasa Jepang</li>
                <li><b>日本 (にほん - Nihon):</b> Jepang</li>
                <li><b>何 (なん - Nan):</b> apa</li>
                <li><b>違います (ちがいます - Chigaimasu):</b> Bukan. / Tidak. / Salah.</li>
                <li><b>これから お世話になります (これから おせわに なります - Korekara osewa ni narimasu):</b> Mulai sekarang, saya akan meminta bantuannya.</li>
                <li><b>こちらこそ よろしく お願いします (こちらこそ よろしく おねがいします - Kochirakoso yoroshiku onegaishimasu):</b> Ya, sama-sama.</li>
            </ul>
        </div>

        <h4>2. Pola Kalimat & Tata Bahasa</h4>
        <ul>
            <li><b>Kata Tunjuk Benda (Kore / Sore / Are)</b><br>
            Menunjukkan benda dan berfungsi sebagai Kata Benda.<br>
            • <b>これ</b>は だれの <b>傘 (かさ)</b>ですか。 (Ini payung siapa?)</li>
            
            <li><b>この / その / あの + Kata Benda</b><br>
            Jika menerangkan Kata Benda, dipakai この、その dan あの。<br>
            • <b>この本 (ほん)</b>は <b>私 (わたし)</b>のです。 (Buku ini kepunyaan saya.)</li>

            <li><b>そうです / 違います</b><br>
            Untuk jawaban positif digunakan <b>そうです</b> (Ya, betul). Untuk bentuk negatif digunakan <b>違 (ちが) います</b> (Bukan / Salah).<br>
            • それは <b>辞書 (じしょ)</b>ですか。 ･･･はい、<b>そうです</b>。 (Apakah itu kamus? ...Ya, betul.)</li>
        </ul>
    `,

    3: `
        <h3>📝 Bab 3: Kata Tunjuk Tempat & Arah (Koko, Soko, Asoko)</h3>
        <p>Bab ini fokus pada cara menunjuk keberadaan suatu lokasi, ruangan, negara, tempat penjualan, atau arah tempat.</p>

        <h4>1. Kosakata Bab 3 (Goi)</h4>
        <div class="materi-box" style="max-height: 200px; overflow-y: scroll; background-color: #f1f5f9;">
            <ul>
                <li><b>ここ (Koko):</b> Di sini</li>
                <li><b>そこ (Soko):</b> Di situ</li>
                <li><b>あそこ (Asoko):</b> Di sana</li>
                <li><b>どこ (Doko):</b> Di mana</li>
                <li><b>こちら (Kochira):</b> Sebelah sini (sopan)</li>
                <li><b>そちら (Sochira):</b> Sebelah situ (sopan)</li>
                <li><b>あちら (Achira):</b> Sebelah sana (sopan)</li>
                <li><b>どちら (Dochira):</b> Sebelah mana (sopan)</li>
                <li><b>食堂 (しょくどう - Shokudou):</b> Kantin</li>
                <li><b>事務所 (じむしょ - Jimusho):</b> Kantor</li>
                <li><b>会議室 (かいぎしつ - Kaigishitsu):</b> Ruang rapat</li>
                <li><b>受付 (うけつけ - Uketsuke):</b> Bagian penerima tamu / Resepsionis</li>
                <li><b>ロビー (Robi-):</b> Lobi</li>
                <li><b>部屋 (へや - Heya):</b> Kamar / Ruangan</li>
                <li><b>お手洗い (おてあらい - Otearai):</b> Toilet / Kamar kecil</li>
                <li><b>階段 (かいだん - Kaidan):</b> Tangga</li>
                <li><b>エレベーター (Erebe-ta-):</b> Lift</li>
                <li><b>エスカレーター (Esukare-ta-):</b> Eskalator</li>
                <li><b>お国 (おくに - Okuni):</b> Negara</li>
                <li><b>会社 (かいしゃ - Kaisha):</b> Perusahaan</li>
                <li><b>うち (Uchi):</b> Rumah</li>
                <li><b>電話 (でんわ - Denwa):</b> Telepon</li>
                <li><b>靴 (くつ - Kutsu):</b> Sepatu</li>
                <li><b>ネクタイ (Nekutai):</b> Dasi</li>
                <li><b>ワイン (Wain):</b> Anggur</li>
                <li><b>たばこ (Tabako):</b> Rokok</li>
                <li><b>売り場 (うりば - Uriba):</b> Tempat penjualan</li>
                <li><b>地下 (ちか - Chika):</b> Bawah tanah / Besemen</li>
                <li><b>～階 (～かい / ～がい - ~kai / ~gai):</b> Lantai ~</li>
                <li><b>何階 (なんがい - Nangai):</b> Lantai berapa</li>
                <li><b>円 (えん - En):</b> Yen</li>
                <li><b>いくら (Ikura):</b> Berapa harga</li>
                <li><b>百 (ひゃく - Hyaku):</b> Ratus</li>
                <li><b>千 (せん - Sen):</b> Ribu</li>
                <li><b>万 (まん - Man):</b> Puluh ribu</li>
            </ul>
        </div>

        <h4>2. Pola Kalimat & Tata Bahasa</h4>
        <ul>
            <li><b>Kata Benda は tempat です</b><br>
            Menyatakan lokasi suatu benda atau tempat.<br>
            • <b>ここ</b>は <b>食堂 (しょくどう)</b>です。 (Di sini kantin.)<br>
            • エレベーターは <b>あそこ</b>です。 (Lift di sana.)</li>
            
            <li><b>どこ / どちら</b><br>
            Digunakan untuk menanyakan tempat. どちら lebih sopan.<br>
            • <b>お手洗い (おてあらい)</b>は <b>どこ</b>ですか。 (Di mana toilet?)<br>
            • <b>山田 (やまだ)</b>さんは <b>会議室 (かいぎしつ)</b>es。 (Sdr. Yamada di ruang rapat.)</li>

            <li><b>Kata Benda 1 の Kata Benda 2 (Asal Buatan/Negara)</b><br>
            • それは <b>どこ</b>の <b>靴 (くつ)</b>ですか。 ･･･イタリアの <b>靴 (くつ)</b>です。 (Itu sepatu buatan mana? ...Sepatu buatan Italia.)</li>
        </ul>

        <h4>3. Percakapan Singkat (Kaiwa)</h4>
        <p><b>Judul: これを ください (Minta ini!)</b></p>
        <p><i>マリア: すみません。ワイン<b>売り場 (うりば)</b>は どこですか。<br>
        てんいん: <b>地下 (ちか)</b>1<b>階 (かい)</b>です。<br>
        マリア: すみません。そのワインを <b>見 (mi)</b>せてください。<br>
        てんいん: はい、どうぞ。<br>
        マリア: これは どこの ワインですか。<br>
        てんいん: <b>日本 (にほん)</b>のです。<br>
        マリア: いくらですか。<br>
        てんいん: 2,500<b>円 (えん)</b>です。<br>
        マリア: じゃ、これを ください.</i></p>
    `,
    4: `
    <h3>📝 Bab 4: Waktu, Hari & Aktivitas Sehari-hari</h3>
    <p>Pada bab ini, kita mempelajari cara menyebutkan waktu (jam, menit), nama hari, serta dasar-dasar perubahan kata kerja (positif, negatif, lampau).</p>

    <h4>1. Kosakata Bab 4 (Goi)</h4>
    <div class="materi-box" style="max-height: 200px; overflow-y: scroll; background-color: #f1f5f9;">
        <ul>
            <li><b>起きる (おきる - Okiru):</b> bangun</li>
            <li><b>寝る (ねる - Neru):</b> tidur</li>
            <li><b>働く (はたらく - Hataraku):</b> bekerja</li>
            <li><b>休む (やすむ - Yasumu):</b> beristirahat / libur</li>
            <li><b>勉強する (べんきょうする - Benkyou suru):</b> belajar</li>
            <li><b>終わる (おわる - Owaru):</b> selesai / berakhir</li>
            <li><b>デパート (Depa-to):</b> department store</li>
            <li><b>銀行 (ぎんこう - Ginkou):</b> bank</li>
            <li><b>郵便局 (ゆうびんきょく - Yuubinkyoku):</b> kantor pos</li>
            <li><b>図書館 (としょかん - Toshokan):</b> perpustakaan</li>
            <li><b>美術館 (びじゅつかん - Bijutsukan):</b> museum seni</li>
            <li><b>今 (いま - Ima):</b> sekarang</li>
            <li><b>～時 (～じ - ~ji):</b> jam ~</li>
            <li><b>～分 (～ふん / ～ぷん - ~fun / ~pun):</b> menit ~</li>
            <li><b>半 (はん - Han):</b> setengah (jam) / 30 menit</li>
            <li><b>何時 (なんじ - Nanji):</b> jam berapa</li>
            <li><b>何分 (なんぷん - Nanpun):</b> menit berapa</li>
            <li><b>午前 (ごぜん - Gozen):</b> AM / pagi (00.00 - 12.00)</li>
            <li><b>午後 (ごご - Gogo):</b> PM / sore-malam (12.00 - 24.00)</li>
            <li><b>朝 (あさ - Asa):</b> pagi</li>
            <li><b>昼 (ひる - Hiru):</b> siang</li>
            <li><b>晩 (ばん - Ban) / 夜 (よる - Yoru):</b> malam</li>
            <li><b>昨日 (きのう - Kinou):</b> kemarin</li>
            <li><b>今日 (きょう - Kyou):</b> hari ini</li>
            <li><b>明日 (あした - Ashita):</b> besok</li>
            <li><b>休み (やすみ - Yasumi):</b> istirahat / hari libur</li>
            <li><b>番号 (ばんごう - Bangou):</b> nomor</li>
            <li><b>何番 (なんばん - Nanban):</b> nomor berapa</li>
        </ul>
    </div>

    <h4>2. Pola Kalimat & Tata Bahasa</h4>
    <ul>
        <li><b>今 (いま) ～時 (じ) ～分 (ふん) です</b><br>
        Menyatakan waktu sekarang.<br>
        • 今は 7時30分 (しちじ さんじゅっぷん / しちじはん) です。 (Sekarang jam 7 lewat 30 menit / setengah 8.)</li>
        
        <li><b>Kata Kerja (Bentuk ます)</b><br>
        Kata kerja bahasa Jepang berubah sesuai waktu kejadian (Non-lampau vs Lampau) dan bentuk kalimat (Positif vs Negatif):<br>
        - <b>Positif (Sekarang/Akan datang):</b> ～ます (働きます - bekerja)<br>
        - <b>Negatif (Sekarang/Akan datang):</b> ～ません (働きません - tidak bekerja)<br>
        - <b>Positif (Lampau):</b> ～ました (働きました - telah bekerja)<br>
        - <b>Negatif (Lampau):</b> ～ませんでした (働きませんでした - telah tidak bekerja)</li>

        <li><b>Waktu に Kata Kerja</b><br>
        Partikel 'に' digunakan untuk menunjukkan waktu terjadinya suatu aktivitas fisik yang spesifik.<br>
        • わたしは 6時<b>に</b> 起きます。 (Saya bangun pada jam 6.)</li>

        <li><b>Kata Benda 1 から Kata Benda 2 まで</b><br>
        Menunjukkan awal ('から' - dari) dan akhir ('まで' - sampai) waktu atau tempat.<br>
        • 9時<b>から</b> 5時<b>まで</b> 働きます。 (Bekerja dari jam 9 sampai jam 5.)</li>
    </ul>

    <h4>3. Percakapan Singkat (Kaiwa)</h4>
    <p><b>Judul: そちらは 何時から 何時までですか</b></p>
    <p><i>おんなのひと: すみません。あすかの 美術館は 何時から 何時までですか。<br>
    てんいん: 9時から 5時までです。<br>
    おんなのひと: 休みは 何曜日ですか。<br>
    てんいん: 月曜日です。<br>
    おんなのひと: どうも ありがとう ございました。</i></p>
`,

    5: `
    <h3>📝 Bab 5: Perpindahan Tempat & Alat Transportasi</h3>
    <p>Bab ini membahas bagaimana cara menceritakan pergerakan atau perpindahan kita ke suatu tempat menggunakan alat transportasi, serta orang yang menemani perjalanan.</p>

    <h4>1. Kosakata Bab 5 (Goi)</h4>
    <div class="materi-box" style="max-height: 200px; overflow-y: scroll; background-color: #f1f5f9;">
        <ul>
            <li><b>行く (いく - Iku):</b> pergi</li>
            <li><b>来る (くる - Kuru):</b> datang</li>
            <li><b>帰る (かえる - Kaeru):</b> pulang</li>
            <li><b>学校 (がっこう - Gakkou):</b> sekolah</li>
            <li><b>スーパー (Su-pa-):</b> supermarket</li>
            <li><b>駅 (えき - Eki):</b> stasiun</li>
            <li><b>飛行機 (ひこうき - Hikouki):</b> pesawat terbang</li>
            <li><b>船 (ふね - Fune):</b> kapal laut</li>
            <li><b>電車 (でんしゃ - Densha):</b> kereta rel listrik</li>
            <li><b>地下鉄 (ちかてつ - Chikatetsu):</b> kereta bawah tanah</li>
            <li><b>新幹線 (しんかんせん - Shinkansen):</b> Shinkansen</li>
            <li><b>バス (Basu):</b> bus</li>
            <li><b>タクシー (Takushi-):</b> taksi</li>
            <li><b>自転車 (じてんしゃ - Jitensha):</b> sepeda</li>
            <li><b>歩いて (あるいて - Aruite):</b> berjalan kaki</li>
            <li><b>人 (ひと - Hito):</b> orang</li>
            <li><b>友達 (ともだち - Tomodachi):</b> teman</li>
            <li><b>彼 (かれ - Kare):</b> dia (laki-laki) / pacar</li>
            <li><b>彼女 (かのじょ - Kanojo):</b> dia (perempuan) / pacar</li>
            <li><b>家族 (かぞく - Kazoku):</b> keluarga</li>
            <li><b>一人で (ひとりで - Hitori de):</b> sendirian</li>
            <li><b>先週 (せんしゅう - Senshuu):</b> minggu lalu</li>
            <li><b>今週 (こんしゅう - Konshuu):</b> minggu ini</li>
            <li><b>来週 (らいしゅう - Raishuu):</b> minggu depan</li>
            <li><b>先月 (せんげつ - Sengetsu):</b> bulan lalu</li>
            <li><b>今月 (こんげつ - Kongetsu):</b> bulan ini</li>
            <li><b>来月 (らいげつ - Raigetsu):</b> bulan depan</li>
            <li><b>去年 (きょねん - Kyonen):</b> tahun lalu</li>
            <li><b>今年 (ことし - Kotoshi):</b> tahun ini</li>
            <li><b>来年 (らいねん - Rainen):</b> tahun depan</li>
            <li><b>誕生日 (たんじょうび - Tanjoubi):</b> hari ulang tahun</li>
            <li><b>いつ (Itsu):</b> kapan</li>
        </ul>
    </div>

    <h4>2. Pola Kalimat & Tata Bahasa</h4>
    <ul>
        <li><b>Kata Benda (Tempat) へ 行きます / 来ます / 帰ります</b><br>
        Partikel 'へ' (dibaca 'e') menunjukkan arah atau tujuan perpindahan tempat.<br>
        • わたしは 京都 (きょうと)<b>へ</b> 行きます。 (Saya pergi ke Kyoto.)</li>
        
        <li><b>どこ [へ] も 行きません / 行きませんでした</b><br>
        Untuk menyatakan penyangkalan total ke mana pun.<br>
        • 日曜日は どこ<b>へも</b> 行きませんでした。 (Hari Minggu kemarin saya tidak pergi ke mana-mana.)</li>

        <li><b>Kata Benda (Kendaraan) で 行きます / 来ます / 帰ります</b><br>
        Partikel 'で' menunjukkan sarana atau alat transportasi yang digunakan.<br>
        • 電車<b>で</b> 駅へ 行きます。 (Pergi ke stasiun menggunakan kereta.)</li>

        <li><b>Kata Benda (Orang) と 行きます / 来ます / 帰ります</b><br>
        Partikel 'と' menunjukkan orang (atau hewan) yang melakukan kegiatan bersama-sama.<br>
        • 家族<b>と</b> 日本へ 来ました。 (Saya datang ke Jepang bersama keluarga.)</li>
    </ul>

    <h4>3. Percakapan Singkat (Kaiwa)</h4>
    <p><b>Judul: 甲子園へ 行きますか</b></p>
    <p><i>さとう: 甲子園 (こうしえん)へ 行きますか。<br>
    サントス: はい、行きます。<br>
    さとう: 何で 行きますか。<br>
    サントス: 電車で 行きます。<br>
    さとう: 誰と 行きますか。<br>
    サントス: 友達と 行きます。</i></p>
`,
    kana: `
    <h3>📝 Tabel Hiragana & Katakana</h3>
    <p>Klik dan pelajari cara baca di bawah setiap huruf.</p>
    
    <div style="overflow-x:auto;">
        <h4>Hiragana</h4>
        <table class="kana-table">
            <thead><tr><th></th><th>a</th><th>i</th><th>u</th><th>e</th><th>o</th></tr></thead>
            <tbody>
                <tr><td>-</td><td>あ<small>a</small></td><td>い<small>i</small></td><td>う<small>u</small></td><td>え<small>e</small></td><td>お<small>o</small></td></tr>
                <tr><td>k</td><td>か<small>ka</small></td><td>き<small>ki</small></td><td>く<small>ku</small></td><td>け<small>ke</small></td><td>こ<small>ko</small></td></tr>
                <tr><td>s</td><td>さ<small>sa</small></td><td>し<small>shi</small></td><td>す<small>su</small></td><td>せ<small>se</small></td><td>そ<small>so</small></td></tr>
                <tr><td>t</td><td>た<small>ta</small></td><td>ち<small>chi</small></td><td>つ<small>tsu</small></td><td>て<small>te</small></td><td>と<small>to</small></td></tr>
                <tr><td>n</td><td>な<small>na</small></td><td>に<small>ni</small></td><td>ぬ<small>nu</small></td><td>ね<small>ne</small></td><td>の<small>no</small></td></tr>
                <tr><td>h</td><td>は<small>ha</small></td><td>ひ<small>hi</small></td><td>ふ<small>fu</small></td><td>へ<small>he</small></td><td>ほ<small>ho</small></td></tr>
                <tr><td>m</td><td>ま<small>ma</small></td><td>み<small>mi</small></td><td>む<small>mu</small></td><td>め<small>me</small></td><td>も<small>mo</small></td></tr>
                <tr><td>y</td><td>や<small>ya</small></td><td>-</td><td>ゆ<small>yu</small></td><td>-</td><td>よ<small>yo</small></td></tr>
                <tr><td>r</td><td>ら<small>ra</small></td><td>り<small>ri</small></td><td>る<small>ru</small></td><td>れ<small>re</small></td><td>ろ<small>ro</small></td></tr>
                <tr><td>w</td><td>わ<small>wa</small></td><td>-</td><td>-</td><td>-</td><td>を<small>wo</small></td></tr>
                <tr><td>n</td><td>ん<small>n</small></td><td>-</td><td>-</td><td>-</td><td>-</td></tr>
            </tbody>
        </table>

        <h4>Katakana</h4>
        <table class="kana-table">
            <thead><tr><th></th><th>a</th><th>i</th><th>u</th><th>e</th><th>o</th></tr></thead>
            <tbody>
                <tr><td>-</td><td>ア<small>a</small></td><td>イ<small>i</small></td><td>ウ<small>u</small></td><td>エ<small>e</small></td><td>オ<small>o</small></td></tr>
                <tr><td>k</td><td>カ<small>ka</small></td><td>キ<small>ki</small></td><td>ク<small>ku</small></td><td>ケ<small>ke</small></td><td>コ<small>ko</small></td></tr>
                <tr><td>s</td><td>サ<small>sa</small></td><td>シ<small>shi</small></td><td>ス<small>su</small></td><td>セ<small>se</small></td><td>ソ<small>so</small></td></tr>
                <tr><td>t</td><td>タ<small>ta</small></td><td>チ<small>chi</small></td><td>ツ<small>tsu</small></td><td>テ<small>te</small></td><td>ト<small>to</small></td></tr>
                <tr><td>n</td><td>ナ<small>na</small></td><td>ニ<small>ni</small></td><td>ヌ<small>nu</small></td><td>ネ<small>ne</small></td><td>ノ<small>no</small></td></tr>
                <tr><td>h</td><td>ハ<small>ha</small></td><td>ヒ<small>hi</small></td><td>フ<small>fu</small></td><td>ヘ<small>he</small></td><td>ホ<small>ho</small></td></tr>
                <tr><td>m</td><td>マ<small>ma</small></td><td>ミ<small>mi</small></td><td>ム<small>mu</small></td><td>メ<small>me</small></td><td>モ<small>mo</small></td></tr>
                <tr><td>y</td><td>ヤ<small>ya</small></td><td>-</td><td>ユ<small>yu</small></td><td>-</td><td>ヨ<small>yo</small></td></tr>
                <tr><td>r</td><td>ラ<small>ra</small></td><td>リ<small>ri</small></td><td>ル<small>ru</small></td><td>レ<small>re</small></td><td>ロ<small>ro</small></td></tr>
                <tr><td>w</td><td>ワ<small>wa</small></td><td>-</td><td>-</td><td>-</td><td>ヲ<small>wo</small></td></tr>
                <tr><td>n</td><td>ン<small>n</small></td><td>-</td><td>-</td><td>-</td><td>-</td></tr>
            </tbody>
        </table>
    </div>
`
};

// DATABASE SOAL KUIS (10 Soal per Bab) - UPDATED dengan Petunjuk Konteks
const questionsDatabase = {
    1: [
        { q: "私 (わたし) (＿＿) ミラーです。 (Memperkenalkan diri sendiri)", options: ["A. が", "B. は", "C. を", "D. も"], correct: 1, exp: "Partikel 'は' penunjuk topik." },
        { q: "マリアさん (＿＿) 学生 (がくせい) です。 (Menyatakan subjek kedua)", options: ["A. も", "B. は", "C. の", "D. が"], correct: 0, exp: "Partikel 'も' berarti 'juga'." },
        { q: "あの方 (かた) は (＿＿) ですか。 ...イーさんです。 (Menanyakan orang lain dengan sopan)", options: ["A. だれ", "B. どなた", "C. 何 (なん)", "D. どこ"], correct: 1, exp: "Bentuk sopan 'どなた'." },
        { q: "カリナさんは 医者 (いしゃ) (＿＿) じゃありません。 (Menyatakan penyangkalan profesi)", options: ["A. は", "B. なし (tanpa partikel)", "C. に", "D. も"], correct: 1, exp: "Pola kalimat negatif." },
        { q: "タワポンさんは (＿＿) ですか。 ...9歳 (さい) です。 (Menanyakan umur)", options: ["A. 何歳 (なんさい)", "B. 何年 (なんねん)", "C. どなた", "D. 何 (なに)"], correct: 0, exp: "Menanyakan umur." },
        { q: "IMC (＿＿) 社員 (しゃいん) です。 (Menjelaskan kepemilikan/asosiasi)", options: ["A. は", "B. が", "C. の", "D. を"], correct: 2, exp: "Partikel 'の' untuk kepemilikan/asosiasi." },
        { q: "ミラーさんは アメリカ (＿＿) です。 (Menyatakan asal negara)", options: ["A. 人 (じん)", "B. 歳 (さい)", "C. 名 (な)", "D. 方 (かた)"], correct: 0, exp: "Kewarganegaraan '人'." },
        { q: "お名前 (なまえ) (＿＿) 何 (なん) ですか。 (Menanyakan nama)", options: ["A. は", "B. が", "C. の", "D. に"], correct: 0, exp: "Menanyakan nama." },
        { q: "田中 (たなか) さん (＿＿) 先生 (せんせい) です。 (Menunjuk topik)", options: ["A. も", "B. は", "C. が", "D. を"], correct: 1, exp: "Penjelasan subjek." },
        { q: "あの人 (あのひと) (＿＿) 誰 (だれ) ですか。 (Menunjuk orang di kejauhan)", options: ["A. は", "B. が", "C. の", "D. も"], correct: 0, exp: "Menunjuk orang." }
    ],
    2: [
        { q: "(＿＿) は 私 (わたし) の 傘 (かさ) です。 (Menunjuk payung di tangan saya)", options: ["A. それ", "B. あれ", "C. これ", "D. どれ"], correct: 2, exp: "Benda dekat pembicara 'これ'." },
        { q: "この 本 (ほん) (＿＿) 私 (わたし) のです。 (Menunjuk buku di tangan saya)", options: ["A. は", "B. を", "C. が", "D. に"], correct: 0, exp: "Menjelaskan 'buku ini'." },
        { q: "それは 辞書 (じしょ) ですか。 ...はい、(＿＿)。 (Membenarkan pernyataan lawan bicara)", options: ["A. 違います (ちがいます)", "B. そうです", "C. わかりません", "D. ございます"], correct: 1, exp: "Konfirmasi positif." },
        { q: "これ (＿＿) 何 (なん) ですか。 (Menanyakan benda di dekat saya)", options: ["A. は", "B. を", "C. が", "D. に"], correct: 0, exp: "Menanyakan benda." },
        { q: "あれ (＿＿) 机 (つくえ) ですか。 (Menunjuk meja jauh)", options: ["A. は", "B. を", "C. も", "D. に"], correct: 0, exp: "Menanyakan benda jauh." },
        { q: "その 傘 (かさ) (＿＿) だれのですか。 (Menanyakan payung di dekat lawan bicara)", options: ["A. は", "B. を", "C. が", "D. も"], correct: 0, exp: "Menanyakan kepemilikan." },
        { q: "これ (＿＿) チョコレートです。 (Memberikan coklat yang saya pegang)", options: ["A. は", "B. を", "C. に", "D. で"], correct: 0, exp: "Pengenalan benda." },
        { q: "それ (＿＿) カメラですか。 (Menanyakan benda di dekat lawan bicara)", options: ["A. は", "B. が", "C. を", "D. に"], correct: 0, exp: "Pertanyaan konfirmasi." },
        { q: "これは 英語 (えいご) (＿＿) 本 (ほん) です。 (Menjelaskan isi buku yang saya pegang)", options: ["A. の", "B. は", "C. を", "D. が"], correct: 0, exp: "Menjelaskan isi buku." },
        { q: "いいえ、(＿＿)。 (Menyangkal pertanyaan lawan bicara)", options: ["A. そうです", "B. 違います (ちがいます)", "C. わかりません", "D. ございます"], correct: 1, exp: "Sangkalan." }
    ],
    3: [
        { q: "お手洗い (おてあらい) (＿＿) どこですか。 (Menanyakan letak toilet)", options: ["A. は", "B. を", "C. に", "D. も"], correct: 0, exp: "Partikel topik." },
        { q: "ここ (＿＿) 食堂 (しょくどう) です。 (Menunjuk tempat saya berdiri)", options: ["A. は", "B. を", "C. に", "D. が"], correct: 0, exp: "Penunjuk lokasi." },
        { q: "お国 (くに) (＿＿) どちらですか。 (Menanyakan negara lawan bicara dengan sopan)", options: ["A. は", "B. が", "C. を", "D. に"], correct: 0, exp: "Bentuk sopan menanyakan negara." },
        { q: "電話 (でんわ) (＿＿) あそこです。 (Menunjuk letak telepon di kejauhan)", options: ["A. は", "B. が", "C. を", "D. に"], correct: 0, exp: "Menunjuk lokasi benda." },
        { q: "ワイン (＿＿) 売り場 (うりば) は どこですか。 (Menanyakan bagian penjualan)", options: ["A. は", "B. が", "C. の", "D. を"], correct: 2, exp: "Asosiasi tempat." },
        { q: "エスカレーター (＿＿) どちらですか。 (Menanyakan letak eskalator dengan sopan)", options: ["A. は", "B. が", "C. を", "D. に"], correct: 0, exp: "Menanyakan lokasi." },
        { q: "あちら (＿＿) 会議室 (かいぎしつ) です。 (Menunjuk ke arah ruangan di kejauhan)", options: ["A. は", "B. を", "C. が", "D. に"], correct: 0, exp: "Penunjuk arah/tempat." },
        { q: "それ (＿＿) どこのですか。 (Menanyakan asal barang di dekat lawan bicara)", options: ["A. は", "B. が", "C. を", "D. に"], correct: 0, exp: "Menanyakan asal." },
        { q: "会社 (かいしゃ) (＿＿) ここです。 (Menunjuk tempat saya berada)", options: ["A. は", "B. を", "C. が", "D. に"], correct: 0, exp: "Penunjuk lokasi." },
        { q: "いくら (＿＿) ですか。 (Menanyakan harga, partikel?)", options: ["A. なし", "B. は", "C. が", "D. を"], correct: 0, exp: "Tanpa partikel." }
    ],
    4: [
        { q: "今 (いま) 何時 (なんじ) (＿＿) か。 (Menanyakan waktu sekarang)", options: ["A. です", "B. ます", "C. ません", "D. で"], correct: 0, exp: "Menanyakan jam." },
        { q: "6時 (ろくじ) (＿＿) 起きます (おきます)。 (Menyatakan waktu bangun)", options: ["A. に", "B. で", "C. を", "D. は"], correct: 0, exp: "Partikel waktu 'に'." },
        { q: "9時から 5時 (＿＿) 働きます (はたらきます)。 (Menyatakan durasi kerja)", options: ["A. まで", "B. に", "C. で", "D. を"], correct: 0, exp: "Batas waktu 'まで'." },
        { q: "昨日 (きのう) 勉強 (べんきょう) (＿＿)。 (Menyatakan kegiatan kemarin)", options: ["A. します", "B. しました", "C. しません", "D. しませんでした"], correct: 1, exp: "Bentuk lampau." },
        { q: "明日 (あした) 働き (＿＿)。休みです。 (Menyatakan tidak bekerja besok)", options: ["A. ます", "B. ました", "C. ません", "D. ませんでした"], correct: 2, exp: "Bentuk negatif masa depan." },
        { q: "今朝 (けさ) 何時 (なんじ) (＿＿) 起きましたか。 (Menanyakan waktu bangun tadi pagi)", options: ["A. に", "B. で", "C. を", "D. の"], correct: 0, exp: "Partikel waktu." },
        { q: "郵便局 (ゆうびんきょく) は 何時から (＿＿) ですか。 (Menanyakan jam tutup)", options: ["A. まで", "B. に", "C. で", "D. を"], correct: 0, exp: "Batas akhir." },
        { q: "毎日 (まいにち) 11時に (＿＿)。 (Rutinitas tidur setiap malam)", options: ["A. 寝ます (ねます)", "B. 寝ました", "C. 寝ません", "D. 寝ませんでした"], correct: 0, exp: "Kegiatan rutin." },
        { q: "昨日 (きのう) 働き (＿＿) か。 (Menanyakan apakah kemarin bekerja)", options: ["A. ます", "B. ました", "C. ません", "D. で"], correct: 1, exp: "Pertanyaan lampau." },
        { q: "休み (やすみ) (＿＿) 何曜日 (なにようび) ですか。 (Menanyakan hari libur)", options: ["A. は", "B. を", "C. に", "D. も"], correct: 0, exp: "Subjek kalimat." }
    ],
    5: [
        { q: "明日 (あした) 京都 (きょうと) (＿＿) 行きます (いきます)。 (Tujuan ke Kyoto)", options: ["A. へ", "B. に", "C. で", "D. を"], correct: 0, exp: "Partikel arah tujuan 'へ'." },
        { q: "何 (なに) (＿＿) 行きますか。 (Menanyakan kendaraan)", options: ["A. で", "B. に", "C. へ", "D. と"], correct: 0, exp: "Partikel sarana transportasi." },
        { q: "誰 (だれ) (＿＿) 行きますか。 (Menanyakan teman pergi)", options: ["A. と", "B. で", "C. へ", "D. に"], correct: 0, exp: "Partikel bersama orang." },
        { q: "どこ (＿＿) 行きませんでした。 (Penyangkalan pergi ke mana pun)", options: ["A. へも", "B. で", "C. と", "D. に"], correct: 0, exp: "Penyangkalan mutlak." },
        { q: "いつ 日本 (にほん) へ (＿＿) か。 (Menanyakan kapan datang/lampau)", options: ["A. 来ました (きました)", "B. 来ます", "C. 来ません", "D. 来ない"], correct: 0, exp: "Bentuk lampau." },
        { q: "新幹線 (しんかんせん) (＿＿) 行きます。 (Sarana transportasi)", options: ["A. で", "B. へ", "C. に", "D. を"], correct: 0, exp: "Sarana transportasi." },
        { q: "家族 (かぞく) (＿＿) 行きます。 (Pergi bersama keluarga)", options: ["A. と", "B. に", "C. へ", "D. で"], correct: 0, exp: "Bersama keluarga." },
        { q: "一人 (ひとり) (＿＿) 行きます。 (Pergi sendirian)", options: ["A. で", "B. に", "C. へ", "D. と"], correct: 0, exp: "Ungkapan '一人で'." },
        { q: "友達 (ともだち) (＿＿) 帰ります (かえります)。 (Pulang bersama teman)", options: ["A. と", "B. に", "C. へ", "D. で"], correct: 0, exp: "Bersama teman." },
        { q: "先週 (せんしゅう) (＿＿) 行きました。 (Menyatakan waktu pergi minggu lalu)", options: ["A. なし", "B. に", "C. で", "D. へ"], correct: 0, exp: "Waktu tidak perlu partikel." }
    ]
};

// METADATA BAB — dipakai untuk menyusun menu materi & kuis secara otomatis
const chapterInfo = {
    1: { title: "Perkenalan Diri", jp: "はじめまして", topic: "Partikel は, も, の" },
    2: { title: "Kata Tunjuk Benda", jp: "これ・それ・あれ", topic: "これ, この, そうです" },
    3: { title: "Tempat & Arah", jp: "ここ・そこ・あそこ", topic: "ここ, どこ, いくら" },
    4: { title: "Waktu & Aktivitas", jp: "何時から何時まで", topic: "時, から, まで, に" },
    5: { title: "Perjalanan", jp: "甲子園へ行きますか", topic: "へ, で, と, いつ" },
    6: { title: "Ajakan & Kegiatan Bersama", jp: "いっしょに行きませんか", topic: "ませんか, ましょう" },
    7: { title: "Memberi & Menerima", jp: "ごめんください", topic: "あげる, もらう, くれる" },
    8: { title: "Kata Sifat", jp: "そろそろ失礼します", topic: "い形容詞, な形容詞" },
    9: { title: "Kesukaan & Kemampuan", jp: "残念です", topic: "が, から, どうして" },
    10: { title: "Keberadaan & Posisi", jp: "チリはどこにありますか", topic: "あります, います" },
    11: { title: "Angka & Kata Penghitung", jp: "これ、お願いします", topic: "つ, 枚, 台, 人" },
    12: { title: "Masa Lalu & Perbandingan", jp: "お祭りはどうでしたか", topic: "かった, より, 一番" },
    13: { title: "Keinginan", jp: "別々にお願いします", topic: "ほしい, たい, に行く" },
    14: { title: "Bentuk て & Permintaan", jp: "梅田まで行ってください", topic: "てください, ています" },
    15: { title: "Izin & Larangan", jp: "いいお天気ですね", topic: "てもいい, てはいけない" },
    16: { title: "Urutan Kegiatan", jp: "お元気ですか", topic: "て, てから, くて" },
    17: { title: "Bentuk ない & Keharusan", jp: "どうしましたか", topic: "ないで, なければ" },
    18: { title: "Bentuk Kamus & Kemampuan", jp: "趣味は何ですか", topic: "ことができます, まえに" },
    19: { title: "Bentuk た & Kebiasaan", jp: "ダイエットはあしたからします", topic: "たり, たあとで" },
    20: { title: "Bentuk Biasa & Pendapat", jp: "夏休みはどうしますか", topic: "普通形, と思います" },
    21: { title: "Pengalaman", jp: "食べたことがあります", topic: "たことがあります" },
    22: { title: "Saran & Dugaan", jp: "運動したほうがいいです", topic: "たほうがいい, でしょう" },
    23: { title: "Menawarkan Bantuan", jp: "お手伝いしましょうか", topic: "てあげる, てくれる, てもらう" },
    24: { title: "Meminta Bantuan", jp: "手伝ってくれますか", topic: "てくれませんか, てもらえませんか" },
    25: { title: "Syarat & Konsesi", jp: "日本の生活に慣れました", topic: "たら, ても" }
};

const kanaInfo = {
    title: "Hiragana & Katakana",
    jp: "ひらがな・カタカナ",
    topic: "46 + 46 huruf dasar"
};