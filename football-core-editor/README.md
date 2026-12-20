# ⚽ Football Core Editor

Aplikasi editing video lokal untuk membuat video kompilasi gaya **"football core."**:
klip skill bola diselingi **jeda layar hitam singkat dengan teks "football core."** dan backsound,
persis seperti video referensi.

Cukup masukkan video yang kamu temukan di IG atau TikTok, potong momen terbaiknya, lalu export.
Jeda otomatis disisipkan di antara setiap klip.

## Dua template

| Template | Untuk | Isi |
|---|---|---|
| **Jeda Football Core** | Shorts 9:16 & video long 16:9 | Klip diselingi jeda hitam "football core."; versi 16:9 memakai glitch bar warna TV + Quicklaugh27 |
| **Ranking Top 5** | YouTube Shorts 9:16 | Judul "RANKING FOOTBALL CORE", sub-judul, daftar nomor 1–5 dengan label merah, teks tengah, caption kotak kuning per klip, jeda hitam di antara klip |

Pilih template di bagian atas aplikasi. Daftar klip tetap sama saat berganti template.

### Template Ranking Top 5

- Klip paling atas tampil pertama sebagai nomor terbesar (hitung mundur), klip paling bawah jadi **nomor 1**.
  Bisa diubah menjadi urutan naik di tab *Teks*.
- Klik klip, lalu isi **Label di samping nomor** (misalnya `That nutmeg 🔥`) dan, kalau mau,
  **Caption kotak kuning** (misalnya `FIFA STREET IN THE CLASSROOM 😅`). Emoji didukung.
- Judul (2 bagian + warnanya), font judul, ukuran, posisi, sub-judul, teks tengah, dan warna label semuanya bisa diubah.
- Jumlah nomor mengikuti jumlah klip (maksimal 10).
- Teks digambar dengan font Barlow Condensed / Anton / Bebas Neue untuk judul dan Poppins untuk teks lain.
  Pratinjau di editor sama persis dengan hasil export.

## Fitur

- **Template jeda otomatis**: layar hitam, teks `football core.` di tengah, dan backsound jeda
  (bawaan dari file `assets/backsound_jeda.mp3`) di antara setiap klip.
- **Potong momen**: atur titik awal/akhir tiap klip (seret handle, tombol *Set Awal/Akhir*,
  atau tombol `I` / `O`), maju/mundur per frame.
- **Ambil beberapa momen dari satu video**: tombol *⧉ Ambil momen lain dari video ini*.
- **Durasi bebas**: total durasi mengikuti jumlah dan panjang klip yang kamu masukkan.
- **Atur urutan**: seret kartu klip, atau pakai tombol ↑ ↓.
- **Pratinjau urutan**: putar hasil akhir (klip, jeda, glitch) langsung di browser sebelum export.
- **Export 9:16** (Shorts/Reels/TikTok): jeda hitam polos "football core." seperti referensi.
- **Export 16:9** (video long YouTube): jeda berupa **glitch bar warna TV** (sinyal rusak) dengan
  tulisan **Quicklaugh27** di tengah, plus glitch RGB di ujung klip sebelum/sesudah jeda.
  Gaya jeda tiap format bisa diganti (polos / hitam + glitch / bar warna).
- **Watermark** kecil `Quicklaugh27` menempel di seluruh video (posisi, ukuran, transparansi bisa diatur).
- **Kualitas YouTube**: semua export **60 fps**, H.264 High (CRF 14, preset slow), audio AAC 320 kbps 48 kHz,
  scaling Lanczos, opsi resolusi 1080p / 1440p / 4K, dan opsi *gerakan halus* (interpolasi 30→60 fps).
- Pengaturan: teks keterangan, ukuran & posisi teks, durasi jeda, jeda di awal/akhir,
  intensitas glitch, mode tampilan (bar hitam / crop penuh / latar blur), volume suara klip,
  ganti backsound, dan musik latar opsional.
- Proyek tersimpan otomatis: tutup aplikasi lalu buka lagi, pekerjaanmu masih ada.

## Yang dibutuhkan

1. **Python 3.9+**: https://www.python.org/downloads/
   (Windows: centang **"Add python.exe to PATH"** saat install)
2. **ffmpeg**
   - Windows: `winget install Gyan.FFmpeg` (lalu buka ulang terminal), atau biarkan
     `start-windows.bat` memasang cadangan `imageio-ffmpeg` otomatis
   - Mac: `brew install ffmpeg`
   - Linux: `sudo apt install ffmpeg`

Tidak perlu library Python lain.

## Cara menjalankan

- **Windows**: klik dua kali `start-windows.bat`
- **Mac / Linux**: jalankan `./start-mac-linux.sh`
- Atau manual: `python server.py`

Browser akan terbuka di **http://127.0.0.1:8765**. Aplikasi hanya berjalan di komputermu
(tidak ada yang di-upload ke internet).

## Alur kerja

1. Download video dari IG/TikTok (pakai downloader favoritmu), lalu klik **+ Tambah Video**
   atau seret file ke jendela aplikasi.
2. Klik klip di daftar kiri, putar videonya, lalu tekan `I` di awal momen dan `O` di akhir momen.
3. Atur urutan klip. Jeda "football core." otomatis muncul di antara klip.
4. Klik **▶ Pratinjau Urutan** untuk melihat hasilnya (pilih tampilan 9:16 atau 16:9 di kanan atas).
5. Klik **Export 9:16** dan/atau **Export 16:9**. Hasilnya ada di folder `exports/`.

## Struktur folder

```
server.py          server lokal + API
engine.py          mesin render ffmpeg (jeda, teks, glitch, mixing audio)
static/            antarmuka editor (HTML/CSS/JS); ranking.js menggambar teks template Ranking
assets/            font (Montserrat, Poppins, Barlow Condensed, Anton, Bebas Neue, Plus Jakarta Sans;
                   semuanya lisensi OFL) + backsound jeda bawaan
data/              video yang kamu masukkan + file proyek (dibuat otomatis)
exports/           hasil export (dibuat otomatis)
```

## Tips

- Video iPhone berformat HEVC kadang tidak bisa dipratinjau di Chrome Windows, tetapi tetap bisa
  di-export. Kalau pratinjau hitam, coba buka aplikasinya di Edge.
- **Proyek Baru** menghapus video dari daftar, tetapi hasil export di `exports/` tetap aman.
- Untuk YouTube, pilih resolusi **1440p**: YouTube memakai kualitas streaming lebih tinggi untuk
  video 1440p ke atas, jadi hasilnya lebih tajam walaupun sumbernya 1080p.
- Kualitas *Terbaik* lebih lama di-render. Pakai *Cepat* untuk draft, lalu *Terbaik* untuk hasil akhir.
- Mau teks yang lain? Ganti di kolom *Teks keterangan*, misalnya `football core. ⚽`.

## Versi browser (tanpa install)

Folder `web/` berisi versi yang berjalan langsung di browser, tanpa Python dan ffmpeg.

- **Cara paling mudah:** buka file `web/Football-Core-Editor.html` dengan klik dua kali (Chrome atau Edge). Semua sudah ada di dalam satu file itu, dan butuh internet hanya untuk memuat font.
- Export berjalan seperti merekam: lamanya sama dengan durasi video, dan tab harus tetap terbuka.
- Hasil export terunduh ke folder Downloads.
- Kalau `web/` diubah, buat ulang file satu-halaman dengan `python3 web/build_single.py`.
