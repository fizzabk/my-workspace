-- =========================================================
--  Skema Database Workspace Telekomunikasi (SQLite)
--  Modul: Radio Komunikasi Hytera, Fiber Optic, Tower Telekomunikasi
-- =========================================================
PRAGMA foreign_keys = ON;

-- Pengguna & login
CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  nama          TEXT    NOT NULL,
  email         TEXT    NOT NULL UNIQUE,
  password_hash TEXT    NOT NULL,
  role          TEXT    NOT NULL DEFAULT 'staff' CHECK (role IN ('admin','staff')),
  created_at    TEXT    NOT NULL DEFAULT (datetime('now','localtime'))
);

-- Kategori / menu utama
CREATE TABLE IF NOT EXISTS kategori (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  slug      TEXT NOT NULL UNIQUE,      -- radio | fiber | tower
  nama      TEXT NOT NULL,
  deskripsi TEXT
);

-- Produk / inventaris per kategori
CREATE TABLE IF NOT EXISTS produk (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  kategori_id  INTEGER NOT NULL REFERENCES kategori(id) ON DELETE CASCADE,
  kode         TEXT    NOT NULL UNIQUE,
  nama         TEXT    NOT NULL,
  merk         TEXT,
  tipe         TEXT,
  spesifikasi  TEXT,
  harga        INTEGER NOT NULL DEFAULT 0,   -- Rupiah
  stok         INTEGER NOT NULL DEFAULT 0,
  satuan       TEXT    NOT NULL DEFAULT 'unit',
  created_at   TEXT    NOT NULL DEFAULT (datetime('now','localtime')),
  updated_at   TEXT    NOT NULL DEFAULT (datetime('now','localtime'))
);

-- Proyek / pekerjaan lapangan per kategori
CREATE TABLE IF NOT EXISTS proyek (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  kategori_id  INTEGER NOT NULL REFERENCES kategori(id) ON DELETE CASCADE,
  nama         TEXT    NOT NULL,
  klien        TEXT,
  lokasi       TEXT,
  tanggal_mulai TEXT,
  tanggal_selesai TEXT,
  nilai        INTEGER NOT NULL DEFAULT 0,   -- Rupiah
  progres      INTEGER NOT NULL DEFAULT 0 CHECK (progres BETWEEN 0 AND 100),
  status       TEXT    NOT NULL DEFAULT 'Perencanaan'
               CHECK (status IN ('Perencanaan','Berjalan','Selesai','Ditunda')),
  catatan      TEXT,
  created_by   INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at   TEXT    NOT NULL DEFAULT (datetime('now','localtime')),
  updated_at   TEXT    NOT NULL DEFAULT (datetime('now','localtime'))
);

-- Log aktivitas
CREATE TABLE IF NOT EXISTS aktivitas (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id    INTEGER REFERENCES users(id) ON DELETE SET NULL,
  aksi       TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now','localtime'))
);

CREATE INDEX IF NOT EXISTS idx_produk_kategori ON produk(kategori_id);
CREATE INDEX IF NOT EXISTS idx_proyek_kategori ON proyek(kategori_id);
