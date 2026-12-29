# Versi publik (login + data online)

Halaman statis ditambah Supabase untuk login dan database. Menu Jaringan tidak ikut.

1. **Database.** Buat project di Supabase, buka SQL Editor, tempel isi `skema.sql`, lalu Run.
2. **Kunci.** Ambil Project URL dan publishable key (atau anon key). Jangan pernah memakai secret key atau service_role key; `build.py` akan menolaknya.
3. **Buat halaman.**
   `python3 publik/build.py --url https://xxxx.supabase.co --key sb_publishable_xxx --kontak email@contoh.com`
4. **Unggah** isi `publik/dist` ke Netlify atau Cloudflare Pages.
5. **Alamat login.** Di Supabase, Authentication > URL Configuration, isi Site URL dan Redirect URL dengan alamat situsnya.
6. **Email.** Sebelum dibuka untuk umum, pasang SMTP sendiri di Supabase. Pengirim bawaan hanya untuk uji coba dan sangat dibatasi.

Periksa `privasi.html` sebelum dibuka untuk umum; isinya draf dan belum ditinjau ahli hukum.

Cara kerja data: perubahan ditulis ke perangkat dulu, lalu dikirim. Kalau dua perangkat mengubah item yang sama, yang sampai ke server terakhir yang dipakai. Tiap akun dibatasi 20.000 item dan 200 KB per item.
