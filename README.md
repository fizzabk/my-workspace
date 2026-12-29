# my-workspace

Aplikasi workspace pribadi untuk HP dan komputer: pekerjaan harian, mingguan, bulanan, dan selesai; project; pengeluaran dengan rekap otomatis; dan halaman catatan berblok.

## Memakai

- **Browser**: buka `index.html`. Tidak ada yang perlu dipasang.
- **Android 8 ke atas**: pasang APK hasil `android/build.sh` (cara merakit ada di awal berkas itu). Berjalan tanpa internet dan tanpa izin apa pun.

## Data

- Sebagai artifact Claude, data tersimpan di database artifact. Sebagai berkas atau APK, data hanya ada di browser atau HP itu.
- Pengaturan > Salin cadangan / Pulihkan memindahkan data antar perangkat.
- APK versi baru hanya bisa menimpa yang lama bila ditandatangani dengan kunci yang sama. Kalau kuncinya beda, salin cadangan dulu, hapus aplikasi lama, pasang yang baru, lalu pulihkan.

## Penilaian perlu / tidak perlu

Berdasarkan kata kunci di tabel `RULE` pada `index.html`. Kalau penilaian diubah lewat ketukan, catatan berikutnya dengan nama yang sama mengikuti pilihan itu.
