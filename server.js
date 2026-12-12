const path = require('node:path');
const crypto = require('node:crypto');
const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const db = require('./db/database');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(session({
  name: 'ws.sid',
  secret: process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex'),
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', maxAge: 8 * 60 * 60 * 1000 },
}));

// ---------- helper ----------
const log = (userId, aksi) => db.prepare('INSERT INTO aktivitas (user_id, aksi) VALUES (?,?)').run(userId, aksi);

function requireLogin(req, res, next) {
  if (!req.session.user) return res.status(401).json({ error: 'Silakan login terlebih dahulu' });
  next();
}
function requireAdmin(req, res, next) {
  if (req.session.user?.role !== 'admin') return res.status(403).json({ error: 'Khusus admin' });
  next();
}
function kategoriBySlug(slug) {
  return db.prepare('SELECT * FROM kategori WHERE slug = ?').get(slug);
}
const int = (v, d = 0) => (Number.isFinite(Number(v)) && v !== '' && v != null ? Math.trunc(Number(v)) : d);
const str = (v) => (v == null ? null : String(v).trim());

// ---------- auth ----------
app.post('/api/login', (req, res) => {
  const { email, password } = req.body || {};
  const u = db.prepare('SELECT * FROM users WHERE email = ?').get(str(email)?.toLowerCase() || '');
  if (!u || !bcrypt.compareSync(String(password || ''), u.password_hash)) {
    return res.status(401).json({ error: 'Email atau password salah' });
  }
  req.session.regenerate((err) => {
    if (err) return res.status(500).json({ error: 'Gagal membuat sesi' });
    req.session.user = { id: u.id, nama: u.nama, email: u.email, role: u.role };
    log(u.id, 'Login');
    res.json({ user: req.session.user });
  });
});

app.post('/api/logout', (req, res) => {
  req.session.destroy(() => res.json({ ok: true }));
});

app.get('/api/me', requireLogin, (req, res) => res.json({ user: req.session.user }));

app.post('/api/me/password', requireLogin, (req, res) => {
  const { lama, baru } = req.body || {};
  const u = db.prepare('SELECT * FROM users WHERE id = ?').get(req.session.user.id);
  if (!bcrypt.compareSync(String(lama || ''), u.password_hash)) return res.status(400).json({ error: 'Password lama salah' });
  if (!baru || String(baru).length < 6) return res.status(400).json({ error: 'Password baru minimal 6 karakter' });
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(bcrypt.hashSync(String(baru), 10), u.id);
  log(u.id, 'Mengganti password');
  res.json({ ok: true });
});

// ---------- dashboard ----------
app.get('/api/dashboard', requireLogin, (req, res) => {
  const perKategori = db.prepare(`
    SELECT k.slug, k.nama, k.deskripsi,
      (SELECT COUNT(*) FROM produk p WHERE p.kategori_id = k.id) AS jml_produk,
      (SELECT COALESCE(SUM(stok*harga),0) FROM produk p WHERE p.kategori_id = k.id) AS nilai_stok,
      (SELECT COUNT(*) FROM proyek j WHERE j.kategori_id = k.id) AS jml_proyek,
      (SELECT COUNT(*) FROM proyek j WHERE j.kategori_id = k.id AND j.status = 'Berjalan') AS proyek_berjalan,
      (SELECT COALESCE(SUM(nilai),0) FROM proyek j WHERE j.kategori_id = k.id) AS nilai_proyek
    FROM kategori k ORDER BY k.id`).all();
  const aktivitas = db.prepare(`
    SELECT a.aksi, a.created_at, u.nama FROM aktivitas a LEFT JOIN users u ON u.id = a.user_id
    ORDER BY a.id DESC LIMIT 8`).all();
  res.json({ perKategori, aktivitas });
});

app.get('/api/kategori', requireLogin, (req, res) => {
  res.json(db.prepare('SELECT * FROM kategori ORDER BY id').all());
});

// ---------- produk ----------
app.get('/api/:slug/produk', requireLogin, (req, res) => {
  const k = kategoriBySlug(req.params.slug);
  if (!k) return res.status(404).json({ error: 'Kategori tidak ditemukan' });
  const q = `%${req.query.q || ''}%`;
  res.json(db.prepare(`SELECT * FROM produk WHERE kategori_id = ?
    AND (nama LIKE ? OR kode LIKE ? OR tipe LIKE ? OR merk LIKE ?) ORDER BY nama`).all(k.id, q, q, q, q));
});

