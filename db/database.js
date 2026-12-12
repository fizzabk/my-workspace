// Koneksi database SQLite (pakai modul bawaan Node.js >= 22.13: node:sqlite)
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const bcrypt = require('bcryptjs');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'workspace.db');
const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA foreign_keys = ON;');
db.exec(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));

function seed() {
  const ada = db.prepare('SELECT COUNT(*) AS n FROM kategori').get().n;
  if (ada > 0) return;

  const kat = db.prepare('INSERT INTO kategori (slug, nama, deskripsi) VALUES (?,?,?)');
  const radio = kat.run('radio', 'Radio Komunikasi Hytera', 'Handy talky, radio rig, repeater DMR/PoC dan aksesoris Hytera').lastInsertRowid;
  const fiber = kat.run('fiber', 'Fiber Optic', 'Kabel FO, ODP/ODC, splicer, OTDR dan instalasi jaringan serat optik').lastInsertRowid;
  const tower = kat.run('tower', 'Tower Telekomunikasi', 'Tower SST, monopole, guyed mast, grounding dan maintenance site').lastInsertRowid;

  const p = db.prepare(`INSERT INTO produk (kategori_id,kode,nama,merk,tipe,spesifikasi,harga,stok,satuan)
                        VALUES (?,?,?,?,?,?,?,?,?)`);
  [
    [radio, 'HYT-HP780', 'Handy Talky HP780', 'Hytera', 'Portable DMR', 'UHF 400-527 MHz, 5W, IP68, GPS, Bluetooth', 9500000, 25, 'unit'],
    [radio, 'HYT-HP680', 'Handy Talky HP680', 'Hytera', 'Portable DMR', 'VHF 136-174 MHz, 5W, IP68', 7800000, 30, 'unit'],
    [radio, 'HYT-MD788', 'Radio Rig MD788', 'Hytera', 'Mobile DMR', 'UHF 25-45W, layar LCD, GPS', 11500000, 12, 'unit'],
    [radio, 'HYT-HR1068', 'Repeater HR1068', 'Hytera', 'Repeater DMR', 'UHF/VHF 50W, dual slot, IP connect', 48000000, 4, 'unit'],
    [radio, 'HYT-PNC380', 'Radio PoC PNC380', 'Hytera', 'PoC (4G LTE)', 'Push-to-talk over cellular, Android', 4200000, 40, 'unit'],
    [fiber, 'FO-ADSS-24', 'Kabel FO ADSS 24 Core', 'Fiberhome', 'Single Mode G.652D', 'Span 100m, aerial', 9500, 12000, 'meter'],
    [fiber, 'FO-DROP-1C', 'Kabel Drop Core 1 Core', 'Generic', 'FTTH Drop', 'G.657A, 1 core, steel wire', 1200, 30000, 'meter'],
    [fiber, 'FO-ODP-16', 'ODP Pole 16 Port', 'Generic', 'ODP', 'Splitter 1:16 SC/UPC, IP65', 650000, 80, 'unit'],
    [fiber, 'FO-SPL-FSM', 'Fusion Splicer', 'Fujikura', '70S+', 'Core alignment, splice 7 detik', 98000000, 2, 'unit'],
    [fiber, 'FO-OTDR', 'OTDR', 'EXFO', 'MAX-715B', '1310/1550 nm, dynamic range 32/30 dB', 85000000, 1, 'unit'],
    [tower, 'TW-SST-42', 'Tower SST 4 Kaki 42 m', 'Lokal', 'Self Supporting Tower', 'Galvanis hot-dip, beban antena 12 m2', 650000000, 1, 'set'],
    [tower, 'TW-MONO-30', 'Monopole 30 m', 'Lokal', 'Monopole', 'Tapered pole, 3 platform', 420000000, 1, 'set'],
    [tower, 'TW-GUY-20', 'Guyed Mast Triangle 20 m', 'Lokal', 'Guyed Mast', 'Sectional 3 m, 3 level guy wire', 45000000, 3, 'set'],
    [tower, 'TW-GND-KIT', 'Grounding Kit', 'Lokal', 'Grounding', 'Arde < 1 Ohm, busbar tembaga', 7500000, 10, 'set'],
    [tower, 'TW-OBL-LED', 'Lampu Obstruction LED', 'Lokal', 'Aviation Light', 'Low intensity, merah, 48V DC', 3500000, 20, 'unit'],
  ].forEach((r) => p.run(...r));

  const pr = db.prepare(`INSERT INTO proyek (kategori_id,nama,klien,lokasi,tanggal_mulai,tanggal_selesai,nilai,progres,status,catatan)
                         VALUES (?,?,?,?,?,?,?,?,?,?)`);
  [
    [radio, 'Sistem Radio DMR Tambang', 'PT Contoh Mining', 'Kalimantan Timur', '2026-09-01', '2026-12-30', 1250000000, 65, 'Berjalan', '3 repeater + 120 HT'],
    [radio, 'Pengadaan HT Keamanan Kawasan', 'Kawasan Industri Contoh', 'Cikarang', '2026-11-01', '2026-12-15', 240000000, 100, 'Selesai', ''],
    [fiber, 'Backbone FO 18 km', 'ISP Contoh', 'Bogor', '2026-10-10', '2027-01-20', 780000000, 40, 'Berjalan', 'ADSS 48 core'],
    [fiber, 'FTTH Perumahan 500 HP', 'ISP Contoh', 'Depok', '2027-01-05', '2027-03-01', 350000000, 0, 'Perencanaan', ''],
    [tower, 'Pembangunan SST 42 m', 'Operator Contoh', 'Sukabumi', '2026-08-01', '2026-12-31', 900000000, 85, 'Berjalan', 'Tahap erection'],
    [tower, 'Maintenance Grounding 10 Site', 'Operator Contoh', 'Jawa Barat', '2026-12-01', '2027-01-15', 120000000, 10, 'Ditunda', 'Menunggu izin akses'],
  ].forEach((r) => pr.run(...r));
}

function ensureAdmin() {
  const n = db.prepare('SELECT COUNT(*) AS n FROM users').get().n;
  if (n > 0) return;
  const email = process.env.ADMIN_EMAIL || 'admin@workspace.local';
  const pass = process.env.ADMIN_PASSWORD || 'admin123';
  db.prepare('INSERT INTO users (nama,email,password_hash,role) VALUES (?,?,?,?)')
    .run('Administrator', email, bcrypt.hashSync(pass, 10), 'admin');
  console.log(`[db] Akun admin dibuat: ${email} / ${pass}  (segera ganti password!)`);
}

seed();
ensureAdmin();

module.exports = db;
