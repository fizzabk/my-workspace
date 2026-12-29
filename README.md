# my-workspace

Aplikasi workspace pribadi untuk HP dan komputer: pekerjaan harian, rencana besok, mingguan, bulanan, dan selesai; project; pengeluaran dengan rekap otomatis; dan halaman catatan berblok.

## Memakai

- **Browser**: buka `index.html`. Tidak ada yang perlu dipasang.
- **Android 8 ke atas**: pasang APK hasil `android/build.sh` (cara merakit ada di awal berkas itu). Berjalan tanpa internet. Izin yang diminta: notifikasi (pengingat) dan lokasi perkiraan (jadwal sholat); keduanya boleh ditolak.

## Data

- Sebagai artifact Claude, data tersimpan di database artifact. Sebagai berkas atau APK, data hanya ada di browser atau HP itu.
- Pengaturan > Salin cadangan / Pulihkan memindahkan data antar perangkat.
- APK versi baru hanya bisa menimpa yang lama bila ditandatangani dengan kunci yang sama. Kalau kuncinya beda, salin cadangan dulu, hapus aplikasi lama, pasang yang baru, lalu pulihkan.

## Penilaian perlu / tidak perlu

Berdasarkan kata kunci di tabel `RULE` pada `index.html`. Kalau penilaian diubah lewat ketukan, catatan berikutnya dengan nama yang sama mengikuti pilihan itu.

## Rumus kemajuan project

`persen = jumlah (bobot x kemajuan) / jumlah bobot`, untuk semua komponen project:

- Pekerjaan: rencana 0%, dikerjakan sesuai isian (bawaan 50%), selesai 100%.
- Target angka: `(sekarang - awal) / (target - awal)`, dibatasi 0-100%.
- Checklist di catatan project: 0% atau 100%, bobot 1. Bisa dimatikan per project.

Bobot bawaan 1. Angka 100% hanya muncul bila semua komponen yang berbobot sudah selesai.

## Pengingat dan jadwal sholat

- Hanya APK yang bisa berbunyi. Halaman web menghitung daftar pengingat 60 hari ke depan dan `Reminders.java` memasang alarm untuk yang terdekat satu per satu, termasuk setelah HP dinyalakan ulang. Buka aplikasi sesekali supaya daftarnya diperbarui.
- Jadwal sholat dihitung di perangkat: Subuh 20 derajat, Isya 18 derajat, Ashar mazhab Syafii, ihtiyat 2 menit, Imsak 10 menit sebelum Subuh. Bisa berbeda 1-2 menit dari jadwal resmi setempat.
- Lokasi dari HP dibulatkan (sekitar 1 km) dan hanya disimpan di HP itu.

## Beranda dan Jaringan

- Beranda: pekerjaan hari ini dan catatan terbaru di atas, lalu kotak menu per tema (Pekerjaan, Jaringan Site OBI, Keuangan, Pribadi). Jadwal sholat, rokok, kebiasaan, fokus, dan pintasan ada di halaman Pribadi.
- Jaringan: unit dan channel radio, jalur fiber optic, dan data core di dalam tiap jalur. Warna tube dan core mengikuti urutan TIA-598 (12 warna), jumlah core per tube bisa diubah.

## Fitur 1.5

- Pekerjaan bisa berulang (jadwal berikutnya dibuat saat dicentang; tidak ikut persen project) dan dipecah jadi langkah-langkah.
- Pemasukan (`+gaji 5jt`), arus uang, laporan mingguan/bulanan, dan salin ke Excel.
- Menu dan tampilan: pilih menu yang dipakai, warna, dan ukuran teks.
- `publik/`: versi dengan login untuk umum, lihat `publik/README.md`.