function produkFields(b) {
  return [str(b.kode), str(b.nama), str(b.merk), str(b.tipe), str(b.spesifikasi), int(b.harga), int(b.stok), str(b.satuan) || 'unit'];
}

app.post('/api/:slug/produk', requireLogin, (req, res) => {
  const k = kategoriBySlug(req.params.slug);
  if (!k) return res.status(404).json({ error: 'Kategori tidak ditemukan' });
  const f = produkFields(req.body || {});
  if (!f[0] || !f[1]) return res.status(400).json({ error: 'Kode dan nama wajib diisi' });
  try {
    const r = db.prepare(`INSERT INTO produk (kategori_id,kode,nama,merk,tipe,spesifikasi,harga,stok,satuan)
      VALUES (?,?,?,?,?,?,?,?,?)`).run(k.id, ...f);
    log(req.session.user.id, `Menambah produk ${f[1]} (${k.nama})`);
    res.status(201).json({ id: Number(r.lastInsertRowid) });
  } catch (e) {
    res.status(400).json({ error: e.message.includes('UNIQUE') ? 'Kode produk sudah dipakai' : e.message });
  }
});

app.put('/api/:slug/produk/:id', requireLogin, (req, res) => {
  const k = kategoriBySlug(req.params.slug);
  if (!k) return res.status(404).json({ error: 'Kategori tidak ditemukan' });
  const f = produkFields(req.body || {});
  if (!f[0] || !f[1]) return res.status(400).json({ error: 'Kode dan nama wajib diisi' });
  try {
    const r = db.prepare(`UPDATE produk SET kode=?,nama=?,merk=?,tipe=?,spesifikasi=?,harga=?,stok=?,satuan=?,
      updated_at=datetime('now','localtime') WHERE id=? AND kategori_id=?`).run(...f, int(req.params.id), k.id);
    if (!r.changes) return res.status(404).json({ error: 'Produk tidak ditemukan' });
    log(req.session.user.id, `Mengubah produk ${f[1]} (${k.nama})`);
    res.json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: e.message.includes('UNIQUE') ? 'Kode produk sudah dipakai' : e.message });
  }
});

app.delete('/api/:slug/produk/:id', requireLogin, (req, res) => {
  const k = kategoriBySlug(req.params.slug);
  if (!k) return res.status(404).json({ error: 'Kategori tidak ditemukan' });
  const row = db.prepare('SELECT nama FROM produk WHERE id=? AND kategori_id=?').get(int(req.params.id), k.id);
  if (!row) return res.status(404).json({ error: 'Produk tidak ditemukan' });
  db.prepare('DELETE FROM produk WHERE id=?').run(int(req.params.id));
  log(req.session.user.id, `Menghapus produk ${row.nama} (${k.nama})`);
  res.json({ ok: true });
});

// ---------- proyek ----------
const STATUS = ['Perencanaan', 'Berjalan', 'Selesai', 'Ditunda'];

app.get('/api/:slug/proyek', requireLogin, (req, res) => {
  const k = kategoriBySlug(req.params.slug);
  if (!k) return res.status(404).json({ error: 'Kategori tidak ditemukan' });
  const q = `%${req.query.q || ''}%`;
  res.json(db.prepare(`SELECT * FROM proyek WHERE kategori_id = ?
    AND (nama LIKE ? OR klien LIKE ? OR lokasi LIKE ?) ORDER BY tanggal_mulai DESC`).all(k.id, q, q, q));
});

function proyekFields(b) {
  const status = STATUS.includes(b.status) ? b.status : 'Perencanaan';
  const progres = Math.min(100, Math.max(0, int(b.progres)));
  return [str(b.nama), str(b.klien), str(b.lokasi), str(b.tanggal_mulai), str(b.tanggal_selesai), int(b.nilai), progres, status, str(b.catatan)];
}

