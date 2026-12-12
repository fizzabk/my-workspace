window.MATERI = window.MATERI || {};
window.MATERI.fiber = {
  judul: 'Fiber Optic',
  desk: 'Prinsip cahaya dalam serat, jenis serat dan kabel, perangkat pasif, splicing, pengukuran OTDR, perhitungan loss budget, FTTH/GPON dan K3.',
  bab: [
    {
      id: 'f1', judul: 'Prinsip Dasar Serat Optik', durasi: '20 menit',
      tujuan: ['Memahami pemantulan internal total', 'Mengenal struktur core, cladding dan coating', 'Memahami jendela panjang gelombang', 'Memahami kelebihan serat dibanding kabel tembaga'],
      isi: `
<h3>1. Apa itu serat optik?</h3>
<p>Serat optik adalah benang kaca (silika) sangat tipis yang menyalurkan data dalam bentuk <b>cahaya</b>. Satu helai serat lebih tipis dari rambut tetapi bisa membawa data puluhan sampai ratusan gigabit per detik sejauh puluhan kilometer. Serat optik adalah tulang punggung internet, jaringan seluler (backhaul) dan layanan rumah (FTTH).</p>

<h3>2. Struktur serat</h3>
<table><thead><tr><th>Lapisan</th><th>Ukuran (single mode)</th><th>Fungsi</th></tr></thead><tbody>
<tr><td><b>Core</b></td><td>±9 µm</td><td>Jalur cahaya, indeks bias lebih tinggi</td></tr>
<tr><td><b>Cladding</b></td><td>125 µm</td><td>Memantulkan cahaya kembali ke core</td></tr>
<tr><td><b>Coating (primer)</b></td><td>250 µm</td><td>Pelindung akrilat, diberi warna</td></tr>
<tr><td><b>Tight buffer</b></td><td>900 µm</td><td>Pelindung tambahan untuk pigtail/patch cord</td></tr></tbody></table>
<svg viewBox="0 0 600 130" class="diagram" role="img" aria-label="Cahaya memantul di dalam core">
<rect x="10" y="20" width="580" height="90" rx="10" fill="#12a8a0" opacity=".18"/>
<rect x="10" y="45" width="580" height="40" fill="#12a8a0" opacity=".45"/>
<polyline points="20,65 80,47 150,83 220,47 290,83 360,47 430,83 500,47 570,83" fill="none" stroke="#e0344b" stroke-width="2.5"/>
<text x="20" y="14" font-size="12" fill="currentColor">Cladding (n₂ lebih kecil)</text>
<text x="20" y="128" font-size="12" fill="currentColor">Core (n₁ lebih besar) — cahaya terus memantul di batas core-cladding</text>
</svg>

<h3>3. Pemantulan internal total</h3>
<p>Cahaya merambat di core karena <b>indeks bias core (n₁) sedikit lebih besar dari cladding (n₂)</b>. Jika sudut datang cahaya lebih besar dari <b>sudut kritis</b>, cahaya dipantulkan seluruhnya kembali ke core (total internal reflection).</p>
<div class="box rumus">Sudut kritis: θc = arcsin (n₂ ÷ n₁) &nbsp;&nbsp;|&nbsp;&nbsp; Numerical Aperture: NA = √(n₁² − n₂²)</div>
<p>Contoh: n₁ = 1,468 dan n₂ = 1,463 → NA = √(2,155 − 2,140) ≈ <b>0,12</b>. NA kecil berarti serat hanya menerima cahaya dari sudut sempit; karena itu penyambungan harus sangat presisi.</p>

<h3>4. Jendela panjang gelombang</h3>
<table><thead><tr><th>Panjang gelombang</th><th>Pemakaian</th><th>Redaman tipikal SMF</th></tr></thead><tbody>
<tr><td>850 nm</td><td>Multimode jarak pendek (data center)</td><td>— (MMF ±2,5–3 dB/km)</td></tr>
<tr><td>1310 nm</td><td>Single mode, uplink GPON</td><td>±0,35 dB/km</td></tr>
<tr><td>1490 nm</td><td>Downlink GPON</td><td>±0,25 dB/km</td></tr>
<tr><td>1550 nm</td><td>Jarak jauh, DWDM, video overlay</td><td>±0,20–0,22 dB/km</td></tr>
<tr><td>1625 nm</td><td>Monitoring/OTDR live, uji bending</td><td>±0,25 dB/km</td></tr></tbody></table>
<div class="box tip">Panjang gelombang ini tidak terlihat mata (inframerah). Karena itu <b>jangan pernah melihat langsung ke ujung serat</b>, walau terlihat "tidak menyala".</div>

<h3>5. Penyebab redaman</h3>
<ul>
<li><b>Absorpsi</b>: cahaya diserap oleh material dan kotoran di kaca.</li>
<li><b>Hamburan Rayleigh</b>: hamburan oleh struktur mikro kaca; penyebab utama redaman, juga dasar kerja OTDR.</li>
<li><b>Macrobending</b>: lengkungan tajam yang terlihat mata (kabel tertekuk).</li>
<li><b>Microbending</b>: tekanan kecil di sepanjang serat (cable tie terlalu kencang).</li>
<li><b>Sambungan dan konektor</b>: celah, sudut, kotoran, core tidak lurus.</li>
</ul>

<h3>6. Dispersi</h3>
<p><b>Dispersi</b> adalah melebarnya pulsa cahaya selama perjalanan sehingga bit bisa bertabrakan. Jenisnya: <b>modal</b> (di multimode, karena banyak jalur cahaya), <b>kromatik</b> (warna/panjang gelombang berbeda merambat beda kecepatan) dan <b>PMD</b> (polarisasi). Dispersi membatasi kecepatan × jarak.</p>

<h3>7. Kelebihan serat optik</h3>
<ul>
<li>Bandwidth sangat besar dan bisa ditingkatkan hanya dengan mengganti perangkat ujung.</li>
<li>Redaman rendah, jarak jauh tanpa penguat.</li>
<li>Kebal interferensi elektromagnetik dan petir (karena bukan konduktor; kecuali kabel yang punya elemen logam).</li>
<li>Ringan, kecil, sulit disadap.</li>
</ul>
`,
      kuis: [
        { q: 'Diameter cladding serat optik standar adalah…', o: ['9 µm', '50 µm', '125 µm', '250 µm'], a: 2, e: 'Cladding standar SM dan MM sama-sama 125 µm.' },
        { q: 'Cahaya tetap di dalam core karena…', o: ['Core dilapisi logam', 'Indeks bias core lebih besar dari cladding', 'Ada listrik', 'Tekanan udara'], a: 1, e: 'Perbedaan indeks bias menghasilkan pemantulan internal total.' },
        { q: 'Panjang gelombang dengan redaman paling kecil di single mode adalah…', o: ['850 nm', '1310 nm', '1550 nm', '650 nm'], a: 2, e: 'Sekitar 0,2 dB/km pada 1550 nm.' },
        { q: 'Cable tie yang terlalu kencang menyebabkan…', o: ['Macrobending', 'Microbending', 'Dispersi modal', 'Tidak ada efek'], a: 1, e: 'Tekanan kecil di sepanjang serat menimbulkan microbending loss.' },
        { q: 'Mengapa tidak boleh melihat ujung serat walau tampak gelap?', o: ['Kacanya tajam', 'Cahaya inframerah tidak terlihat tapi bisa merusak mata', 'Ada listrik', 'Tidak ada alasan'], a: 1, e: 'Laser 1310/1550 nm tidak terlihat namun berbahaya bagi retina.' },
      ],
    },
    {
      id: 'f2', judul: 'Jenis Serat dan Kabel Fiber Optic', durasi: '25 menit',
      tujuan: ['Membedakan single mode dan multimode', 'Mengenal standar G.652D dan G.657', 'Mengenal jenis kabel dan konstruksinya', 'Menghafal kode warna 12 core'],
      isi: `
<h3>1. Single mode vs multimode</h3>
<table><thead><tr><th>Aspek</th><th>Single Mode (SM)</th><th>Multimode (MM)</th></tr></thead><tbody>
<tr><td>Ukuran core</td><td>±9 µm</td><td>50 atau 62,5 µm</td></tr>
<tr><td>Jarak</td><td>Puluhan sampai ratusan km</td><td>Ratusan meter (hingga ±2 km kecepatan rendah)</td></tr>
<tr><td>Sumber cahaya</td><td>Laser 1310/1550 nm</td><td>VCSEL/LED 850 nm</td></tr>
<tr><td>Warna jaket patch cord</td><td>Kuning</td><td>Oranye (OM1/OM2), aqua (OM3/OM4), lime green (OM5)</td></tr>
<tr><td>Pemakaian</td><td>ISP, operator, FTTH, backbone</td><td>Data center, LAN gedung</td></tr></tbody></table>

<h3>2. Standar serat single mode (ITU-T)</h3>
<table><thead><tr><th>Standar</th><th>Keterangan</th></tr></thead><tbody>
<tr><td><b>G.652.D</b></td><td>Serat SM standar paling umum untuk backbone dan distribusi; low water peak.</td></tr>
<tr><td><b>G.655</b></td><td>Non-zero dispersion shifted, untuk DWDM jarak jauh.</td></tr>
<tr><td><b>G.657.A1</b></td><td>Tahan tekuk, radius minimum ±10 mm; kompatibel G.652.D.</td></tr>
<tr><td><b>G.657.A2</b></td><td>Lebih tahan tekuk, radius ±7,5 mm; umum untuk kabel drop FTTH dan indoor.</td></tr>
<tr><td><b>G.657.B3</b></td><td>Sangat tahan tekuk, radius ±5 mm; untuk instalasi dalam rumah yang sempit.</td></tr></tbody></table>

<h3>3. Kategori multimode</h3>
<table><thead><tr><th>Kategori</th><th>Core</th><th>10 Gbps (10GBASE-SR) maks.</th></tr></thead><tbody>
<tr><td>OM1</td><td>62,5 µm</td><td>±33 m</td></tr>
<tr><td>OM2</td><td>50 µm</td><td>±82 m</td></tr>
<tr><td>OM3</td><td>50 µm (laser optimized)</td><td>±300 m</td></tr>
<tr><td>OM4</td><td>50 µm (laser optimized)</td><td>±400 m</td></tr>
<tr><td>OM5</td><td>50 µm wideband</td><td>±400 m, mendukung SWDM</td></tr></tbody></table>

<h3>4. Konstruksi kabel</h3>
<ul>
<li><b>Loose tube</b>: serat 250 µm berada longgar di dalam tabung berisi gel; tahan perubahan suhu dan tarikan. Untuk outdoor.</li>
<li><b>Tight buffer</b>: serat dilapisi 900 µm langsung; mudah dikonektorisasi. Untuk indoor.</li>
<li><b>Central strength member</b>: FRP (non-logam) atau kawat baja di tengah kabel untuk kekuatan tarik.</li>
<li><b>Aramid yarn (kevlar)</b>: serat penguat tarik.</li>
<li><b>Water blocking</b>: gel atau tape penyerap air.</li>
<li><b>Jaket</b>: PE untuk outdoor (tahan UV), LSZH untuk indoor (asap rendah, bebas halogen).</li>
</ul>

<h3>5. Jenis kabel menurut pemasangan</h3>
<table><thead><tr><th>Jenis</th><th>Ciri</th><th>Pemakaian</th></tr></thead><tbody>
<tr><td><b>ADSS</b> (All-Dielectric Self-Supporting)</td><td>Tanpa logam, menahan bebannya sendiri</td><td>Udara (aerial) antar tiang, juga di jalur listrik</td></tr>
<tr><td><b>Figure-8</b></td><td>Kabel + kawat baja penggantung (messenger), penampang seperti angka 8</td><td>Aerial jarak pendek-menengah</td></tr>
<tr><td><b>Duct</b></td><td>Ditarik ke dalam pipa HDPE/subduct</td><td>Bawah tanah dalam pipa</td></tr>
<tr><td><b>Direct buried / armored</b></td><td>Lapisan baja bergelombang, anti tikus</td><td>Ditanam langsung</td></tr>
<tr><td><b>Microduct / blowing</b></td><td>Diameter kecil, dipasang dengan tiupan udara</td><td>Jaringan padat perkotaan</td></tr>
<tr><td><b>Drop cable</b></td><td>1–4 core, G.657, ada penguat (FRP/baja)</td><td>Dari ODP ke rumah pelanggan</td></tr>
<tr><td><b>Indoor / riser</b></td><td>Tight buffer, jaket LSZH</td><td>Dalam gedung</td></tr></tbody></table>

<h3>6. Kode warna TIA-598 (12 warna)</h3>
<p>Dipakai untuk warna <b>core</b> di dalam tube, dan juga urutan warna <b>tube</b>.</p>
<table class="warna"><tbody>
<tr><td><i style="background:#1f5eff"></i>1 Biru</td><td><i style="background:#ff7a1a"></i>2 Oranye</td><td><i style="background:#19a463"></i>3 Hijau</td><td><i style="background:#8b5a2b"></i>4 Coklat</td></tr>
<tr><td><i style="background:#8a94a6"></i>5 Abu-abu</td><td><i style="background:#fff;border:1px solid #999"></i>6 Putih</td><td><i style="background:#e0344b"></i>7 Merah</td><td><i style="background:#111"></i>8 Hitam</td></tr>
<tr><td><i style="background:#ffd400"></i>9 Kuning</td><td><i style="background:#7b4dff"></i>10 Ungu</td><td><i style="background:#ff9ec4"></i>11 Merah muda</td><td><i style="background:#3fd6d0"></i>12 Aqua (toska)</td></tr></tbody></table>
<p><b>Contoh:</b> kabel 48 core = 4 tube × 12 core. Core ke-27 berada di tube ke-3 (hijau), core ke-3 di dalam tube tersebut (hijau). Rumus: tube = ⌈27 ÷ 12⌉ = 3, posisi = 27 − 24 = 3.</p>
<div class="box warn">Beberapa pabrikan atau operator memakai urutan warna sendiri. Selalu cek <b>datasheet kabel</b> dan standar operator sebelum menyambung.</div>
`,
      kuis: [
        { q: 'Warna jaket patch cord single mode umumnya…', o: ['Oranye', 'Aqua', 'Kuning', 'Hitam'], a: 2, e: 'Single mode = kuning.' },
        { q: 'Kabel udara tanpa unsur logam yang menahan bebannya sendiri disebut…', o: ['Figure-8', 'ADSS', 'Armored', 'Drop'], a: 1, e: 'ADSS = All-Dielectric Self-Supporting.' },
        { q: 'Warna core nomor 7 dalam TIA-598 adalah…', o: ['Putih', 'Merah', 'Hitam', 'Kuning'], a: 1, e: 'Urutan: biru, oranye, hijau, coklat, abu, putih, MERAH (7), hitam, kuning, ungu, merah muda, aqua.' },
        { q: 'Pada kabel 48 core (12 core per tube), core ke-15 berada di tube…', o: ['1 (biru)', '2 (oranye)', '3 (hijau)', '4 (coklat)'], a: 1, e: '⌈15÷12⌉ = 2 → tube oranye, posisi 3 (hijau).' },
        { q: 'Serat yang paling cocok untuk kabel drop FTTH yang sering ditekuk adalah…', o: ['G.652.D', 'G.655', 'G.657.A2', 'OM1'], a: 2, e: 'G.657 tahan tekuk dan kompatibel dengan G.652.D.' },
      ],
    },
    {
      id: 'f3', judul: 'Perangkat Pasif: Konektor, Splitter, ODF, ODC, ODP', durasi: '25 menit',
      tujuan: ['Mengenal jenis konektor dan polish UPC/APC', 'Menghitung loss splitter', 'Memahami fungsi ODF, ODC, ODP, OTB dan closure', 'Membersihkan konektor dengan benar'],
      isi: `
<h3>1. Jenis konektor</h3>
<table><thead><tr><th>Konektor</th><th>Ciri</th><th>Pemakaian umum</th></tr></thead><tbody>
<tr><td><b>SC</b></td><td>Kotak, push-pull, ferrule 2,5 mm</td><td>FTTH, ODP, ONT, ODF</td></tr>
<tr><td><b>LC</b></td><td>Kecil, ferrule 1,25 mm, sering duplex</td><td>SFP/switch, data center, OLT</td></tr>
<tr><td><b>FC</b></td><td>Ulir logam</td><td>Alat ukur, perangkat lama</td></tr>
<tr><td><b>ST</b></td><td>Bayonet putar</td><td>Multimode lama, LAN</td></tr>
<tr><td><b>MPO/MTP</b></td><td>8–24 serat dalam satu konektor</td><td>Data center kecepatan tinggi</td></tr></tbody></table>

<h3>2. Polish UPC vs APC</h3>
<table><thead><tr><th></th><th>UPC</th><th>APC</th></tr></thead><tbody>
<tr><td>Bentuk ujung</td><td>Lengkung, tegak lurus</td><td>Miring 8°</td></tr>
<tr><td>Warna body</td><td><b>Biru</b></td><td><b>Hijau</b></td></tr>
<tr><td>Return loss tipikal</td><td>≥ 50 dB</td><td>≥ 60 dB</td></tr>
<tr><td>Pemakaian</td><td>Data umum, Ethernet</td><td>GPON/FTTH, video RF, CATV</td></tr></tbody></table>
<div class="box warn"><b>Jangan pernah</b> menyambung APC dengan UPC. Celah dan sudut yang tidak cocok menyebabkan loss sangat besar dan bisa merusak permukaan ferrule.</div>

<h3>3. Splitter PLC</h3>
<p>Splitter membagi satu input menjadi beberapa output. Secara teori loss = 10 × log₁₀(N). Dalam praktik ada tambahan loss dari perangkat.</p>
<table><thead><tr><th>Rasio</th><th>Teori</th><th>Tipikal maksimum</th></tr></thead><tbody>
<tr><td>1:2</td><td>3,0 dB</td><td>±3,7–4,0 dB</td></tr>
<tr><td>1:4</td><td>6,0 dB</td><td>±7,3 dB</td></tr>
<tr><td>1:8</td><td>9,0 dB</td><td>±10,5 dB</td></tr>
<tr><td>1:16</td><td>12,0 dB</td><td>±13,7 dB</td></tr>
<tr><td>1:32</td><td>15,1 dB</td><td>±17,1 dB</td></tr>
<tr><td>1:64</td><td>18,1 dB</td><td>±20,5 dB</td></tr></tbody></table>
<p><b>Contoh:</b> splitter 1:4 di ODC lalu 1:8 di ODP → total pelanggan 1 × 4 × 8 = 32, loss splitter ≈ 7,3 + 10,5 = <b>17,8 dB</b>. Ada juga <b>splitter FBT/unbalanced</b> (misalnya 10:90) untuk topologi tapping.</p>

<h3>4. Perangkat terminasi dan distribusi</h3>
<table><thead><tr><th>Perangkat</th><th>Kepanjangan</th><th>Fungsi</th></tr></thead><tbody>
<tr><td><b>ODF</b></td><td>Optical Distribution Frame</td><td>Rak terminasi kabel di sentral/ruang server; tempat patch cord ke OLT/perangkat.</td></tr>
<tr><td><b>OTB</b></td><td>Optical Termination Box</td><td>Kotak terminasi kecil di dinding atau gedung.</td></tr>
<tr><td><b>ODC</b></td><td>Optical Distribution Cabinet</td><td>Kabinet di lapangan yang menghubungkan kabel feeder ke kabel distribusi, berisi splitter tahap 1.</td></tr>
<tr><td><b>ODP</b></td><td>Optical Distribution Point</td><td>Titik distribusi dekat rumah (di tiang/dinding/pedestal), berisi splitter tahap 2, tempat kabel drop.</td></tr>
<tr><td><b>Closure / Joint Closure</b></td><td>—</td><td>Wadah sambungan kabel di jalur (inline/dome), tahan air.</td></tr>
<tr><td><b>Roset / OTP</b></td><td>Terminal di rumah</td><td>Ujung kabel drop di dalam rumah sebelum ke ONT.</td></tr></tbody></table>

<h3>5. Pigtail, patch cord, adaptor</h3>
<ul>
<li><b>Pigtail</b>: serat dengan konektor di satu ujung, ujung lain disambung (splice) ke kabel.</li>
<li><b>Patch cord</b>: konektor di kedua ujung, untuk menghubungkan perangkat.</li>
<li><b>Adaptor (coupler)</b>: menyambungkan dua konektor; pastikan tipe dan polish sama (SC/APC ke SC/APC).</li>
</ul>

<h3>6. Kebersihan konektor</h3>
<p>Debu ukuran beberapa mikron sudah cukup menutupi core 9 µm. Kotoran adalah penyebab utama loss tinggi dan kerusakan konektor.</p>
<ol>
<li><b>Inspeksi</b> dengan fiber scope/microscope.</li>
<li><b>Bersihkan kering</b> dengan one-click cleaner atau cassette cleaner.</li>
<li>Jika masih kotor, <b>bersihkan basah-kering</b> dengan tisu bebas serat + IPA (isopropyl alcohol) lalu langsung lap kering.</li>
<li><b>Inspeksi ulang</b> sebelum disambung.</li>
<li>Selalu pasang <b>dust cap</b> pada konektor yang tidak dipakai.</li>
</ol>
<div class="box tip">Ingat semboyan teknisi: <b>"Inspect before you connect."</b></div>
`,
      kuis: [
        { q: 'Konektor dengan body hijau menandakan polish…', o: ['UPC', 'APC', 'PC', 'Multimode'], a: 1, e: 'APC = hijau, miring 8°.' },
        { q: 'Loss tipikal splitter 1:8 sekitar…', o: ['3,5 dB', '7,3 dB', '10,5 dB', '17 dB'], a: 2, e: 'Splitter 1:8 tipikal ±10,5 dB.' },
        { q: 'Perangkat di dekat rumah pelanggan tempat kabel drop ditarik adalah…', o: ['ODF', 'ODC', 'ODP', 'OLT'], a: 2, e: 'ODP = Optical Distribution Point.' },
        { q: 'Konektor kecil dengan ferrule 1,25 mm yang dipakai di SFP adalah…', o: ['SC', 'LC', 'FC', 'ST'], a: 1, e: 'LC dipakai pada modul SFP.' },
        { q: 'Langkah pertama sebelum menyambung konektor adalah…', o: ['Langsung colok', 'Inspeksi dengan fiber scope', 'Tiup dengan mulut', 'Lap dengan baju'], a: 1, e: 'Inspeksi dahulu, bersihkan jika perlu.' },
      ],
    },
    {
      id: 'f4', judul: 'Teknik Penyambungan (Splicing)', durasi: '25 menit',
      tujuan: ['Mengenal alat kerja splicing', 'Menguasai langkah fusion splicing', 'Memahami mechanical splice', 'Mengatur tray dan closure dengan benar'],
      isi: `
<h3>1. Jenis penyambungan</h3>
<table><thead><tr><th></th><th>Fusion splice</th><th>Mechanical splice</th></tr></thead><tbody>
<tr><td>Cara</td><td>Dua ujung serat dilelehkan dengan busur listrik</td><td>Ujung serat dijepit dalam alur dengan gel pencocok indeks</td></tr>
<tr><td>Loss tipikal</td><td>±0,02–0,05 dB (target ≤ 0,1 dB)</td><td>±0,1–0,5 dB</td></tr>
<tr><td>Alat</td><td>Fusion splicer (mahal)</td><td>Murah, cepat</td></tr>
<tr><td>Pemakaian</td><td>Backbone, closure, ODC</td><td>Perbaikan darurat, drop FTTH</td></tr></tbody></table>
<p>Ada juga <b>fast connector / field assembly connector</b>: konektor yang dipasang langsung di lapangan tanpa splicer, banyak dipakai pada kabel drop.</p>

<h3>2. Peralatan kerja</h3>
<ul>
<li><b>Fusion splicer</b> (core alignment lebih presisi dari cladding alignment).</li>
<li><b>Cleaver</b> presisi untuk memotong serat tegak lurus.</li>
<li><b>Stripper</b> (mis. tipe Miller / 3 lubang) untuk jaket, buffer 900 µm dan coating 250 µm.</li>
<li><b>Kevlar cutter</b>, cutter tube (tube cutter), pisau jaket kabel.</li>
<li><b>Alkohol IPA ≥ 99%</b> dan tisu bebas serat.</li>
<li><b>Protection sleeve</b> (heat shrink, panjang umum 40 atau 60 mm).</li>
<li><b>Wadah sampah serat</b> (fiber trash bin) dan tisu pembersih gel.</li>
<li>VFL, OPM/light source atau OTDR untuk verifikasi.</li>
</ul>

<h3>3. Langkah fusion splicing</h3>
<ol>
<li><b>Persiapan kabel</b>: kupas jaket sesuai panjang yang dibutuhkan closure, potong kevlar, ikat strength member ke closure.</li>
<li><b>Buka tube</b> dengan tube cutter, bersihkan gel dengan tisu + pembersih.</li>
<li><b>Masukkan protection sleeve</b> ke salah satu serat <b>sebelum</b> splice (kesalahan paling sering: lupa!).</li>
<li><b>Strip coating</b> ±30–40 mm dengan stripper, tegak lurus, jangan menggores kaca.</li>
<li><b>Bersihkan</b> kaca dengan tisu + IPA sampai berbunyi "cit" (tanda bersih).</li>
<li><b>Cleave</b>: letakkan di cleaver sesuai panjang yang dibutuhkan holder splicer (umumnya ±10–16 mm), potong. Sudut cleave harus kecil (umumnya &lt; 0,5–1°).</li>
<li><b>Masukkan ke splicer</b> tanpa menyentuh ujung yang sudah di-cleave.</li>
<li><b>Splice</b>: mesin menyelaraskan, mengecek sudut, lalu melelehkan. Perhatikan <b>estimasi loss</b> di layar.</li>
<li><b>Proof test</b> (uji tarik) otomatis oleh mesin.</li>
<li><b>Pasang sleeve</b> tepat di tengah sambungan, panaskan di heater.</li>
<li><b>Susun di tray</b> dengan radius lengkung aman, rapikan.</li>
</ol>
<div class="box warn">Jika estimasi loss &gt; 0,1 dB, muncul gelembung, sambungan menipis atau sudut cleave besar, <b>ulangi splice</b>. Bersihkan elektroda dan V-groove secara berkala; ganti elektroda sesuai jumlah arc yang direkomendasikan pabrikan.</div>

<h3>4. Mengatur closure dan tray</h3>
<ul>
<li>Sisakan <b>slack serat</b> ±1–1,5 putaran di tray untuk perbaikan berikutnya.</li>
<li>Jaga radius lengkung serat tidak kurang dari spesifikasi (umumnya ≥ 30 mm untuk G.652.D di tray).</li>
<li>Beri label tiap tray: nomor kabel, tube, core, arah.</li>
<li>Pastikan seal/karet closure terpasang rapat, baut dikencangkan menyilang merata.</li>
<li>Strength member kabel dijepit kuat agar tarikan tidak sampai ke serat.</li>
</ul>

<h3>5. Dokumentasi</h3>
<p>Buat <b>splice plan / core mapping</b>: tabel yang mencatat core mana disambung ke core mana, di closure mana, dengan loss berapa. Dokumen ini sangat penting saat troubleshooting dan penambahan pelanggan.</p>
<table><thead><tr><th>Kabel A (tube/core)</th><th>→</th><th>Kabel B (tube/core)</th><th>Loss (dB)</th></tr></thead><tbody>
<tr><td>Biru / Biru</td><td>→</td><td>Biru / Biru</td><td>0,02</td></tr>
<tr><td>Biru / Oranye</td><td>→</td><td>Biru / Oranye</td><td>0,03</td></tr>
<tr><td>Biru / Hijau</td><td>→</td><td>Splitter 1:8 input</td><td>0,04</td></tr></tbody></table>
`,
      kuis: [
        { q: 'Loss tipikal fusion splice yang baik adalah…', o: ['0,02–0,05 dB', '0,5–1 dB', '3 dB', '10 dB'], a: 0, e: 'Fusion splice yang baik sangat kecil lossnya.' },
        { q: 'Kesalahan paling umum dalam splicing adalah…', o: ['Lupa memasukkan protection sleeve', 'Terlalu banyak alkohol', 'Splicer terlalu bersih', 'Kabel terlalu panjang'], a: 0, e: 'Sleeve harus dimasukkan sebelum splice; jika lupa, splice harus diulang.' },
        { q: 'Alkohol untuk membersihkan serat sebaiknya…', o: ['Alkohol 70%', 'IPA ≥ 99%', 'Spiritus', 'Air'], a: 1, e: 'IPA kadar tinggi cepat menguap dan tidak meninggalkan residu.' },
        { q: 'Alat yang memotong serat tegak lurus disebut…', o: ['Stripper', 'Cleaver', 'Kevlar cutter', 'Crimper'], a: 1, e: 'Cleaver menghasilkan potongan rata dan tegak lurus.' },
        { q: 'Dokumen yang mencatat sambungan antar core disebut…', o: ['Splice plan / core mapping', 'Invoice', 'BAST', 'SOP'], a: 0, e: 'Core mapping sangat penting untuk pemeliharaan.' },
      ],
    },
    {
      id: 'f5', judul: 'Pengukuran: OPM, Light Source, VFL dan OTDR', durasi: '30 menit',
      tujuan: ['Mengukur daya dan insertion loss', 'Memakai VFL untuk mencari patahan', 'Membaca hasil OTDR', 'Memahami dead zone dan launch cable'],
      isi: `
<h3>1. Alat ukur utama</h3>
<table><thead><tr><th>Alat</th><th>Fungsi</th></tr></thead><tbody>
<tr><td><b>OPM</b> (Optical Power Meter)</td><td>Mengukur daya cahaya dalam dBm, misalnya daya yang diterima ONT.</td></tr>
<tr><td><b>Light Source</b></td><td>Sumber cahaya stabil 1310/1550 nm untuk uji loss bersama OPM.</td></tr>
<tr><td><b>VFL</b> (Visual Fault Locator)</td><td>Laser merah 650 nm terlihat mata; menunjukkan patahan/lengkungan karena cahaya bocor. Efektif sampai beberapa km.</td></tr>
<tr><td><b>OTDR</b></td><td>Memetakan seluruh jalur: panjang, redaman per km, lokasi sambungan, konektor, patahan.</td></tr>
<tr><td><b>Fiber scope</b></td><td>Memeriksa kebersihan ujung konektor.</td></tr>
<tr><td><b>PON power meter</b></td><td>Mengukur daya 1490/1550 nm di jaringan PON yang sedang aktif tanpa memutus layanan.</td></tr></tbody></table>

<h3>2. Uji insertion loss (OPM + light source)</h3>
<ol>
<li>Pasang light source dan OPM pada panjang gelombang yang sama.</li>
<li><b>Referensi</b>: sambungkan light source ke OPM dengan patch cord referensi, set "REF" (0 dB).</li>
<li>Sambungkan ke jalur yang diuji, baca loss.</li>
<li>Ukur di 1310 dan 1550 nm; jika loss 1550 jauh lebih besar dari 1310, curigai <b>bending</b>.</li>
</ol>
<div class="box rumus">Loss (dB) = Daya kirim (dBm) − Daya terima (dBm)</div>
<p><b>Contoh:</b> OLT memancar +3 dBm, ONT menerima −20 dBm → loss jalur = 3 − (−20) = <b>23 dB</b>.</p>

<h3>3. Membaca angka dBm di FTTH</h3>
<table><thead><tr><th>Daya terima ONT</th><th>Status (contoh acuan GPON kelas B+)</th></tr></thead><tbody>
<tr><td>−8 s/d −24 dBm</td><td>Baik</td></tr>
<tr><td>−24 s/d −27 dBm</td><td>Marginal, perlu dicek</td></tr>
<tr><td>&lt; −27 dBm</td><td>Di bawah sensitivitas, rawan LOS/putus</td></tr>
<tr><td>&gt; −8 dBm</td><td>Terlalu kuat (overload), jarang terjadi</td></tr></tbody></table>
<p class="muted">Batas pastinya mengikuti spesifikasi ONT/OLT dan standar operator.</p>

<h3>4. OTDR: cara kerja</h3>
<p>OTDR menembakkan pulsa laser lalu mengukur cahaya yang <b>terhambur balik (backscatter)</b> dan <b>terpantul</b>. Dari waktu tempuh, OTDR menghitung jarak; dari besar sinyal, OTDR menghitung redaman. Hasilnya berupa grafik <b>trace</b>.</p>
<svg viewBox="0 0 600 200" class="diagram" role="img" aria-label="Contoh trace OTDR">
<g stroke="currentColor" fill="none" stroke-width="1"><path d="M40 170 H590 M40 170 V15"/></g>
<text x="300" y="195" font-size="11" text-anchor="middle" fill="currentColor">Jarak (km) →</text>
<text x="12" y="95" font-size="11" fill="currentColor" transform="rotate(-90 12 95)">dB</text>
<polyline fill="none" stroke="#12a8a0" stroke-width="2.5" points="45,20 50,40 55,45 160,62 160,70 290,88 292,60 296,95 420,112 420,135 520,150 522,30 526,168 588,170"/>
<g font-size="11" fill="currentColor">
<text x="55" y="34">Dead zone awal</text>
<text x="120" y="88">Sambungan (step turun)</text>
<text x="300" y="56">Konektor (puncak pantul)</text>
<text x="380" y="128">Splitter (loss besar)</text>
<text x="470" y="25">Ujung / patahan</text></g>
</svg>
<table><thead><tr><th>Event di trace</th><th>Bentuk</th></tr></thead><tbody>
<tr><td>Serat normal</td><td>Garis menurun landai (kemiringan = dB/km)</td></tr>
<tr><td>Fusion splice / bending</td><td>Step turun tanpa puncak (non-reflective)</td></tr>
<tr><td>Konektor / mechanical splice</td><td>Puncak pantul + step turun (reflective)</td></tr>
<tr><td>Ujung serat / patah</td><td>Puncak besar lalu jatuh ke noise</td></tr>
<tr><td>Gainer</td><td>Step naik palsu karena beda jenis serat; ukur dua arah dan rata-ratakan</td></tr>
<tr><td>Ghost</td><td>Puncak palsu akibat pantulan berulang; posisinya kelipatan jarak pantulan kuat</td></tr></tbody></table>

<h3>5. Parameter OTDR yang harus diatur</h3>
<ul>
<li><b>Panjang gelombang</b>: 1310/1550 nm (1625 untuk jaringan aktif dengan filter).</li>
<li><b>Range</b>: sedikit lebih panjang dari jalur (misalnya jalur 18 km → range 20–40 km).</li>
<li><b>Pulse width</b>: pulsa pendek = resolusi tinggi, jangkauan pendek; pulsa panjang = jangkauan jauh, dead zone lebar.</li>
<li><b>Waktu averaging</b>: makin lama, trace makin halus.</li>
<li><b>IOR</b> (index of refraction) sesuai datasheet kabel agar jarak akurat.</li>
</ul>

<h3>6. Dead zone dan launch cable</h3>
<p><b>Dead zone</b> adalah jarak setelah pantulan kuat di mana OTDR "buta" sementara. Karena itu konektor pertama tidak bisa diukur langsung. Solusinya pakai <b>launch cable</b> (kabel pancing, misalnya 500 m–1 km) di awal dan <b>receive cable</b> di ujung agar konektor awal dan akhir ikut terukur.</p>

<h3>7. Jarak di OTDR vs jarak di peta</h3>
<p>Jarak OTDR adalah <b>panjang serat</b>, bukan jarak jalan. Serat lebih panjang dari kabel (helix factor dalam loose tube), kabel lebih panjang dari rute (slack, belokan, gulungan cadangan). Saat mencari titik putus, kurangi jarak dengan perkiraan slack dan cocokkan dengan dokumen as-built.</p>
`,
      kuis: [
        { q: 'OLT +2 dBm, ONT menerima −21 dBm. Loss jalur adalah…', o: ['19 dB', '21 dB', '23 dB', '25 dB'], a: 2, e: '2 − (−21) = 23 dB.' },
        { q: 'Alat untuk melihat patahan dengan laser merah terlihat mata adalah…', o: ['OTDR', 'VFL', 'OPM', 'Fiber scope'], a: 1, e: 'VFL 650 nm memperlihatkan kebocoran cahaya.' },
        { q: 'Event berupa step turun tanpa puncak di trace OTDR biasanya…', o: ['Konektor', 'Fusion splice atau bending', 'Ujung kabel', 'Ghost'], a: 1, e: 'Fusion splice tidak memantulkan cahaya.' },
        { q: 'Fungsi launch cable pada OTDR adalah…', o: ['Menambah daya', 'Mengatasi dead zone agar konektor awal terukur', 'Menghemat baterai', 'Menghapus ghost'], a: 1, e: 'Launch cable menggeser konektor pertama keluar dari dead zone.' },
        { q: 'Loss di 1550 nm jauh lebih besar daripada di 1310 nm. Kecurigaan utama…', o: ['Konektor kotor', 'Bending', 'Splitter', 'Serat terlalu pendek'], a: 1, e: 'Panjang gelombang lebih panjang lebih sensitif terhadap lengkungan.' },
      ],
    },
    {
      id: 'f6', judul: 'Perhitungan Loss Budget', durasi: '20 menit',
      tujuan: ['Menyusun komponen loss budget', 'Menghitung loss jaringan point-to-point dan PON', 'Menentukan margin', 'Mengevaluasi kelayakan desain'],
      isi: `
<h3>1. Konsep</h3>
<p><b>Loss budget</b> adalah total redaman yang boleh terjadi agar penerima masih bisa membaca sinyal dengan baik. Desain dinyatakan layak jika:</p>
<div class="box rumus">Total loss jalur + margin ≤ Power budget perangkat &nbsp;&nbsp;|&nbsp;&nbsp; Power budget = Daya TX minimum − Sensitivitas RX</div>

<h3>2. Nilai acuan perhitungan</h3>
<table><thead><tr><th>Komponen</th><th>Nilai acuan (umum dipakai desain)</th></tr></thead><tbody>
<tr><td>Serat SM @1310 nm</td><td>0,35 dB/km</td></tr>
<tr><td>Serat SM @1550 nm</td><td>0,22–0,25 dB/km</td></tr>
<tr><td>Fusion splice</td><td>0,1 dB/sambungan</td></tr>
<tr><td>Konektor (pasangan)</td><td>0,3–0,5 dB</td></tr>
<tr><td>Splitter 1:4 / 1:8 / 1:16 / 1:32</td><td>7,3 / 10,5 / 13,7 / 17,1 dB</td></tr>
<tr><td>Margin (penuaan, perbaikan)</td><td>3 dB (beberapa operator memakai 3–5 dB)</td></tr></tbody></table>
<p class="muted">Gunakan nilai dari datasheet dan standar desain operator jika tersedia.</p>

<h3>3. Contoh 1: link point-to-point</h3>
<p>Link 40 km antar dua router dengan SFP 1550 nm: TX min −3 dBm, sensitivitas RX −24 dBm. Ada 2 konektor di ODF masing-masing ujung dan 20 sambungan (tiap 2 km satu closure).</p>
<ul>
<li>Serat: 40 × 0,25 = 10,0 dB</li>
<li>Splice: 20 × 0,1 = 2,0 dB</li>
<li>Konektor: 2 × 0,5 = 1,0 dB</li>
<li><b>Total loss = 13,0 dB</b>, + margin 3 dB = <b>16,0 dB</b></li>
<li>Power budget = −3 − (−24) = <b>21 dB</b></li>
</ul>
<div class="box tip">16 ≤ 21 → <b>layak</b>, sisa 5 dB. Perkiraan daya terima = −3 − 13 = −16 dBm. Cek juga daya terima tidak melebihi batas overload RX (untuk link pendek mungkin perlu attenuator).</div>

<h3>4. Contoh 2: jaringan GPON</h3>
<p>OLT GPON kelas B+ (budget 28 dB). Jarak OLT ke rumah 12 km, splitter 1:4 di ODC dan 1:8 di ODP, 6 sambungan, 4 pasang konektor. Hitung di 1310 nm (uplink, kondisi terburuk).</p>
<table><thead><tr><th>Komponen</th><th>Perhitungan</th><th>Loss</th></tr></thead><tbody>
<tr><td>Serat</td><td>12 × 0,35</td><td>4,2 dB</td></tr>
<tr><td>Splitter 1:4</td><td></td><td>7,3 dB</td></tr>
<tr><td>Splitter 1:8</td><td></td><td>10,5 dB</td></tr>
<tr><td>Splice</td><td>6 × 0,1</td><td>0,6 dB</td></tr>
<tr><td>Konektor</td><td>4 × 0,5</td><td>2,0 dB</td></tr>
<tr><td><b>Total</b></td><td></td><td><b>24,6 dB</b></td></tr>
<tr><td>+ Margin</td><td>3 dB</td><td><b>27,6 dB</b></td></tr></tbody></table>
<p>27,6 ≤ 28 → <b>layak tetapi tipis</b>. Jika jarak bertambah atau ada perbaikan sambungan, bisa melewati batas. Solusi: pakai OLT kelas C+ (budget ±32 dB), kurangi jumlah konektor, atau perpendek jalur.</p>

<h3>5. Langkah ringkas menghitung</h3>
<ol>
<li>Kumpulkan data: panjang rute, jumlah sambungan, konektor, rasio splitter.</li>
<li>Kalikan dengan nilai acuan, jumlahkan.</li>
<li>Tambahkan margin.</li>
<li>Bandingkan dengan power budget perangkat.</li>
<li>Setelah dibangun, <b>ukur aktual</b> dan bandingkan dengan perhitungan. Selisih besar menandakan ada sambungan buruk, konektor kotor atau bending.</li>
</ol>
`,
      kuis: [
        { q: 'Loss serat 20 km di 1310 nm (0,35 dB/km) adalah…', o: ['3,5 dB', '5,0 dB', '7,0 dB', '9,0 dB'], a: 2, e: '20 × 0,35 = 7,0 dB.' },
        { q: 'SFP TX min −5 dBm, sensitivitas −23 dBm. Power budget-nya…', o: ['18 dB', '23 dB', '28 dB', '13 dB'], a: 0, e: '−5 − (−23) = 18 dB.' },
        { q: 'Total loss splitter 1:4 + 1:8 sekitar…', o: ['10,5 dB', '13,7 dB', '17,8 dB', '24 dB'], a: 2, e: '7,3 + 10,5 = 17,8 dB.' },
        { q: 'Mengapa perlu margin dalam loss budget?', o: ['Agar mahal', 'Cadangan penuaan, perbaikan dan perbedaan komponen', 'Tidak perlu', 'Untuk menambah daya'], a: 1, e: 'Margin menjamin jaringan tetap bekerja di masa depan.' },
        { q: 'Jika loss terukur jauh lebih besar dari perhitungan, kemungkinan…', o: ['Desain salah hitung saja', 'Ada sambungan buruk, konektor kotor atau bending', 'OPM rusak pasti', 'Normal'], a: 1, e: 'Bandingkan aktual vs desain untuk menemukan masalah instalasi.' },
      ],
    },
    {
      id: 'f7', judul: 'Jaringan FTTH dan GPON', durasi: '25 menit',
      tujuan: ['Memahami arsitektur PON', 'Mengenal OLT, ODN dan ONT', 'Memahami parameter GPON dan XGS-PON', 'Memahami alur aktivasi pelanggan'],
      isi: `
<h3>1. Apa itu FTTH dan PON?</h3>
<p><b>FTTH</b> (Fiber To The Home) berarti serat optik sampai ke rumah pelanggan. Teknologi paling umum adalah <b>PON</b> (Passive Optical Network): di antara sentral dan rumah tidak ada perangkat aktif yang butuh listrik, hanya splitter pasif. Satu port OLT bisa melayani puluhan pelanggan.</p>
<svg viewBox="0 0 600 150" class="diagram" role="img" aria-label="Arsitektur FTTH">
<g font-size="12" text-anchor="middle">
<rect x="10" y="55" width="80" height="40" rx="6" fill="#12a8a0"/><text x="50" y="80" fill="#fff">OLT</text>
<rect x="170" y="55" width="90" height="40" rx="6" fill="#0f1a2e"/><text x="215" y="73" fill="#fff">ODC</text><text x="215" y="88" fill="#fff" font-size="10">splitter 1:4</text>
<rect x="340" y="20" width="80" height="34" rx="6" fill="#0f1a2e"/><text x="380" y="35" fill="#fff">ODP</text><text x="380" y="48" fill="#fff" font-size="10">1:8</text>
<rect x="340" y="96" width="80" height="34" rx="6" fill="#0f1a2e"/><text x="380" y="111" fill="#fff">ODP</text><text x="380" y="124" fill="#fff" font-size="10">1:8</text>
<rect x="510" y="8" width="80" height="24" rx="5" fill="#ff7a1a"/><text x="550" y="25" fill="#fff">ONT rumah</text>
<rect x="510" y="42" width="80" height="24" rx="5" fill="#ff7a1a"/><text x="550" y="59" fill="#fff">ONT rumah</text>
<rect x="510" y="96" width="80" height="24" rx="5" fill="#ff7a1a"/><text x="550" y="113" fill="#fff">ONT rumah</text>
</g>
<g stroke="currentColor" stroke-width="2" fill="none"><path d="M90 75 H170 M260 70 L340 37 M260 80 L340 113 M420 37 L510 20 M420 37 L510 54 M420 113 L510 108"/></g>
<text x="130" y="68" font-size="10" text-anchor="middle" fill="currentColor">feeder</text>
<text x="300" y="45" font-size="10" text-anchor="middle" fill="currentColor">distribusi</text>
<text x="470" y="85" font-size="10" text-anchor="middle" fill="currentColor">drop</text>
</svg>

<h3>2. Komponen</h3>
<table><thead><tr><th>Komponen</th><th>Fungsi</th></tr></thead><tbody>
<tr><td><b>OLT</b> (Optical Line Terminal)</td><td>Perangkat aktif di sentral/POP; punya banyak port PON; terhubung ke core network ISP.</td></tr>
<tr><td><b>ODN</b> (Optical Distribution Network)</td><td>Seluruh jaringan pasif: kabel feeder, ODC, kabel distribusi, ODP, kabel drop.</td></tr>
<tr><td><b>ONT/ONU</b></td><td>Modem di rumah pelanggan; mengubah cahaya ke Ethernet/Wi-Fi/telepon.</td></tr></tbody></table>

<h3>3. Parameter GPON (ITU-T G.984)</h3>
<table><thead><tr><th>Parameter</th><th>Nilai</th></tr></thead><tbody>
<tr><td>Kecepatan downstream</td><td>2,488 Gbps @ 1490 nm</td></tr>
<tr><td>Kecepatan upstream</td><td>1,244 Gbps @ 1310 nm</td></tr>
<tr><td>Video overlay (opsional)</td><td>1550 nm</td></tr>
<tr><td>Rasio split</td><td>Umumnya 1:32 sampai 1:64 (bahkan 1:128 secara logika)</td></tr>
<tr><td>Jarak</td><td>Umumnya hingga 20 km</td></tr>
<tr><td>Kelas optik</td><td>B+ (±28 dB), C+ (±32 dB)</td></tr>
<tr><td>Metode upstream</td><td>TDMA: tiap ONT mendapat jatah waktu dari OLT</td></tr></tbody></table>
<p>Bandwidth port PON dibagi ke semua pelanggan di port itu. Contoh: 2,5 Gbps dibagi 32 pelanggan, rata-rata ±78 Mbps per pelanggan jika semua memakai penuh bersamaan; karena jarang terjadi bersamaan, ISP bisa menjual paket lebih besar.</p>

<h3>4. Generasi berikutnya</h3>
<ul>
<li><b>XG-PON</b> (G.987): 10 Gbps turun / 2,5 Gbps naik.</li>
<li><b>XGS-PON</b> (G.9807.1): 10 Gbps simetris, panjang gelombang 1577 nm turun / 1270 nm naik, bisa berjalan bersama GPON di serat yang sama (coexistence) dengan filter.</li>
<li><b>EPON / 10G-EPON</b>: standar IEEE, banyak dipakai di beberapa negara Asia.</li>
</ul>

<h3>5. Arsitektur split</h3>
<ul>
<li><b>Centralized split</b>: semua splitter di satu titik (ODC) 1:32. Mudah dikelola.</li>
<li><b>Cascaded / distributed split</b>: 1:4 di ODC + 1:8 di ODP. Hemat kabel, umum di Indonesia.</li>
</ul>

<h3>6. Alur pasang baru pelanggan</h3>
<ol>
<li>Cek ODP terdekat yang masih punya port kosong dan daya optik cukup.</li>
<li>Ukur daya di port ODP dengan OPM/PON meter.</li>
<li>Tarik kabel drop dari ODP ke rumah dengan aksesori yang benar (S-clamp, hook, klem).</li>
<li>Pasang konektor/roset dan ONT di dalam rumah.</li>
<li>Ukur daya di ONT (target sesuai standar operator, mis. lebih baik dari −24 dBm).</li>
<li>Registrasi ONT di OLT (serial number / LOID), konfigurasi layanan (VLAN, profil bandwidth, VoIP, IPTV).</li>
<li>Uji internet (speed test), Wi-Fi, telepon; edukasi pelanggan; dokumentasi (foto, port ODP, SN ONT).</li>
</ol>

<h3>7. Status lampu ONT (umum)</h3>
<table><thead><tr><th>Lampu</th><th>Arti</th></tr></thead><tbody>
<tr><td>PON menyala stabil</td><td>Terdaftar dan tersambung ke OLT</td></tr>
<tr><td>PON berkedip</td><td>Sedang/belum registrasi</td></tr>
<tr><td>LOS merah</td><td>Tidak ada cahaya masuk: kabel putus, konektor lepas, daya terlalu lemah</td></tr></tbody></table>
<p class="muted">Arti lampu bisa sedikit berbeda antar merek ONT.</p>
`,
      kuis: [
        { q: 'Perangkat aktif di sentral pada jaringan PON adalah…', o: ['ONT', 'OLT', 'ODP', 'Splitter'], a: 1, e: 'OLT = Optical Line Terminal.' },
        { q: 'Panjang gelombang downstream GPON adalah…', o: ['1310 nm', '1490 nm', '1550 nm', '850 nm'], a: 1, e: 'GPON turun 1490 nm, naik 1310 nm.' },
        { q: 'Kecepatan downstream GPON adalah…', o: ['1 Gbps', '2,488 Gbps', '10 Gbps', '100 Mbps'], a: 1, e: 'G.984: 2,488 Gbps turun, 1,244 Gbps naik.' },
        { q: 'Lampu LOS merah di ONT artinya…', o: ['Internet cepat', 'Tidak ada cahaya masuk', 'Wi-Fi mati', 'Telepon aktif'], a: 1, e: 'LOS = Loss of Signal.' },
        { q: 'XGS-PON menyediakan kecepatan…', o: ['2,5/1,25 Gbps', '10 Gbps simetris', '1 Gbps', '40 Gbps'], a: 1, e: 'XGS-PON 10 Gbps turun dan naik.' },
      ],
    },
    {
      id: 'f8', judul: 'Instalasi Lapangan, K3 dan Troubleshooting', durasi: '25 menit',
      tujuan: ['Menerapkan K3 pekerjaan fiber optic', 'Memasang kabel udara dan duct dengan benar', 'Menjaga bending radius dan tarikan', 'Menangani gangguan secara sistematis'],
      isi: `
<h3>1. K3 khusus fiber optic</h3>
<ul>
<li><b>Laser</b>: jangan melihat ke konektor atau ujung serat yang mungkin aktif; gunakan fiber scope dengan filter atau scope digital.</li>
<li><b>Serpihan serat</b>: sangat tajam dan bisa masuk ke kulit/mata. Buang ke wadah khusus, jangan di lantai; pakai alas kerja gelap agar serpihan terlihat.</li>
<li>Jangan makan, minum atau merokok di area splicing.</li>
<li><b>Bahan kimia</b>: IPA mudah terbakar; jauhkan dari api dan heater splicer saat terbuka.</li>
<li><b>Pekerjaan tiang/ketinggian</b>: helm, full body harness, tangga dalam kondisi baik, pembatas area kerja dan rambu.</li>
<li><b>Dekat jaringan listrik</b>: jaga jarak aman dari kabel PLN, koordinasi dengan pemilik jaringan.</li>
<li><b>Lalu lintas</b>: rompi reflektif, kerucut (traffic cone), petugas pengatur.</li>
<li><b>Galian/manhole</b>: cek gas berbahaya dan oksigen sebelum masuk ruang terbatas.</li>
</ul>

<h3>2. Aturan bending radius dan tarikan</h3>
<div class="box rumus">Radius tekuk minimum kabel: ±20 × diameter kabel saat ditarik (dinamis), ±10 × diameter saat terpasang (statis)</div>
<p>Contoh: kabel diameter 12 mm → saat penarikan radius minimal ±240 mm, setelah terpasang ±120 mm. Ikuti angka datasheet jika berbeda.</p>
<ul>
<li>Jangan melebihi <b>maximum tensile load</b> kabel saat penarikan; tarik pada strength member menggunakan pulling grip dan <b>swivel</b> agar kabel tidak terpuntir.</li>
<li>Jangan menginjak atau melindas kabel; jangan membuat gulungan berbentuk "kinks".</li>
<li>Untuk penarikan panjang, gunakan teknik <b>angka delapan (figure-8)</b> saat menggulung di tengah jalur agar tidak terpuntir.</li>
</ul>

<h3>3. Instalasi kabel udara</h3>
<ul>
<li>Pasang <b>dead end clamp/helical</b> di tiang awal, akhir dan belokan besar; <b>suspension clamp</b> di tiang lurus.</li>
<li>Atur <b>sag (lendutan)</b> sesuai tabel pabrikan (umumnya sekitar 1–2% dari panjang span); terlalu kencang membebani kabel, terlalu kendor mengganggu jalan.</li>
<li>Jaga jarak bebas dari tanah dan jalan sesuai ketentuan setempat.</li>
<li>Simpan <b>slack</b> (cadangan kabel) di dekat closure dan secara berkala, digulung dengan <b>slack bracket</b>.</li>
<li>Pasang <b>label/tag</b> kabel di setiap tiang atau beberapa tiang sekali sesuai standar operator.</li>
</ul>

<h3>4. Instalasi duct (bawah tanah)</h3>
<ul>
<li>Galian dengan kedalaman sesuai standar (umumnya ≥ 60–100 cm tergantung lokasi), pipa HDPE, pita peringatan di atas pipa.</li>
<li>Buat handhole/manhole di belokan dan setiap jarak tertentu.</li>
<li>Bersihkan dan uji duct (mandrel) sebelum kabel ditarik; gunakan pelumas khusus kabel.</li>
<li>Tutup ujung duct agar tidak kemasukan lumpur dan hewan.</li>
</ul>

<h3>5. Alur troubleshooting gangguan</h3>
<ol>
<li><b>Identifikasi cakupan</b>: satu pelanggan, satu ODP, satu port PON, atau satu area besar?</li>
<li><b>Cek dari sisi perangkat</b>: status ONT di OLT, daya optik yang dilaporkan (DDM).</li>
<li><b>Ukur bertahap</b> dari dekat pelanggan ke arah OLT: ONT → roset → ODP → ODC.</li>
<li>Jika putus total di jalur panjang, gunakan <b>OTDR</b> untuk menentukan jarak titik gangguan, cocokkan dengan peta as-built.</li>
<li>Perbaiki (splice ulang, ganti konektor, ganti kabel drop), lalu <b>ukur ulang</b> dan dokumentasikan.</li>
</ol>
<table><thead><tr><th>Gejala</th><th>Penyebab umum</th></tr></thead><tbody>
<tr><td>Satu pelanggan LOS</td><td>Drop putus (tergigit hewan, tertarik truk), konektor lepas, roset rusak</td></tr>
<tr><td>Satu pelanggan redaman tinggi</td><td>Drop tertekuk/terjepit, konektor kotor, sambungan cepat buruk</td></tr>
<tr><td>Semua pelanggan satu ODP mati</td><td>Kabel distribusi putus, splitter ODP rusak</td></tr>
<tr><td>Satu port PON mati semua</td><td>Feeder putus, ODC bermasalah, modul SFP OLT rusak</td></tr>
<tr><td>Putus-sambung saat hujan/panas</td><td>Closure kemasukan air, kabel tertekuk di titik yang memuai</td></tr></tbody></table>
<div class="box tip">Penyebab gangguan nomor satu di lapangan biasanya <b>gangguan fisik</b> (kabel putus karena pekerjaan pihak lain, kendaraan tinggi, pohon tumbang, hewan) dan <b>konektor kotor</b>.</div>
`,
      kuis: [
        { q: 'Kabel berdiameter 10 mm saat ditarik, radius tekuk minimum kira-kira…', o: ['50 mm', '100 mm', '200 mm', '1000 mm'], a: 2, e: '20 × 10 mm = 200 mm (dinamis).' },
        { q: 'Serpihan serat sebaiknya…', o: ['Dibuang ke lantai', 'Dikumpulkan di wadah khusus', 'Ditiup', 'Dibiarkan'], a: 1, e: 'Serpihan tajam berbahaya bagi kulit dan mata.' },
        { q: 'Klem yang dipakai di tiang lurus untuk kabel ADSS adalah…', o: ['Dead end', 'Suspension clamp', 'Cable tie', 'Pipa'], a: 1, e: 'Suspension untuk tiang lurus; dead end untuk ujung/belokan besar.' },
        { q: 'Semua pelanggan di satu ODP mati, yang lain normal. Kecurigaan utama…', o: ['ONT tiap rumah', 'Kabel distribusi ke ODP atau splitter ODP', 'OLT seluruhnya', 'Listrik rumah'], a: 1, e: 'Gangguan berada di titik bersama yang hanya melayani ODP tersebut.' },
        { q: 'Alat yang dipakai untuk menentukan jarak titik putus kabel panjang adalah…', o: ['VFL', 'OTDR', 'Multimeter', 'Tang'], a: 1, e: 'OTDR memberi jarak event dari titik ukur.' },
      ],
    },
  ],
  glosarium: [
    ['ADSS', 'All-Dielectric Self-Supporting, kabel udara tanpa logam.'],
    ['APC', 'Angled Physical Contact, polish konektor miring 8°, warna hijau.'],
    ['Cladding', 'Lapisan kaca 125 µm di sekeliling core.'],
    ['Cleaver', 'Alat pemotong serat agar ujungnya rata.'],
    ['Core', 'Inti serat tempat cahaya merambat (±9 µm pada single mode).'],
    ['Dead zone', 'Jarak buta OTDR setelah pantulan kuat.'],
    ['Drop cable', 'Kabel dari ODP ke rumah pelanggan.'],
    ['Fusion splice', 'Penyambungan serat dengan pelelehan busur listrik.'],
    ['G.652.D', 'Standar serat single mode paling umum.'],
    ['G.657', 'Standar serat single mode tahan tekuk.'],
    ['GPON', 'Gigabit PON, 2,488/1,244 Gbps (ITU-T G.984).'],
    ['IOR', 'Index of refraction, diatur di OTDR agar jarak akurat.'],
    ['Launch cable', 'Kabel pancing untuk OTDR agar konektor awal terukur.'],
    ['LOS', 'Loss of Signal, tidak ada cahaya diterima.'],
    ['NA', 'Numerical Aperture, ukuran sudut penerimaan cahaya serat.'],
    ['ODC', 'Optical Distribution Cabinet.'],
    ['ODF', 'Optical Distribution Frame, rak terminasi di sentral.'],
    ['ODP', 'Optical Distribution Point, titik distribusi dekat pelanggan.'],
    ['OLT', 'Optical Line Terminal, perangkat aktif PON di sentral.'],
    ['ONT', 'Optical Network Terminal, modem fiber di rumah.'],
    ['OPM', 'Optical Power Meter, alat ukur daya optik.'],
    ['OTDR', 'Optical Time Domain Reflectometer, alat pemetaan jalur serat.'],
    ['Pigtail', 'Serat dengan konektor di satu ujung.'],
    ['Splitter', 'Perangkat pasif pembagi cahaya, misalnya 1:8.'],
    ['UPC', 'Ultra Physical Contact, polish lengkung, warna biru.'],
    ['VFL', 'Visual Fault Locator, laser merah pencari patahan.'],
  ],
};
