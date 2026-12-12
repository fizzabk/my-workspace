window.MATERI = window.MATERI || {};
window.MATERI.zte = {
  judul: 'Dasar Jaringan Telkomsel × ZTE',
  desk: 'Fondasi jaringan seluler dan fiber dengan konteks Telkomsel dan perangkat ZTE: arsitektur, perangkat RAN, link budget seluler, transport microwave, GPON ZTE untuk IndiHome, dan regulasi spektrum nasional.',
  bab: [
    {
      id: 'z1', judul: 'Arsitektur Jaringan Telkomsel dan Peran ZTE', durasi: '30 menit',
      tujuan: ['Memahami arsitektur end-to-end jaringan operator seluler', 'Mengenal pembagian RAN, transport dan core', 'Memahami posisi vendor ZTE dalam jaringan operator', 'Memahami integrasi layanan mobile dan fixed broadband (FMC)'],
      isi: `
<div class="box warn"><b>Catatan sumber:</b> konfigurasi jaringan operator bersifat internal dan berubah dari waktu ke waktu. Bab ini menjelaskan <b>arsitektur umum</b> yang lazim dipakai operator seluler di Indonesia, dengan Telkomsel dan perangkat ZTE sebagai konteks. Untuk pekerjaan proyek, selalu pakai dokumen resmi proyek (SOW, LLD, MOP) dari operator dan vendor.</div>

<h3>1. Gambaran besar jaringan operator</h3>
<p>Jaringan operator seluler seperti Telkomsel terdiri dari tiga lapisan utama. Setiap panggilan, chat atau video yang kamu buka di HP melewati ketiganya:</p>
<svg viewBox="0 0 720 230" class="diagram" role="img" aria-label="Arsitektur RAN, transport dan core">
<g font-size="12" text-anchor="middle">
<rect x="10" y="20" width="200" height="190" rx="12" fill="#ff7a1a" opacity=".12" stroke="#ff7a1a"/>
<text x="110" y="42" font-weight="700" fill="currentColor">RAN (akses radio)</text>
<rect x="30" y="60" width="70" height="30" rx="6" fill="#ff7a1a"/><text x="65" y="80" fill="#fff">HP / UE</text>
<rect x="120" y="60" width="75" height="30" rx="6" fill="#0f1a2e"/><text x="157" y="80" fill="#fff">AAU / RRU</text>
<rect x="120" y="110" width="75" height="30" rx="6" fill="#0f1a2e"/><text x="157" y="130" fill="#fff">BBU</text>
<text x="110" y="170" fill="currentColor">eNodeB (4G) / gNodeB (5G)</text>
<text x="110" y="188" fill="currentColor" font-size="11">tower, antena, catu daya</text>
<rect x="260" y="20" width="200" height="190" rx="12" fill="#12a8a0" opacity=".12" stroke="#12a8a0"/>
<text x="360" y="42" font-weight="700" fill="currentColor">Transport</text>
<rect x="280" y="60" width="160" height="28" rx="6" fill="#12a8a0"/><text x="360" y="79" fill="#fff">Microwave (last mile)</text>
<rect x="280" y="98" width="160" height="28" rx="6" fill="#12a8a0"/><text x="360" y="117" fill="#fff">Fiber metro (IP/MPLS)</text>
<rect x="280" y="136" width="160" height="28" rx="6" fill="#12a8a0"/><text x="360" y="155" fill="#fff">Backbone DWDM</text>
<text x="360" y="190" fill="currentColor" font-size="11">router, switch, OTN</text>
<rect x="510" y="20" width="200" height="190" rx="12" fill="#7b4dff" opacity=".12" stroke="#7b4dff"/>
<text x="610" y="42" font-weight="700" fill="currentColor">Core</text>
<rect x="530" y="60" width="160" height="28" rx="6" fill="#7b4dff"/><text x="610" y="79" fill="#fff">EPC (4G): MME, SGW, PGW</text>
<rect x="530" y="98" width="160" height="28" rx="6" fill="#7b4dff"/><text x="610" y="117" fill="#fff">5GC: AMF, SMF, UPF</text>
<rect x="530" y="136" width="160" height="28" rx="6" fill="#7b4dff"/><text x="610" y="155" fill="#fff">IMS (VoLTE), HSS/UDM</text>
<text x="610" y="190" fill="currentColor" font-size="11">→ Internet, operator lain</text>
</g>
<g stroke="currentColor" stroke-width="2.5"><path d="M210 115 H260 M460 115 H510"/></g>
</svg>
<table><thead><tr><th>Lapisan</th><th>Fungsi</th><th>Perangkat khas</th></tr></thead><tbody>
<tr><td><b>RAN</b> (Radio Access Network)</td><td>Menghubungkan HP ke jaringan lewat gelombang radio</td><td>Antena, AAU/RRU, BBU, catu daya −48 VDC, tower</td></tr>
<tr><td><b>Transport</b></td><td>Membawa trafik dari site ke core (backhaul) dan antar kota</td><td>Microwave, router IP/MPLS (mis. seri ZXCTN di lini ZTE), fiber, DWDM</td></tr>
<tr><td><b>Core</b></td><td>Otentikasi pelanggan, sesi data, panggilan, tagihan, ke internet</td><td>EPC/5GC, IMS, HSS/UDM, PCRF/PCF, gateway</td></tr>
<tr><td><b>OSS/NMS</b></td><td>Pemantauan, konfigurasi, alarm, KPI</td><td>NMS vendor (mis. platform manajemen ZTE seperti NetNumen/UME)</td></tr></tbody></table>

<h3>2. Generasi teknologi</h3>
<table><thead><tr><th>Teknologi</th><th>Elemen radio</th><th>Catatan konteks Indonesia</th></tr></thead><tbody>
<tr><td>2G GSM</td><td>BTS + BSC</td><td>Masih dipakai untuk suara/SMS di sebagian area dan perangkat lama (IoT, mesin EDC)</td></tr>
<tr><td>3G UMTS</td><td>NodeB + RNC</td><td>Operator di Indonesia telah mematikan 3G secara bertahap; spektrumnya dipakai ulang untuk 4G</td></tr>
<tr><td>4G LTE</td><td>eNodeB</td><td>Layanan utama data dan suara (VoLTE)</td></tr>
<tr><td>5G NR</td><td>gNodeB</td><td>Mulai komersial di Indonesia sejak 2021 di kota-kota tertentu, terus berkembang</td></tr></tbody></table>

<h3>3. Band frekuensi seluler yang umum di Indonesia</h3>
<table><thead><tr><th>Band</th><th>Nama 3GPP</th><th>Mode</th><th>Karakter</th></tr></thead><tbody>
<tr><td>900 MHz</td><td>B8</td><td>FDD</td><td>Jangkauan luas, cocok pedesaan dan coverage dalam gedung</td></tr>
<tr><td>1800 MHz</td><td>B3</td><td>FDD</td><td>"Band utama" 4G, keseimbangan jangkauan dan kapasitas</td></tr>
<tr><td>2100 MHz</td><td>B1</td><td>FDD</td><td>Dulunya 3G, kini banyak dipakai 4G (refarming)</td></tr>
<tr><td>2300 MHz</td><td>B40 / n40</td><td>TDD</td><td>Kapasitas tinggi di perkotaan, juga dipakai 5G</td></tr>
<tr><td>Band baru (mis. 700 MHz, 26 GHz, 3,5 GHz)</td><td>B28 / n258 / n78</td><td>—</td><td>Status lelang dan pemakaiannya mengikuti kebijakan pemerintah terbaru</td></tr></tbody></table>
<p class="muted">Lebar pita yang dimiliki tiap operator ditetapkan dalam izin pita frekuensi (IPFR) dan bisa berubah lewat lelang atau penataan ulang. Cek data resmi Kementerian Komunikasi dan Digital untuk angka terbaru.</p>

<h3>4. Posisi ZTE</h3>
<p><b>ZTE</b> adalah salah satu vendor perangkat telekomunikasi global. Operator besar biasanya memakai <b>beberapa vendor</b> (multi-vendor) yang dibagi per wilayah (cluster/regional), misalnya vendor A di satu regional dan vendor B di regional lain. Lini produk ZTE yang sering ditemui di lapangan:</p>
<table><thead><tr><th>Domain</th><th>Contoh lini ZTE</th><th>Fungsi</th></tr></thead><tbody>
<tr><td>RAN</td><td>BBU (mis. seri ZXSDR B8200, generasi baru ZXRAN V9200), RRU/AAU</td><td>BTS 2G/4G/5G multi-mode</td></tr>
<tr><td>Microwave</td><td>Seri ZXMW NR8xxx</td><td>Backhaul radio site ke site</td></tr>
<tr><td>IP transport</td><td>Seri ZXCTN, ZXR10</td><td>Router agregasi dan metro</td></tr>
<tr><td>Fixed access (GPON)</td><td>OLT ZXA10 C300/C320/C600/C620, ONT ZXHN F-series</td><td>Layanan fiber ke rumah (FTTH)</td></tr>
<tr><td>Core</td><td>Core 4G/5G cloud-native</td><td>Packet core, IMS</td></tr></tbody></table>
<p class="muted">Nama model hanya contoh yang umum ditemui; konfigurasi pasti di lapangan mengikuti dokumen proyek.</p>

<h3>5. FMC: mobile + fixed broadband</h3>
<p>Sejak pertengahan 2023, layanan fixed broadband IndiHome untuk pelanggan rumah dialihkan dari Telkom ke Telkomsel sebagai bagian dari strategi <b>FMC (Fixed Mobile Convergence)</b>. Artinya, teknisi di ekosistem Telkomsel perlu memahami <b>dua dunia</b>: jaringan seluler (RAN) dan jaringan fiber GPON (OLT–ODP–ONT). Banyak OLT dan ONT di jaringan tersebut berasal dari ZTE, sehingga modul ini juga membahas GPON ZTE.</p>

<h3>6. Peran pekerjaan di ekosistem operator</h3>
<table><thead><tr><th>Peran</th><th>Contoh tugas</th></tr></thead><tbody>
<tr><td>RF Planning</td><td>Desain site baru, link budget, simulasi coverage</td></tr>
<tr><td>RF Optimization</td><td>Drive test, analisis KPI, tuning tilt/azimuth/parameter</td></tr>
<tr><td>Field engineer / installer</td><td>Instalasi BBU, RRU, antena, microwave, commissioning</td></tr>
<tr><td>Transmission engineer</td><td>Desain dan alignment microwave, konfigurasi router</td></tr>
<tr><td>O&M / NOC</td><td>Pemantauan alarm 24 jam, troubleshooting, dispatch teknisi</td></tr>
<tr><td>Teknisi FTTH</td><td>Pasang baru IndiHome, gangguan, maintenance ODP/ODC</td></tr>
<tr><td>Tower / CME</td><td>Pembangunan site, grounding, catu daya, maintenance tower</td></tr></tbody></table>
`,
      kuis: [
        { q: 'Lapisan jaringan yang berisi BBU, RRU dan antena adalah…', o: ['Core', 'RAN', 'Transport', 'OSS'], a: 1, e: 'RAN = Radio Access Network.' },
        { q: 'Elemen core 5G yang menangani trafik data pengguna adalah…', o: ['AMF', 'UPF', 'HSS', 'BBU'], a: 1, e: 'UPF (User Plane Function) meneruskan paket data pengguna.' },
        { q: 'Band 1800 MHz dalam penamaan 3GPP LTE adalah…', o: ['B1', 'B3', 'B8', 'B40'], a: 1, e: 'B3 = 1800 MHz FDD.' },
        { q: 'Lini ZTE yang dipakai untuk OLT GPON adalah…', o: ['ZXMW NR8xxx', 'ZXA10 C300/C600', 'ZXSDR B8200', 'ZXCTN'], a: 1, e: 'ZXA10 C-series adalah OLT.' },
        { q: 'FMC berarti…', o: ['Frekuensi Multi Carrier', 'Fixed Mobile Convergence', 'Fiber Main Cable', 'Full Microwave Coverage'], a: 1, e: 'Penggabungan layanan fixed dan mobile.' },
      ],
    },
    {
      id: 'z2', judul: 'Perangkat RAN ZTE: BBU, RRU, AAU dan Konfigurasi Site', durasi: '35 menit',
      tujuan: ['Memahami fungsi BBU, RRU dan AAU', 'Memahami koneksi CPRI/eCPRI dan catu daya', 'Membaca konfigurasi site multi-band 3 sektor', 'Memahami alur instalasi dan commissioning'],
      isi: `
<h3>1. Arsitektur BTS terdistribusi</h3>
<p>BTS modern dipisah menjadi dua bagian: <b>BBU</b> (Baseband Unit) yang mengolah sinyal digital di bawah (cabinet/shelter), dan <b>RRU</b> (Remote Radio Unit) yang dipasang di atas tower dekat antena. Keduanya dihubungkan <b>kabel fiber</b> (CPRI/eCPRI) dan <b>kabel daya DC</b>. Keuntungannya: loss feeder RF hampir hilang karena RRU berada dekat antena.</p>
<svg viewBox="0 0 720 300" class="diagram" role="img" aria-label="Diagram site BBU RRU">
<g stroke="#7b4dff" stroke-width="2" fill="none"><path d="M70 290 L110 20 L150 290 M80 230 H140 M88 170 H132 M96 110 H124 M80 230 L132 170 M140 230 L88 170 M88 170 L124 110 M132 170 L96 110"/></g>
<g font-size="11" fill="currentColor">
<rect x="150" y="22" width="16" height="60" fill="#8a94a6"/><text x="172" y="40">Antena sektor (×3)</text>
<rect x="150" y="90" width="22" height="30" fill="#ff7a1a"/><text x="178" y="108">RRU per band (mis. 900/1800/2100)</text>
<rect x="150" y="130" width="22" height="34" fill="#e0344b"/><text x="178" y="150">AAU 5G (antena + radio jadi satu)</text>
<path d="M161 82 V90" stroke="#111" stroke-width="3"/><text x="178" y="88" font-size="10">jumper RF pendek</text>
<path d="M172 115 C230 150 230 240 300 262" stroke="#12a8a0" stroke-width="2.5" fill="none"/>
<path d="M172 120 C215 170 215 245 300 272" stroke="#111" stroke-width="2.5" fill="none" stroke-dasharray="5 3"/>
<text x="235" y="200" fill="#12a8a0">fiber CPRI/eCPRI</text><text x="235" y="215">kabel DC −48 V</text>
<rect x="300" y="240" width="170" height="50" rx="6" fill="#0f1a2e"/><text x="385" y="262" fill="#fff" text-anchor="middle">Cabinet: BBU + rectifier</text><text x="385" y="278" fill="#fff" text-anchor="middle">+ baterai + DCDU</text>
<path d="M470 265 H540" stroke="#12a8a0" stroke-width="2.5"/>
<rect x="540" y="240" width="170" height="50" rx="6" fill="#12a8a0"/><text x="625" y="262" fill="#fff" text-anchor="middle">Transport: microwave IDU</text><text x="625" y="278" fill="#fff" text-anchor="middle">/ router ke core</text>
</g></svg>

<h3>2. BBU (Baseband Unit)</h3>
<ul>
<li>Berupa chassis berisi <b>kartu-kartu (board)</b>: kartu kontrol & clock (main control, terhubung ke transport dan GPS), kartu baseband (mengolah sinyal per sel/band), power module, fan module.</li>
<li>Port penting: <b>port transport</b> (Ethernet/optik ke microwave/router), <b>port optik ke RRU</b> (SFP), <b>port GPS</b> (sinkronisasi waktu, wajib untuk TDD/5G), port alarm dry contact, port debug/LMT.</li>
<li>Satu BBU modern bisa menangani <b>multi-mode</b> (2G/4G/5G) sekaligus.</li>
</ul>

<h3>3. RRU dan AAU</h3>
<table><thead><tr><th></th><th>RRU</th><th>AAU (Active Antenna Unit)</th></tr></thead><tbody>
<tr><td>Isi</td><td>Pemancar-penerima RF, penguat daya</td><td>RRU + antena array (massive MIMO) dalam satu boks</td></tr>
<tr><td>Koneksi ke antena</td><td>Jumper RF ke antena pasif</td><td>Tidak perlu jumper</td></tr>
<tr><td>Pemakaian</td><td>2G/4G FDD (900/1800/2100)</td><td>5G (mis. 2,3/3,5 GHz) dan 4G TDD kapasitas tinggi</td></tr>
<tr><td>Contoh port</td><td>2T2R / 4T4R (jumlah TX/RX)</td><td>32T32R / 64T64R</td></tr></tbody></table>
<p><b>Contoh membaca "4T4R"</b>: 4 pemancar dan 4 penerima, memungkinkan MIMO 4×4 pada downlink, sehingga throughput dan kualitas uplink lebih baik daripada 2T2R.</p>

<h3>4. Konfigurasi site 3 sektor multi-band</h3>
<table><thead><tr><th>Sektor</th><th>Azimuth</th><th>Band</th><th>Perangkat</th><th>Tilt (M/E)</th></tr></thead><tbody>
<tr><td>Sektor 1 (Alpha)</td><td>0°</td><td>L900, L1800, L2100</td><td>3 RRU + 1 antena multiband</td><td>2° / 4°</td></tr>
<tr><td>Sektor 2 (Beta)</td><td>120°</td><td>L900, L1800, L2100</td><td>3 RRU + 1 antena multiband</td><td>2° / 3°</td></tr>
<tr><td>Sektor 3 (Gamma)</td><td>240°</td><td>L900, L1800, L2100</td><td>3 RRU + 1 antena multiband</td><td>0° / 5°</td></tr>
<tr><td>5G</td><td>0/120/240°</td><td>NR TDD</td><td>3 AAU</td><td>sesuai desain</td></tr></tbody></table>
<p class="muted">Contoh ilustratif. Konfigurasi sebenarnya ditentukan dokumen desain (RF design / LLD).</p>
<p>Penamaan sel biasanya mengikuti kode site + sektor + band, misalnya <code>SITE123_L18_S1</code>. Kesalahan menghubungkan RRU sektor 1 ke antena sektor 2 (<b>swap sector</b>) menyebabkan coverage dan handover kacau; ini dicek saat commissioning.</p>

<h3>5. Catu daya site</h3>
<ul>
<li>PLN 1 phase/3 phase → <b>ACPDB</b> → <b>rectifier</b> → −48 VDC → <b>DCDU</b> (pembagi DC dengan MCB per RRU/BBU).</li>
<li><b>Baterai</b> VRLA atau lithium, dihitung dari beban dan waktu backup.</li>
</ul>
<div class="box rumus">Kapasitas baterai (Ah) ≈ Beban (W) × Waktu backup (jam) ÷ (Tegangan 48 V × efisiensi × DoD)</div>
<p><b>Contoh:</b> beban site 2.400 W, backup 4 jam, efisiensi 0,9, DoD 0,8 → 2400 × 4 ÷ (48 × 0,9 × 0,8) = 9600 ÷ 34,56 ≈ <b>278 Ah</b> → pakai baterai 48 V 300 Ah.</p>
<div class="box rumus">Arus kabel DC (A) = Daya (W) ÷ Tegangan (V)</div>
<p><b>Contoh:</b> RRU 4T4R menarik 600 W pada −48 V → I = 600 ÷ 48 = 12,5 A. Kabel DC ke atas tower 60 m pulang-pergi = 120 m. Jatuh tegangan dengan kabel 2 × 10 mm² (ρ tembaga 0,0175 Ω·mm²/m): R = 0,0175 × 120 ÷ 10 = 0,21 Ω → ΔV = 12,5 × 0,21 = <b>2,6 V</b>. Jika batas tegangan minimum RRU mendekati, pilih kabel lebih besar (16 mm²).</p>

<h3>6. Alur instalasi dan commissioning (umum)</h3>
<div class="steps">
<div><b>1</b><span>Cek material vs BOQ & dokumen LLD</span></div>
<div><b>2</b><span>Pasang cabinet, BBU, rectifier, baterai</span></div>
<div><b>3</b><span>Pasang antena, RRU/AAU di tower</span></div>
<div><b>4</b><span>Tarik fiber CPRI & kabel DC, grounding kit</span></div>
<div><b>5</b><span>Weatherproofing & labeling</span></div>
<div><b>6</b><span>Power on, cek alarm lokal</span></div>
<div><b>7</b><span>Integrasi ke NMS / OSS remote</span></div>
<div><b>8</b><span>Commissioning: VSWR, sektor, GPS, call test</span></div>
<div><b>9</b><span>ATP & foto dokumentasi</span></div>
<div><b>10</b><span>On-air, pantau KPI</span></div>
</div>

<h3>7. KPI dasar yang harus dipahami</h3>
<table><thead><tr><th>KPI</th><th>Arti</th><th>Arah baik</th></tr></thead><tbody>
<tr><td>Availability</td><td>Persentase waktu sel aktif</td><td>Mendekati 100%</td></tr>
<tr><td>Accessibility (RRC/E-RAB setup success)</td><td>Keberhasilan HP tersambung</td><td>Tinggi (mis. &gt; 98–99%)</td></tr>
<tr><td>Retainability (drop rate)</td><td>Sesi yang putus tidak normal</td><td>Rendah</td></tr>
<tr><td>Handover success rate</td><td>Keberhasilan pindah sel</td><td>Tinggi</td></tr>
<tr><td>PRB utilization</td><td>Beban kapasitas sel</td><td>Jika terus &gt; 70–80% perlu tambah kapasitas</td></tr>
<tr><td>Throughput user</td><td>Kecepatan rata-rata pengguna</td><td>Tinggi</td></tr></tbody></table>
<p class="muted">Target KPI tiap operator berbeda; angka di atas contoh umum.</p>
`,
      kuis: [
        { q: 'Penghubung BBU ke RRU di tower adalah…', o: ['Kabel koaksial 7/8"', 'Fiber CPRI/eCPRI + kabel DC', 'Kabel LAN', 'Microwave'], a: 1, e: 'RRU dihubungkan dengan fiber untuk data dan kabel DC untuk daya.' },
        { q: 'AAU berbeda dengan RRU karena…', o: ['Tidak butuh listrik', 'Radio dan antena array menyatu', 'Hanya untuk 2G', 'Dipasang di shelter'], a: 1, e: 'AAU = Active Antenna Unit, dipakai pada 5G massive MIMO.' },
        { q: 'RRU 480 W pada −48 V menarik arus…', o: ['5 A', '10 A', '20 A', '48 A'], a: 1, e: '480 ÷ 48 = 10 A.' },
        { q: 'Kesalahan menghubungkan RRU sektor 1 ke antena sektor 2 disebut…', o: ['Swap sector', 'VSWR', 'PIM', 'Desense'], a: 0, e: 'Swap/cross sector mengacaukan coverage dan handover.' },
        { q: 'Port GPS pada BBU penting terutama untuk…', o: ['Navigasi teknisi', 'Sinkronisasi waktu, wajib untuk TDD/5G', 'Mengukur suhu', 'Alarm pintu'], a: 1, e: 'TDD butuh sinkronisasi presisi antar site.' },
      ],
    },
    {
      id: 'z3', judul: 'Link Budget Seluler 4G: Hitungan Nyata sampai Radius Sel', durasi: '40 menit',
      tujuan: ['Menghitung sensitivitas penerima dari noise termal', 'Menyusun link budget uplink LTE', 'Menghitung MAPL', 'Mengubah MAPL menjadi radius sel dengan model COST-231 Hata'],
      isi: `
<h3>1. Alur perhitungan</h3>
<div class="steps">
<div><b>1</b><span>Tentukan layanan & target kecepatan di tepi sel</span></div>
<div><b>2</b><span>Hitung sensitivitas penerima</span></div>
<div><b>3</b><span>Susun gain & loss (EIRP, antena, kabel)</span></div>
<div><b>4</b><span>Kurangi margin (interferensi, fading, gedung)</span></div>
<div><b>5</b><span>Dapat MAPL</span></div>
<div><b>6</b><span>Masukkan ke model propagasi → radius</span></div>
<div><b>7</b><span>Hitung jarak antar site & jumlah site</span></div>
</div>
<p>Pada LTE, <b>uplink</b> biasanya membatasi jangkauan karena daya HP kecil (23 dBm = 200 mW) dibanding eNodeB (puluhan watt per port). Karena itu kita hitung uplink.</p>

<h3>2. Sensitivitas penerima</h3>
<div class="box rumus">Sensitivitas (dBm) = −174 dBm/Hz + 10·log₁₀(Bandwidth Hz) + Noise Figure (dB) + SINR yang dibutuhkan (dB)</div>
<p><b>−174 dBm/Hz</b> adalah daya noise termal pada suhu ruang. Contoh: pengguna di tepi sel diberi 2 PRB (resource block). 1 PRB = 180 kHz → BW = 360 kHz.</p>
<ul>
<li>10·log(360.000) = 55,6 dB</li>
<li>Noise floor = −174 + 55,6 = −118,4 dBm</li>
<li>Noise figure eNodeB = 2 dB → −116,4 dBm</li>
<li>SINR yang dibutuhkan untuk modulasi rendah di tepi sel ≈ −5 dB (asumsi)</li>
<li><b>Sensitivitas ≈ −121,4 dBm</b></li>
</ul>

<h3>3. Tabel link budget uplink (contoh LTE 1800 urban)</h3>
<table><thead><tr><th>No</th><th>Parameter</th><th>Nilai</th><th>Keterangan</th></tr></thead><tbody>
<tr><td>a</td><td>Daya TX HP</td><td>23 dBm</td><td>Kelas daya standar UE</td></tr>
<tr><td>b</td><td>Gain antena HP</td><td>0 dBi</td><td></td></tr>
<tr><td>c</td><td>Body loss</td><td>0 dB</td><td>Layanan data (untuk suara biasanya 3 dB)</td></tr>
<tr><td>d</td><td><b>EIRP HP</b></td><td><b>23 dBm</b></td><td>a + b − c</td></tr>
<tr><td>e</td><td>Sensitivitas eNodeB</td><td>−121,4 dBm</td><td>dari langkah 2</td></tr>
<tr><td>f</td><td>Gain antena eNodeB</td><td>18 dBi</td><td>Antena sektor</td></tr>
<tr><td>g</td><td>Loss jumper/kabel</td><td>0,5 dB</td><td>RRU dekat antena</td></tr>
<tr><td>h</td><td>Margin interferensi</td><td>2 dB</td><td>Akibat pengguna di sel lain</td></tr>
<tr><td>i</td><td>Margin shadow fading</td><td>8 dB</td><td>Untuk probabilitas coverage tepi sel ±90%</td></tr>
<tr><td>j</td><td>Penetrasi gedung</td><td>15 dB</td><td>Indoor perkotaan (beton bisa 20 dB+)</td></tr>
<tr><td></td><td><b>MAPL</b></td><td><b>136,9 dB</b></td><td>d − e + f − g − h − i − j</td></tr></tbody></table>
<p>MAPL = 23 − (−121,4) + 18 − 0,5 − 2 − 8 − 15 = <b>136,9 dB</b>. Ini redaman jalur maksimum yang masih bisa ditoleransi.</p>

<h3>4. Dari MAPL ke radius: COST-231 Hata</h3>
<div class="box rumus">L = 46,3 + 33,9·log f − 13,82·log h<sub>b</sub> − a(h<sub>m</sub>) + (44,9 − 6,55·log h<sub>b</sub>)·log d + C<sub>m</sub><br>a(h<sub>m</sub>) = (1,1·log f − 0,7)·h<sub>m</sub> − (1,56·log f − 0,8)<br>f dalam MHz (1500–2000), h<sub>b</sub> tinggi antena BTS (m), h<sub>m</sub> tinggi HP (m), d dalam km, C<sub>m</sub> = 0 dB (kota sedang/suburban) atau 3 dB (kota padat)</div>
<p>Contoh f = 1800 MHz, h<sub>b</sub> = 30 m, h<sub>m</sub> = 1,5 m:</p>
<ul>
<li>log 1800 = 3,2553 → 33,9 × 3,2553 = 110,35</li>
<li>log 30 = 1,4771 → 13,82 × 1,4771 = 20,41</li>
<li>a(h<sub>m</sub>) = (3,581 − 0,7) × 1,5 − (5,078 − 0,8) ≈ 0,04</li>
<li>Koefisien jarak = 44,9 − 6,55 × 1,4771 = 35,23</li>
<li>L(d) = 46,3 + 110,35 − 20,41 − 0,04 + 35,23·log d + C<sub>m</sub> = <b>136,2 + 35,23·log d + C<sub>m</sub></b></li>
</ul>
<p>Samakan dengan MAPL 136,9 dB:</p>
<ul>
<li>Kota sedang (C<sub>m</sub> = 0): log d = (136,9 − 136,2) ÷ 35,23 = 0,0199 → <b>d ≈ 1,05 km</b></li>
<li>Kota padat (C<sub>m</sub> = 3): log d = −2,3 ÷ 35,23 = −0,065 → <b>d ≈ 0,86 km</b></li>
</ul>

<h3>5. Dari radius ke jumlah site</h3>
<p>Untuk site 3 sektor dengan pola heksagonal, luas cakupan per site kira-kira:</p>
<div class="box rumus">Luas site ≈ 1,95 × R² (km²) &nbsp;&nbsp;|&nbsp;&nbsp; Jarak antar site (ISD) ≈ 1,5 × R</div>
<p><b>Contoh:</b> R = 0,86 km → luas ≈ 1,95 × 0,74 = 1,44 km² per site. Kota padat seluas 30 km² butuh ±30 ÷ 1,44 ≈ <b>21 site</b> hanya untuk coverage. Jumlah akhir biasanya lebih banyak karena kebutuhan <b>kapasitas</b>.</p>

<h3>6. Pengaruh tiap parameter (intuisi lapangan)</h3>
<table><thead><tr><th>Perubahan</th><th>Efek pada MAPL</th><th>Efek pada radius</th></tr></thead><tbody>
<tr><td>Antena BTS dinaikkan 30 → 45 m</td><td>tetap</td><td>Naik (path loss turun ±2,4 dB + koefisien jarak berubah)</td></tr>
<tr><td>Pindah dari 1800 ke 900 MHz</td><td>tetap</td><td>Naik signifikan (path loss lebih kecil)</td></tr>
<tr><td>Target indoor beton (+5 dB penetrasi)</td><td>−5 dB</td><td>Turun ±28%</td></tr>
<tr><td>Antena 4T4R/4RX diversity</td><td>+±3 dB</td><td>Naik ±20%</td></tr>
<tr><td>Target kecepatan tepi sel lebih tinggi (butuh SINR lebih tinggi)</td><td>turun</td><td>Turun</td></tr></tbody></table>
<div class="box tip">Coba sendiri di halaman <b>Kalkulator → Link budget seluler</b>. Ubah frekuensi, tinggi antena dan margin, lalu lihat radius sel berubah.</div>
<div class="anim" data-anim="cell"></div>
`,
      kuis: [
        { q: 'Noise termal yang dipakai dalam perhitungan sensitivitas adalah…', o: ['−100 dBm/Hz', '−174 dBm/Hz', '−50 dBm/Hz', '0 dBm/Hz'], a: 1, e: '−174 dBm/Hz pada suhu ruang.' },
        { q: 'Mengapa uplink biasanya yang membatasi radius LTE?', o: ['Antena HP besar', 'Daya HP jauh lebih kecil dari eNodeB', 'Uplink memakai fiber', 'Tidak ada alasan'], a: 1, e: 'HP hanya ±23 dBm.' },
        { q: 'MAPL = EIRP 23 dBm, sensitivitas −120 dBm, gain antena 18 dB, total loss & margin 25 dB. MAPL-nya…', o: ['116 dB', '136 dB', '141 dB', '161 dB'], a: 1, e: '23 + 120 + 18 − 25 = 136 dB.' },
        { q: 'Pindah dari 1800 MHz ke 900 MHz dengan MAPL sama membuat radius…', o: ['Mengecil', 'Membesar', 'Sama', 'Nol'], a: 1, e: 'Frekuensi rendah punya path loss lebih kecil.' },
        { q: 'Luas cakupan site 3 sektor kira-kira…', o: ['R²', '1,95·R²', 'π·R', '3·R'], a: 1, e: 'Pendekatan heksagonal: 1,95R².' },
      ],
    },
    {
      id: 'z4', judul: 'Transport Microwave ZTE: Link Budget, Hujan dan Ketersediaan', durasi: '40 menit',
      tujuan: ['Menghitung gain antena parabola', 'Menyusun link budget microwave', 'Menghitung redaman hujan di iklim tropis', 'Memilih frekuensi, diameter antena dan modulasi'],
      isi: `
<h3>1. Mengapa microwave?</h3>
<p>Banyak site seluler, terutama di luar kota, belum terjangkau fiber. Backhaul dibawa <b>microwave</b> titik ke titik ke site <b>hub</b> yang punya fiber. Perangkat microwave terdiri dari <b>IDU</b> (indoor unit, modem dan switching, di cabinet) dan <b>ODU</b> (outdoor unit, radio RF, dipasang di belakang antena), atau tipe <b>full outdoor</b>. Lini ZTE untuk ini antara lain seri ZXMW NR8xxx.</p>

<h3>2. Gain antena parabola</h3>
<div class="box rumus">G (dBi) = 10·log₁₀[ η × (π·D ÷ λ)² ] &nbsp;&nbsp; η ≈ 0,55; D diameter (m); λ = 0,3 ÷ f(GHz) meter</div>
<table><thead><tr><th>Diameter</th><th>7 GHz</th><th>15 GHz</th><th>23 GHz</th></tr></thead><tbody>
<tr><td>0,3 m</td><td>±24,2 dBi</td><td>±30,8 dBi</td><td>±34,5 dBi</td></tr>
<tr><td>0,6 m</td><td>±30,2 dBi</td><td>±36,9 dBi</td><td>±40,6 dBi</td></tr>
<tr><td>1,2 m</td><td>±36,3 dBi</td><td>±42,9 dBi</td><td>±46,6 dBi</td></tr>
<tr><td>1,8 m</td><td>±39,8 dBi</td><td>±46,4 dBi</td><td>—</td></tr></tbody></table>
<p>Aturan cepat: <b>diameter 2× → gain +6 dB</b> per sisi, dan <b>beamwidth makin sempit</b> (alignment makin sulit dan tower harus makin kaku).</p>

<h3>3. Free space loss microwave</h3>
<div class="box rumus">FSL (dB) = 92,45 + 20·log₁₀(f GHz) + 20·log₁₀(d km)</div>

<h3>4. Real case: link site tambang ke site hub</h3>
<p>Data desain: jarak 12 km, frekuensi 15 GHz, antena 0,6 m di kedua sisi, daya TX 20 dBm, loss branching/konektor total 1 dB, kapasitas target 256QAM.</p>
<table><thead><tr><th>Parameter</th><th>Perhitungan</th><th>Hasil</th></tr></thead><tbody>
<tr><td>Daya TX</td><td></td><td>+20 dBm</td></tr>
<tr><td>Gain antena TX</td><td>0,6 m @15 GHz</td><td>+36,9 dBi</td></tr>
<tr><td>FSL</td><td>92,45 + 23,52 + 21,58</td><td>−137,6 dB</td></tr>
<tr><td>Gain antena RX</td><td></td><td>+36,9 dBi</td></tr>
<tr><td>Loss lain</td><td></td><td>−1 dB</td></tr>
<tr><td><b>RSL (level terima)</b></td><td></td><td><b>−44,8 dBm</b></td></tr>
<tr><td>Threshold RX 256QAM (contoh datasheet)</td><td></td><td>−64 dBm</td></tr>
<tr><td><b>Fade margin</b></td><td>−44,8 − (−64)</td><td><b>19,2 dB</b></td></tr></tbody></table>

<h3>5. Redaman hujan di Indonesia</h3>
<p>Indonesia termasuk zona hujan sangat tinggi (wilayah hujan ITU <b>P</b>, intensitas hujan 0,01% waktu sekitar 145 mm/jam). Di atas ±10 GHz, hujan menjadi penyebab utama link putus. Pendekatan ITU-R:</p>
<div class="box rumus">γ = k · R<sup>α</sup> (dB/km) &nbsp;&nbsp;|&nbsp;&nbsp; d<sub>eff</sub> = d × r, &nbsp; r = 1 ÷ (1 + d/d₀), &nbsp; d₀ = 35·e<sup>−0,015·R</sup> (R maksimum 100) &nbsp;&nbsp;|&nbsp;&nbsp; A<sub>0,01</sub> = γ × d<sub>eff</sub></div>
<p>Contoh 15 GHz polarisasi vertikal (k ≈ 0,050, α ≈ 1,044 menurut tabel ITU-R P.838):</p>
<ul>
<li>γ = 0,050 × 145<sup>1,044</sup> ≈ <b>9,0 dB/km</b></li>
<li>d₀ = 35 × e<sup>−1,5</sup> ≈ 7,8 km → r = 1 ÷ (1 + 12/7,8) ≈ 0,39 → d<sub>eff</sub> ≈ 4,7 km</li>
<li>A<sub>0,01</sub> ≈ 9,0 × 4,7 ≈ <b>42 dB</b></li>
</ul>
<div class="box warn"><b>Kesimpulan:</b> fade margin 19 dB jauh di bawah 42 dB. Link ini akan sering putus saat hujan lebat jika dipaksa memakai 256QAM. Ini kesalahan desain yang sering terjadi.</div>

<h3>6. Solusi desain</h3>
<table><thead><tr><th>Opsi</th><th>Efek</th></tr></thead><tbody>
<tr><td><b>ACM</b> (Adaptive Coding & Modulation)</td><td>Saat hujan, modulasi turun otomatis (256QAM → 16QAM → QPSK). Threshold QPSK bisa ±15 dB lebih baik, link tetap hidup walau kapasitas turun.</td></tr>
<tr><td>Antena lebih besar (1,2 m)</td><td>+12 dB total (6 dB per sisi) → margin ±31 dB; butuh tower lebih kaku</td></tr>
<tr><td>Frekuensi lebih rendah (7/8 GHz)</td><td>Redaman hujan jauh lebih kecil; tetapi kanal lebih terbatas dan antena perlu lebih besar</td></tr>
<tr><td>Pecah jadi 2 hop</td><td>Jarak per hop lebih pendek, redaman hujan turun drastis</td></tr>
<tr><td>Polarisasi vertikal</td><td>Redaman hujan lebih kecil daripada horizontal</td></tr></tbody></table>

<h3>7. Hal yang wajib dicek selain link budget</h3>
<ul>
<li><b>Line of sight & Fresnel</b> (lihat modul Tower bab 6), termasuk tinggi pohon di masa depan.</li>
<li><b>Interferensi</b>: pilih kanal dan polarisasi yang tidak bentrok dengan link lain di hub.</li>
<li><b>Kapasitas</b>: kanal 28 MHz 256QAM ≈ ±200 Mbps (bergantung perangkat); kanal 56 MHz ± dua kalinya. Kebutuhan site 4G/5G modern bisa ratusan Mbps sampai Gbps.</li>
<li><b>Izin frekuensi (ISR)</b> untuk setiap link.</li>
</ul>
<div class="anim" data-anim="mw"></div>
`,
      kuis: [
        { q: 'FSL pada 15 GHz, 12 km kira-kira…', o: ['117 dB', '127 dB', '137,6 dB', '157 dB'], a: 2, e: '92,45 + 23,52 + 21,58 = 137,55 dB.' },
        { q: 'Menggandakan diameter antena menambah gain sekitar…', o: ['3 dB', '6 dB', '10 dB', '20 dB'], a: 1, e: 'Luas 4× → +6 dB.' },
        { q: 'Penyebab utama link microwave >10 GHz putus di Indonesia adalah…', o: ['Angin', 'Hujan lebat', 'Suhu', 'Petir saja'], a: 1, e: 'Indonesia zona hujan ITU P.' },
        { q: 'Fitur yang menurunkan modulasi otomatis saat hujan adalah…', o: ['ATPC', 'ACM', 'VSWR', 'MIMO'], a: 1, e: 'Adaptive Coding & Modulation.' },
        { q: 'RSL −45 dBm, threshold −70 dBm. Fade margin-nya…', o: ['15 dB', '25 dB', '45 dB', '115 dB'], a: 1, e: '−45 − (−70) = 25 dB.' },
      ],
    },
    {
      id: 'z5', judul: 'GPON ZTE untuk Layanan IndiHome: OLT, ONT dan Provisioning', durasi: '40 menit',
      tujuan: ['Mengenal struktur OLT ZTE C300/C600', 'Memahami penomoran port gpon-olt dan gpon-onu', 'Memahami T-CONT, GEM port, VLAN dan service-port', 'Mengikuti alur provisioning ONT dan menghitung daya'],
      isi: `
<h3>1. OLT ZTE</h3>
<table><thead><tr><th>Seri</th><th>Ciri umum</th></tr></thead><tbody>
<tr><td>ZXA10 C300 / C320</td><td>Generasi yang sangat banyak terpasang; C320 versi kompak</td></tr>
<tr><td>ZXA10 C600 / C620 / C650</td><td>Generasi baru berkapasitas tinggi, mendukung GPON dan XGS-PON (combo)</td></tr></tbody></table>
<p>OLT berbentuk <b>chassis</b> dengan <b>slot</b> berisi kartu: kartu kontrol/switching, kartu uplink (ke router/metro), dan <b>kartu PON</b> (misalnya 16 port GPON per kartu). Setiap port PON melayani hingga puluhan ONT.</p>

<h3>2. Penomoran port</h3>
<div class="box rumus">gpon-olt_<b>rack</b>/<b>shelf</b>/<b>slot</b>/<b>port</b> &nbsp;→ contoh gpon-olt_1/2/5 (C600) atau gpon-olt_1/2/5 (C300)<br>gpon-onu_<b>rack</b>/<b>shelf</b>/<b>slot</b>/<b>port</b>:<b>onu-id</b> &nbsp;→ contoh gpon-onu_1/2/5:12</div>
<p>Artinya pelanggan ke-12 di port PON 5 pada kartu di slot 2. Format persis bisa berbeda antar seri dan versi firmware.</p>

<h3>3. Konsep layanan GPON</h3>
<table><thead><tr><th>Istilah</th><th>Fungsi</th></tr></thead><tbody>
<tr><td><b>ONU type</b></td><td>Profil tipe ONT (mis. tipe F670L) yang didaftarkan di OLT</td></tr>
<tr><td><b>Serial Number (SN)</b> / LOID</td><td>Identitas ONT untuk otentikasi, contoh format ZTEGxxxxxxxx</td></tr>
<tr><td><b>T-CONT</b></td><td>"Kontainer" jatah bandwidth upstream (DBA profile)</td></tr>
<tr><td><b>GEM port</b></td><td>Saluran logis tempat layanan berjalan di dalam T-CONT</td></tr>
<tr><td><b>VLAN</b></td><td>Pemisah layanan: internet, VoIP, IPTV biasanya VLAN berbeda</td></tr>
<tr><td><b>Service-port</b></td><td>Pemetaan GEM port + VLAN di sisi OLT ke uplink</td></tr>
<tr><td><b>WAN (PPPoE/IPoE)</b></td><td>Cara ONT mendapat IP internet</td></tr></tbody></table>

<h3>4. Alur provisioning ONT baru</h3>
<div class="steps">
<div><b>1</b><span>ONT terpasang, lampu PON berkedip</span></div>
<div><b>2</b><span>Cek ONT belum terdaftar di port</span></div>
<div><b>3</b><span>Daftarkan ONU-ID, tipe, SN</span></div>
<div><b>4</b><span>Buat T-CONT & GEM port</span></div>
<div><b>5</b><span>Service-port: VLAN layanan</span></div>
<div><b>6</b><span>Konfigurasi WAN/VoIP/IPTV di ONT</span></div>
<div><b>7</b><span>Verifikasi: status online, daya RX, tes layanan</span></div>
</div>

<h3>5. Contoh sintaks CLI (ilustrasi seri C300)</h3>
<p class="muted">Ini contoh pola perintah yang umum dipelajari teknisi untuk memahami logika provisioning. Di jaringan operator, provisioning pelanggan umumnya dilakukan otomatis oleh sistem, dan perintah persis berbeda per versi firmware serta standar konfigurasi operator. Jangan menjalankan perintah di perangkat produksi tanpa otorisasi dan MOP resmi.</p>
<pre><code>! 1. Lihat ONT yang belum terdaftar
show gpon onu uncfg

! 2. Daftarkan ONT ke port PON
configure terminal
interface gpon-olt_1/2/5
  onu 12 type ZTE-F670L sn ZTEGC0FFEE01
exit

! 3. Buat jalur layanan di sisi OLT
interface gpon-onu_1/2/5:12
  tcont 1 profile UP-100M
  gemport 1 tcont 1
  service-port 1 vport 1 user-vlan 100 vlan 100
exit

! 4. Konfigurasi di ONT (OMCI)
pon-onu-mng gpon-onu_1/2/5:12
  service INTERNET gemport 1 vlan 100
  wan-ip 1 mode pppoe username pelanggan01 password ******** vlan-profile VLAN100 host 1
exit

! 5. Verifikasi
show gpon onu state gpon-olt_1/2/5
show pon power attenuation gpon-onu_1/2/5:12</code></pre>

<h3>6. Real case: cek daya pelanggan baru</h3>
<p>Data: OLT port GPON kelas C+ (daya TX contoh +5 dBm), jarak 7 km, splitter 1:4 di ODC, 1:8 di ODP, 5 sambungan, 4 pasang konektor. Hitung daya di ONT (1490 nm, ±0,25 dB/km).</p>
<table><thead><tr><th>Komponen</th><th>Loss</th></tr></thead><tbody>
<tr><td>Serat 7 × 0,25</td><td>1,75 dB</td></tr>
<tr><td>Splitter 1:4 + 1:8</td><td>17,8 dB</td></tr>
<tr><td>Sambungan 5 × 0,1</td><td>0,5 dB</td></tr>
<tr><td>Konektor 4 × 0,5</td><td>2,0 dB</td></tr>
<tr><td><b>Total</b></td><td><b>22,05 dB</b></td></tr></tbody></table>
<p>Daya di ONT = +5 − 22,05 = <b>−17,05 dBm</b> → <b>baik</b>. Jika saat diukur ternyata −26 dBm, ada tambahan loss ±9 dB yang tidak wajar: cek konektor kotor di ODP, drop cable tertekuk, atau sambungan cepat (fast connector) yang buruk.</p>

<h3>7. Membaca hasil "show pon power attenuation"</h3>
<p>Perintah ini (pada banyak versi) menampilkan daya TX dan RX di sisi OLT dan ONT, serta <b>attenuation</b> (redaman) upstream dan downstream. Perhatikan:</p>
<ul>
<li><b>Rx ONT</b> (downstream) dan <b>Rx OLT</b> (upstream dari ONT tersebut).</li>
<li>Redaman upstream jauh berbeda dari downstream → curigai konektor APC/UPC tertukar atau kotor.</li>
<li>Satu ONT bermasalah vs semua ONT di port bermasalah → pisahkan masalah drop vs feeder/distribusi.</li>
</ul>

<h3>8. Gangguan khas IndiHome di lapangan</h3>
<table><thead><tr><th>Gejala</th><th>Kemungkinan</th><th>Tindakan</th></tr></thead><tbody>
<tr><td>LOS merah</td><td>Drop putus, konektor lepas, ODP rusak</td><td>Ukur daya di ODP port pelanggan, telusuri drop</td></tr>
<tr><td>Online tapi internet lambat</td><td>Wi-Fi padat/jauh, profil bandwidth, redaman tinggi</td><td>Cek redaman, kanal Wi-Fi, tes kabel LAN</td></tr>
<tr><td>Putus-nyambung</td><td>Redaman mendekati batas, konektor longgar, listrik rumah</td><td>Bersihkan konektor, cek adaptor daya ONT</td></tr>
<tr><td>Rogue ONT</td><td>ONT rusak memancar terus, mengganggu semua ONT satu port</td><td>Isolasi dengan mencabut ONT satu per satu sesuai prosedur</td></tr></tbody></table>
<div class="anim" data-anim="pon"></div>
`,
      kuis: [
        { q: 'gpon-onu_1/2/5:12 berarti…', o: ['ONT ke-12 di port 5 slot 2', 'VLAN 12', 'Port 12 slot 5', 'OLT nomor 12'], a: 0, e: 'Format rack/shelf/slot/port:onu-id.' },
        { q: 'Kontainer jatah bandwidth upstream GPON adalah…', o: ['VLAN', 'T-CONT', 'SSID', 'PPPoE'], a: 1, e: 'T-CONT diatur dengan profil DBA.' },
        { q: 'Daya OLT +4 dBm, total loss 23 dB. Daya di ONT…', o: ['−27 dBm', '−19 dBm', '+27 dBm', '−23 dBm'], a: 1, e: '4 − 23 = −19 dBm.' },
        { q: 'Satu ONT rusak yang memancar terus dan mengganggu satu port disebut…', o: ['Rogue ONT', 'LOS', 'Ghost', 'Swap'], a: 0, e: 'Rogue ONT merusak slot waktu upstream ONT lain.' },
        { q: 'Mengapa provisioning di jaringan operator sebaiknya tidak diketik manual sembarangan?', o: ['Tidak boleh mengetik', 'Ada sistem otomatis, standar konfigurasi dan otorisasi', 'CLI tidak ada', 'Supaya cepat'], a: 1, e: 'Perubahan produksi wajib mengikuti MOP dan otorisasi.' },
      ],
    },
    {
      id: 'z6', judul: 'Regulasi Spektrum dan Telekomunikasi Nasional', durasi: '40 menit',
      tujuan: ['Mengenal dasar hukum telekomunikasi Indonesia', 'Membedakan IPFR, ISR dan izin kelas', 'Memahami komponen BHP frekuensi', 'Memahami sertifikasi perangkat, TKDN dan aturan menara'],
      isi: `
<div class="box warn">Regulasi diperbarui dari waktu ke waktu dan struktur kementerian juga berubah (Kominfo menjadi <b>Kementerian Komunikasi dan Digital / Komdigi</b> sejak akhir 2024). Bab ini merangkum kerangka umum. Untuk keputusan bisnis atau perizinan nyata, cek teks resmi peraturan terbaru di situs pemerintah (mis. JDIH Komdigi, peraturan.go.id) atau konsultasikan dengan bagian regulasi perusahaan.</div>

<h3>1. Hierarki dasar hukum</h3>
<table><thead><tr><th>Tingkat</th><th>Peraturan</th><th>Isi pokok</th></tr></thead><tbody>
<tr><td>Undang-undang</td><td><b>UU No. 36 Tahun 1999</b> tentang Telekomunikasi</td><td>Dasar penyelenggaraan telekomunikasi, spektrum adalah sumber daya terbatas yang dikuasai negara, wajib izin</td></tr>
<tr><td>Undang-undang</td><td>UU Cipta Kerja (UU No. 11/2020, ditetapkan ulang melalui UU No. 6/2023)</td><td>Mengubah sebagian ketentuan telekomunikasi: perizinan berbasis risiko, kerja sama spektrum, berbagi infrastruktur</td></tr>
<tr><td>Peraturan Pemerintah</td><td><b>PP No. 46 Tahun 2021</b> tentang Pos, Telekomunikasi, dan Penyiaran</td><td>Aturan pelaksana: penggunaan spektrum, kerja sama, infrastruktur pasif</td></tr>
<tr><td>Peraturan Menteri</td><td>Permen tentang penggunaan spektrum frekuensi radio, tabel alokasi frekuensi, persyaratan teknis perangkat, dll.</td><td>Rincian teknis dan prosedur</td></tr>
<tr><td>Peraturan daerah</td><td>Perda/Perkada tentang menara dan tata ruang</td><td>Lokasi, zona dan retribusi menara</td></tr></tbody></table>

<h3>2. Tabel Alokasi Spektrum Frekuensi Radio Indonesia</h3>
<p>Seluruh spektrum dibagi untuk dinas-dinas radio (bergerak, tetap, siaran, penerbangan, maritim, satelit, amatir, dan lain-lain) mengikuti <b>Radio Regulations ITU</b> dan disesuaikan untuk Indonesia (Region 3). Artinya, <b>kamu tidak bebas memilih frekuensi</b>; frekuensi untuk radio dua arah tambang, microwave, atau seluler semuanya punya alokasi masing-masing.</p>

<h3>3. Jenis izin penggunaan spektrum</h3>
<table><thead><tr><th>Izin</th><th>Untuk</th><th>Contoh</th></tr></thead><tbody>
<tr><td><b>IPFR</b> (Izin Pita Frekuensi Radio)</td><td>Penggunaan satu blok pita untuk wilayah luas, biasanya hasil seleksi/lelang</td><td>Operator seluler pada pita 900/1800/2100/2300 MHz</td></tr>
<tr><td><b>ISR</b> (Izin Stasiun Radio)</td><td>Penggunaan frekuensi pada stasiun tertentu (lokasi, daya, antena tertentu)</td><td>Repeater radio tambang, link microwave, radio rig kapal</td></tr>
<tr><td><b>Izin Kelas</b></td><td>Pita tertentu yang boleh dipakai tanpa ISR asal perangkat bersertifikat dan mematuhi batas teknis</td><td>Wi-Fi 2,4/5 GHz, perangkat jarak pendek</td></tr>
<tr><td>Izin amatir/KRAP</td><td>Radio amatir dan antar penduduk</td><td>Melalui organisasi terkait</td></tr></tbody></table>
<p>Pengajuan ISR dilakukan secara elektronik melalui sistem perizinan Komdigi dan OSS. Data yang biasanya diminta: koordinat stasiun, frekuensi, bandwidth, daya, tinggi dan jenis antena, perangkat (bersertifikat), serta tujuan penggunaan.</p>

<h3>4. BHP frekuensi (Biaya Hak Penggunaan)</h3>
<p>Pengguna frekuensi wajib membayar <b>BHP frekuensi</b> setiap tahun sebagai PNBP. Untuk ISR, besarnya dihitung dengan rumus yang memasukkan antara lain:</p>
<ul>
<li><b>Lebar pita</b> (bandwidth) yang dipakai — makin lebar makin mahal.</li>
<li><b>Daya pancar</b> (EIRP/dBm) — makin besar makin mahal.</li>
<li><b>Indeks</b> sesuai jenis layanan dan pita.</li>
<li><b>Harga dasar</b> sesuai <b>zona</b> wilayah (Indonesia dibagi beberapa zona dari padat sampai terpencil).</li>
</ul>
<div class="box rumus">Struktur umum: BHP ISR ≈ ½ × [ (Indeks bandwidth × Harga dasar lebar pita × bandwidth) + (Indeks daya × Harga dasar daya × daya) ]</div>
<p class="muted">Bentuk persis, nilai indeks dan harga dasar mengikuti peraturan pemerintah tentang tarif PNBP yang berlaku. Gunakan fasilitas simulasi BHP resmi dari Komdigi untuk angka sebenarnya.</p>
<div class="box tip"><b>Implikasi praktis untuk desain:</b> memakai <b>daya secukupnya</b> dan <b>bandwidth sesuai kebutuhan</b> (12,5 kHz, bukan 25 kHz, untuk radio dua arah) bukan hanya etis secara spektrum, tetapi juga <b>mengurangi biaya BHP tahunan</b>.</div>

<h3>5. Sertifikasi perangkat dan TKDN</h3>
<ul>
<li>Setiap perangkat telekomunikasi yang dibuat, dimasukkan atau dipakai di Indonesia wajib memenuhi <b>persyaratan teknis</b> dan memiliki <b>sertifikat</b> dari Kementerian (dulu dikenal sebagai sertifikat Postel). Label sertifikat biasanya tertera di perangkat.</li>
<li>Untuk perangkat seluler tertentu (misalnya HP 4G/5G dan perangkat BTS), ada ketentuan <b>TKDN</b> (Tingkat Komponen Dalam Negeri) minimum.</li>
<li>Memakai HT/radio impor tanpa sertifikat dan tanpa ISR adalah pelanggaran dan bisa disita saat penertiban (sweeping) frekuensi.</li>
</ul>

<h3>6. Monitoring dan penertiban</h3>
<p>Pemerintah melalui Balai/Loka Monitor Spektrum Frekuensi Radio di daerah melakukan <b>monitoring</b> dan penanganan <b>gangguan (interferensi)</b>. Jika jaringan seluler atau radio tambangmu terganggu, operator/pemegang ISR dapat melaporkan gangguan resmi. Sebaliknya, pemancar tanpa izin yang mengganggu bisa dikenai sanksi administratif sampai pidana sesuai UU.</p>

<h3>7. Aturan menara dan infrastruktur pasif</h3>
<ul>
<li>Penggunaan bersama menara dan infrastruktur pasif (tower, duct, tiang) didorong oleh PP 46/2021.</li>
<li>Pemerintah daerah mengatur zona menara dan perizinan bangunan (PBG).</li>
<li>Bangunan tinggi dekat bandara wajib memenuhi ketentuan KKOP.</li>
</ul>

<h3>8. Ringkasan alur legal sebelum membangun sistem radio di tambang</h3>
<div class="steps">
<div><b>1</b><span>Tentukan kebutuhan & pita yang sesuai alokasi</span></div>
<div><b>2</b><span>Pilih perangkat bersertifikat</span></div>
<div><b>3</b><span>Desain teknis: daya, antena, lokasi</span></div>
<div><b>4</b><span>Ajukan ISR per stasiun (repeater/base)</span></div>
<div><b>5</b><span>Bayar BHP, terbit ISR</span></div>
<div><b>6</b><span>Instalasi sesuai parameter izin</span></div>
<div><b>7</b><span>Perpanjangan & pembayaran BHP tahunan</span></div>
</div>
`,
      kuis: [
        { q: 'UU dasar telekomunikasi Indonesia adalah…', o: ['UU 36/1999', 'UU 22/2009', 'UU 13/2003', 'UU 32/2009'], a: 0, e: 'UU No. 36 Tahun 1999 tentang Telekomunikasi.' },
        { q: 'Izin untuk frekuensi repeater radio di satu lokasi tambang adalah…', o: ['IPFR', 'ISR', 'Izin kelas', 'PBG'], a: 1, e: 'ISR = izin per stasiun radio.' },
        { q: 'Wi-Fi 2,4 GHz umumnya masuk kategori…', o: ['ISR', 'IPFR', 'Izin kelas', 'Tidak boleh'], a: 2, e: 'Izin kelas dengan perangkat bersertifikat dan batas teknis.' },
        { q: 'Faktor yang memengaruhi BHP ISR antara lain…', o: ['Warna antena', 'Bandwidth, daya dan zona', 'Jumlah karyawan', 'Merek radio'], a: 1, e: 'Bandwidth, daya, indeks dan harga dasar zona.' },
        { q: 'PP yang mengatur pos, telekomunikasi dan penyiaran sebagai turunan UU Cipta Kerja adalah…', o: ['PP 46/2021', 'PP 16/2021', 'PP 50/2012', 'PP 24/2018'], a: 0, e: 'PP No. 46 Tahun 2021.' },
      ],
    },
  ],
  glosarium: [
    ['5GC', 'Core network 5G (AMF, SMF, UPF, dll).'],
    ['AAU', 'Active Antenna Unit, radio + antena array untuk 5G.'],
    ['ACM', 'Adaptive Coding & Modulation pada microwave.'],
    ['BBU', 'Baseband Unit, pengolah sinyal digital BTS.'],
    ['BHP', 'Biaya Hak Penggunaan frekuensi, dibayar tahunan.'],
    ['COST-231 Hata', 'Model empiris path loss untuk 1500–2000 MHz.'],
    ['CPRI', 'Antarmuka fiber antara BBU dan RRU.'],
    ['eNodeB / gNodeB', 'Stasiun basis 4G / 5G.'],
    ['EPC', 'Evolved Packet Core, core 4G.'],
    ['FMC', 'Fixed Mobile Convergence.'],
    ['GEM port', 'Saluran logis layanan di GPON.'],
    ['IDU / ODU', 'Indoor / outdoor unit microwave.'],
    ['IPFR', 'Izin Pita Frekuensi Radio.'],
    ['ISD', 'Inter-site distance, jarak antar site.'],
    ['KPI', 'Key Performance Indicator jaringan.'],
    ['MAPL', 'Maximum Allowable Path Loss.'],
    ['PRB', 'Physical Resource Block LTE, 180 kHz.'],
    ['RSL', 'Received Signal Level.'],
    ['RRU', 'Remote Radio Unit di dekat antena.'],
    ['T-CONT', 'Transmission container upstream GPON.'],
    ['TKDN', 'Tingkat Komponen Dalam Negeri.'],
  ],
};
