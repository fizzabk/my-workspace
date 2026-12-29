# my-workspace

Aplikasi workspace pribadi untuk HP dan komputer: pekerjaan harian, rencana besok, mingguan, bulanan, dan selesai; project; pengeluaran dengan rekap otomatis; dan halaman catatan berblok.

## Memakai

- **Browser**: buka `index.html`. Tidak ada yang perlu dipasang.
- **Android 8 ke atas**: pasang APK hasil `android/build.sh` (cara merakit ada di awal berkas itu). Berjalan tanpa internet dan tanpa izin apa pun.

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
