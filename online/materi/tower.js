window.MATERI = window.MATERI || {};
window.MATERI.tower = {
  judul: 'Tower Telekomunikasi',
  desk: 'Jenis dan komponen tower, regulasi, pembebanan dan pondasi, grounding dan penangkal petir, instalasi antena dan microwave, tahapan pembangunan site, K3 ketinggian dan maintenance.',
  bab: [
    {
      id: 't1', judul: 'Fungsi dan Jenis Tower Telekomunikasi', durasi: '20 menit',
      tujuan: ['Memahami fungsi tower dalam jaringan', 'Membedakan SST, monopole, guyed mast dan rooftop', 'Memilih jenis tower sesuai kondisi lahan', 'Mengenal konsep tower bersama'],
      isi: `
<h3>1. Fungsi tower</h3>
<p>Tower (menara) telekomunikasi adalah struktur untuk menempatkan <b>antena</b> setinggi mungkin agar sinyal menjangkau area luas dan mendapatkan <b>line of sight</b>. Di atas tower biasanya terpasang antena sektor BTS (2G/4G/5G), antena microwave (link transmisi), antena radio dua arah, dan perangkat radio (RRU/AAU). Di bawahnya ada shelter atau outdoor cabinet berisi perangkat, catu daya dan baterai.</p>

<h3>2. Jenis-jenis tower</h3>
<svg viewBox="0 0 600 190" class="diagram" role="img" aria-label="Siluet jenis tower">
<g fill="none" stroke="#7b4dff" stroke-width="2.5">
<path d="M40 175 L75 20 L110 175 M50 135 L100 135 M58 100 L92 100 M65 65 L85 65 M50 135 L92 100 M100 135 L58 100 M58 100 L85 65 M92 100 L65 65"/>
<path d="M185 175 L200 25 L215 175 M196 70 H204 M193 110 H207"/>
<path d="M330 175 V25 M330 40 L280 175 M330 40 L380 175 M330 100 L295 175 M330 100 L365 175"/>
<path d="M455 175 V110 H545 V175 M500 110 V40 M490 55 H510"/>
</g>
<g font-size="12" text-anchor="middle" fill="currentColor">
<text x="75" y="190">SST (4 kaki)</text><text x="200" y="190">Monopole</text><text x="330" y="190">Guyed mast</text><text x="500" y="190">Rooftop pole</text></g>
</svg>
<table><thead><tr><th>Jenis</th><th>Ciri</th><th>Kelebihan</th><th>Kekurangan</th></tr></thead><tbody>
<tr><td><b>SST 4 kaki</b> (Self Supporting Tower)</td><td>Rangka baja kisi, 4 kaki, berdiri sendiri; tinggi umum 32–72 m atau lebih</td><td>Kuat, kapasitas antena besar, cocok untuk banyak operator</td><td>Lahan relatif luas, biaya tinggi</td></tr>
<tr><td><b>SST 3 kaki</b></td><td>Rangka segitiga</td><td>Lebih ringan dan murah dari 4 kaki</td><td>Kapasitas beban lebih kecil</td></tr>
<tr><td><b>Monopole</b></td><td>Satu tiang baja berbentuk tabung/polygonal mengecil ke atas; umumnya 15–42 m</td><td>Lahan kecil, rapi, cocok di kota</td><td>Beban antena terbatas, defleksi lebih besar</td></tr>
<tr><td><b>Guyed mast</b></td><td>Tiang rangka ramping ditahan kawat (guy wire) ke beberapa angkur</td><td>Murah, ringan, bisa sangat tinggi</td><td>Butuh lahan luas untuk angkur kawat</td></tr>
<tr><td><b>Rooftop pole / mini tower</b></td><td>Di atas gedung</td><td>Tanpa lahan baru, langsung tinggi</td><td>Harus cek kekuatan struktur gedung</td></tr>
<tr><td><b>Kamuflase</b></td><td>Berbentuk pohon, tiang lampu, menara masjid, papan reklame</td><td>Menyatu dengan lingkungan</td><td>Biaya lebih tinggi, akses perawatan sulit</td></tr>
<tr><td><b>Mobile/COW</b> (Cell on Wheels)</td><td>Tower di kendaraan/trailer</td><td>Cepat untuk event atau darurat</td><td>Sementara</td></tr></tbody></table>

<h3>3. Memilih jenis tower</h3>
<ul>
<li><b>Lahan luas, pedesaan, banyak operator</b> → SST 4 kaki.</li>
<li><b>Perkotaan, lahan sempit</b> → monopole atau rooftop.</li>
<li><b>Anggaran terbatas, lahan luas, beban ringan</b> → guyed mast (sering dipakai untuk radio, repeater, internet desa).</li>
<li><b>Kawasan dengan aturan estetika ketat</b> → tower kamuflase.</li>
</ul>

<h3>4. Tower bersama</h3>
<p>Di Indonesia, pemakaian <b>menara bersama</b> didorong oleh pemerintah agar tidak banyak tower berdiri berdekatan. Satu tower dapat disewa beberapa operator (<b>tenant</b>) sekaligus. Bisnis ini dijalankan oleh perusahaan penyedia menara (tower provider). Karena itu desain tower harus memperhitungkan beban antena dari beberapa tenant di masa depan.</p>

<h3>5. Istilah dasar site</h3>
<table><thead><tr><th>Istilah</th><th>Arti</th></tr></thead><tbody>
<tr><td>Site</td><td>Lokasi lengkap: lahan, tower, shelter, pagar, listrik</td></tr>
<tr><td>Tenant</td><td>Penyewa ruang antena/perangkat di tower</td></tr>
<tr><td>Greenfield</td><td>Site di atas tanah (bukan di gedung)</td></tr>
<tr><td>Rooftop</td><td>Site di atas gedung</td></tr>
<tr><td>Colocation</td><td>Operator baru menumpang di tower yang sudah ada</td></tr></tbody></table>
`,
      kuis: [
        { q: 'Tower yang ditahan kawat ke beberapa angkur disebut…', o: ['SST', 'Monopole', 'Guyed mast', 'Rooftop'], a: 2, e: 'Guyed mast memakai guy wire.' },
        { q: 'Jenis tower paling cocok untuk lahan sempit di perkotaan…', o: ['Guyed mast', 'Monopole', 'SST 4 kaki 72 m', 'COW permanen'], a: 1, e: 'Monopole butuh lahan kecil.' },
        { q: 'Penyewa ruang antena di tower disebut…', o: ['Owner', 'Tenant', 'Vendor', 'Kontraktor'], a: 1, e: 'Tenant = operator penyewa.' },
        { q: 'Kelemahan utama guyed mast adalah…', o: ['Mahal', 'Butuh lahan luas untuk angkur', 'Tidak bisa tinggi', 'Tidak bisa dipasang antena'], a: 1, e: 'Kawat penahan menyebar jauh dari kaki tower.' },
        { q: 'COW (Cell on Wheels) dipakai untuk…', o: ['Tower permanen', 'Event atau keadaan darurat', 'Peternakan', 'Kabel bawah laut'], a: 1, e: 'Tower bergerak yang cepat dipasang.' },
      ],
    },
    {
      id: 't2', judul: 'Komponen Tower dan Site', durasi: '20 menit',
      tujuan: ['Mengenal bagian struktur tower', 'Mengenal perlengkapan tower', 'Mengenal fasilitas pendukung site', 'Membaca layout site sederhana'],
      isi: `
<h3>1. Bagian struktur</h3>
<table><thead><tr><th>Bagian</th><th>Fungsi</th></tr></thead><tbody>
<tr><td><b>Leg (kaki/main member)</b></td><td>Batang utama penahan beban vertikal dan momen; baja siku atau pipa</td></tr>
<tr><td><b>Bracing (diagonal)</b></td><td>Batang miring penahan gaya geser dan angin (pola X, K, atau Z)</td></tr>
<tr><td><b>Horizontal member</b></td><td>Pengikat antar kaki</td></tr>
<tr><td><b>Segmen/section</b></td><td>Bagian tower per tingkat, umumnya 4–6 m, disambung dengan pelat dan baut</td></tr>
<tr><td><b>Base plate & angkur (anchor bolt)</b></td><td>Pengikat kaki tower ke pondasi beton</td></tr>
<tr><td><b>Pondasi</b></td><td>Menyalurkan beban ke tanah</td></tr></tbody></table>

<h3>2. Perlengkapan pada tower</h3>
<ul>
<li><b>Platform / bordes</b>: lantai kerja di ketinggian tertentu.</li>
<li><b>Antenna mounting / pole mounting / bracket</b>: dudukan antena sektor dan microwave.</li>
<li><b>Tangga (ladder)</b> dengan <b>safety rail / vertical lifeline</b> untuk pengaman panjat.</li>
<li><b>Cable ladder / feeder tray</b>: jalur kabel vertikal di tower dan horizontal (ke shelter).</li>
<li><b>Penangkal petir</b>: finial/air terminal di puncak dan konduktor turun.</li>
<li><b>Lampu obstruction</b> (lampu halangan penerbangan) dan cat merah-putih sesuai ketentuan.</li>
<li><b>Grounding bar</b> di atas dan bawah tower.</li>
<li><b>Anti-climbing</b> (pengaman panjat) di bagian bawah agar tidak dipanjat orang yang tidak berwenang.</li>
<li><b>Name plate / signage</b>: nama site, pemilik, tinggi, nomor darurat, rambu bahaya RF.</li>
</ul>

<h3>3. Fasilitas pendukung (ME)</h3>
<table><thead><tr><th>Fasilitas</th><th>Keterangan</th></tr></thead><tbody>
<tr><td>Shelter / outdoor cabinet</td><td>Rumah perangkat; shelter memakai AC, cabinet biasanya fan/AC kecil</td></tr>
<tr><td>Rectifier</td><td>Mengubah AC PLN menjadi DC (umumnya −48 VDC) untuk perangkat telekomunikasi</td></tr>
<tr><td>Baterai</td><td>Cadangan saat listrik padam (VRLA atau lithium)</td></tr>
<tr><td>Genset</td><td>Cadangan listrik jangka panjang, terutama di daerah sering padam</td></tr>
<tr><td>Panel listrik (ACPDB/kWh meter)</td><td>Distribusi listrik dan proteksi (MCB, SPD/arrester)</td></tr>
<tr><td>Pagar & gerbang</td><td>Keamanan site</td></tr>
<tr><td>Lampu taman / penerangan site</td><td>Keamanan malam hari</td></tr>
<tr><td>Grounding system</td><td>Ring grounding tower dan shelter yang saling terhubung</td></tr></tbody></table>

<h3>4. Layout site greenfield (contoh umum)</h3>
<svg viewBox="0 0 600 220" class="diagram" role="img" aria-label="Contoh layout site">
<rect x="20" y="15" width="560" height="190" fill="none" stroke="currentColor" stroke-dasharray="8 5" stroke-width="2"/>
<text x="30" y="35" font-size="12" fill="currentColor">Pagar keliling (mis. 15 × 15 m atau sesuai lahan)</text>
<rect x="70" y="60" width="120" height="120" fill="#7b4dff" opacity=".2" stroke="#7b4dff" stroke-width="2"/>
<path d="M70 60 L190 180 M190 60 L70 180" stroke="#7b4dff" stroke-width="2"/>
<text x="130" y="200" font-size="12" text-anchor="middle" fill="currentColor">Tower SST</text>
<rect x="290" y="70" width="110" height="60" rx="4" fill="#0f1a2e"/><text x="345" y="105" font-size="12" text-anchor="middle" fill="#fff">Shelter / cabinet</text>
<rect x="430" y="70" width="60" height="40" rx="4" fill="#ff7a1a"/><text x="460" y="95" font-size="11" text-anchor="middle" fill="#fff">Genset</text>
<rect x="430" y="140" width="60" height="30" rx="4" fill="#12a8a0"/><text x="460" y="160" font-size="11" text-anchor="middle" fill="#fff">Panel PLN</text>
<path d="M190 100 H290" stroke="currentColor" stroke-width="3"/><text x="240" y="92" font-size="10" text-anchor="middle" fill="currentColor">cable tray</text>
<rect x="530" y="185" width="45" height="16" fill="currentColor" opacity=".25"/><text x="552" y="197" font-size="10" text-anchor="middle" fill="currentColor">gerbang</text>
</svg>
`,
      kuis: [
        { q: 'Batang miring penahan gaya angin pada tower rangka disebut…', o: ['Leg', 'Bracing', 'Platform', 'Ladder'], a: 1, e: 'Bracing = diagonal.' },
        { q: 'Tegangan DC umum untuk perangkat telekomunikasi adalah…', o: ['+5 V', '−48 V', '220 V', '380 V'], a: 1, e: 'Rectifier umumnya menyediakan −48 VDC.' },
        { q: 'Jalur kabel feeder vertikal di tower disebut…', o: ['Cable ladder / feeder tray', 'Bordes', 'Angkur', 'Finial'], a: 0, e: 'Cable ladder menampung feeder dan kabel.' },
        { q: 'Fungsi anti-climbing adalah…', o: ['Mempercantik', 'Mencegah orang tidak berwenang memanjat', 'Menahan antena', 'Grounding'], a: 1, e: 'Keamanan agar tower tidak dipanjat sembarangan.' },
        { q: 'Komponen pengikat kaki tower ke pondasi adalah…', o: ['Base plate dan anchor bolt', 'Bracing', 'Lampu', 'Rectifier'], a: 0, e: 'Anchor bolt ditanam dalam beton pondasi.' },
      ],
    },
    {
      id: 't3', judul: 'Regulasi, Perizinan dan Standar', durasi: '20 menit',
      tujuan: ['Mengenal regulasi menara bersama', 'Memahami perizinan bangunan dan KKOP', 'Mengenal standar desain struktur', 'Memahami marka dan lampu halangan penerbangan'],
      isi: `
<div class="box warn">Regulasi bisa berubah dan berbeda per daerah. Bab ini memberi gambaran umum; selalu cek aturan terbaru dari pemerintah pusat dan daerah setempat sebelum membangun.</div>

<h3>1. Menara telekomunikasi bersama</h3>
<p>Pembangunan menara di Indonesia mengacu pada <b>Peraturan Bersama Menteri Dalam Negeri, Menteri Pekerjaan Umum, Menteri Komunikasi dan Informatika, dan Kepala BKPM (2009)</b> tentang pedoman pembangunan dan penggunaan bersama menara telekomunikasi, serta peraturan daerah (Perda) dan rencana tata ruang setempat. Pokok aturannya antara lain: menara wajib bisa digunakan bersama, penempatan mengikuti tata ruang dan zona menara yang ditetapkan pemerintah daerah, serta wajib memenuhi standar keselamatan bangunan.</p>

<h3>2. Perizinan umum</h3>
<table><thead><tr><th>Izin / dokumen</th><th>Keterangan</th></tr></thead><tbody>
<tr><td>Kesesuaian tata ruang (KKPR)</td><td>Memastikan lokasi sesuai rencana tata ruang</td></tr>
<tr><td><b>PBG</b> (Persetujuan Bangunan Gedung)</td><td>Pengganti IMB sejak PP 16/2021; diajukan lewat sistem SIMBG</td></tr>
<tr><td>Persetujuan lingkungan / warga</td><td>Sosialisasi dan persetujuan warga sekitar sesuai ketentuan daerah</td></tr>
<tr><td>Rekomendasi KKOP</td><td>Jika berada di Kawasan Keselamatan Operasi Penerbangan sekitar bandara; dari Kementerian Perhubungan/otoritas bandara</td></tr>
<tr><td>Bukti hak atas tanah / sewa lahan</td><td>Perjanjian sewa dengan pemilik lahan</td></tr>
<tr><td>SLF (Sertifikat Laik Fungsi)</td><td>Setelah bangunan selesai dan diperiksa</td></tr></tbody></table>

<h3>3. KKOP (Kawasan Keselamatan Operasi Penerbangan)</h3>
<p>Di sekitar bandara ada batas ketinggian bangunan untuk menjaga keselamatan pesawat. Tower yang berada di area ini harus memperoleh <b>rekomendasi ketinggian</b> sebelum dibangun. Melanggar batas bisa berujung pembongkaran.</p>

<h3>4. Marka dan lampu halangan penerbangan</h3>
<p>Mengacu pada ketentuan penerbangan sipil (Kemenhub) yang mengadopsi <b>ICAO Annex 14</b>. Secara umum:</p>
<ul>
<li>Bangunan tinggi diberi <b>cat berselang merah/oranye dan putih</b>.</li>
<li>Dipasang <b>lampu halangan (obstruction light)</b>: intensitas rendah berwarna merah menyala tetap untuk bangunan yang tidak terlalu tinggi; intensitas menengah (berkedip) untuk bangunan yang lebih tinggi.</li>
<li>Lampu dipasang di puncak dan, untuk tower tinggi, di beberapa level di bawahnya.</li>
<li>Lampu biasanya otomatis menyala saat gelap (photocell) dan harus selalu berfungsi; kerusakan lampu termasuk temuan prioritas maintenance.</li>
</ul>
<p class="muted">Jenis, jumlah dan posisi lampu mengikuti ketinggian, lokasi dan ketentuan otoritas penerbangan yang berlaku.</p>

<h3>5. Standar desain struktur</h3>
<table><thead><tr><th>Standar</th><th>Isi</th></tr></thead><tbody>
<tr><td><b>ANSI/TIA-222</b> (revisi G/H)</td><td>Standar internasional yang paling banyak dipakai untuk desain struktur tower dan antena</td></tr>
<tr><td>SNI 1726</td><td>Tata cara perencanaan ketahanan gempa</td></tr>
<tr><td>SNI 1727</td><td>Beban desain minimum (termasuk angin)</td></tr>
<tr><td>SNI 1729</td><td>Spesifikasi struktur baja</td></tr>
<tr><td>SNI 2847</td><td>Persyaratan beton struktural (pondasi)</td></tr>
<tr><td>Spesifikasi teknis operator/tower provider</td><td>Kecepatan angin desain, kapasitas antena, defleksi, galvanis</td></tr></tbody></table>

<h3>6. Perizinan frekuensi</h3>
<p>Perangkat pemancar yang dipasang di tower (BTS, microwave, radio) tetap membutuhkan <b>izin frekuensi</b> dari Kementerian Komunikasi dan Digital. Izin bangunan tower tidak sama dengan izin frekuensi.</p>
`,
      kuis: [
        { q: 'Pengganti IMB sejak PP 16/2021 adalah…', o: ['SLF', 'PBG', 'ISR', 'SIUP'], a: 1, e: 'PBG = Persetujuan Bangunan Gedung.' },
        { q: 'Tower di dekat bandara wajib memperhatikan…', o: ['KKOP', 'NPWP', 'TDP', 'Amdal laut'], a: 0, e: 'Kawasan Keselamatan Operasi Penerbangan membatasi ketinggian.' },
        { q: 'Standar desain struktur tower yang paling banyak dipakai adalah…', o: ['ISO 9001', 'ANSI/TIA-222', 'IEEE 802.11', 'ITU-T G.984'], a: 1, e: 'TIA-222 khusus struktur tower dan antena.' },
        { q: 'Marka tower tinggi umumnya berupa cat…', o: ['Hijau-kuning', 'Merah/oranye-putih berselang', 'Hitam', 'Biru'], a: 1, e: 'Sesuai ketentuan ICAO dan otoritas penerbangan.' },
        { q: 'Izin bangunan tower sudah ada. Apakah pemancar di tower masih perlu izin frekuensi?', o: ['Tidak', 'Ya', 'Hanya jika tinggi > 100 m', 'Hanya di bandara'], a: 1, e: 'Izin frekuensi terpisah dari izin bangunan.' },
      ],
    },
    {
      id: 't4', judul: 'Pembebanan, Desain Struktur dan Pondasi', durasi: '25 menit',
      tujuan: ['Mengenal jenis beban pada tower', 'Memahami EPA antena dan beban angin', 'Memahami batas defleksi untuk microwave', 'Mengenal jenis pondasi dan soil test'],
      isi: `
<h3>1. Jenis beban</h3>
<table><thead><tr><th>Beban</th><th>Contoh</th></tr></thead><tbody>
<tr><td><b>Beban mati (dead load)</b></td><td>Berat struktur baja, tangga, platform, antena, kabel</td></tr>
<tr><td><b>Beban angin (wind load)</b></td><td>Tekanan angin pada struktur dan antena; biasanya beban paling menentukan</td></tr>
<tr><td><b>Beban gempa</b></td><td>Penting di wilayah rawan gempa dan tower di atas gedung</td></tr>
<tr><td><b>Beban hidup</b></td><td>Pekerja dan peralatan saat instalasi/maintenance</td></tr>
<tr><td><b>Beban es</b></td><td>Tidak relevan di sebagian besar Indonesia, tapi ada di standar internasional</td></tr></tbody></table>

<h3>2. Beban angin dan EPA</h3>
<p>Tekanan angin meningkat sebanding <b>kuadrat kecepatan angin</b>. Kecepatan angin 2× lipat menghasilkan tekanan ±4× lipat.</p>
<div class="box rumus">q ≈ 0,613 × V² &nbsp;(N/m², V dalam m/s) &nbsp;&nbsp;|&nbsp;&nbsp; Gaya ≈ q × EPA</div>
<p><b>EPA</b> (Effective Projected Area) adalah luas efektif antena atau perangkat yang terkena angin, termasuk faktor bentuk. Setiap antena dan RRU punya nilai EPA di datasheet. Saat tenant baru menambah antena, total EPA bertambah, sehingga perlu <b>analisis struktur ulang</b> (structural analysis) sebelum dipasang.</p>
<p><b>Contoh:</b> angin 35 m/s → q ≈ 0,613 × 35² ≈ 751 N/m². Antena dengan EPA 0,5 m² menerima gaya ±375 N (±38 kgf), belum termasuk faktor ketinggian dan faktor keamanan.</p>

<h3>3. Defleksi, twist dan sway</h3>
<p>Antena <b>microwave</b> memiliki beamwidth sangat sempit (bisa di bawah 1–2°). Jika tower bergoyang (sway) atau terpuntir (twist) terlalu besar saat angin, link bisa putus. Spesifikasi operator biasanya membatasi rotasi pada titik antena microwave, contohnya sekitar 0,5° pada kecepatan angin operasional. Monopole cenderung lebih lentur dibanding SST, sehingga hal ini perlu diperhatikan.</p>

<h3>4. Material dan proteksi korosi</h3>
<ul>
<li>Baja struktural mutu sesuai spesifikasi (mis. setara BJ 37/BJ 41 atau ASTM A36/A572).</li>
<li>Baut mutu tinggi (mis. grade 8.8) untuk sambungan utama.</li>
<li><b>Galvanis celup panas (hot-dip galvanized)</b> untuk melindungi dari karat; ketebalan lapisan mengikuti spesifikasi (umumnya mengacu ASTM A123 / ISO 1461).</li>
<li>Daerah pantai membutuhkan proteksi tambahan (pengecatan atau galvanis lebih tebal).</li>
</ul>

<h3>5. Soil test (penyelidikan tanah)</h3>
<table><thead><tr><th>Uji</th><th>Keterangan</th></tr></thead><tbody>
<tr><td><b>Sondir (CPT)</b></td><td>Mengukur tahanan ujung konus dan gesekan; cepat dan murah, untuk tanah lunak-sedang</td></tr>
<tr><td><b>Boring + SPT</b></td><td>Mengambil sampel tanah per kedalaman dan nilai N-SPT; untuk tanah keras atau tower tinggi</td></tr>
<tr><td>Uji laboratorium</td><td>Sifat fisik dan mekanik tanah dari sampel</td></tr></tbody></table>

<h3>6. Jenis pondasi</h3>
<table><thead><tr><th>Pondasi</th><th>Kapan dipakai</th></tr></thead><tbody>
<tr><td><b>Pad & pier (pad & chimney)</b></td><td>Tanah keras di kedalaman dangkal; satu pondasi telapak per kaki</td></tr>
<tr><td><b>Mat foundation</b></td><td>Satu pelat besar untuk semua kaki; tanah sedang, monopole</td></tr>
<tr><td><b>Bored pile / tiang pancang</b></td><td>Tanah lunak; beban diteruskan ke lapisan keras yang dalam</td></tr>
<tr><td><b>Pondasi angkur guy</b></td><td>Blok beton penahan tarik kawat guyed mast</td></tr></tbody></table>

<h3>7. Pekerjaan beton pondasi</h3>
<ul>
<li>Mutu beton sesuai desain (mis. K-300 atau fc' tertentu), uji slump dan benda uji silinder/kubus.</li>
<li>Posisi <b>anchor bolt</b> harus presisi memakai <b>template</b>; kesalahan posisi membuat tower tidak bisa didirikan.</li>
<li><b>Curing</b> (perawatan beton) dengan menjaga kelembapan; erection tower menunggu beton mencapai kekuatan yang disyaratkan.</li>
<li>Pastikan elevasi top pondasi rata antar kaki (leveling).</li>
</ul>
`,
      kuis: [
        { q: 'Jika kecepatan angin naik 2×, tekanan angin kira-kira naik…', o: ['2×', '3×', '4×', '8×'], a: 2, e: 'Tekanan sebanding V².' },
        { q: 'EPA adalah…', o: ['Jenis baja', 'Luas efektif yang terkena angin', 'Izin bangunan', 'Jenis pondasi'], a: 1, e: 'Effective Projected Area.' },
        { q: 'Mengapa twist/sway penting untuk microwave?', o: ['Warna antena', 'Beamwidth sempit sehingga goyangan kecil bisa memutus link', 'Berat antena', 'Listrik'], a: 1, e: 'Antena microwave sangat terarah.' },
        { q: 'Uji tanah yang mengambil sampel per kedalaman dengan nilai N-SPT adalah…', o: ['Sondir', 'Boring', 'Slump', 'Galvanis'], a: 1, e: 'Boring + SPT.' },
        { q: 'Alat bantu agar posisi anchor bolt presisi saat pengecoran adalah…', o: ['Template', 'Theodolite', 'Gin pole', 'Harness'], a: 0, e: 'Template menjaga posisi dan jarak anchor bolt.' },
      ],
    },
    {
      id: 't5', judul: 'Grounding dan Proteksi Petir', durasi: '25 menit',
      tujuan: ['Memahami fungsi sistem grounding', 'Mengenal komponen penangkal petir', 'Memasang grounding kit feeder', 'Mengukur resistansi pentanahan'],
      isi: `
<h3>1. Mengapa penting?</h3>
<p>Tower adalah titik tertinggi di sekitarnya sehingga sering tersambar petir. Indonesia memiliki <b>hari guruh</b> yang sangat tinggi. Tanpa proteksi yang baik, arus petir bisa merusak perangkat, membakar kabel, dan membahayakan manusia. Sistem proteksi terdiri dari <b>proteksi eksternal</b> (menangkap dan menyalurkan petir ke tanah) dan <b>proteksi internal</b> (SPD/arrester dan bonding untuk perangkat).</p>

<h3>2. Komponen proteksi eksternal</h3>
<table><thead><tr><th>Komponen</th><th>Keterangan</th></tr></thead><tbody>
<tr><td><b>Air terminal / finial</b></td><td>Batang penangkap petir di puncak, lebih tinggi dari antena tertinggi agar antena berada dalam zona proteksi</td></tr>
<tr><td><b>Down conductor</b></td><td>Konduktor turun (mis. BC 50–70 mm²) atau memakai struktur tower yang terhubung baik</td></tr>
<tr><td><b>Ground rod / elektroda</b></td><td>Batang tembaga/copper-bonded yang ditanam (mis. Ø 5/8" panjang 2,4–3 m)</td></tr>
<tr><td><b>Ground ring</b></td><td>Konduktor melingkar di sekeliling tower dan shelter, ditanam, menghubungkan elektroda</td></tr>
<tr><td><b>Bak kontrol</b></td><td>Titik inspeksi dan pengukuran</td></tr></tbody></table>
<p>Konsep zona proteksi diatur dalam standar seperti <b>IEC 62305</b> / SNI terkait, misalnya metode bola bergulir (rolling sphere) atau sudut proteksi.</p>

<h3>3. Bonding dan ground bar</h3>
<ul>
<li><b>Ground bar atas</b> (di dekat antena) dan <b>ground bar bawah</b> (di kaki tower sebelum kabel belok ke shelter).</li>
<li><b>MGB</b> (Main Ground Bar) di shelter dan <b>entry ground bar</b> di lubang masuk kabel.</li>
<li>Semua sistem grounding (tower, shelter, panel listrik, pagar) <b>disatukan (equipotential bonding)</b> agar tidak ada beda potensial berbahaya.</li>
<li>Sambungan bawah tanah sebaiknya memakai <b>exothermic welding</b> (cadweld) yang tahan korosi.</li>
</ul>

<h3>4. Grounding kit feeder</h3>
<p>Setiap kabel feeder/koaksial dipasang <b>grounding kit</b> yang menghubungkan pelindung luar kabel ke tower/ground bar. Posisi umum:</p>
<ol>
<li>Dekat antena (atas), setelah kabel keluar dari antena/RRU.</li>
<li>Di tengah tower untuk tower tinggi (sesuai spesifikasi, mis. tiap jarak tertentu).</li>
<li>Di bawah tower sebelum kabel berbelok horizontal.</li>
<li>Di entry shelter/cabinet.</li>
</ol>
<div class="box tip">Arah kabel grounding kit harus <b>ke bawah menuju tanah</b> tanpa tekukan tajam atau lekukan ke atas, karena arus petir sulit mengalir di tikungan tajam (induktansi tinggi). Weatherproofing wajib di setiap grounding kit.</div>

<h3>5. Proteksi internal</h3>
<ul>
<li><b>SPD (Surge Protection Device)</b> di panel AC (kelas 1/2 sesuai posisi).</li>
<li><b>Coaxial arrester</b> pada kabel RF sebelum masuk perangkat.</li>
<li>SPD untuk jalur data/sinyal (Ethernet, alarm) jika keluar dari bangunan.</li>
</ul>

<h3>6. Nilai resistansi pentanahan</h3>
<table><thead><tr><th>Acuan</th><th>Nilai</th></tr></thead><tbody>
<tr><td>Ketentuan umum instalasi listrik</td><td>≤ 5 Ω</td></tr>
<tr><td>Spesifikasi banyak operator/tower provider untuk site telekomunikasi</td><td>≤ 1 Ω (ada juga yang ≤ 3 Ω)</td></tr></tbody></table>
<p>Jika nilai belum tercapai: tambah elektroda paralel (jarak antar rod minimal ± 2× panjang rod), perdalam elektroda, perluas ring, atau gunakan <b>material penurun resistansi (soil enhancer)</b>.</p>

<h3>7. Pengukuran: metode 3 titik (fall-of-potential)</h3>
<ol>
<li>Lepas sambungan elektroda yang diukur dari sistem (jika memungkinkan) agar tidak terpengaruh jalur lain.</li>
<li>Tancapkan probe arus (C) jauh dari elektroda (mis. 20–40 m atau lebih untuk sistem besar).</li>
<li>Tancapkan probe tegangan (P) di ±<b>62%</b> jarak elektroda ke probe C.</li>
<li>Baca nilai di earth tester. Geser P sedikit maju-mundur; jika nilai stabil, hasil valid.</li>
<li>Catat nilai, cuaca dan kondisi tanah (kering/basah). Ukur sebaiknya saat musim kemarau untuk kondisi terburuk.</li>
</ol>
<p>Untuk pemeriksaan cepat sistem yang sudah terpasang, bisa dipakai <b>clamp-on earth tester</b> tanpa melepas sambungan (dengan syarat ada jalur paralel).</p>
`,
      kuis: [
        { q: 'Batang penangkap petir di puncak tower disebut…', o: ['Ground rod', 'Air terminal / finial', 'MGB', 'SPD'], a: 1, e: 'Air terminal menangkap sambaran.' },
        { q: 'Pada metode 3 titik, probe tegangan ditempatkan sekitar…', o: ['10%', '50%', '62%', '100%'], a: 2, e: 'Aturan 62% jarak ke probe arus.' },
        { q: 'Target resistansi pentanahan yang sering diminta operator site telekomunikasi…', o: ['≤ 1 Ω', '≤ 50 Ω', '≤ 100 Ω', 'Tidak ada'], a: 0, e: 'Banyak spesifikasi operator meminta ≤ 1 Ω.' },
        { q: 'Kabel grounding kit sebaiknya diarahkan…', o: ['Ke atas', 'Ke bawah tanpa tekukan tajam', 'Dililit', 'Bebas'], a: 1, e: 'Arus petir harus mengalir lurus ke bawah dengan induktansi rendah.' },
        { q: 'Sambungan grounding bawah tanah yang tahan korosi dibuat dengan…', o: ['Isolasi', 'Exothermic welding', 'Cable tie', 'Lem'], a: 1, e: 'Cadweld menyatukan konduktor secara permanen.' },
      ],
    },
    {
      id: 't6', judul: 'Instalasi Antena Sektor, Microwave dan Perangkat', durasi: '30 menit',
      tujuan: ['Mengatur azimuth dan tilt antena sektor', 'Menghitung Fresnel zone untuk link microwave', 'Melakukan alignment microwave', 'Merapikan kabel dan weatherproofing'],
      isi: `
<h3>1. Antena sektor BTS</h3>
<p>Satu site BTS umumnya memiliki <b>3 sektor</b> dengan arah (azimuth) berbeda, misalnya 0°, 120° dan 240°, sehingga cakupan 360°. Setiap antena sektor memiliki beamwidth horizontal sekitar 65°.</p>
<ul>
<li><b>Azimuth</b>: arah horizontal antena diukur dari utara (0°) searah jarum jam. Diukur dengan kompas (hati-hati pengaruh besi tower) atau alat antenna alignment tool dengan GPS.</li>
<li><b>Tilt</b>: kemiringan antena ke bawah. <b>Mechanical tilt</b> (memiringkan bracket) dan <b>electrical tilt</b> (diatur di dalam antena, sering lewat RET/remote electrical tilt).</li>
<li><b>Tinggi antena</b> mengikuti desain RF.</li>
</ul>
<div class="box rumus">Perkiraan downtilt: θ ≈ arctan( Δh ÷ d ) + (VBW ÷ 2) &nbsp;&nbsp; Δh = selisih tinggi antena dan pengguna, d = radius sel target, VBW = beamwidth vertikal</div>
<p><b>Contoh:</b> antena 40 m, radius target 1 km, VBW 7°: arctan(40/1000) ≈ 2,3°, + 3,5° = <b>±5,8°</b>. Nilai final selalu mengikuti hasil optimasi drive test.</p>

<h3>2. Link microwave</h3>
<p>Microwave menghubungkan site ke site lain (backhaul) memakai frekuensi GHz (mis. 7, 8, 13, 15, 18, 23, 38, 80 GHz). Makin tinggi frekuensi, makin pendek jarak dan makin sensitif terhadap hujan. Syarat utama: <b>line of sight</b> dan <b>Fresnel zone</b> yang cukup bersih.</p>

<h3>3. Fresnel zone</h3>
<p>Fresnel zone adalah ruang berbentuk elips di sekitar garis lurus antara dua antena. Penghalang di dalamnya melemahkan sinyal.</p>
<div class="box rumus">r₁ (m) = 17,32 × √( d₁ × d₂ ÷ (f × D) ) &nbsp;&nbsp; d₁, d₂, D dalam km; f dalam GHz</div>
<p><b>Contoh:</b> link 10 km, frekuensi 7 GHz, titik tengah (d₁ = d₂ = 5 km):<br>r₁ = 17,32 × √(25 ÷ 70) = 17,32 × 0,598 ≈ <b>10,4 m</b>. Umumnya minimal <b>60%</b> zona Fresnel pertama harus bebas → ±6,2 m di atas penghalang tertinggi di titik tengah.</p>
<p>Tambahkan juga <b>tonjolan bumi (earth bulge)</b>:</p>
<div class="box rumus">h (m) = d₁ × d₂ ÷ (12,74 × k) &nbsp;&nbsp; k ≈ 4/3 (kondisi standar)</div>
<p>Contoh: 5 × 5 ÷ (12,74 × 1,33) ≈ <b>1,5 m</b>. Jadi total ruang bebas yang dibutuhkan di titik tengah ≈ 6,2 + 1,5 = ±7,7 m di atas penghalang (pohon/gedung) tertinggi.</p>

<h3>4. Alignment microwave</h3>
<ol>
<li>Pasang antena di mounting sesuai tinggi dan azimuth desain (perkiraan kasar dengan kompas/GPS).</li>
<li>Hubungkan ODU/radio, nyalakan link, baca nilai <b>RSL</b> (Received Signal Level) di port pengukuran atau software.</li>
<li>Gerakkan antena perlahan horizontal (azimuth) dan vertikal (elevasi) di <b>kedua sisi</b> bergantian untuk mencari <b>main lobe</b> (nilai RSL tertinggi), hindari side lobe.</li>
<li>Bandingkan RSL aktual dengan RSL desain (biasanya toleransi ±2–3 dB).</li>
<li>Kencangkan semua baut tanpa menggeser posisi, cek ulang RSL.</li>
<li>Catat RSL, BER/error, modulasi, polarisasi, dan foto pemasangan.</li>
</ol>

<h3>5. Pemasangan RRU, kabel dan jumper</h3>
<ul>
<li>Pasang RRU/AAU dekat antena untuk mengurangi loss feeder; daya dan data dikirim via kabel power DC dan fiber (CPRI/eCPRI).</li>
<li>Perhatikan <b>radius tekuk</b> feeder dan fiber; gunakan <b>clamp kabel</b> (feeder clamp/hanger) dengan jarak sesuai spesifikasi (mis. setiap ±0,8–1 m).</li>
<li>Beri label di kedua ujung kabel: sektor, band, port.</li>
<li>Pastikan port antena dan RRU tidak tertukar antar sektor (<b>cross-sector / swap feeder</b> adalah kesalahan umum).</li>
</ul>

<h3>6. Weatherproofing konektor</h3>
<ol>
<li>Bersihkan dan keringkan konektor yang sudah dikencangkan.</li>
<li>Lapisan 1: <b>isolasi PVC</b> setengah tumpang (50% overlap).</li>
<li>Lapisan 2: <b>butyl/mastic</b> (self-amalgamating) ditekan agar menyatu rapat.</li>
<li>Lapisan 3: <b>isolasi PVC</b> lagi, lilit dari bawah ke atas lalu kembali ke bawah agar air mengalir ke luar.</li>
<li>Rapikan dengan cable tie UV-resistant di ujung (jangan terlalu kencang).</li>
</ol>

<h3>7. Pengujian setelah instalasi</h3>
<ul>
<li><b>VSWR / return loss</b> dan <b>DTF</b> setiap jalur feeder.</li>
<li>Pengukuran <b>PIM</b> (Passive Intermodulation) jika diminta operator; konektor longgar/kotor dan logam berkarat dekat antena dapat menimbulkan PIM.</li>
<li>Verifikasi azimuth, tilt, tinggi dengan foto dan alat ukur.</li>
<li>Uji alarm dan catu daya.</li>
</ul>
`,
      kuis: [
        { q: 'Azimuth antena diukur dari…', o: ['Timur', 'Utara searah jarum jam', 'Selatan', 'Tanah'], a: 1, e: 'Azimuth: 0° = utara.' },
        { q: 'Radius zona Fresnel pertama di tengah link 10 km, 7 GHz kira-kira…', o: ['2 m', '5 m', '10 m', '25 m'], a: 2, e: '17,32 × √(25/70) ≈ 10,4 m.' },
        { q: 'Saat alignment microwave yang dicari adalah…', o: ['Side lobe', 'Main lobe dengan RSL tertinggi', 'RSL terendah', 'Bebas'], a: 1, e: 'Mengunci ke side lobe membuat link tidak stabil.' },
        { q: 'Urutan weatherproofing yang benar…', o: ['Butyl – PVC – butyl', 'PVC – butyl – PVC', 'PVC saja', 'Lakban'], a: 1, e: 'PVC, mastic/butyl, PVC.' },
        { q: 'Kesalahan umum saat pemasangan feeder 3 sektor adalah…', o: ['Label terlalu jelas', 'Cross-sector (feeder tertukar)', 'VSWR terlalu bagus', 'Antena terlalu baru'], a: 1, e: 'Feeder tertukar membuat cakupan sektor salah arah.' },
      ],
    },
    {
      id: 't7', judul: 'Tahapan Pembangunan Site', durasi: '20 menit',
      tujuan: ['Memahami alur proyek tower dari awal sampai serah terima', 'Mengenal SITAC dan CME', 'Memahami proses erection', 'Menyusun dokumen ATP dan handover'],
      isi: `
<h3>1. Alur proyek</h3>
<div class="steps">
<div><b>1</b><span>Perencanaan RF & nominal point</span></div>
<div><b>2</b><span>SITAC (akuisisi lahan & izin)</span></div>
<div><b>3</b><span>Survey teknis & soil test</span></div>
<div><b>4</b><span>Desain sipil & struktur</span></div>
<div><b>5</b><span>Pekerjaan sipil & pondasi</span></div>
<div><b>6</b><span>Erection tower</span></div>
<div><b>7</b><span>ME, listrik & grounding</span></div>
<div><b>8</b><span>Instalasi perangkat</span></div>
<div><b>9</b><span>Commissioning & ATP</span></div>
<div><b>10</b><span>Handover / RFI</span></div>
</div>

<h3>2. SITAC (Site Acquisition)</h3>
<ul>
<li>Operator memberi <b>nominal point</b> (koordinat ideal + radius pencarian).</li>
<li>Tim mencari kandidat lahan (biasanya beberapa kandidat: A, B, C).</li>
<li>Survey awal: kepemilikan lahan, akses jalan, listrik PLN, kondisi sosial, banjir.</li>
<li>Negosiasi sewa lahan dengan pemilik (masa sewa misalnya 10 tahun atau lebih).</li>
<li>Sosialisasi warga dan persetujuan lingkungan.</li>
<li>Pengurusan izin (KKPR, PBG, rekomendasi KKOP jika perlu).</li>
</ul>

<h3>3. Survey teknis</h3>
<ul>
<li><b>TSS</b> (Technical Site Survey): koordinat GPS, foto 360°, sketsa lahan, posisi tower/shelter, jalur kabel listrik, LOS untuk microwave.</li>
<li><b>Soil test</b> (sondir/boring) untuk desain pondasi.</li>
<li>Pengecekan ketinggian terhadap KKOP.</li>
</ul>

<h3>4. CME (Civil, Mechanical, Electrical)</h3>
<table><thead><tr><th>Pekerjaan</th><th>Isi</th></tr></thead><tbody>
<tr><td><b>Civil</b></td><td>Pembersihan lahan, galian, pondasi tower, pondasi shelter/cabinet, pagar, jalan akses, drainase</td></tr>
<tr><td><b>Mechanical</b></td><td>Erection tower, pemasangan tangga, platform, cable ladder, mounting</td></tr>
<tr><td><b>Electrical</b></td><td>Penyambungan PLN, panel, kabel daya, lampu obstruction, penerangan, grounding & penangkal petir</td></tr></tbody></table>

<h3>5. Erection (pendirian) tower</h3>
<ul>
<li>Metode: <b>crane</b> (cepat, butuh akses jalan), <b>gin pole</b> (tiang bantu yang dipindah naik per segmen, cocok di lokasi sulit), atau kombinasi.</li>
<li>Pastikan pondasi sudah cukup umur/kekuatan sesuai syarat.</li>
<li>Pasang segmen dari bawah ke atas, kencangkan baut sesuai torsi.</li>
<li>Cek <b>verticality (ketegakan)</b> dengan theodolite/total station.</li>
<li>Pekerjaan dihentikan saat angin kencang, hujan, atau ada petir.</li>
<li>Area kerja diberi pembatas dan dilarang dilalui orang di bawah beban yang diangkat.</li>
</ul>

<h3>6. Commissioning dan ATP</h3>
<p><b>ATP (Acceptance Test Procedure)</b> adalah pemeriksaan bersama antara kontraktor dan pemilik untuk memastikan pekerjaan sesuai spesifikasi. Isi umum:</p>
<ul>
<li>Pemeriksaan visual: kelengkapan baut, galvanis, kerapian, label.</li>
<li>Ketegakan tower dan torsi baut (sampling).</li>
<li>Resistansi grounding.</li>
<li>Fungsi lampu obstruction, panel, MCB, SPD.</li>
<li>VSWR/DTF feeder, azimuth & tilt antena, RSL microwave.</li>
<li>Dokumen: <b>as-built drawing</b>, foto sebelum-sesudah, hasil uji, daftar material.</li>
</ul>
<p>Temuan dicatat dalam <b>punch list</b> (Major/Minor) dan harus diperbaiki sebelum <b>BAST</b> (Berita Acara Serah Terima) ditandatangani.</p>

<h3>7. Dokumen penting proyek</h3>
<table><thead><tr><th>Dokumen</th><th>Fungsi</th></tr></thead><tbody>
<tr><td>TSSR</td><td>Laporan hasil survey teknis</td></tr>
<tr><td>Shop drawing</td><td>Gambar kerja sebelum pelaksanaan</td></tr>
<tr><td>As-built drawing</td><td>Gambar sesuai kondisi akhir terpasang</td></tr>
<tr><td>Laporan harian/mingguan</td><td>Progres, tenaga kerja, cuaca, kendala</td></tr>
<tr><td>JSA / HIRADC</td><td>Analisis bahaya dan pengendalian K3</td></tr>
<tr><td>ATP & punch list</td><td>Hasil uji penerimaan</td></tr>
<tr><td>BAST</td><td>Serah terima resmi</td></tr></tbody></table>
`,
      kuis: [
        { q: 'Proses mencari dan mengamankan lahan serta izin site disebut…', o: ['CME', 'SITAC', 'ATP', 'RFI'], a: 1, e: 'Site Acquisition.' },
        { q: 'CME adalah singkatan dari…', o: ['Civil, Mechanical, Electrical', 'Cable, Microwave, Energy', 'Control, Monitor, Evaluate', 'Core, Metro, Edge'], a: 0, e: 'Pekerjaan sipil, mekanikal dan elektrikal.' },
        { q: 'Metode erection memakai tiang bantu yang dipindah naik per segmen adalah…', o: ['Crane', 'Gin pole', 'Helikopter', 'Scaffolding'], a: 1, e: 'Gin pole cocok di lokasi yang sulit dijangkau crane.' },
        { q: 'Gambar yang menunjukkan kondisi akhir terpasang adalah…', o: ['Shop drawing', 'As-built drawing', 'Sketsa awal', 'Brosur'], a: 1, e: 'As-built mencerminkan kondisi nyata.' },
        { q: 'Daftar temuan yang harus diperbaiki sebelum serah terima disebut…', o: ['Punch list', 'Invoice', 'PO', 'Katalog'], a: 0, e: 'Punch list memuat temuan Major/Minor.' },
      ],
    },
    {
      id: 't8', judul: 'K3 Bekerja di Ketinggian dan Maintenance Tower', durasi: '30 menit',
      tujuan: ['Memahami regulasi dan sertifikasi kerja di ketinggian', 'Memakai APD dengan benar', 'Memahami bahaya RF', 'Menyusun checklist preventive maintenance'],
      isi: `
<h3>1. Regulasi dan sertifikasi</h3>
<p>Pekerjaan di tower termasuk <b>pekerjaan berisiko tinggi</b>. Di Indonesia acuannya antara lain <b>Permenaker No. 9 Tahun 2016</b> tentang K3 dalam pekerjaan pada ketinggian. Pekerja wajib memiliki kompetensi/sertifikasi, misalnya <b>TKBT</b> (Tenaga Kerja Bangunan Tinggi) tingkat 1 atau 2 sesuai tugasnya, sehat jasmani (tidak takut ketinggian, tekanan darah normal), dan sudah dilatih teknik penyelamatan.</p>

<h3>2. APD wajib</h3>
<table><thead><tr><th>APD</th><th>Keterangan</th></tr></thead><tbody>
<tr><td><b>Full body harness</b></td><td>Bukan sabuk pinggang; dicek jahitan, webbing, gesper sebelum dipakai</td></tr>
<tr><td><b>Double lanyard</b> dengan shock absorber</td><td>Dua tali dengan pengait (hook) besar agar selalu ada satu yang terkait</td></tr>
<tr><td><b>Positioning lanyard</b></td><td>Menahan posisi tubuh saat bekerja dengan dua tangan</td></tr>
<tr><td><b>Fall arrester / rope grab</b></td><td>Dipasang pada lifeline vertikal saat memanjat tangga</td></tr>
<tr><td><b>Helm dengan tali dagu</b></td><td>Agar tidak jatuh saat menunduk</td></tr>
<tr><td>Sepatu safety, sarung tangan, kacamata</td><td>Sesuai pekerjaan</td></tr>
<tr><td>Tool bag & tali alat</td><td>Mencegah benda jatuh</td></tr></tbody></table>

<h3>3. Prinsip 100% tie-off</h3>
<div class="box warn">Selama berada di atas ketinggian kerja, pekerja harus <b>selalu terkait minimal pada satu titik</b> (100% tie-off). Saat berpindah, pasang hook kedua dulu, baru lepas hook pertama. Titik angkur harus kuat (umumnya kekuatan minimal sekitar 22 kN per pekerja, atau sesuai standar), di atas kepala bila memungkinkan, dan <b>bukan</b> pada kabel feeder, bracket antena kecil, atau baut kendur.</div>

<h3>4. Prosedur sebelum memanjat</h3>
<ol>
<li><b>Izin kerja (work permit)</b> dan <b>JSA</b> disetujui.</li>
<li><b>Toolbox meeting</b>: pembagian tugas, bahaya, rencana darurat.</li>
<li>Cek cuaca: <b>tidak memanjat</b> saat hujan, petir atau angin kencang.</li>
<li>Inspeksi APD dan tangga/lifeline.</li>
<li>Koordinasi dengan operator untuk <b>mematikan atau menurunkan daya pemancar</b> jika bekerja dekat antena.</li>
<li>Pasang pembatas area di bawah tower (drop zone).</li>
<li>Selalu minimal <b>2 orang</b> (satu memanjat, satu pengawas di bawah) dan ada <b>rencana penyelamatan</b> (rescue plan + rescue kit).</li>
</ol>

<h3>5. Bahaya radiasi RF</h3>
<p>Antena memancarkan energi RF. Berada sangat dekat di depan antena aktif dapat memanaskan jaringan tubuh. Patuhi rambu, jaga jarak dari <b>bagian depan antena</b>, dan pastikan pemancar dimatikan saat pekerjaan di depan antena. Batas paparan mengacu pedoman internasional (mis. ICNIRP) dan ketentuan pemerintah.</p>

<h3>6. Bahaya lain</h3>
<ul>
<li><b>Benda jatuh</b>: alat dan baut bisa mematikan orang di bawah.</li>
<li><b>Suspension trauma</b>: korban tergantung di harness terlalu lama bisa pingsan dalam hitungan menit; penyelamatan harus cepat.</li>
<li><b>Sengatan listrik</b>: dekat panel, genset, kabel PLN.</li>
<li><b>Hewan</b>: tawon, ular, burung bersarang di tower.</li>
<li><b>Kelelahan dan dehidrasi</b>, terutama siang hari.</li>
</ul>

<h3>7. Preventive maintenance tower</h3>
<table><thead><tr><th>Item</th><th>Yang diperiksa</th><th>Periode umum</th></tr></thead><tbody>
<tr><td>Struktur</td><td>Baut hilang/longgar, member bengkok, retak las</td><td>Semester/tahunan</td></tr>
<tr><td>Korosi</td><td>Karat pada member, baut, anchor; galvanis rusak → touch-up cat zinc</td><td>Semester</td></tr>
<tr><td>Ketegakan</td><td>Verticality dengan theodolite; bandingkan dengan toleransi spesifikasi</td><td>Tahunan</td></tr>
<tr><td>Pondasi</td><td>Retak, penurunan, erosi tanah, anchor bolt berkarat</td><td>Semester</td></tr>
<tr><td>Grounding</td><td>Konduktor putus/dicuri, sambungan, ukur resistansi</td><td>Tahunan (dan setelah petir besar)</td></tr>
<tr><td>Lampu obstruction</td><td>Menyala, photocell, kabel</td><td>Bulanan (bisa dipantau jarak jauh)</td></tr>
<tr><td>Antena & kabel</td><td>Bracket, klem kabel, weatherproofing, label</td><td>Semester</td></tr>
<tr><td>Guy wire (guyed mast)</td><td>Ketegangan kawat, turnbuckle, angkur</td><td>Semester</td></tr>
<tr><td>Site</td><td>Pagar, gembok, rumput, drainase, papan nama</td><td>Bulanan</td></tr>
<tr><td>ME</td><td>Rectifier, baterai, genset, AC, panel</td><td>Bulanan</td></tr></tbody></table>

<h3>8. Corrective maintenance</h3>
<p>Perbaikan setelah ada gangguan: lampu mati, grounding dicuri, kerusakan akibat petir/angin, pencurian baterai atau kabel. Setiap pekerjaan dicatat dalam <b>laporan PM/CM</b> dengan foto sebelum dan sesudah, temuan, tindakan dan rekomendasi.</p>
<div class="box tip">Foto dokumentasi yang baik: ambil dari sudut yang sama setiap periode, beri keterangan nama site, tanggal dan item. Perbandingan foto dari waktu ke waktu sangat membantu memantau korosi dan perubahan.</div>
`,
      kuis: [
        { q: 'Prinsip selalu terkait minimal satu titik saat di ketinggian disebut…', o: ['Free climb', '100% tie-off', 'Single hook', 'Rope access bebas'], a: 1, e: 'Pasang hook kedua sebelum melepas hook pertama.' },
        { q: 'Regulasi K3 pekerjaan di ketinggian di Indonesia adalah…', o: ['Permenaker No. 9 Tahun 2016', 'UU Lalu Lintas', 'PP Perpajakan', 'Perda parkir'], a: 0, e: 'Permenaker 9/2016 tentang K3 pekerjaan pada ketinggian.' },
        { q: 'Titik angkur yang TIDAK boleh dipakai adalah…', o: ['Member utama tower', 'Titik angkur khusus', 'Kabel feeder', 'Lifeline bersertifikat'], a: 2, e: 'Kabel feeder bukan titik angkur.' },
        { q: 'Sebelum bekerja di depan antena aktif, yang harus dilakukan…', o: ['Langsung naik', 'Koordinasi mematikan/menurunkan daya pemancar', 'Memakai jaket tebal', 'Menunggu malam'], a: 1, e: 'Mencegah paparan RF berlebih.' },
        { q: 'Suspension trauma terjadi ketika…', o: ['Kepanasan', 'Korban tergantung di harness terlalu lama', 'Lupa helm', 'Hujan'], a: 1, e: 'Karena itu rescue plan wajib ada.' },
      ],
    },
  ],
  glosarium: [
    ['Anchor bolt', 'Baut angkur yang ditanam di pondasi untuk mengikat kaki tower.'],
    ['ATP', 'Acceptance Test Procedure, uji penerimaan pekerjaan.'],
    ['Azimuth', 'Arah horizontal antena dari utara searah jarum jam.'],
    ['BAST', 'Berita Acara Serah Terima.'],
    ['Bracing', 'Batang diagonal penahan gaya angin dan geser.'],
    ['CME', 'Civil, Mechanical, Electrical.'],
    ['Earth bulge', 'Tonjolan bumi yang mengurangi ruang bebas link microwave.'],
    ['EPA', 'Effective Projected Area, luas efektif terkena angin.'],
    ['Finial', 'Batang penangkap petir di puncak tower.'],
    ['Fresnel zone', 'Ruang elips di sekitar jalur link radio yang harus bebas penghalang.'],
    ['Gin pole', 'Tiang bantu untuk mendirikan tower per segmen.'],
    ['Greenfield', 'Site di atas tanah.'],
    ['Guyed mast', 'Tower yang ditahan kawat ke angkur.'],
    ['KKOP', 'Kawasan Keselamatan Operasi Penerbangan.'],
    ['MGB', 'Main Ground Bar di shelter.'],
    ['Monopole', 'Tower satu tiang.'],
    ['PBG', 'Persetujuan Bangunan Gedung.'],
    ['PIM', 'Passive Intermodulation, interferensi akibat sambungan logam yang buruk.'],
    ['Punch list', 'Daftar temuan yang harus diperbaiki sebelum serah terima.'],
    ['RSL', 'Received Signal Level pada link microwave.'],
    ['SITAC', 'Site Acquisition, akuisisi lahan dan perizinan.'],
    ['SPD', 'Surge Protection Device, pelindung lonjakan tegangan.'],
    ['SST', 'Self Supporting Tower, tower rangka berdiri sendiri.'],
    ['Tenant', 'Operator penyewa di tower.'],
    ['Tie-off', 'Mengaitkan lanyard ke titik angkur.'],
    ['Tilt', 'Kemiringan antena ke bawah (mechanical/electrical).'],
    ['TKBT', 'Tenaga Kerja Bangunan Tinggi, sertifikasi kerja di ketinggian.'],
  ],
};
