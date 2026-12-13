# ⚽ Football Core Studio

Aplikasi lokal untuk merakit video kompilasi **"football core"** (YouTube Shorts / TikTok / Reels):
klip → **kartu jeda + suara** → klip → kartu jeda → … lalu dirender jadi satu MP4 9:16.

Kamu bisa **membuat dan menyimpan template sendiri** (teks, font, warna, durasi jeda, watermark, caption, musik)
dan **memilih suara jeda**, baik suara default per template maupun suara lain untuk jeda tertentu.

---

## 1. Bedah video referensi

### Video 1 – `football core / hopecore skills` (30 dtk, 1080×1920)
| Elemen | Temuan |
|---|---|
| Struktur | 6 klip, masing-masing **4–6 dtk**, dipisah **kartu hitam ±0,5 dtk** |
| Kartu jeda | Layar hitam polos, teks kecil huruf kecil **"football core."** di tengah |
| Watermark | "football core." kecil, putih, menempel di atas semua klip (±12% dari atas) |
| Caption | Pil hitam bulat, teks putih tebal **"THERE IS NO WAY 😭"** di sepertiga bawah, hanya di klip tertentu |
| Frame | Klip landscape/footage TV dimasukkan ke 9:16 dengan bar hitam; klip HP dipakai penuh |
| Audio | Audio asli tiap klip tetap jalan (sorakan, benturan bola); jeda nyaris tanpa SFX → nuansa *hopecore* yang lembut |

### Video 2 – `FOOTBALL CORE` gaya fail/lucu (71 dtk)
| Elemen | Temuan |
|---|---|
| Struktur | ±14 klip **3–6 dtk**, setiap klip **selalu** diikuti kartu jeda, termasuk di akhir video |
| Kartu jeda | Hitam, teks **"FOOTBALL CORE"** kapital, **font pixel/retro** (mirip Silkscreen), ±60% lebar layar, **±1,0 dtk** |
| **Suara jeda** | Di setiap kartu ada **bass boom 808 yang sama persis** (hasil analisis: korelasi 0,997 antar-jeda, frekuensi dominan **≈45 Hz**, sangat keras ≈ −4 dB). Setelah boom ada ±0,2 dtk hening, lalu klip berikutnya masuk dengan audio aslinya |
| Klip | Momen fail/skill lucu dari HP, audio asli dibiarkan |
| Ritme | klip (4–5 dtk) → BOOM + kartu (1 dtk) → klip … Jedanya yang bikin "nagih" dan jadi ciri khas channel |

**Kesimpulan formula:** `[klip pendek + audio asli] → [kartu hitam + teks brand + SFX boom ±1 dtk]`, diulang. Opsional: watermark, caption pil, musik latar.

Template bawaan aplikasi ini meniru pola tersebut (tanpa menyalin aset dari video aslinya; SFX dibuat sendiri oleh aplikasi):

| Template | Isi |
|---|---|
| **Football Core – Kartu hitam + BOOM** | Seperti video 2: font pixel, jeda 1 dtk, `boom_808.wav`, kartu juga di akhir |
| **Football Core Hopecore – jeda singkat + musik** | Seperti video 1: jeda 0,5 dtk tanpa SFX, watermark "football core.", siap diberi musik latar |
| **Football Core – Glitch merah** | Variasi: teks besar merah dengan glow + `glitch.wav` |

---

## 2. Instalasi

Butuh **Python 3.9+** dan **ffmpeg**.

**Windows**
1. Install Python dari python.org (centang *Add Python to PATH*).
2. Install ffmpeg: buka PowerShell lalu jalankan `winget install Gyan.FFmpeg`, kemudian tutup dan buka lagi terminalnya.
3. Klik dua kali **`run.bat`**.

**macOS / Linux**
```bash
brew install ffmpeg        # mac   (Linux: sudo apt install ffmpeg)
```
```bash
./run.sh
```

Browser akan terbuka otomatis di **http://127.0.0.1:5577**. Ubah port dengan variabel lingkungan `PORT`.

---

## 3. Cara pakai

1. **Template** (panel kiri): pilih template, lalu atur:
   - *Kartu jeda*: teks (bisa beberapa baris), font, ukuran, jarak huruf, warna, garis tepi, glow, latar warna/gambar, **durasi jeda**, kartu di awal/akhir.
   - *Suara jeda*: SFX default, volume, dan kapan suara mulai (offset).
   - *Watermark*, *gaya caption* (pil / outline / kuning), *mode frame* (crop penuh / latar blur / bar hitam), volume audio klip.
   - *Musik latar* opsional (otomatis di-loop dan di-fade out di akhir).
   - **+ Baru** membuat salinan, **Simpan** menyimpan, **Ekspor/Impor** memindahkan template berbentuk `.json` antar komputer.
2. **Klip** (tengah): tarik dan lepas banyak video sekaligus. Untuk tiap klip kamu bisa:
   - atur **Mulai/Selesai** (tombol ⌖ mengambil waktu dari posisi player preview),
   - isi caption (emoji didukung 😭🔥),
   - atur mute/volume/speed,
   - atur **jeda sesudahnya**: nyala/mati, **suara khusus** (atau hening), dan **durasi khusus**.
   - Urutan bisa diubah dengan drag, tombol ↑↓, atau 🔀 acak.
3. **Preview urutan + jeda** memutar semuanya di browser lengkap dengan kartu dan suaranya untuk cek ritme.
4. **RENDER VIDEO** → hasil MP4 1080×1920 30fps tersimpan di `data/output/` dan bisa langsung diputar/diunduh.

### Menambah suara jeda sendiri
Di panel **Library → Suara jeda (SFX)**, klik **+ Upload** (mp3/wav/m4a/ogg). Suara tersebut langsung bisa dipilih
sebagai default template atau per jeda. SFX bawaan: `boom_808`, `impact`, `whoosh`, `glitch`, `riser_hit`.

### Font
Bawaan: Silkscreen dan Press Start 2P (pixel), Anton, Bebas Neue (semuanya lisensi SIL OFL), plus font sistem.
Upload `.ttf/.otf` sendiri lewat Library → Font.

---

## 4. Struktur folder
```
footballcore-studio/
  server.py        # server Flask + pipeline render ffmpeg
  sfxgen.py        # pembuat SFX bawaan (tanpa library tambahan)
  static/          # UI (index.html, app.js, style.css, fonts/)
  data/            # dibuat otomatis: clips, sounds, music, fonts, images, templates, output
```
Teks kartu, watermark, dan caption digambar di browser (canvas) lalu ditumpuk oleh ffmpeg, jadi tampilan preview
sama dengan hasil render, termasuk emoji dan font kustom.

> Gunakan klip yang memang boleh kamu pakai (milik sendiri atau sudah ada izinnya) agar channel aman dari klaim hak cipta.
