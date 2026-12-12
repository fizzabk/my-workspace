# TelcoWorkspace

Workspace web untuk bisnis telekomunikasi, dengan tiga menu layanan:

- 📻 **Radio Komunikasi Hytera**: HT, radio rig, repeater DMR, radio PoC
- 🔆 **Fiber Optic**: kabel FO, ODP, splicer, OTDR, proyek backbone/FTTH
- 🗼 **Tower Telekomunikasi**: SST, monopole, guyed mast, grounding, maintenance

Fitur: login dengan sesi, dashboard ringkasan, CRUD **Produk & Inventaris** dan **Proyek** per menu,
pencarian, log aktivitas, manajemen pengguna (admin), dan ganti password.

![Dashboard](docs/dash.png)

## Menjalankan

Butuh **Node.js 22.13 atau lebih baru** (memakai SQLite bawaan `node:sqlite`, jadi tidak perlu server database).

```bash
npm install
npm start
```

Buka http://localhost:3000, lalu login dengan:

| Email | Password |
|---|---|
| `admin@workspace.local` | `admin123` |

Segera ganti password lewat menu **Profil**.

### Variabel lingkungan (opsional)

| Variabel | Default | Fungsi |
|---|---|---|
| `PORT` | `3000` | Port server |
| `DB_PATH` | `db/workspace.db` | Lokasi file database |
| `SESSION_SECRET` | acak per start | Rahasia cookie sesi (isi agar login tidak hilang saat restart) |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | lihat di atas | Akun admin awal (dibuat hanya jika belum ada pengguna) |

## Struktur

```
server.js          API REST + routing halaman
db/schema.sql      Skema database (users, kategori, produk, proyek, aktivitas)
db/database.js     Koneksi SQLite, data contoh & akun admin awal
public/login.html  Halaman login
public/app.html    Halaman workspace
public/js/app.js   Logika frontend (dashboard, menu, form)
public/css/style.css
```

## Database

| Tabel | Isi |
|---|---|
| `users` | Akun login (password di-hash bcrypt), role `admin`/`staff` |
| `kategori` | Menu layanan: `radio`, `fiber`, `tower` |
| `produk` | Inventaris per kategori: kode, merk, tipe, spesifikasi, harga, stok |
| `proyek` | Proyek per kategori: klien, lokasi, periode, nilai, progres, status |
| `aktivitas` | Log aktivitas pengguna |

Untuk mengulang dari awal (data contoh), hapus file `db/workspace.db` lalu jalankan ulang.

## Versi online: platform belajar (tanpa install)

Folder `online/` berisi platform pembelajaran yang dipublish sebagai artifact di claude.ai:

- 4 modul: Dasar Jaringan Telkomsel × ZTE, Radio Komunikasi Hytera, Fiber Optic, Tower Telekomunikasi
- 33 bab materi termasuk studi kasus tambang & smelter, 165 soal kuis, 96 istilah glosarium
- Animasi interaktif (pit tambang, microwave + hujan, GPON, handover) dan 10 kalkulator teknik
- Progres, nilai kuis dan catatan pribadi tersimpan online per akun
- Pencarian materi dan istilah

Isi materi ada di `online/materi/*.js`; animasi dan kalkulator di `online/fitur.js`.
