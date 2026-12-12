// Bab studi kasus lapangan: tambang & smelter. Ditambahkan ke modul yang sudah ada.
(function () {
  const M = window.MATERI;
  M.radio.bab.push({
    id: 'r9', judul: 'Studi Kasus: Sistem Radio Tambang Terbuka dan Smelter', durasi: '60 menit',
    tujuan: ['Mendesain sistem radio DMR untuk tambang terbuka dari nol', 'Menghitung link budget dengan redaman difraksi tepi pit', 'Menghitung kebutuhan kanal dengan Erlang B', 'Mengatasi tantangan khusus smelter: EMI, logam, panas, area Ex', 'Menyusun dokumen ISR dan estimasi biaya'],
    isi: `
<div class="box tip"><b>Skenario:</b> perusahaan tambang nikel di Sulawesi memiliki <b>pit terbuka</b> 3 × 2 km dengan kedalaman 200 m, <b>jalan hauling</b> 18 km ke <b>smelter</b> (RKEF: rotary kiln electric furnace) dan <b>pelabuhan</b> (jetty). Ada ±150 pengguna radio: operator alat berat, dump truck, pengawas, keamanan, K3, smelter, dan pelabuhan. Angka-angka di kasus ini contoh realistis untuk latihan.</div>

<h3>1. Alur kerja desain</h3>
<div class="steps">
<div><b>1</b><span>Kumpulkan kebutuhan pengguna & grup</span></div>
<div><b>2</b><span>Survey lokasi & peta kontur</span></div>
<div><b>3</b><span>Pilih pita (VHF/UHF) & topologi</span></div>
<div><b>4</b><span>Link budget & coverage tiap area</span></div>
<div><b>5</b><span>Hitung kapasitas (jumlah slot)</span></div>
<div><b>6</b><span>Rencana frekuensi & ISR</span></div>
<div><b>7</b><span>BOQ & biaya</span></div>
<div><b>8</b><span>Instalasi, walk/drive test, ATP</span></div>
</div>

<h3>2. Kebutuhan pengguna (grup bicara)</h3>
<table><thead><tr><th>Talkgroup</th><th>Pengguna</th><th>Area</th><th>Prioritas</th></tr></thead><tbody>
<tr><td>TG Mine Ops</td><td>Pengawas, excavator, loader</td><td>Pit</td><td>Tinggi</td></tr>
<tr><td>TG Hauling</td><td>Dump truck (±60 unit)</td><td>Pit + jalan hauling</td><td>Tinggi (keselamatan jalan tambang)</td></tr>
<tr><td>TG Smelter</td><td>Operator kiln/furnace, maintenance</td><td>Smelter</td><td>Tinggi</td></tr>
<tr><td>TG Port</td><td>Jetty, tug boat</td><td>Pelabuhan</td><td>Sedang</td></tr>
<tr><td>TG Security & ERT</td><td>Keamanan, Emergency Response Team</td><td>Semua</td><td>Darurat (all-site)</td></tr>
<tr><td>TG Management</td><td>Manajer</td><td>Semua</td><td>Sedang</td></tr></tbody></table>

<h3>3. Topologi yang dipilih</h3>
<ul>
<li><b>Pita UHF</b>: kawasan smelter penuh struktur baja dan gedung; antena kendaraan lebih pendek. (VHF bisa dipertimbangkan untuk jalan hauling panjang di hutan.)</li>
<li><b>3 site repeater DMR</b> terhubung <b>IP Multi-site</b>: Site A di bukit tertinggi dekat pit (tower 20 m), Site B di smelter (rooftop gedung kontrol), Site C di pelabuhan.</li>
<li>Penghubung antar site memakai <b>fiber backbone</b> perusahaan (lihat studi kasus Fiber) dengan cadangan link microwave/radio IP.</li>
<li><b>Dispatcher</b> di control room tambang: rekaman, GPS tracking dump truck, panggilan darurat.</li>
</ul>

<h3>4. Link budget Site A ke HT di dasar pit</h3>
<p>Masalah utama tambang terbuka: <b>dinding pit</b> menghalangi garis pandang. Kita hitung redaman difraksi dengan model <b>knife-edge</b> (tepi pisau).</p>
<svg viewBox="0 0 720 260" class="diagram" role="img" aria-label="Penampang pit dan repeater">
<path d="M0 90 L120 60 L200 70 L330 100 L420 105 L470 230 L620 235 L680 110 L720 100 V260 H0 Z" fill="#c9a77c" opacity=".55"/>
<path d="M120 60 V20" stroke="#7b4dff" stroke-width="4"/><circle cx="120" cy="20" r="5" fill="#ff7a1a"/>
<text x="130" y="22" font-size="12" fill="currentColor">Repeater Site A (bukit + tower 20 m)</text>
<path d="M120 20 L560 215" stroke="#1f5eff" stroke-width="2" stroke-dasharray="6 4"/>
<path d="M120 20 L420 105 L560 215" stroke="#e0344b" stroke-width="2"/>
<circle cx="420" cy="105" r="4" fill="#e0344b"/><text x="330" y="125" font-size="12" fill="currentColor">tepi pit (knife-edge)</text>
<rect x="550" y="215" width="22" height="14" fill="#ff7a1a"/><text x="580" y="228" font-size="12" fill="currentColor">HT/truk di dasar pit</text>
<text x="230" y="55" font-size="12" fill="#1f5eff">garis lurus (terhalang)</text>
<text x="10" y="250" font-size="11" fill="currentColor">Ilustrasi tidak berskala</text>
</svg>
<p><b>Data:</b> f = 450 MHz (λ = 0,667 m). Jarak repeater ke tepi pit d₁ = 1.500 m, tepi pit ke HT d₂ = 300 m. Tepi pit menonjol <b>h = 15 m</b> di atas garis lurus repeater–HT.</p>
<div class="box rumus">Parameter Fresnel-Kirchhoff: v = h × √( 2 × (d₁ + d₂) ÷ (λ × d₁ × d₂) )<br>Redaman difraksi (v &gt; −0,78): J(v) ≈ 6,9 + 20·log₁₀( √((v − 0,1)² + 1) + v − 0,1 ) dB</div>
<ul>
<li>v = 15 × √( 2 × 1800 ÷ (0,667 × 1500 × 300) ) = 15 × √(0,01199) = 15 × 0,1095 = <b>1,64</b></li>
<li>J(v) = 6,9 + 20·log(√(1,54² + 1) + 1,54) = 6,9 + 20·log(3,38) = 6,9 + 10,6 = <b>17,5 dB</b></li>
<li>FSPL 1,8 km @450 MHz = 32,44 + 20·log 1,8 + 20·log 450 = 32,44 + 5,1 + 53,1 = <b>90,6 dB</b></li>
<li>Total path loss ≈ <b>108,1 dB</b></li>
</ul>
<table><thead><tr><th>Downlink (repeater → HT)</th><th>Nilai</th></tr></thead><tbody>
<tr><td>Daya repeater 25 W</td><td>+44 dBm</td></tr>
<tr><td>Loss duplexer + feeder + konektor</td><td>−3 dB</td></tr>
<tr><td>Gain antena omni</td><td>+6 dBi</td></tr>
<tr><td>Path loss</td><td>−108,1 dB</td></tr>
<tr><td>Antena HT + body loss</td><td>−2 dB</td></tr>
<tr><td><b>Daya terima HT</b></td><td><b>−63,1 dBm</b></td></tr></tbody></table>
<table><thead><tr><th>Uplink (HT → repeater)</th><th>Nilai</th></tr></thead><tbody>
<tr><td>Daya HT 4 W</td><td>+36 dBm</td></tr>
<tr><td>Antena HT + body loss</td><td>−2 dB</td></tr>
<tr><td>Path loss</td><td>−108,1 dB</td></tr>
<tr><td>Gain antena repeater − loss</td><td>+6 − 3 = +3 dB</td></tr>
<tr><td><b>Daya terima repeater</b></td><td><b>−71,1 dBm</b></td></tr>
<tr><td>Sensitivitas repeater DMR (contoh)</td><td>−117 dBm</td></tr>
<tr><td><b>Margin</b></td><td><b>±46 dB</b></td></tr></tbody></table>
<p><b>Skenario lebih buruk:</b> pit makin dalam, HT berada 100 m dari dinding dan tepi pit 60 m di atas garis lurus. v = 60 × √(2 × 1600 ÷ (0,667 × 1500 × 100)) ≈ 10,7 → J ≈ <b>33,5 dB</b>. Jika ditambah dinding bertingkat (multiple edge), kabin truk (±10 dB) dan fading, margin bisa habis. <b>Solusi:</b> pindahkan/naikkan repeater agar "melihat" dasar pit, atau tambah repeater kecil di bibir pit yang terhubung IP.</p>
<div class="box warn">Pit tambang terus berubah (makin dalam dan bergeser). Desain coverage harus <b>dievaluasi ulang tiap 6–12 bulan</b> mengikuti rencana tambang (mine plan).</div>

<h3>5. Kapasitas: berapa slot yang dibutuhkan?</h3>
<p>Asumsi jam sibuk: grup Hauling 60 pengguna, rata-rata tiap pengguna menduduki kanal 60 detik per jam (0,0167 Erlang). Trafik A = 60 × 0,0167 ≈ <b>1 Erlang</b>. Untuk seluruh 150 pengguna dengan profil campuran ±0,02 Erlang → <b>A ≈ 3 Erlang</b>.</p>
<div class="box rumus">Erlang B rekursif: B(0) = 1; &nbsp; B(n) = A·B(n−1) ÷ ( n + A·B(n−1) )</div>
<table><thead><tr><th>Jumlah kanal/slot (n)</th><th>Probabilitas blocking B (A = 3)</th></tr></thead><tbody>
<tr><td>4</td><td>20,6%</td></tr><tr><td>5</td><td>11,0%</td></tr><tr><td>6</td><td>5,2%</td></tr><tr><td>7</td><td>2,2%</td></tr><tr><td><b>8</b></td><td><b>0,8%</b></td></tr></tbody></table>
<p>Target blocking ≤ 2% → butuh <b>8 slot</b> = <b>4 frekuensi repeater DMR</b> (2 slot per frekuensi) di site tersibuk. Karena banyak grup berbagi kanal, pakai <b>XPT/trunking</b> agar slot dibagi otomatis, bukan satu grup "memiliki" satu slot.</p>
<p class="muted">Erlang B adalah pendekatan; trafik PTT dispatch bersifat grup dan bursty, jadi hasilnya dipakai sebagai titik awal lalu divalidasi dengan data trafik nyata dari dispatcher.</p>

<h3>6. Tantangan khusus smelter</h3>
<table><thead><tr><th>Tantangan</th><th>Penyebab</th><th>Solusi</th></tr></thead><tbody>
<tr><td>Noise floor tinggi (EMI)</td><td>Electric furnace, rectifier/transformator besar, VFD motor, kabel arus tinggi</td><td>Ukur noise floor dengan spectrum analyzer sebelum desain; jauhkan antena repeater dari sumber; pilih kanal yang bersih; tambahkan margin interferensi 10 dB+</td></tr>
<tr><td>Multipath & bayangan</td><td>Struktur baja, silo, kiln besar</td><td>Repeater di rooftop tinggi, tambahkan antena indoor/DAS untuk area tertutup</td></tr>
<tr><td>Area tertutup/terowongan conveyor</td><td>Beton & baja tebal</td><td><b>Leaky feeder (radiating cable)</b> dengan bidirectional amplifier</td></tr>
<tr><td>Panas & debu</td><td>Area furnace, kiln</td><td>Radio IP67/IP68, aksesori tahan panas, penyimpanan charger di ruang ber-AC</td></tr>
<tr><td>Bising tinggi (&gt; 100 dB)</td><td>Mesin, blower</td><td>Headset noise-cancelling, aksesori PTT di helm, fitur noise suppression</td></tr>
<tr><td>Area gas mudah terbakar</td><td>Gudang bahan bakar, area batubara/kokas, gas proses</td><td>Radio bersertifikat <b>Ex (ATEX/IECEx)</b> sesuai klasifikasi zona</td></tr>
<tr><td>Area peledakan</td><td>Pit saat blasting</td><td>Prosedur: radio tidak boleh memancar di radius aman detonator elektrik (ikuti SOP peledakan)</td></tr></tbody></table>

<h3>7. Leaky feeder untuk terowongan/conveyor</h3>
<ul>
<li>Kabel koaksial berlubang yang "membocorkan" sinyal sepanjang terowongan.</li>
<li>Parameter: <b>longitudinal loss</b> (mis. ±2–4 dB/100 m di UHF) dan <b>coupling loss</b> (mis. ±60–75 dB pada jarak 2 m).</li>
<li>Contoh: terowongan conveyor 800 m. Daya input 37 dBm, longitudinal loss 3 dB/100 m → di ujung 800 m loss 24 dB, coupling 70 dB → daya di HT = 37 − 24 − 70 = <b>−57 dBm</b> (baik). Untuk 2 km, butuh amplifier di tengah.</li>
</ul>

<h3>8. Rencana frekuensi dan ISR</h3>
<table><thead><tr><th>Site</th><th>Jumlah repeater</th><th>Pasangan frekuensi</th><th>Daya</th><th>Antena</th></tr></thead><tbody>
<tr><td>A (Pit)</td><td>4 (XPT)</td><td>4 pasang TX/RX</td><td>25 W</td><td>Omni 6 dBi @ 20 m</td></tr>
<tr><td>B (Smelter)</td><td>2</td><td>2 pasang</td><td>25 W</td><td>Omni 3 dBi @ rooftop 30 m</td></tr>
<tr><td>C (Port)</td><td>1</td><td>1 pasang</td><td>25 W</td><td>Omni 6 dBi @ 15 m</td></tr></tbody></table>
<p>Setiap repeater = satu stasiun yang membutuhkan <b>ISR</b>. Kurangi daya bila coverage sudah cukup; selain mengurangi interferensi ke site sendiri, ini juga mengurangi BHP tahunan. Gunakan bandwidth <b>12,5 kHz</b>.</p>

<h3>9. Bill of Quantity ringkas</h3>
<table><thead><tr><th>Item</th><th>Jumlah</th></tr></thead><tbody>
<tr><td>Repeater DMR + duplexer + combiner</td><td>7</td></tr>
<tr><td>Antena omni + feeder 1/2" + arrester + grounding kit</td><td>3 set</td></tr>
<tr><td>Tower/mast 20 m (Site A) + pondasi + grounding</td><td>1</td></tr>
<tr><td>Router/switch + UPS + baterai per site</td><td>3 set</td></tr>
<tr><td>HT DMR (biasa) / HT Ex</td><td>110 / 15</td></tr>
<tr><td>Radio rig kendaraan + antena</td><td>60 (dump truck, LV)</td></tr>
<tr><td>Software dispatcher + PC + rekaman</td><td>1 set</td></tr>
<tr><td>Leaky feeder + amplifier (terowongan conveyor)</td><td>sesuai panjang</td></tr></tbody></table>

<h3>10. Uji penerimaan</h3>
<ul>
<li><b>Drive test</b> jalan hauling dengan radio + GPS: catat RSSI tiap titik, target misalnya ≥ −100 dBm di 95% rute.</li>
<li><b>Walk test</b> area smelter dan jetty.</li>
<li>Uji panggilan grup, privat, darurat, roaming antar site, GPS di dispatcher.</li>
<li>Uji catu daya cadangan (cabut PLN, ukur lama backup).</li>
</ul>
<div class="anim" data-anim="pit"></div>
`,
    kuis: [
      { q: 'Model untuk menghitung redaman tepi pit yang menghalangi garis pandang adalah…', o: ['Erlang B', 'Knife-edge diffraction', 'COST-231', 'Ohm'], a: 1, e: 'Difraksi tepi pisau (knife-edge).' },
      { q: 'Dengan A = 3 Erlang dan target blocking ≤ 2%, jumlah slot yang dibutuhkan…', o: ['4', '6', '8', '12'], a: 2, e: 'B(7)=2,2%, B(8)=0,8%.' },
      { q: '8 slot DMR setara dengan berapa frekuensi repeater?', o: ['2', '4', '8', '16'], a: 1, e: 'Setiap frekuensi DMR punya 2 slot.' },
      { q: 'Untuk terowongan conveyor panjang dipakai…', o: ['Antena yagi saja', 'Leaky feeder', 'HT 10 W', 'Satelit'], a: 1, e: 'Radiating cable menyebarkan sinyal sepanjang terowongan.' },
      { q: 'Langkah pertama sebelum mendesain radio di smelter sebaiknya…', o: ['Membeli HT', 'Mengukur noise floor dengan spectrum analyzer', 'Mengecat tower', 'Langsung pasang'], a: 1, e: 'EMI smelter bisa sangat tinggi.' },
    ],
  });

  M.fiber.bab.push({
    id: 'f9', judul: 'Studi Kasus: Backbone Fiber Kawasan Tambang, Smelter dan FTTH Perumahan Karyawan', durasi: '60 menit',
    tujuan: ['Mendesain topologi ring backbone fiber industri', 'Memilih kabel untuk lingkungan tambang dan smelter', 'Menghitung loss budget dan memilih modul optik', 'Menghitung FTTH GPON untuk perumahan karyawan', 'Menyusun kriteria uji OTDR penerimaan'],
    isi: `
<div class="box tip"><b>Skenario:</b> kawasan yang sama dengan studi kasus radio: kantor tambang, smelter, pelabuhan, dan <b>camp/perumahan karyawan</b> (400 unit). Perusahaan membangun <b>fiber backbone sendiri</b> untuk SCADA/DCS, CCTV, radio IP, telepon dan internet, serta kerja sama dengan operator (misalnya Telkomsel) untuk layanan internet di camp.</div>

<h3>1. Topologi ring</h3>
<svg viewBox="0 0 720 250" class="diagram" role="img" aria-label="Topologi ring fiber">
<g font-size="12" text-anchor="middle">
<path d="M120 60 L360 30 L620 70 L560 210 L160 210 Z" fill="none" stroke="#12a8a0" stroke-width="4"/>
<circle cx="120" cy="60" r="22" fill="#0f1a2e"/><text x="120" y="64" fill="#fff">Kantor</text>
<circle cx="360" cy="30" r="22" fill="#0f1a2e"/><text x="360" y="34" fill="#fff">Pit</text>
<circle cx="620" cy="70" r="22" fill="#0f1a2e"/><text x="620" y="74" fill="#fff">Port</text>
<circle cx="560" cy="210" r="24" fill="#0f1a2e"/><text x="560" y="214" fill="#fff">Smelter</text>
<circle cx="160" cy="210" r="22" fill="#0f1a2e"/><text x="160" y="214" fill="#fff">Camp</text>
<g fill="currentColor"><text x="240" y="35">8 km</text><text x="500" y="38">9 km</text><text x="625" y="150">7 km</text><text x="360" y="232">24 km</text><text x="110" y="140">6 km</text></g>
</g></svg>
<p>Ring memberi <b>jalur cadangan</b>: jika kabel putus di satu titik (truk menabrak tiang, longsor), trafik berbalik arah. Protokol proteksi di switch/router industri (mis. ring protection) bisa memindahkan jalur dalam hitungan milidetik sampai detik.</p>

<h3>2. Pemilihan kabel per segmen</h3>
<table><thead><tr><th>Segmen</th><th>Kondisi</th><th>Pilihan kabel</th></tr></thead><tbody>
<tr><td>Kantor–Pit</td><td>Area hauling, alat berat, ledakan</td><td>Duct HDPE tertanam dalam + kabel armored; atau ADSS di tiang jauh dari jalan hauling</td></tr>
<tr><td>Pit–Port</td><td>Hutan, jalan tanah</td><td>ADSS di tiang beton, span ±50–80 m</td></tr>
<tr><td>Port–Smelter</td><td>Udara laut korosif</td><td>ADSS jaket anti-UV, aksesori stainless/aluminium, tanpa logam terbuka</td></tr>
<tr><td>Smelter–Camp (24 km)</td><td>Sejajar jalur listrik tegangan tinggi perusahaan</td><td>ADSS dengan jaket <b>anti-tracking (AT)</b>; atau OPGW pada saluran transmisi</td></tr>
<tr><td>Dalam smelter</td><td>Panas, rodent, bahan kimia</td><td>Armored + duct baja/cable tray, jauh dari area panas furnace</td></tr></tbody></table>
<div class="box warn"><b>ADSS di dekat saluran tegangan tinggi:</b> medan listrik kuat dapat menimbulkan <b>dry-band arcing</b> yang membakar jaket kabel biasa. Gunakan jaket AT dan ikuti posisi pemasangan sesuai studi medan listrik dari pabrikan.</div>

<h3>3. Jumlah core</h3>
<table><thead><tr><th>Kebutuhan</th><th>Core</th></tr></thead><tbody>
<tr><td>Ring utama IT/OT (primary + backup, 2 sistem terpisah)</td><td>8</td></tr>
<tr><td>CCTV & radio IP</td><td>4</td></tr>
<tr><td>Feeder GPON camp</td><td>4</td></tr>
<tr><td>Disewakan/kerja sama operator</td><td>8</td></tr>
<tr><td>Cadangan masa depan (≥ 50%)</td><td>24</td></tr>
<tr><td><b>Total</b> → pakai kabel <b>48 core</b></td><td>48</td></tr></tbody></table>

<h3>4. Loss budget segmen terpanjang (Smelter–Camp 24 km)</h3>
<p>Target layanan: 10 Gbps antar switch. Hitung di 1550 nm.</p>
<table><thead><tr><th>Komponen</th><th>Perhitungan</th><th>Loss</th></tr></thead><tbody>
<tr><td>Serat</td><td>24 × 0,25 dB/km</td><td>6,0 dB</td></tr>
<tr><td>Sambungan (drum kabel 2 km)</td><td>12 × 0,1</td><td>1,2 dB</td></tr>
<tr><td>Konektor ODF</td><td>4 × 0,5</td><td>2,0 dB</td></tr>
<tr><td>Margin perbaikan & penuaan</td><td></td><td>3,0 dB</td></tr>
<tr><td><b>Total</b></td><td></td><td><b>12,2 dB</b></td></tr></tbody></table>
<table><thead><tr><th>Modul optik 10G (contoh nilai tipikal)</th><th>Jarak nominal</th><th>Power budget ±</th><th>Cocok?</th></tr></thead><tbody>
<tr><td>10G LR (1310 nm)</td><td>10 km</td><td>±6 dB</td><td>Tidak</td></tr>
<tr><td>10G ER (1550 nm)</td><td>40 km</td><td>±11 dB</td><td>Tipis/tidak (12,2 &gt; 11)</td></tr>
<tr><td>10G ZR (1550 nm)</td><td>80 km</td><td>±23 dB</td><td><b>Ya</b>, sisa ±10 dB</td></tr></tbody></table>
<p>Pilih <b>ZR</b>. Cek juga sisi sebaliknya: untuk segmen pendek (misalnya 6 km) modul ZR bisa membuat penerima <b>overload</b>; pasang <b>attenuator</b> atau pakai modul LR untuk segmen pendek.</p>
<p class="muted">Nilai power budget modul berbeda per pabrikan; selalu pakai datasheet modul yang dibeli.</p>

<h3>5. FTTH GPON untuk camp 400 unit</h3>
<ul>
<li>OLT (mis. ZTE C600 kartu GPON) ditempatkan di ruang server camp.</li>
<li>Split 1:4 (ODC) × 1:8 (ODP) = 1:32 per port PON.</li>
<li>Jumlah port PON = 400 ÷ 32 = 12,5 → <b>13 port</b>, ditambah cadangan 20% → <b>16 port</b> (1 kartu 16 port).</li>
<li>Jumlah ODP 1:8 = 400 ÷ 8 = 50 → dengan okupansi rencana 80% → <b>63 ODP</b>.</li>
</ul>
<p><b>Cek daya rumah terjauh</b> (3,5 km dari OLT, 1310 nm upstream, kondisi terburuk): serat 3,5 × 0,35 = 1,2 dB; splitter 17,8 dB; 6 sambungan 0,6 dB; 4 konektor 2,0 dB → total <b>21,6 dB</b> + margin 3 = 24,6 dB ≤ 28 dB (kelas B+) → <b>layak</b>.</p>

<h3>6. Kriteria uji OTDR penerimaan (contoh spesifikasi proyek)</h3>
<table><thead><tr><th>Parameter</th><th>Kriteria</th></tr></thead><tbody>
<tr><td>Redaman serat @1310 / @1550</td><td>≤ 0,36 / ≤ 0,23 dB/km</td></tr>
<tr><td>Loss sambungan (rata-rata dua arah)</td><td>≤ 0,1 dB; tidak ada yang &gt; 0,15 dB</td></tr>
<tr><td>Loss konektor</td><td>≤ 0,5 dB</td></tr>
<tr><td>Return loss konektor UPC/APC</td><td>≥ 45 / ≥ 60 dB</td></tr>
<tr><td>Pengukuran</td><td>Dua arah (A→B, B→A), 1310 & 1550 nm, semua core, dengan launch & receive cable</td></tr>
<tr><td>Dokumen</td><td>File .sor, ringkasan tabel per core, as-built rute + koordinat closure</td></tr></tbody></table>

<h3>7. Gangguan khas di tambang/smelter</h3>
<ul>
<li>Kabel udara tersangkut <b>dump truck bak terangkat</b> atau alat berat → pasang tiang lebih tinggi, rambu ketinggian, atau tanam di crossing jalan hauling.</li>
<li><b>Ledakan (blasting)</b> → batasi jarak aman jalur kabel dari area peledakan.</li>
<li><b>Longsor & erosi</b> di tepi jalan → patroli rutin setelah hujan lebat.</li>
<li><b>Panas</b> dekat furnace → jauhkan jalur, pakai tray berpelindung.</li>
<li>Gigitan hewan → kabel armored / anti-rodent.</li>
</ul>
<div class="anim" data-anim="pon"></div>
`,
    kuis: [
      { q: 'Keuntungan utama topologi ring adalah…', o: ['Lebih murah', 'Ada jalur cadangan saat satu titik putus', 'Tidak perlu splice', 'Tanpa switch'], a: 1, e: 'Ring memberi redundansi jalur.' },
      { q: 'Total loss 12,2 dB. Modul 10G mana yang cocok?', o: ['LR (±6 dB)', 'ER (±11 dB)', 'ZR (±23 dB)', 'SR multimode'], a: 2, e: 'Hanya ZR yang power budget-nya cukup.' },
      { q: 'ADSS di dekat saluran tegangan tinggi sebaiknya memakai jaket…', o: ['PVC biasa', 'Anti-tracking (AT)', 'Kertas', 'Karet'], a: 1, e: 'Mencegah dry-band arcing.' },
      { q: '400 rumah dengan split 1:32 per port PON butuh minimal… port', o: ['8', '13', '32', '400'], a: 1, e: '400 ÷ 32 = 12,5 → 13 port.' },
      { q: 'Pengukuran OTDR sambungan sebaiknya…', o: ['Satu arah saja', 'Dua arah lalu dirata-rata', 'Tidak perlu', 'Pakai multimeter'], a: 1, e: 'Rata-rata dua arah menghilangkan efek gainer.' },
    ],
  });

  M.tower.bab.push({
    id: 't9', judul: 'Studi Kasus: Tower di Tambang, Smelter dan Site Seluler Operator', durasi: '60 menit',
    tujuan: ['Menghitung beban angin antena secara sederhana', 'Menghitung resistansi grounding di tanah berbatu', 'Mendesain link microwave dari tambang ke kota (Fresnel + earth bulge)', 'Menangani korosi di lingkungan smelter', 'Menerapkan izin kerja dan K3 di area tambang'],
    isi: `
<div class="box tip"><b>Skenario:</b> perusahaan tambang membutuhkan (1) tower 42 m di bukit dekat pit untuk repeater radio dan link microwave, (2) kerja sama dengan operator seluler agar ada <b>sinyal 4G Telkomsel</b> di camp dan jalan hauling melalui site baru di dalam konsesi (perangkat RAN misalnya ZTE), dan (3) tower kecil di kawasan smelter.</div>

<h3>1. Pemilihan jenis tower</h3>
<table><thead><tr><th>Lokasi</th><th>Pilihan</th><th>Alasan</th></tr></thead><tbody>
<tr><td>Bukit dekat pit</td><td>SST 4 kaki 42 m</td><td>Akan dipakai bersama: radio tambang, microwave, dan RAN operator; beban antena besar</td></tr>
<tr><td>Camp</td><td>Monopole 30 m</td><td>Lahan terbatas, estetika area hunian</td></tr>
<tr><td>Smelter</td><td>Rooftop pole di gedung kontrol</td><td>Sudah tinggi, tanpa lahan baru (cek struktur gedung)</td></tr>
<tr><td>Jalan hauling</td><td>Guyed mast 20–30 m (pilihan murah)</td><td>Hanya untuk repeater kecil; perhatikan kawat di dekat jalan alat berat</td></tr></tbody></table>

<h3>2. Beban angin antena (perhitungan sederhana)</h3>
<div class="box rumus">q = 0,613 × V² (N/m²) &nbsp;&nbsp;|&nbsp;&nbsp; F = q × EPA &nbsp;&nbsp;|&nbsp;&nbsp; M<sub>dasar</sub> ≈ Σ (F × tinggi)</div>
<p>Kecepatan angin desain contoh V = 40 m/s (±144 km/jam) → q = 0,613 × 1600 = <b>981 N/m²</b>.</p>
<table><thead><tr><th>Perangkat</th><th>Jumlah</th><th>EPA per unit (contoh)</th><th>Tinggi</th><th>F (N)</th><th>Momen (kN·m)</th></tr></thead><tbody>
<tr><td>Antena sektor operator</td><td>3</td><td>0,6 m²</td><td>40 m</td><td>1.766</td><td>70,6</td></tr>
<tr><td>RRU</td><td>6</td><td>0,15 m²</td><td>40 m</td><td>883</td><td>35,3</td></tr>
<tr><td>Microwave 0,6 m</td><td>2</td><td>0,45 m²</td><td>36 m</td><td>883</td><td>31,8</td></tr>
<tr><td>Antena omni radio</td><td>2</td><td>0,15 m²</td><td>42 m</td><td>294</td><td>12,4</td></tr>
<tr><td><b>Total antena & perangkat</b></td><td></td><td></td><td></td><td><b>3.826</b></td><td><b>150</b></td></tr></tbody></table>
<p>Momen ±150 kN·m ini <b>hanya dari perangkat</b>, belum termasuk beban angin pada struktur tower, kabel, tangga, dan faktor desain standar (TIA-222). Tabel ini dipakai untuk <b>memahami</b> mengapa penambahan antena oleh tenant baru wajib melalui <b>analisis struktur</b> oleh engineer struktur bersertifikat.</p>

<h3>3. Grounding di tanah berbatu</h3>
<p>Area tambang sering berupa batuan dengan resistivitas tanah sangat tinggi. Resistansi satu batang elektroda vertikal:</p>
<div class="box rumus">R = ρ ÷ (2πL) × [ ln(4L ÷ d) − 1 ] &nbsp;&nbsp; ρ resistivitas tanah (Ω·m), L panjang rod (m), d diameter rod (m)</div>
<table><thead><tr><th>Jenis tanah</th><th>ρ (Ω·m) perkiraan</th><th>R 1 rod 3 m, Ø16 mm</th></tr></thead><tbody>
<tr><td>Tanah liat basah</td><td>50</td><td>±15 Ω</td></tr>
<tr><td>Tanah berpasir</td><td>300</td><td>±89 Ω</td></tr>
<tr><td>Batuan/laterit kering</td><td>1.000</td><td>±298 Ω</td></tr></tbody></table>
<p>Perhitungan untuk ρ = 1.000 Ω·m: ln(4 × 3 ÷ 0,016) = ln 750 = 6,62 → R = 1000 ÷ 18,85 × 5,62 ≈ <b>298 Ω</b>. Target ≤ 1–5 Ω tidak mungkin dicapai dengan beberapa rod saja.</p>
<p><b>Strategi:</b></p>
<ul>
<li><b>Ukur resistivitas tanah</b> dulu (metode Wenner 4 titik) di beberapa arah dan kedalaman.</li>
<li><b>Deep earthing</b>: bor 20–30 m sampai lapisan lembap/air tanah, isi dengan material konduktif.</li>
<li><b>Ground ring + radial (counterpoise)</b> panjang ke segala arah.</li>
<li><b>Soil enhancement material</b> (bentonit/material penurun resistansi) di sekitar konduktor.</li>
<li>Jika target tetap tidak tercapai, buat <b>justifikasi teknis</b> dan fokus pada <b>ekuipotensial bonding</b> yang baik (semua logam satu potensial) sesuai standar proteksi petir.</li>
</ul>

<h3>4. Link microwave dari bukit tambang ke kota (hub operator)</h3>
<p>Data: jarak 22 km, frekuensi 7 GHz, ada punggung bukit setinggi 95 m di 9 km dari tower tambang. Elevasi tanah tower tambang 160 m (antena di 36 m → 196 m dpl), tower kota elevasi 20 m (antena di 50 m → 70 m dpl).</p>
<ol>
<li><b>Tinggi garis lurus</b> di titik 9 km: 196 − (196 − 70) × 9/22 = 196 − 51,5 = <b>144,5 m</b>.</li>
<li><b>Earth bulge</b> (k = 4/3): h = 9 × 13 ÷ (12,74 × 1,33) = <b>6,9 m</b>.</li>
<li><b>Fresnel zona 1</b>: r₁ = 17,32 × √(9 × 13 ÷ (7 × 22)) = 17,32 × √0,76 = <b>15,1 m</b>; 60% = <b>9,1 m</b>.</li>
<li>Tinggi penghalang efektif = 95 + 6,9 (+ pohon 20 m) = <b>121,9 m</b>.</li>
<li>Ruang bebas = 144,5 − 121,9 = 22,6 m ≥ 9,1 m → <b>LOS memenuhi</b>.</li>
</ol>
<p>Lalu hitung link budget dan redaman hujan seperti di modul Telkomsel × ZTE bab 4. Pada 7 GHz redaman hujan jauh lebih kecil, sehingga jarak 22 km lebih realistis dibanding 15 GHz.</p>

<h3>5. Korosi di lingkungan smelter dan pantai</h3>
<ul>
<li>Gas proses (misalnya SO₂) dan udara laut membuat lingkungan sangat korosif (kategori korosivitas tinggi menurut ISO 9223, C4–C5).</li>
<li>Galvanis celup panas saja bisa cepat habis → pakai <b>sistem duplex</b> (galvanis + cat epoxy/polyurethane) dan baut galvanis/stainless sesuai spesifikasi.</li>
<li>Inspeksi korosi lebih sering (mis. tiap 3–6 bulan), touch-up segera.</li>
<li>Hindari kontak logam berbeda (galvanic corrosion), misalnya klem tembaga langsung ke baja galvanis tanpa transisi yang benar.</li>
</ul>

<h3>6. Site seluler operator di dalam konsesi</h3>
<ul>
<li>Skema umum: perusahaan menyediakan <b>lahan, listrik, dan tower</b> (atau tower provider membangun), operator memasang RAN (mis. BBU/RRU ZTE) dan backhaul.</li>
<li>Koordinasi <b>frekuensi</b>: pastikan radio tambang dan microwave perusahaan tidak mengganggu pita seluler, dan sebaliknya.</li>
<li><b>Catu daya</b>: listrik smelter/tambang bisa naik-turun; pakai rectifier dengan proteksi, baterai, dan genset.</li>
<li><b>Akses site</b>: teknisi operator butuh induksi K3 tambang, APD lengkap, dan izin masuk area.</li>
</ul>

<h3>7. K3 tambahan di area tambang</h3>
<ul>
<li>Induksi K3 (safety induction) perusahaan tambang wajib sebelum bekerja.</li>
<li>Kendaraan wajib memiliki <b>bendera/whip light & radio</b> untuk masuk area pit sesuai aturan lalu lintas tambang.</li>
<li><b>Izin kerja</b>: kerja di ketinggian, kerja panas (welding/cadweld), kerja listrik, galian.</li>
<li>Jadwal peledakan: tidak ada pekerjaan tower di radius aman saat blasting.</li>
<li>Petir: di Indonesia, hentikan pekerjaan tower saat badai petir terdeteksi (gunakan alat deteksi petir jika tersedia).</li>
</ul>
<div class="anim" data-anim="mw"></div>
`,
    kuis: [
      { q: 'Angin 40 m/s menghasilkan tekanan kira-kira…', o: ['245 N/m²', '613 N/m²', '981 N/m²', '1.600 N/m²'], a: 2, e: '0,613 × 1600 ≈ 981 N/m².' },
      { q: 'Resistansi 1 rod 3 m di batuan 1.000 Ω·m kira-kira…', o: ['1 Ω', '15 Ω', '±300 Ω', '0 Ω'], a: 2, e: 'Sekitar 298 Ω.' },
      { q: 'Metode mengukur resistivitas tanah adalah…', o: ['Wenner 4 titik', 'OTDR', 'Erlang', 'Sondir'], a: 0, e: 'Metode Wenner.' },
      { q: 'Di titik 9 km dari link 22 km pada 7 GHz, radius Fresnel 1 kira-kira…', o: ['5 m', '9 m', '15 m', '30 m'], a: 2, e: '17,32 × √(117/154) ≈ 15,1 m.' },
      { q: 'Proteksi korosi untuk tower di smelter sebaiknya…', o: ['Galvanis saja', 'Sistem duplex: galvanis + cat', 'Tanpa proteksi', 'Cat tembok'], a: 1, e: 'Lingkungan C4–C5 butuh proteksi berlapis.' },
    ],
  });
})();