app.post('/api/:slug/proyek', requireLogin, (req, res) => {
  const k = kategoriBySlug(req.params.slug);
  if (!k) return res.status(404).json({ error: 'Kategori tidak ditemukan' });
  const f = proyekFields(req.body || {});
  if (!f[0]) return res.status(400).json({ error: 'Nama proyek wajib diisi' });
  const r = db.prepare(`INSERT INTO proyek (kategori_id,nama,klien,lokasi,tanggal_mulai,tanggal_selesai,nilai,progres,status,catatan,created_by)
    VALUES (?,?,?,?,?,?,?,?,?,?,?)`).run(k.id, ...f, req.session.user.id);
  log(req.session.user.id, `Menambah proyek ${f[0]} (${k.nama})`);
  res.status(201).json({ id: Number(r.lastInsertRowid) });
});

app.put('/api/:slug/proyek/:id', requireLogin, (req, res) => {
  const k = kategoriBySlug(req.params.slug);
  if (!k) return res.status(404).json({ error: 'Kategori tidak ditemukan' });
  const f = proyekFields(req.body || {});
  if (!f[0]) return res.status(400).json({ error: 'Nama proyek wajib diisi' });
  const r = db.prepare(`UPDATE proyek SET nama=?,klien=?,lokasi=?,tanggal_mulai=?,tanggal_selesai=?,nilai=?,progres=?,status=?,catatan=?,
    updated_at=datetime('now','localtime') WHERE id=? AND kategori_id=?`).run(...f, int(req.params.id), k.id);
  if (!r.changes) return res.status(404).json({ error: 'Proyek tidak ditemukan' });
  log(req.session.user.id, `Mengubah proyek ${f[0]} (${k.nama})`);
  res.json({ ok: true });
});

app.delete('/api/:slug/proyek/:id', requireLogin, (req, res) => {
  const k = kategoriBySlug(req.params.slug);
  if (!k) return res.status(404).json({ error: 'Kategori tidak ditemukan' });
  const row = db.prepare('SELECT nama FROM proyek WHERE id=? AND kategori_id=?').get(int(req.params.id), k.id);
  if (!row) return res.status(404).json({ error: 'Proyek tidak ditemukan' });
  db.prepare('DELETE FROM proyek WHERE id=?').run(int(req.params.id));
  log(req.session.user.id, `Menghapus proyek ${row.nama} (${k.nama})`);
  res.json({ ok: true });
});

// ---------- manajemen pengguna (admin) ----------
app.get('/api/users', requireLogin, requireAdmin, (req, res) => {
  res.json(db.prepare('SELECT id,nama,email,role,created_at FROM users ORDER BY id').all());
});

app.post('/api/users', requireLogin, requireAdmin, (req, res) => {
  const { nama, email, password, role } = req.body || {};
  if (!str(nama) || !str(email) || !password || String(password).length < 6) {
    return res.status(400).json({ error: 'Nama, email, dan password (min. 6 karakter) wajib diisi' });
  }
  try {
    db.prepare('INSERT INTO users (nama,email,password_hash,role) VALUES (?,?,?,?)')
      .run(str(nama), str(email).toLowerCase(), bcrypt.hashSync(String(password), 10), role === 'admin' ? 'admin' : 'staff');
    log(req.session.user.id, `Menambah pengguna ${str(email)}`);
    res.status(201).json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: e.message.includes('UNIQUE') ? 'Email sudah terdaftar' : e.message });
  }
});

app.delete('/api/users/:id', requireLogin, requireAdmin, (req, res) => {
  const id = int(req.params.id);
  if (id === req.session.user.id) return res.status(400).json({ error: 'Tidak bisa menghapus akun sendiri' });
  const r = db.prepare('DELETE FROM users WHERE id=?').run(id);
  if (!r.changes) return res.status(404).json({ error: 'Pengguna tidak ditemukan' });
  log(req.session.user.id, `Menghapus pengguna #${id}`);
  res.json({ ok: true });
});

// ---------- halaman ----------
app.use(express.static(path.join(__dirname, 'public'), { index: false }));
app.get('/', (req, res) => res.redirect(req.session.user ? '/app' : '/login'));
app.get('/login', (req, res) => {
  if (req.session.user) return res.redirect('/app');
  res.sendFile(path.join(__dirname, 'public', 'login.html'));
});
app.get('/app', (req, res) => {
  if (!req.session.user) return res.redirect('/login');
  res.sendFile(path.join(__dirname, 'public', 'app.html'));
});

app.listen(PORT, () => console.log(`Workspace berjalan di http://localhost:${PORT}`));
