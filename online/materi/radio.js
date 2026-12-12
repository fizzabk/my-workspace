window.MATERI = window.MATERI || {};
window.MATERI.radio = {
  judul: 'Radio Komunikasi Hytera',
  desk: 'Dari dasar gelombang radio, teknologi DMR, produk Hytera, programming, repeater, antena, sampai troubleshooting dan prosedur komunikasi.',
  bab: [
    {
      id: 'r1', judul: 'Dasar-Dasar Komunikasi Radio', durasi: '20 menit',
      tujuan: ['Memahami gelombang elektromagnetik, frekuensi dan panjang gelombang', 'Mengenal pembagian band HF, VHF dan UHF', 'Membedakan simplex, half-duplex dan full-duplex', 'Menghitung jangkauan radio secara kasar'],
      isi: `
<h3>1. Apa itu komunikasi radio?</h3>
<p>Komunikasi radio adalah pengiriman informasi (suara, data, lokasi) memakai <b>gelombang elektromagnetik</b> yang merambat di udara dengan kecepatan cahaya, sekitar <b>3 × 10⁸ m/s</b>. Sistem radio dua arah (two-way radio) seperti handy talky (HT), radio rig dan repeater dipakai di tambang, pabrik, keamanan, transportasi, event, rumah sakit dan instansi pemerintah karena cepat (sekali tekan PTT langsung bicara), bisa ke banyak orang sekaligus, dan tidak bergantung pada jaringan seluler.</p>

<h3>2. Frekuensi dan panjang gelombang</h3>
<p><b>Frekuensi (f)</b> adalah jumlah getaran per detik, satuannya Hertz (Hz). <b>Panjang gelombang (λ)</b> adalah jarak satu getaran penuh. Keduanya terhubung lewat rumus:</p>
<div class="box rumus">λ = c ÷ f &nbsp;&nbsp;→&nbsp;&nbsp; λ (meter) ≈ 300 ÷ f (MHz)</div>
<p>Contoh: radio VHF 150 MHz → λ = 300 ÷ 150 = <b>2 meter</b>. Radio UHF 450 MHz → λ = 300 ÷ 450 ≈ <b>0,67 meter</b>. Panjang antena biasanya pecahan dari λ, misalnya antena ¼λ pada 450 MHz ≈ 16,7 cm. Itulah sebabnya antena HT UHF lebih pendek dari antena HT VHF.</p>

<h3>3. Pembagian band frekuensi</h3>
<table>
<thead><tr><th>Band</th><th>Rentang</th><th>Karakter</th><th>Contoh pemakaian</th></tr></thead>
<tbody>
<tr><td>HF</td><td>3–30 MHz</td><td>Bisa memantul di ionosfer, jarak sangat jauh, antena besar</td><td>Komunikasi antar pulau, maritim, militer</td></tr>
<tr><td>VHF</td><td>30–300 MHz</td><td>Jangkauan baik di area terbuka, hutan, laut, perkebunan</td><td>Radio dua arah 136–174 MHz, maritim, penerbangan</td></tr>
<tr><td>UHF</td><td>300 MHz–3 GHz</td><td>Lebih tembus gedung dan area urban, antena pendek</td><td>Radio dua arah 400–470/527 MHz, gedung, pabrik, kota</td></tr>
</tbody></table>
<div class="box tip"><b>Tips memilih:</b> area terbuka dan luas (perkebunan, tambang terbuka, laut) cenderung cocok <b>VHF</b>. Area penuh gedung beton, basement, pabrik dan kota cenderung cocok <b>UHF</b>. Keputusan akhir tetap ditentukan survey lapangan dan frekuensi yang diizinkan.</div>

<h3>4. Modulasi: analog dan digital</h3>
<p><b>Modulasi</b> adalah cara "menumpangkan" suara ke gelombang pembawa. Radio dua arah analog memakai <b>FM</b> (Frequency Modulation) dengan lebar kanal 12,5 kHz atau 25 kHz. Radio digital seperti <b>DMR</b> mengubah suara menjadi data biner (dengan vocoder), lalu mengirimnya memakai modulasi digital <b>4FSK</b>. Keuntungan digital: suara tetap jernih sampai batas jangkauan, ada fitur data (SMS, GPS), enkripsi, dan pemakaian kanal lebih efisien.</p>

<h3>5. Mode komunikasi</h3>
<ul>
<li><b>Simplex</b>: kirim dan terima di frekuensi yang sama, bergantian. Contoh: HT ke HT langsung (talk-around).</li>
<li><b>Half-duplex</b>: frekuensi kirim (TX) dan terima (RX) berbeda, tetapi tetap bergantian. Ini mode umum saat memakai <b>repeater</b>.</li>
<li><b>Full-duplex</b>: kirim dan terima bersamaan seperti telepon. Repeater sendiri bekerja full-duplex (menerima sambil memancarkan ulang).</li>
</ul>

<h3>6. Daya pancar dan satuan dBm</h3>
<p>Daya sering dinyatakan dalam <b>dBm</b> (desibel relatif 1 miliwatt):</p>
<div class="box rumus">P(dBm) = 10 × log₁₀ ( P(mW) )</div>
<table><thead><tr><th>Watt</th><th>dBm</th></tr></thead><tbody>
<tr><td>1 W</td><td>30 dBm</td></tr><tr><td>4 W</td><td>36 dBm</td></tr><tr><td>5 W (HT umum)</td><td>37 dBm</td></tr>
<tr><td>25 W (rig)</td><td>44 dBm</td></tr><tr><td>50 W (repeater/rig)</td><td>47 dBm</td></tr></tbody></table>
<p>Ingat aturan cepat: <b>+3 dB = daya 2×</b>, <b>+10 dB = daya 10×</b>. Menaikkan daya dari 5 W ke 10 W hanya menambah 3 dB, jadi jangkauan tidak otomatis jadi dua kali lipat.</p>

<h3>7. Propagasi dan jangkauan</h3>
<p>VHF dan UHF merambat <b>line of sight (LOS)</b>: antena pengirim dan penerima sebaiknya "saling melihat". Penghalang seperti bukit, gedung dan pepohonan lebat melemahkan sinyal. Karena bumi melengkung, ada batas <b>radio horizon</b>:</p>
<div class="box rumus">d (km) ≈ 4,12 × ( √h₁ + √h₂ ) &nbsp;&nbsp; h₁, h₂ = tinggi antena dalam meter</div>
<p><b>Contoh soal:</b> antena repeater di tower 30 m, HT dipegang di ketinggian 1,5 m.<br>d ≈ 4,12 × (√30 + √1,5) = 4,12 × (5,48 + 1,22) ≈ <b>27,6 km</b>. Ini batas teoretis di medan datar; di lapangan jangkauan sebenarnya juga dipengaruhi daya, gain antena, loss kabel, penghalang dan noise.</p>
<div class="box warn"><b>Kesimpulan penting:</b> cara paling efektif menambah jangkauan biasanya adalah <b>menaikkan antena</b> (repeater di tempat tinggi), bukan sekadar menaikkan daya.</div>
`,
      kuis: [
        { q: 'Berapa panjang gelombang radio 300 MHz?', o: ['0,5 m', '1 m', '2 m', '3 m'], a: 1, e: 'λ ≈ 300 ÷ f(MHz) = 300 ÷ 300 = 1 meter.' },
        { q: 'Band yang umumnya lebih baik menembus area gedung dan perkotaan adalah…', o: ['HF', 'VHF', 'UHF', 'LF'], a: 2, e: 'UHF punya panjang gelombang lebih pendek sehingga lebih mudah masuk lewat celah dan bukaan gedung.' },
        { q: 'HT 5 W setara dengan…', o: ['30 dBm', '37 dBm', '44 dBm', '47 dBm'], a: 1, e: '5 W = 5000 mW → 10 log(5000) ≈ 37 dBm.' },
        { q: 'Komunikasi lewat repeater dari sisi HT termasuk mode…', o: ['Simplex', 'Half-duplex', 'Full-duplex', 'Broadcast'], a: 1, e: 'HT memakai frekuensi TX dan RX berbeda, tetapi bicara bergantian (tekan PTT), jadi half-duplex.' },
        { q: 'Cara paling efektif menambah jangkauan VHF/UHF umumnya adalah…', o: ['Menaikkan daya 2×', 'Menaikkan tinggi antena', 'Memakai kabel lebih panjang', 'Mengganti baterai'], a: 1, e: 'Propagasi bersifat line of sight; tinggi antena memperluas radio horizon secara signifikan.' },
      ],
    },
    {
      id: 'r2', judul: 'Teknologi DMR (Digital Mobile Radio)', durasi: '25 menit',
      tujuan: ['Memahami standar DMR dan Tier I/II/III', 'Memahami TDMA 2 slot', 'Mengenal color code, talkgroup, contact dan zone', 'Membandingkan DMR dengan analog'],
      isi: `
<h3>1. Standar DMR</h3>
<p><b>DMR</b> adalah standar radio digital terbuka dari <b>ETSI</b> (European Telecommunications Standards Institute). Karena terbuka, radio DMR dari pabrikan berbeda pada dasarnya bisa saling berkomunikasi untuk fitur dasar (panggilan suara grup dan privat), walau fitur khusus pabrikan bisa berbeda. Hytera adalah salah satu pabrikan DMR terbesar.</p>
<table><thead><tr><th>Tier</th><th>Keterangan</th></tr></thead><tbody>
<tr><td>Tier I</td><td>Radio digital sederhana, tanpa lisensi di beberapa negara (pita 446 MHz), daya rendah, tanpa repeater.</td></tr>
<tr><td>Tier II</td><td>Konvensional berlisensi, mendukung repeater, TDMA 2 slot. Paling banyak dipakai di industri.</td></tr>
<tr><td>Tier III</td><td>Sistem <b>trunking</b>: kanal dibagi otomatis oleh pengendali untuk ratusan sampai ribuan pengguna.</td></tr></tbody></table>

<h3>2. TDMA 2 slot: satu frekuensi, dua percakapan</h3>
<p>DMR memakai <b>TDMA</b> (Time Division Multiple Access). Satu kanal 12,5 kHz dibagi menjadi dua <b>timeslot</b> bergantian masing-masing 30 milidetik. Artinya satu frekuensi repeater bisa melayani <b>dua percakapan terpisah sekaligus</b>, setara efisiensi kanal 6,25 kHz.</p>
<svg viewBox="0 0 600 120" class="diagram" role="img" aria-label="Diagram TDMA dua slot">
<text x="0" y="16" font-size="13" fill="currentColor">Satu frekuensi 12,5 kHz (waktu →)</text>
<g font-size="12" text-anchor="middle">
<rect x="0" y="30" width="72" height="40" fill="#ff7a1a"/><text x="36" y="55" fill="#fff">Slot 1</text>
<rect x="75" y="30" width="72" height="40" fill="#1f5eff"/><text x="111" y="55" fill="#fff">Slot 2</text>
<rect x="150" y="30" width="72" height="40" fill="#ff7a1a"/><text x="186" y="55" fill="#fff">Slot 1</text>
<rect x="225" y="30" width="72" height="40" fill="#1f5eff"/><text x="261" y="55" fill="#fff">Slot 2</text>
<rect x="300" y="30" width="72" height="40" fill="#ff7a1a"/><text x="336" y="55" fill="#fff">Slot 1</text>
<rect x="375" y="30" width="72" height="40" fill="#1f5eff"/><text x="411" y="55" fill="#fff">Slot 2</text>
<rect x="450" y="30" width="72" height="40" fill="#ff7a1a"/><text x="486" y="55" fill="#fff">Slot 1</text>
<rect x="525" y="30" width="72" height="40" fill="#1f5eff"/><text x="561" y="55" fill="#fff">Slot 2</text>
</g>
<text x="0" y="95" font-size="12" fill="currentColor">Slot 1 = percakapan grup Keamanan · Slot 2 = percakapan grup Operasional</text>
<text x="0" y="113" font-size="12" fill="currentColor">Tiap slot 30 ms, satu frame 60 ms</text>
</svg>
<p>Karena HT hanya memancar setengah waktu, konsumsi baterai lebih hemat dibanding analog (pabrikan sering menyebut hingga sekitar 40% lebih awet, tergantung pola pemakaian).</p>

<h3>3. Vocoder dan kualitas suara</h3>
<p>Suara dikompres oleh <b>vocoder AMBE+2</b>. Ada juga <b>FEC</b> (Forward Error Correction) yang memperbaiki bit yang rusak. Hasilnya: di analog, suara makin berdesis saat menjauh; di DMR, suara tetap jernih sampai titik tertentu lalu putus. Fenomena ini disebut <b>"digital cliff"</b>.</p>

<h3>4. Istilah wajib dalam DMR</h3>
<table><thead><tr><th>Istilah</th><th>Fungsi</th></tr></thead><tbody>
<tr><td><b>Color Code (CC)</b></td><td>Nilai 0–15, mirip "kode akses" repeater. HT dan repeater harus memakai CC yang sama, kalau tidak suara tidak terbuka.</td></tr>
<tr><td><b>Timeslot (TS)</b></td><td>Slot 1 atau 2 yang dipakai kanal tersebut.</td></tr>
<tr><td><b>Radio ID</b></td><td>Nomor unik setiap radio, dipakai untuk private call, identitas penelepon dan GPS.</td></tr>
<tr><td><b>Talkgroup (Group Call)</b></td><td>Kelompok pengguna, misalnya "Keamanan", "Gudang", "Maintenance".</td></tr>
<tr><td><b>Private Call</b></td><td>Panggilan satu lawan satu ke Radio ID tertentu.</td></tr>
<tr><td><b>All Call</b></td><td>Panggilan ke semua radio (biasanya untuk pengumuman darurat).</td></tr>
<tr><td><b>RX Group List</b></td><td>Daftar talkgroup yang akan didengar oleh sebuah kanal.</td></tr>
<tr><td><b>Zone</b></td><td>Kumpulan kanal, misalnya Zone "Site A" berisi 16 kanal.</td></tr>
<tr><td><b>Contact</b></td><td>Buku alamat berisi talkgroup dan Radio ID.</td></tr></tbody></table>

<h3>5. Fitur digital yang sering dipakai</h3>
<ul>
<li><b>Text message (SMS)</b> antar radio.</li>
<li><b>GPS</b> dan pelacakan lokasi di software dispatcher.</li>
<li><b>Emergency</b>: tombol darurat mengirim alarm dan membuka mikrofon otomatis.</li>
<li><b>Man Down / Lone Worker</b>: alarm jika radio terjatuh/tidak bergerak atau tidak ada aktivitas.</li>
<li><b>Enkripsi</b>: Basic, Enhanced, sampai AES-256 (tergantung model dan lisensi).</li>
<li><b>Remote kill / stun</b>: menonaktifkan radio yang hilang.</li>
</ul>

<h3>6. Analog vs DMR</h3>
<table><thead><tr><th>Aspek</th><th>Analog FM</th><th>DMR</th></tr></thead><tbody>
<tr><td>Kapasitas per frekuensi</td><td>1 percakapan</td><td>2 percakapan (2 slot)</td></tr>
<tr><td>Kualitas di tepi jangkauan</td><td>Makin berdesis</td><td>Jernih lalu putus</td></tr>
<tr><td>Data & GPS</td><td>Terbatas</td><td>Bawaan</td></tr>
<tr><td>Privasi</td><td>Mudah disadap</td><td>Bisa dienkripsi</td></tr>
<tr><td>Kompatibilitas</td><td>Universal</td><td>Banyak radio DMR punya mode analog juga</td></tr></tbody></table>
<div class="box tip">Hampir semua radio DMR Hytera bisa bekerja <b>mixed mode</b> (analog dan digital), sehingga migrasi bisa dilakukan bertahap.</div>
`,
      kuis: [
        { q: 'Satu kanal repeater DMR 12,5 kHz dapat membawa berapa percakapan sekaligus?', o: ['1', '2', '4', '8'], a: 1, e: 'TDMA membagi kanal menjadi 2 timeslot.' },
        { q: 'HT dan repeater tidak bisa saling membuka suara walau frekuensi sama. Penyebab paling umum di DMR adalah…', o: ['Baterai lemah', 'Color code berbeda', 'Antena terlalu panjang', 'Volume kecil'], a: 1, e: 'Color code (0–15) harus sama antara radio dan repeater.' },
        { q: 'Tier DMR yang merupakan sistem trunking adalah…', o: ['Tier I', 'Tier II', 'Tier III', 'Tier IV'], a: 2, e: 'Tier III adalah trunking dengan pengendali kanal otomatis.' },
        { q: 'Kumpulan kanal dalam radio disebut…', o: ['Contact', 'Zone', 'Talkgroup', 'Color code'], a: 1, e: 'Zone mengelompokkan kanal, misalnya per lokasi.' },
        { q: 'Vocoder yang dipakai DMR adalah…', o: ['G.711', 'AMBE+2', 'MP3', 'Opus'], a: 1, e: 'DMR memakai vocoder AMBE+2.' },
      ],
    },
    {
      id: 'r3', judul: 'Mengenal Lini Produk dan Sistem Hytera', durasi: '20 menit',
      tujuan: ['Mengenal kategori produk Hytera', 'Memahami sistem multi-site dan trunking', 'Memahami radio PoC dan hybrid DMR-LTE', 'Memilih produk sesuai kebutuhan'],
      isi: `
<h3>1. Tentang Hytera</h3>
<p>Hytera adalah pabrikan perangkat komunikasi radio profesional (PMR/LMR) yang memproduksi radio DMR, TETRA, PDT, PoC (Push-to-talk over Cellular), sistem dispatcher, sampai solusi broadband. Nama seri dan model bisa berganti per generasi, jadi selalu cek datasheet terbaru dari distributor resmi.</p>

<h3>2. Kategori perangkat</h3>
<table><thead><tr><th>Kategori</th><th>Contoh seri</th><th>Ciri dan pemakaian</th></tr></thead><tbody>
<tr><td><b>Portable (HT)</b></td><td>Seri HP (mis. HP78x, HP68x, HP70x), seri PD lama (mis. PD785)</td><td>Dibawa personel. Daya umumnya hingga 5 W, ada versi dengan layar, GPS, Bluetooth, IP67/IP68.</td></tr>
<tr><td><b>Mobile (Rig)</b></td><td>Seri HM (mis. HM78x), seri MD lama (mis. MD785)</td><td>Dipasang di kendaraan atau meja (base station). Daya 25–50 W, butuh antena luar dan power supply.</td></tr>
<tr><td><b>Repeater</b></td><td>Seri HR (mis. HR106x, HR65x)</td><td>Memancarkan ulang sinyal agar jangkauan luas. Biasanya 2 slot DMR, bisa disambung lewat IP.</td></tr>
<tr><td><b>Radio PoC</b></td><td>Seri PNC</td><td>Komunikasi PTT lewat jaringan 4G/LTE, jangkauan nasional selama ada sinyal seluler.</td></tr>
<tr><td><b>Hybrid DMR + LTE</b></td><td>Seri PDC</td><td>Gabungan radio DMR dan smartphone; pindah antara jaringan radio dan seluler.</td></tr>
<tr><td><b>Intrinsically Safe (Ex)</b></td><td>Seri dengan sertifikasi ATEX/IECEx</td><td>Untuk area mudah meledak: migas, kimia, tambang batubara.</td></tr>
<tr><td><b>Body camera</b></td><td>Seri VM</td><td>Rekam video lapangan, sebagian bisa terintegrasi PTT.</td></tr></tbody></table>

<h3>3. Sistem dan topologi</h3>
<ul>
<li><b>Konvensional single site</b>: satu repeater, cocok untuk satu area (pabrik, kawasan).</li>
<li><b>IP Multi-site Connect</b>: beberapa repeater di lokasi berbeda dihubungkan lewat jaringan IP sehingga pengguna di site A bisa bicara dengan site B. Cocok untuk perusahaan multi-lokasi atau jalur panjang (jalan tambang, pipa, jalan tol).</li>
<li><b>XPT (Extended Pseudo Trunk)</b>: trunking "ringan" tanpa controller khusus. Beberapa repeater dalam satu site berbagi kanal secara otomatis sehingga kapasitas pengguna meningkat.</li>
<li><b>Tier III Trunking</b>: sistem besar dengan controller, cocok untuk ribuan pengguna seperti bandara, kota, atau BUMN besar.</li>
<li><b>Dispatcher</b>: software di PC untuk memantau, merekam percakapan, melihat posisi GPS dan mengirim pesan.</li>
</ul>

<h3>4. Panduan memilih produk</h3>
<table><thead><tr><th>Kebutuhan</th><th>Rekomendasi umum</th></tr></thead><tbody>
<tr><td>Area kecil satu gedung, &lt; 1 km</td><td>HT saja (simplex), tanpa repeater</td></tr>
<tr><td>Kawasan pabrik / perkebunan beberapa km</td><td>HT + 1 repeater di titik tinggi + rig di pos</td></tr>
<tr><td>Beberapa lokasi berjauhan</td><td>Repeater per site + IP Multi-site Connect</td></tr>
<tr><td>Banyak grup, pengguna padat</td><td>XPT atau Tier III trunking</td></tr>
<tr><td>Antar kota / nasional, ada 4G</td><td>Radio PoC atau hybrid DMR-LTE</td></tr>
<tr><td>Area migas / gas mudah terbakar</td><td>Radio bersertifikat Ex (ATEX/IECEx)</td></tr></tbody></table>

<h3>5. Spesifikasi yang wajib dibaca di datasheet</h3>
<ul>
<li><b>Rentang frekuensi</b> (harus cocok dengan frekuensi izin, mis. VHF 136–174 MHz atau UHF 400–470 MHz).</li>
<li><b>Daya output</b> (HT 1/5 W, rig 25/45/50 W).</li>
<li><b>Jumlah kanal dan zone</b>.</li>
<li><b>Proteksi IP</b>: IP54 tahan cipratan, IP67 tahan rendam 1 m 30 menit, IP68 tahan rendam lebih dalam/lama sesuai klaim pabrikan.</li>
<li><b>Kapasitas baterai</b> (mAh) dan estimasi lama pakai (biasanya pola 5-5-90: 5% bicara, 5% terima, 90% siaga).</li>
<li><b>Fitur</b>: GPS, Bluetooth, man down, enkripsi, recording, Wi-Fi.</li>
</ul>
`,
      kuis: [
        { q: 'Radio yang dipasang di kendaraan dengan daya 25–50 W disebut…', o: ['Portable', 'Mobile/rig', 'Repeater', 'PoC'], a: 1, e: 'Mobile radio (rig) dipasang di kendaraan atau meja dengan antena luar.' },
        { q: 'Untuk menghubungkan repeater di dua kota berbeda lewat jaringan IP dipakai…', o: ['Simplex', 'IP Multi-site Connect', 'Talk-around', 'Scan'], a: 1, e: 'IP Multi-site Connect menyambungkan beberapa repeater melalui IP.' },
        { q: 'Radio PoC berkomunikasi melalui…', o: ['Satelit', 'Jaringan seluler/LTE', 'Kabel telepon', 'HF'], a: 1, e: 'PoC = Push-to-talk over Cellular.' },
        { q: 'Area tambang batubara bawah tanah sebaiknya memakai radio…', o: ['Biasa IP54', 'Bersertifikat Ex (ATEX/IECEx)', 'Mainan', 'Analog saja'], a: 1, e: 'Area mudah meledak wajib memakai perangkat intrinsically safe.' },
        { q: 'Pola pemakaian 5-5-90 artinya…', o: ['5 W, 5 kanal, 90 menit', '5% bicara, 5% terima, 90% siaga', '5 km, 5 zone, 90 HT', 'Tidak ada arti'], a: 1, e: 'Itu standar perhitungan umur baterai.' },
      ],
    },
    {
      id: 'r4', judul: 'Programming Radio dengan CPS', durasi: '25 menit',
      tujuan: ['Menyiapkan alat programming', 'Memahami alur read–edit–write', 'Membuat kanal digital dan analog', 'Mengatur contact, RX group, zone dan kunci'],
      isi: `
<h3>1. Perlengkapan</h3>
<ul>
<li>Software <b>CPS (Customer Programming Software)</b> Hytera yang sesuai seri radio.</li>
<li><b>Kabel programming</b> resmi sesuai model (USB ke konektor aksesoris radio).</li>
<li>Driver kabel/radio terpasang di PC (Windows).</li>
<li>Radio dengan baterai penuh. <b>Jangan sampai mati saat proses write.</b></li>
<li>Data rencana: frekuensi izin, color code, timeslot, daftar talkgroup, Radio ID.</li>
</ul>

<h3>2. Alur kerja aman</h3>
<ol>
<li>Sambungkan kabel, nyalakan radio.</li>
<li><b>Read</b> data dari radio, lalu <b>simpan sebagai file backup</b> sebelum mengubah apa pun.</li>
<li>Edit parameter di CPS.</li>
<li><b>Write</b> ke radio, tunggu sampai selesai 100%.</li>
<li>Uji: panggil radio lain, cek suara, cek tampilan nama kanal.</li>
<li>Simpan file final dengan nama jelas, misalnya <code>PabrikA_HP78x_v2.rdt</code>.</li>
</ol>
<div class="box tip"><b>Cara cepat untuk banyak radio:</b> program satu radio sampai sempurna, simpan file, lalu write file yang sama ke radio lain. Ubah hanya <b>Radio ID</b> dan <b>nama radio</b> masing-masing.</div>

<h3>3. Parameter kanal digital</h3>
<table><thead><tr><th>Parameter</th><th>Contoh</th><th>Keterangan</th></tr></thead><tbody>
<tr><td>Channel Name</td><td>SEC-RPT</td><td>Nama yang tampil di layar</td></tr>
<tr><td>Channel Type</td><td>Digital</td><td>Digital / Analog</td></tr>
<tr><td>RX Frequency</td><td>4xx.xxx MHz</td><td>Frekuensi output repeater (yang didengar HT)</td></tr>
<tr><td>TX Frequency</td><td>4xx.xxx MHz</td><td>Frekuensi input repeater (selisih = offset)</td></tr>
<tr><td>Color Code</td><td>1</td><td>Harus sama dengan repeater</td></tr>
<tr><td>Timeslot</td><td>1</td><td>Slot 1 atau 2</td></tr>
<tr><td>TX Contact</td><td>TG Keamanan</td><td>Talkgroup tujuan saat PTT</td></tr>
<tr><td>RX Group List</td><td>RG Keamanan</td><td>Grup yang didengar</td></tr>
<tr><td>Power</td><td>High / Low</td><td>Pakai Low jika dekat untuk hemat baterai</td></tr>
<tr><td>TOT (Time Out Timer)</td><td>60 detik</td><td>Membatasi lama PTT agar kanal tidak terkunci</td></tr>
<tr><td>Admit Criteria</td><td>Color Code Free</td><td>Radio hanya memancar jika kanal sedang kosong</td></tr></tbody></table>

<h3>4. Parameter kanal analog</h3>
<ul>
<li><b>Bandwidth</b>: 12,5 kHz (narrow) atau 25 kHz (wide). Harus sama di semua radio.</li>
<li><b>CTCSS / DCS</b> (tone squelch): misalnya 88,5 Hz atau D023N. Berfungsi seperti "filter" supaya radio hanya membuka suara dari radio yang memakai tone sama. Ini bukan enkripsi.</li>
<li><b>Squelch level</b>: ambang batas sinyal agar desis tidak terdengar.</li>
</ul>

<h3>5. Contoh struktur untuk pabrik</h3>
<table><thead><tr><th>Zone</th><th>Kanal</th><th>Slot</th><th>Talkgroup</th></tr></thead><tbody>
<tr><td rowspan="4">Pabrik</td><td>1 Keamanan</td><td>TS1</td><td>TG 101</td></tr>
<tr><td>2 Produksi</td><td>TS1</td><td>TG 102</td></tr>
<tr><td>3 Maintenance</td><td>TS2</td><td>TG 103</td></tr>
<tr><td>4 Gudang</td><td>TS2</td><td>TG 104</td></tr>
<tr><td>Darurat</td><td>16 Direct</td><td>—</td><td>Simplex (tanpa repeater)</td></tr></tbody></table>
<div class="box tip">Sediakan selalu satu kanal <b>simplex/talk-around</b> sebagai cadangan jika repeater mati.</div>

<h3>6. Pengaturan keamanan</h3>
<ul>
<li><b>Password read/write</b> CPS agar radio tidak bisa diprogram sembarang orang.</li>
<li><b>Enkripsi</b> dengan kunci yang sama di seluruh radio dalam grup.</li>
<li><b>Kunci front panel programming</b> (FPP) agar pengguna tidak bisa mengubah frekuensi dari keypad.</li>
</ul>

<h3>7. Aspek legal di Indonesia</h3>
<div class="box warn">Pemakaian frekuensi radio wajib memiliki <b>Izin Stasiun Radio (ISR)</b> dari Kementerian Komunikasi dan Digital (dahulu Kominfo, melalui Ditjen SDPPI) sesuai UU No. 36 Tahun 1999 tentang Telekomunikasi dan aturan turunannya. Perangkat juga harus <b>bersertifikat</b>. Programming frekuensi di luar izin dapat dikenai sanksi dan berpotensi mengganggu komunikasi penting seperti penerbangan atau layanan darurat.</div>
`,
      kuis: [
        { q: 'Langkah pertama yang wajib sebelum mengubah program radio adalah…', o: ['Write langsung', 'Read lalu simpan backup', 'Reset pabrik', 'Cabut baterai'], a: 1, e: 'Selalu read dan simpan file asli sebagai backup.' },
        { q: 'Fungsi TOT (Time Out Timer) adalah…', o: ['Menambah daya', 'Membatasi lama PTT', 'Mengatur jam', 'Enkripsi'], a: 1, e: 'TOT mencegah kanal terkunci karena PTT tertekan terus.' },
        { q: 'CTCSS/DCS pada kanal analog berfungsi sebagai…', o: ['Enkripsi kuat', 'Filter pembuka squelch', 'Penguat sinyal', 'GPS'], a: 1, e: 'Tone squelch hanya menyaring; percakapan tetap bisa didengar penyadap.' },
        { q: 'Izin penggunaan frekuensi radio di Indonesia disebut…', o: ['SIM', 'ISR', 'NPWP', 'SIUP'], a: 1, e: 'ISR = Izin Stasiun Radio.' },
        { q: 'Saat menggandakan program ke banyak radio, yang harus dibedakan tiap radio adalah…', o: ['Color code', 'Frekuensi', 'Radio ID dan nama radio', 'Timeslot'], a: 2, e: 'Radio ID harus unik untuk tiap radio.' },
      ],
    },
    {
      id: 'r5', judul: 'Repeater dan Desain Sistem', durasi: '25 menit',
      tujuan: ['Memahami cara kerja repeater', 'Mengenal duplexer dan offset', 'Menyusun komponen site repeater', 'Menghitung link budget sederhana'],
      isi: `
<h3>1. Cara kerja repeater</h3>
<p>Repeater menerima sinyal dari HT pada frekuensi <b>input</b> lalu memancarkannya kembali pada frekuensi <b>output</b> dengan daya lebih besar dari lokasi tinggi. Karena repeater menerima dan memancar bersamaan, frekuensi TX dan RX harus berbeda (<b>offset</b>), dan perlu <b>duplexer</b> jika memakai satu antena.</p>
<svg viewBox="0 0 600 170" class="diagram" role="img" aria-label="Diagram repeater">
<g fill="none" stroke="currentColor" stroke-width="2">
<path d="M300 20 L280 130 M300 20 L320 130 M287 90 L313 90 M284 110 L316 110"/>
<rect x="268" y="130" width="64" height="30" rx="4"/>
<rect x="40" y="95" width="22" height="45" rx="4"/><path d="M51 95 V70"/>
<rect x="538" y="95" width="22" height="45" rx="4"/><path d="M549 95 V70"/>
</g>
<text x="300" y="150" font-size="11" text-anchor="middle" fill="currentColor">Repeater</text>
<path d="M70 100 Q170 30 275 40" fill="none" stroke="#ff7a1a" stroke-width="2.5" stroke-dasharray="6 4"/>
<path d="M325 40 Q430 30 530 100" fill="none" stroke="#1f5eff" stroke-width="2.5" stroke-dasharray="6 4"/>
<text x="150" y="45" font-size="12" fill="#ff7a1a">HT A kirim → frekuensi input</text>
<text x="360" y="45" font-size="12" fill="#1f5eff">frekuensi output → HT B</text>
<text x="51" y="160" font-size="11" text-anchor="middle" fill="currentColor">HT A</text>
<text x="549" y="160" font-size="11" text-anchor="middle" fill="currentColor">HT B</text>
</svg>

<h3>2. Komponen site repeater</h3>
<table><thead><tr><th>Komponen</th><th>Fungsi</th></tr></thead><tbody>
<tr><td>Repeater</td><td>Pemancar-penerima ulang, biasanya 25–50 W.</td></tr>
<tr><td>Duplexer</td><td>Filter yang memungkinkan TX dan RX memakai satu antena tanpa saling mengganggu (desense).</td></tr>
<tr><td>Antena omni</td><td>Memancar ke segala arah; gain 3–9 dBi tergantung panjang.</td></tr>
<tr><td>Kabel feeder</td><td>Penghubung antena ke duplexer, pilih yang low-loss (mis. 1/2").</td></tr>
<tr><td>Jumper</td><td>Kabel pendek fleksibel di dua ujung feeder.</td></tr>
<tr><td>Power supply + baterai/UPS</td><td>13,8 VDC; baterai cadangan agar tetap hidup saat listrik padam.</td></tr>
<tr><td>Arrester (lightning protector)</td><td>Melindungi perangkat dari lonjakan akibat petir.</td></tr>
<tr><td>Grounding</td><td>Membuang arus petir dan statis ke tanah.</td></tr>
<tr><td>Router/IP link</td><td>Jika memakai multi-site atau dispatcher.</td></tr></tbody></table>

<h3>3. Offset frekuensi</h3>
<p>Selisih TX dan RX repeater ditentukan oleh <b>izin frekuensi</b> dan kemampuan duplexer. Makin dekat jaraknya, makin sulit filter duplexer memisahkan keduanya. Di UHF, offset beberapa MHz (misalnya 5 atau 10 MHz) umum dipakai, tetapi nilai pastinya selalu mengikuti ISR.</p>

<h3>4. Desense</h3>
<p><b>Desense</b> terjadi saat pemancar repeater "membutakan" penerimanya sendiri sehingga jangkauan terima mengecil. Penyebabnya: duplexer tidak di-tuning dengan benar, isolasi kurang, konektor longgar, atau ada sumber interferensi di sekitar site. Solusi: tuning duplexer dengan alat ukur, ganti konektor, perbaiki grounding.</p>

<h3>5. Link budget sederhana</h3>
<div class="box rumus">P<sub>terima</sub> = P<sub>TX</sub> + G<sub>TX</sub> − L<sub>kabel TX</sub> − L<sub>jalur</sub> + G<sub>RX</sub> − L<sub>kabel RX</sub> &nbsp;(semua dalam dB/dBm)</div>
<p><b>Free space path loss</b> (tanpa penghalang):</p>
<div class="box rumus">FSPL (dB) = 32,44 + 20 log₁₀(d km) + 20 log₁₀(f MHz)</div>
<p><b>Contoh soal:</b> repeater 25 W (44 dBm), loss duplexer + kabel 3 dB, antena 6 dBi. HT berjarak 10 km, frekuensi 450 MHz, antena HT 0 dBi.</p>
<ul>
<li>FSPL = 32,44 + 20 log(10) + 20 log(450) = 32,44 + 20 + 53,06 ≈ <b>105,5 dB</b></li>
<li>P terima = 44 − 3 + 6 − 105,5 + 0 = <b>−58,5 dBm</b></li>
</ul>
<p>Sensitivitas HT DMR biasanya sekitar −117 dBm hingga −120 dBm, jadi masih ada margin besar. Di lapangan, tambahkan margin 20–30 dB atau lebih untuk gedung, pepohonan dan fading.</p>

<h3>6. Memilih lokasi repeater</h3>
<ul>
<li>Titik tertinggi dengan pandangan terbuka ke area layanan.</li>
<li>Ada listrik stabil dan cadangan, akses mudah untuk maintenance.</li>
<li>Aman dari pencurian dan banjir.</li>
<li>Jauh dari pemancar lain yang kuat atau gunakan filter tambahan.</li>
<li>Lakukan <b>drive test / walk test</b> setelah instalasi untuk memetakan area blank spot.</li>
</ul>
`,
      kuis: [
        { q: 'Alat yang memungkinkan repeater memakai satu antena untuk TX dan RX adalah…', o: ['Splitter', 'Duplexer', 'Arrester', 'Combiner audio'], a: 1, e: 'Duplexer memisahkan frekuensi TX dan RX.' },
        { q: 'Desense pada repeater menyebabkan…', o: ['Daya naik', 'Jangkauan terima mengecil', 'Baterai awet', 'Suara lebih keras'], a: 1, e: 'Penerima "tuli" karena pengaruh pemancar sendiri.' },
        { q: 'FSPL pada 10 km dan 450 MHz kira-kira…', o: ['85 dB', '95 dB', '105 dB', '125 dB'], a: 2, e: '32,44 + 20 + 53,06 ≈ 105,5 dB.' },
        { q: 'Tegangan kerja umum repeater/rig adalah…', o: ['5 VDC', '13,8 VDC', '48 VAC', '220 VDC'], a: 1, e: 'Sebagian besar rig dan repeater memakai 13,8 VDC.' },
        { q: 'Setelah instalasi repeater, cara memetakan blank spot adalah…', o: ['Menebak', 'Drive test / walk test', 'Menambah HT', 'Mengganti baterai'], a: 1, e: 'Uji lapangan memastikan cakupan nyata.' },
      ],
    },
    {
      id: 'r6', judul: 'Antena, Kabel Feeder dan Konektor', durasi: '20 menit',
      tujuan: ['Memahami gain, pola pancar dan polarisasi', 'Memahami VSWR dan return loss', 'Memilih kabel dan konektor', 'Memasang antena dengan benar'],
      isi: `
<h3>1. Gain antena</h3>
<p>Antena tidak menambah daya, tetapi <b>memfokuskan</b> pancaran ke arah tertentu. Gain dinyatakan dalam <b>dBi</b> (relatif antena isotropik) atau <b>dBd</b> (relatif dipole).</p>
<div class="box rumus">dBi = dBd + 2,15</div>
<table><thead><tr><th>Jenis antena</th><th>Pola</th><th>Pemakaian</th></tr></thead><tbody>
<tr><td>Whip/helical HT</td><td>Omni, gain kecil</td><td>HT</td></tr>
<tr><td>Omni fiberglass collinear</td><td>Omni, 3–9 dBi</td><td>Repeater, base station</td></tr>
<tr><td>Yagi</td><td>Terarah, 7–13 dBi</td><td>Link titik ke titik, area di satu arah</td></tr>
<tr><td>Antena mobil (magnet/NMO)</td><td>Omni</td><td>Rig kendaraan</td></tr></tbody></table>
<p>Antena omni gain tinggi memancar lebih "pipih": jangkauan datar lebih jauh, tetapi area tepat di bawah atau di lembah bisa lemah.</p>

<h3>2. Polarisasi</h3>
<p>Radio dua arah memakai <b>polarisasi vertikal</b>. Antena harus tegak; HT yang dipegang miring atau antena rig yang bengkok bisa kehilangan sinyal yang cukup besar.</p>

<h3>3. VSWR dan return loss</h3>
<p><b>VSWR</b> (Voltage Standing Wave Ratio) menunjukkan seberapa cocok impedansi antena-kabel-radio (50 Ω). Makin mendekati 1,0 makin baik.</p>
<table><thead><tr><th>VSWR</th><th>Return Loss</th><th>Daya terpantul</th><th>Penilaian</th></tr></thead><tbody>
<tr><td>1,2</td><td>20,8 dB</td><td>±0,8%</td><td>Sangat baik</td></tr>
<tr><td>1,5</td><td>14,0 dB</td><td>±4%</td><td>Baik (batas umum)</td></tr>
<tr><td>2,0</td><td>9,5 dB</td><td>±11%</td><td>Perlu dicek</td></tr>
<tr><td>3,0</td><td>6,0 dB</td><td>±25%</td><td>Buruk, bisa merusak PA</td></tr></tbody></table>
<p>Alat ukur: <b>SWR meter</b>, <b>site master / cable & antenna analyzer</b>. Analyzer juga bisa mengukur <b>DTF (distance to fault)</b> untuk menemukan titik kabel rusak.</p>

<h3>4. Loss kabel</h3>
<p>Makin tinggi frekuensi dan makin panjang kabel, makin besar loss. Perkiraan loss per 100 m pada sekitar 450 MHz:</p>
<table><thead><tr><th>Kabel</th><th>Loss ≈ /100 m</th><th>Catatan</th></tr></thead><tbody>
<tr><td>RG-58</td><td>±30 dB</td><td>Hanya untuk jumper sangat pendek</td></tr>
<tr><td>RG-213 / RG-8</td><td>±15 dB</td><td>Jarak pendek-menengah</td></tr>
<tr><td>LMR-400</td><td>±9 dB</td><td>Populer, fleksibel</td></tr>
<tr><td>Feeder 1/2"</td><td>±5 dB</td><td>Standar site repeater</td></tr>
<tr><td>Feeder 7/8"</td><td>±2,5 dB</td><td>Tower tinggi, kabel panjang</td></tr></tbody></table>
<p class="muted">Angka di atas perkiraan; selalu cek datasheet kabel yang dipakai.</p>
<div class="box warn">Contoh: kabel RG-58 sepanjang 30 m pada UHF bisa kehilangan ±9 dB. Artinya daya 50 W tersisa sekitar 6 W di antena. Jangan pakai kabel tipis untuk jarak panjang.</div>

<h3>5. Konektor</h3>
<table><thead><tr><th>Konektor</th><th>Pemakaian</th></tr></thead><tbody>
<tr><td>N-type</td><td>Antena, feeder, repeater; baik sampai GHz dan tahan cuaca</td></tr>
<tr><td>UHF (PL-259 / SO-239)</td><td>Rig dan antena mobil (umumnya VHF)</td></tr>
<tr><td>BNC</td><td>Alat ukur, beberapa radio lama</td></tr>
<tr><td>SMA</td><td>Antena HT</td></tr>
<tr><td>7/16 DIN / 4.3-10</td><td>Feeder besar di site seluler</td></tr></tbody></table>

<h3>6. Praktik pemasangan yang benar</h3>
<ul>
<li>Pasang antena setinggi mungkin, jauh dari logam dan antena lain (jarak vertikal minimal beberapa panjang gelombang).</li>
<li>Kencangkan konektor dengan kunci yang sesuai, jangan terlalu keras.</li>
<li>Bungkus konektor luar dengan <b>weatherproofing 3 lapis</b>: isolasi PVC, butyl/mastic, lalu isolasi PVC lagi.</li>
<li>Buat <b>drip loop</b> sebelum kabel masuk ruangan agar air menetes keluar.</li>
<li>Pasang <b>grounding kit</b> pada feeder dan <b>arrester</b> sebelum masuk perangkat.</li>
<li>Ukur VSWR setelah pemasangan dan catat sebagai data awal.</li>
</ul>
`,
      kuis: [
        { q: 'Antena 5 dBd sama dengan…', o: ['2,85 dBi', '5 dBi', '7,15 dBi', '10 dBi'], a: 2, e: 'dBi = dBd + 2,15 = 7,15 dBi.' },
        { q: 'VSWR yang umumnya dianggap baik adalah di bawah…', o: ['1,5', '3,0', '5,0', '10'], a: 0, e: 'VSWR ≤ 1,5 (return loss ≥ 14 dB) umum dipakai sebagai batas baik.' },
        { q: 'Kabel yang paling tidak cocok untuk feeder 30 m di UHF adalah…', o: ['Feeder 1/2"', 'LMR-400', 'RG-58', 'Feeder 7/8"'], a: 2, e: 'RG-58 loss-nya sangat tinggi di UHF.' },
        { q: 'Radio dua arah memakai polarisasi…', o: ['Horizontal', 'Vertikal', 'Sirkular kiri', 'Bebas'], a: 1, e: 'Polarisasi vertikal adalah standar radio dua arah.' },
        { q: 'Fungsi drip loop adalah…', o: ['Menambah gain', 'Mencegah air masuk mengikuti kabel', 'Mengurangi VSWR', 'Grounding'], a: 1, e: 'Air menetes di titik terendah loop, tidak masuk ke ruangan/perangkat.' },
      ],
    },
    {
      id: 'r7', judul: 'Troubleshooting dan Perawatan', durasi: '20 menit',
      tujuan: ['Menerapkan alur diagnosa', 'Mengatasi masalah umum radio DMR', 'Merawat baterai dan aksesoris', 'Menyusun jadwal maintenance repeater'],
      isi: `
<h3>1. Alur diagnosa</h3>
<ol>
<li><b>Tanyakan gejala</b>: kapan, di mana, radio mana, semua atau sebagian.</li>
<li><b>Pisahkan masalah</b>: satu radio saja (masalah radio) atau semua radio (masalah repeater/sistem).</li>
<li><b>Cek yang paling mudah dulu</b>: baterai, antena, kanal, volume.</li>
<li><b>Bandingkan</b> dengan radio yang normal (program, firmware).</li>
<li><b>Ukur</b>: daya, VSWR, frekuensi, sensitivitas jika ada alat.</li>
<li><b>Catat</b> perbaikan untuk referensi.</li>
</ol>

<h3>2. Tabel masalah umum</h3>
<table><thead><tr><th>Gejala</th><th>Kemungkinan penyebab</th><th>Solusi</th></tr></thead><tbody>
<tr><td>Tidak bisa bicara ke repeater, HT ke HT direct bisa</td><td>Color code/timeslot salah, frekuensi TX salah, repeater mati</td><td>Bandingkan program dengan radio normal, cek repeater</td></tr>
<tr><td>Bisa mendengar tapi tidak bisa dibalas</td><td>Daya Low, antena rusak, TX contact salah</td><td>Set High, ganti antena, cek contact</td></tr>
<tr><td>Suara putus-putus (digital)</td><td>Di tepi jangkauan, antena/repeater bermasalah, interferensi</td><td>Pindah posisi lebih tinggi, cek VSWR repeater</td></tr>
<tr><td>Bunyi bip saat PTT dan tidak memancar</td><td>Kanal sibuk (admit criteria), di luar jangkauan repeater, TOT</td><td>Tunggu kanal kosong, dekati repeater</td></tr>
<tr><td>Grup lain tidak terdengar</td><td>Tidak ada di RX Group List</td><td>Tambahkan talkgroup ke RX group</td></tr>
<tr><td>Baterai cepat habis</td><td>Baterai tua, scan aktif terus, GPS/Bluetooth menyala, daya High</td><td>Ganti baterai, matikan fitur yang tidak perlu</td></tr>
<tr><td>Suara pecah/kecil</td><td>Mikrofon kotor/basah, aksesori rusak</td><td>Bersihkan grill, ganti aksesori</td></tr>
<tr><td>Jangkauan repeater tiba-tiba turun</td><td>Desense, VSWR naik, konektor kemasukan air, antena tersambar petir</td><td>Ukur VSWR/DTF, periksa konektor dan arrester</td></tr></tbody></table>

<h3>3. Perawatan baterai Li-ion</h3>
<ul>
<li>Pakai <b>charger resmi</b>; charger palsu bisa merusak sel dan berbahaya.</li>
<li>Jangan menyimpan baterai dalam kondisi kosong total terlalu lama.</li>
<li>Simpan di tempat sejuk; panas mempercepat penurunan kapasitas.</li>
<li>Untuk penyimpanan jangka panjang, isi sekitar 40–60%.</li>
<li>Ganti jika kapasitas turun jauh (umumnya setelah beberapa ratus siklus) atau baterai menggembung.</li>
<li>Bersihkan kontak baterai dari debu dan korosi.</li>
</ul>

<h3>4. Perawatan fisik radio</h3>
<ul>
<li>Pastikan tutup konektor aksesori terpasang agar rating IP terjaga.</li>
<li>Setelah terkena air laut, bilas dengan air tawar (jika rating IP mendukung) lalu keringkan.</li>
<li>Periksa antena: retak atau longgar mengurangi jangkauan dan bisa merusak penguat daya.</li>
<li>Update firmware sesuai rekomendasi distributor.</li>
</ul>

<h3>5. Jadwal maintenance repeater</h3>
<table><thead><tr><th>Periode</th><th>Pekerjaan</th></tr></thead><tbody>
<tr><td>Bulanan</td><td>Cek status alarm, tes panggilan, kebersihan ruang, suhu ruangan</td></tr>
<tr><td>Triwulan</td><td>Ukur daya output & VSWR, tes baterai cadangan, cek kipas</td></tr>
<tr><td>Semester</td><td>Cek konektor & weatherproofing, kencangkan bracket antena, ukur grounding</td></tr>
<tr><td>Tahunan</td><td>Cek frekuensi & deviasi, tuning duplexer bila perlu, backup konfigurasi, update firmware</td></tr></tbody></table>
<div class="box tip">Simpan <b>log book</b> site: tanggal, hasil ukur, temuan, tindakan. Data tren VSWR atau daya membantu menemukan masalah sebelum sistem mati.</div>
`,
      kuis: [
        { q: 'Semua HT tidak bisa memakai repeater, tapi HT ke HT direct normal. Fokus pemeriksaan pertama di…', o: ['Satu HT', 'Repeater/sistem', 'Baterai semua HT', 'Charger'], a: 1, e: 'Jika semua radio terdampak, masalah ada di sisi repeater/sistem.' },
        { q: 'Talkgroup lain tidak terdengar karena…', o: ['Volume', 'Tidak ada di RX Group List', 'Baterai', 'Antena'], a: 1, e: 'Kanal hanya membuka grup yang ada di RX Group List.' },
        { q: 'Penyimpanan baterai Li-ion jangka panjang sebaiknya diisi…', o: ['0%', '40–60%', '100% terus di charger', 'Tidak penting'], a: 1, e: 'Kisaran tengah mengurangi degradasi.' },
        { q: 'Alat untuk mencari titik kabel feeder rusak adalah fitur…', o: ['DTF pada analyzer', 'Multimeter', 'Tang ampere', 'Obeng'], a: 0, e: 'Distance to Fault menunjukkan jarak titik pantulan.' },
        { q: 'Baterai menggembung sebaiknya…', o: ['Dipakai terus', 'Diganti dan dibuang sesuai aturan', 'Ditekan agar kembali', 'Dijemur'], a: 1, e: 'Baterai menggembung berisiko terbakar.' },
      ],
    },
    {
      id: 'r8', judul: 'Prosedur dan Etika Komunikasi Radio', durasi: '15 menit',
      tujuan: ['Menerapkan tata cara bicara di radio', 'Menguasai alfabet fonetik', 'Menangani panggilan darurat', 'Menghindari kesalahan umum'],
      isi: `
<h3>1. Prinsip dasar</h3>
<p>Komunikasi radio harus <b>Singkat, Jelas, Tepat</b>. Ingat bahwa kanal dipakai bersama; satu orang bicara, semua menunggu.</p>
<ol>
<li><b>Dengarkan dulu</b> sebelum menekan PTT, pastikan kanal kosong.</li>
<li><b>Pikirkan pesan</b> sebelum bicara.</li>
<li>Tekan PTT, <b>tunggu ±1 detik</b> (terutama di digital/repeater), baru bicara.</li>
<li>Jarak mulut ke mikrofon sekitar 3–5 cm, bicara dengan suara normal, jangan berteriak.</li>
<li>Lepas PTT setelah selesai dan beri kesempatan menjawab.</li>
</ol>

<h3>2. Format panggilan</h3>
<div class="box rumus">"[Yang dipanggil], [yang memanggil], ganti."</div>
<p>Contoh:</p>
<blockquote>Pos 1: "Pos Gerbang, Pos Satu, ganti."<br>Pos Gerbang: "Pos Gerbang masuk, silakan, ganti."<br>Pos 1: "Truk B 1234 XY menuju gudang dua, mohon dibuka, ganti."<br>Pos Gerbang: "Dimengerti, truk B 1234 XY ke gudang dua, dibuka. Selesai."</blockquote>

<h3>3. Kata prosedur</h3>
<table><thead><tr><th>Kata</th><th>Arti</th></tr></thead><tbody>
<tr><td>Ganti (over)</td><td>Saya selesai bicara, silakan jawab</td></tr>
<tr><td>Selesai (out)</td><td>Percakapan berakhir, tidak perlu dijawab</td></tr>
<tr><td>Dimengerti / Roger</td><td>Pesan diterima dan dipahami</td></tr>
<tr><td>Ulangi (say again)</td><td>Mohon ulangi pesan</td></tr>
<tr><td>Tunggu (stand by)</td><td>Tunggu sebentar</td></tr>
<tr><td>Koreksi</td><td>Ada kesalahan, berikut yang benar</td></tr>
<tr><td>Bagaimana penerimaan?</td><td>Meminta laporan kualitas sinyal</td></tr></tbody></table>

<h3>4. Alfabet fonetik internasional (NATO)</h3>
<table class="fonetik"><tbody>
<tr><td>A Alfa</td><td>B Bravo</td><td>C Charlie</td><td>D Delta</td><td>E Echo</td><td>F Foxtrot</td></tr>
<tr><td>G Golf</td><td>H Hotel</td><td>I India</td><td>J Juliett</td><td>K Kilo</td><td>L Lima</td></tr>
<tr><td>M Mike</td><td>N November</td><td>O Oscar</td><td>P Papa</td><td>Q Quebec</td><td>R Romeo</td></tr>
<tr><td>S Sierra</td><td>T Tango</td><td>U Uniform</td><td>V Victor</td><td>W Whiskey</td><td>X X-ray</td></tr>
<tr><td>Y Yankee</td><td>Z Zulu</td><td></td><td></td><td></td><td></td></tr></tbody></table>
<p>Contoh: plat "B 1234 XY" dieja "Bravo satu dua tiga empat X-ray Yankee". Angka diucapkan per digit agar tidak salah dengar.</p>

<h3>5. Prosedur darurat</h3>
<ul>
<li>Tekan tombol <b>Emergency</b> (jika ada) atau ucapkan "<b>DARURAT, DARURAT, DARURAT</b>".</li>
<li>Sampaikan: <b>siapa</b>, <b>di mana</b>, <b>apa yang terjadi</b>, <b>bantuan yang dibutuhkan</b>, jumlah korban jika ada.</li>
<li>Semua pengguna lain <b>diam</b> dan mengosongkan kanal kecuali yang terlibat.</li>
<li>Koordinator/dispatcher memimpin komunikasi sampai keadaan aman.</li>
</ul>

<h3>6. Larangan dan kesalahan umum</h3>
<ul>
<li>Bercanda, musik, atau bahasa kasar di kanal kerja.</li>
<li>Menekan PTT terlalu lama sehingga orang lain tidak bisa bicara.</li>
<li>Menyebut informasi rahasia (password, nomor rekening) di kanal tanpa enkripsi.</li>
<li>Mulai bicara sebelum PTT benar-benar aktif sehingga kata pertama terpotong.</li>
<li>Memakai radio di dekat detonator/area peledakan tanpa izin (risiko memicu peledakan).</li>
</ul>
`,
      kuis: [
        { q: 'Urutan format panggilan yang benar adalah…', o: ['Yang memanggil, yang dipanggil', 'Yang dipanggil, yang memanggil', 'Langsung isi pesan', 'Nama perusahaan dulu'], a: 1, e: 'Sebut pihak yang dipanggil dulu agar ia sadar dipanggil.' },
        { q: 'Kata "Selesai" berarti…', o: ['Silakan jawab', 'Percakapan berakhir', 'Ulangi', 'Tunggu'], a: 1, e: '"Selesai/out" menutup percakapan.' },
        { q: 'Huruf "Q" dalam alfabet fonetik adalah…', o: ['Queen', 'Quebec', 'Quick', 'Quarter'], a: 1, e: 'Q = Quebec.' },
        { q: 'Setelah menekan PTT di sistem digital/repeater sebaiknya…', o: ['Langsung bicara', 'Tunggu ±1 detik', 'Lepas lagi', 'Berteriak'], a: 1, e: 'Memberi waktu radio dan repeater untuk aktif agar kata pertama tidak terpotong.' },
        { q: 'Saat ada panggilan darurat, pengguna lain harus…', o: ['Ikut bertanya', 'Diam dan mengosongkan kanal', 'Pindah grup sambil bicara', 'Mematikan repeater'], a: 1, e: 'Kanal diprioritaskan untuk penanganan darurat.' },
      ],
    },
  ],
  glosarium: [
    ['AMBE+2', 'Vocoder (pengompres suara) digital yang dipakai DMR.'],
    ['Color Code', 'Kode 0–15 di DMR yang harus sama antara radio dan repeater.'],
    ['CPS', 'Customer Programming Software, software untuk memprogram radio Hytera.'],
    ['CTCSS/DCS', 'Tone squelch pada radio analog untuk menyaring panggilan.'],
    ['dBm', 'Satuan daya relatif 1 mW. 37 dBm ≈ 5 W.'],
    ['Desense', 'Penurunan sensitivitas penerima akibat pemancar di dekatnya.'],
    ['DMR', 'Digital Mobile Radio, standar radio digital ETSI dengan TDMA 2 slot.'],
    ['Duplexer', 'Filter agar TX dan RX repeater bisa memakai satu antena.'],
    ['FSPL', 'Free Space Path Loss, redaman sinyal di ruang bebas.'],
    ['ISR', 'Izin Stasiun Radio dari Kementerian Komunikasi dan Digital.'],
    ['Offset', 'Selisih frekuensi TX dan RX repeater.'],
    ['PoC', 'Push-to-talk over Cellular, radio PTT lewat jaringan seluler.'],
    ['PTT', 'Push To Talk, tombol untuk bicara.'],
    ['Repeater', 'Stasiun yang memancarkan ulang sinyal agar jangkauan lebih luas.'],
    ['RX Group List', 'Daftar talkgroup yang didengar oleh satu kanal.'],
    ['Talkgroup', 'Kelompok panggilan di DMR.'],
    ['TDMA', 'Time Division Multiple Access, pembagian kanal berdasarkan waktu.'],
    ['Timeslot', 'Slot waktu 1 atau 2 pada DMR.'],
    ['TOT', 'Time Out Timer, batas lama menekan PTT.'],
    ['VSWR', 'Ukuran kecocokan impedansi antena dan kabel; ideal 1,0.'],
    ['XPT', 'Extended Pseudo Trunk, trunking ringan Hytera tanpa controller khusus.'],
    ['Zone', 'Kumpulan kanal dalam radio.'],
  ],
};
