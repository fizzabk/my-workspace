// ================= TelcoWorkspace frontend =================
const $ = (s, el = document) => el.querySelector(s);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rupiah = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID');
const angka = (n) => Number(n || 0).toLocaleString('id-ID');

const MODUL = {
  radio: { judul: 'Radio Komunikasi Hytera', warna: 'radio', ikon: '📻' },
  fiber: { judul: 'Fiber Optic', warna: 'fiber', ikon: '🔆' },
  tower: { judul: 'Tower Telekomunikasi', warna: 'tower', ikon: '🗼' },
};
const STATUS = ['Perencanaan', 'Berjalan', 'Selesai', 'Ditunda'];
let ME = null;

async function api(url, opts = {}) {
  const r = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...opts,
    body: opts.body ? JSON.stringify(opts.body) : undefined });
  if (r.status === 401) { location.href = '/login'; throw new Error('401'); }
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || 'Terjadi kesalahan');
  return data;
}

function toast(msg, err = false) {
  const t = $('#toast');
  t.textContent = msg;
  t.className = 'show' + (err ? ' err' : '');
  clearTimeout(t._h);
  t._h = setTimeout(() => (t.className = ''), 2500);
}

// ---------- modal form generik ----------
function openForm(title, fields, values, onSubmit) {
  $('#modalTitle').textContent = title;
  $('#modalErr').textContent = '';
  $('#modalBody').innerHTML = fields.map((f) => {
    const v = values?.[f.name] ?? f.default ?? '';
    const cls = f.wide ? ' class="wide"' : '';
    if (f.type === 'select') {
      return `<label${cls}>${f.label}<select name="${f.name}">${f.options.map((o) =>
        `<option ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></label>`;
    }
    if (f.type === 'textarea') return `<label${cls}>${f.label}<textarea name="${f.name}" rows="3">${esc(v)}</textarea></label>`;
    return `<label${cls}>${f.label}<input name="${f.name}" type="${f.type || 'text'}" value="${esc(v)}"
      ${f.required ? 'required' : ''} ${f.min != null ? `min="${f.min}"` : ''} ${f.max != null ? `max="${f.max}"` : ''}></label>`;
  }).join('');
  const dlg = $('#modal');
  const form = $('#modalForm');
  form.onsubmit = async (e) => {
    e.preventDefault();
    try {
      await onSubmit(Object.fromEntries(new FormData(form)));
      dlg.close();
    } catch (err) { $('#modalErr').textContent = err.message; }
  };
  $('#modalCancel').onclick = () => dlg.close();
  dlg.showModal();
}

// ---------- halaman ----------
async function viewDashboard() {
  const d = await api('/api/dashboard');
  const tot = d.perKategori.reduce((a, k) => ({
    produk: a.produk + k.jml_produk, proyek: a.proyek + k.jml_proyek,
    jalan: a.jalan + k.proyek_berjalan, nilai: a.nilai + k.nilai_proyek }), { produk: 0, proyek: 0, jalan: 0, nilai: 0 });
  return `
    <div class="stats">
      <div class="stat"><span>Total Produk</span><b>${angka(tot.produk)}</b></div>
      <div class="stat"><span>Total Proyek</span><b>${angka(tot.proyek)}</b></div>
      <div class="stat"><span>Proyek Berjalan</span><b>${angka(tot.jalan)}</b></div>
      <div class="stat"><span>Nilai Kontrak</span><b>${rupiah(tot.nilai)}</b></div>
    </div>
    <h2 class="section-title">Menu Layanan</h2>
    <div class="cards">
      ${d.perKategori.map((k) => `
        <a class="card ${MODUL[k.slug].warna}" href="#/${k.slug}">
          <div class="card-ico">${MODUL[k.slug].ikon}</div>
          <h3>${esc(k.nama)}</h3>
          <p>${esc(k.deskripsi)}</p>
          <div class="card-meta">
            <div><span>Produk</span><b>${k.jml_produk}</b></div>
            <div><span>Proyek</span><b>${k.jml_proyek}</b></div>
            <div><span>Nilai stok</span><b>${rupiah(k.nilai_stok)}</b></div>
          </div>
        </a>`).join('')}
    </div>
    <h2 class="section-title">Aktivitas Terakhir</h2>
    <div class="panel">
      ${d.aktivitas.length ? `<ul class="activity">${d.aktivitas.map((a) =>
        `<li><b>${esc(a.nama || '—')}</b> ${esc(a.aksi)} <span class="muted">${esc(a.created_at)}</span></li>`).join('')}</ul>`
        : '<p class="muted">Belum ada aktivitas.</p>'}
    </div>`;
}

const PRODUK_FIELDS = [
  { name: 'kode', label: 'Kode', required: true },
  { name: 'nama', label: 'Nama Produk', required: true },
  { name: 'merk', label: 'Merk' },
  { name: 'tipe', label: 'Tipe' },
  { name: 'harga', label: 'Harga (Rp)', type: 'number', min: 0, default: 0 },
  { name: 'stok', label: 'Stok', type: 'number', min: 0, default: 0 },
  { name: 'satuan', label: 'Satuan', default: 'unit' },
  { name: 'spesifikasi', label: 'Spesifikasi', type: 'textarea', wide: true },
];
const PROYEK_FIELDS = [
  { name: 'nama', label: 'Nama Proyek', required: true, wide: true },
  { name: 'klien', label: 'Klien' },
  { name: 'lokasi', label: 'Lokasi' },
  { name: 'tanggal_mulai', label: 'Tanggal Mulai', type: 'date' },
  { name: 'tanggal_selesai', label: 'Tanggal Selesai', type: 'date' },
  { name: 'nilai', label: 'Nilai Kontrak (Rp)', type: 'number', min: 0, default: 0 },
  { name: 'progres', label: 'Progres (%)', type: 'number', min: 0, max: 100, default: 0 },
  { name: 'status', label: 'Status', type: 'select', options: STATUS },
  { name: 'catatan', label: 'Catatan', type: 'textarea', wide: true },
];

const modulState = { tab: 'produk', q: '' };

async function viewModul(slug) {
  const m = MODUL[slug];
  const tab = modulState.tab;
  const rows = await api(`/api/${slug}/${tab}?q=${encodeURIComponent(modulState.q)}`);
  const tabel = tab === 'produk'
    ? `<table><thead><tr><th>Kode</th><th>Nama</th><th>Merk / Tipe</th><th>Spesifikasi</th><th class="r">Harga</th><th class="r">Stok</th><th></th></tr></thead>
       <tbody>${rows.map((r) => `<tr>
         <td><code>${esc(r.kode)}</code></td><td><b>${esc(r.nama)}</b></td>
         <td>${esc(r.merk)}<div class="muted">${esc(r.tipe)}</div></td>
         <td class="spec">${esc(r.spesifikasi)}</td>
         <td class="r">${rupiah(r.harga)}</td>
         <td class="r"><span class="badge ${r.stok <= 2 ? 'warn' : ''}">${angka(r.stok)} ${esc(r.satuan)}</span></td>
         <td class="act"><button class="btn sm" data-edit="${r.id}">Ubah</button><button class="btn sm danger" data-del="${r.id}">Hapus</button></td>
       </tr>`).join('')}</tbody></table>`
    : `<table><thead><tr><th>Proyek</th><th>Klien / Lokasi</th><th>Periode</th><th class="r">Nilai</th><th>Progres</th><th>Status</th><th></th></tr></thead>
       <tbody>${rows.map((r) => `<tr>
         <td><b>${esc(r.nama)}</b><div class="muted">${esc(r.catatan)}</div></td>
         <td>${esc(r.klien)}<div class="muted">${esc(r.lokasi)}</div></td>
         <td>${esc(r.tanggal_mulai || '-')}<div class="muted">s/d ${esc(r.tanggal_selesai || '-')}</div></td>
         <td class="r">${rupiah(r.nilai)}</td>
         <td><div class="progress"><i style="width:${r.progres}%"></i></div><small>${r.progres}%</small></td>
         <td><span class="status s-${esc(r.status)}">${esc(r.status)}</span></td>
         <td class="act"><button class="btn sm" data-edit="${r.id}">Ubah</button><button class="btn sm danger" data-del="${r.id}">Hapus</button></td>
       </tr>`).join('')}</tbody></table>`;

  setTimeout(() => bindModul(slug, rows), 0);
  return `
    <div class="modul-head ${m.warna}">
      <div class="card-ico">${m.ikon}</div>
      <div><h2>${m.judul}</h2><p class="muted">Kelola produk/inventaris dan proyek untuk layanan ${m.judul}.</p></div>
    </div>
    <div class="toolbar">
      <div class="tabs">
        <button class="tab ${tab === 'produk' ? 'on' : ''}" data-tab="produk">Produk & Inventaris</button>
        <button class="tab ${tab === 'proyek' ? 'on' : ''}" data-tab="proyek">Proyek</button>
      </div>
      <input class="search" id="q" placeholder="Cari…" value="${esc(modulState.q)}">
      <button class="btn primary" id="addBtn">+ Tambah ${tab === 'produk' ? 'Produk' : 'Proyek'}</button>
    </div>
    <div class="panel table-wrap">${rows.length ? tabel : '<p class="muted pad">Data tidak ditemukan.</p>'}</div>`;
}

function bindModul(slug, rows) {
  const tab = modulState.tab;
  const fields = tab === 'produk' ? PRODUK_FIELDS : PROYEK_FIELDS;
  const label = tab === 'produk' ? 'Produk' : 'Proyek';
  document.querySelectorAll('[data-tab]').forEach((b) => (b.onclick = () => {
    modulState.tab = b.dataset.tab; modulState.q = ''; render();
  }));
  const q = $('#q');
  q.oninput = () => { clearTimeout(q._h); q._h = setTimeout(() => { modulState.q = q.value; render(true); }, 300); };
  $('#addBtn').onclick = () => openForm(`Tambah ${label}`, fields, null, async (v) => {
    await api(`/api/${slug}/${tab}`, { method: 'POST', body: v }); toast(`${label} ditambahkan`); render();
  });
  document.querySelectorAll('[data-edit]').forEach((b) => (b.onclick = () => {
    const row = rows.find((r) => r.id == b.dataset.edit);
    openForm(`Ubah ${label}`, fields, row, async (v) => {
      await api(`/api/${slug}/${tab}/${row.id}`, { method: 'PUT', body: v }); toast(`${label} diperbarui`); render();
    });
  }));
  document.querySelectorAll('[data-del]').forEach((b) => (b.onclick = async () => {
    const row = rows.find((r) => r.id == b.dataset.del);
    if (!confirm(`Hapus ${label.toLowerCase()} "${row.nama}"?`)) return;
    try { await api(`/api/${slug}/${tab}/${row.id}`, { method: 'DELETE' }); toast(`${label} dihapus`); render(); }
    catch (e) { toast(e.message, true); }
  }));
}

async function viewUsers() {
  const users = await api('/api/users');
  setTimeout(() => {
    $('#addUser').onclick = () => openForm('Tambah Pengguna', [
      { name: 'nama', label: 'Nama', required: true },
      { name: 'email', label: 'Email', type: 'email', required: true },
      { name: 'password', label: 'Password', type: 'password', required: true },
      { name: 'role', label: 'Role', type: 'select', options: ['staff', 'admin'] },
    ], null, async (v) => { await api('/api/users', { method: 'POST', body: v }); toast('Pengguna ditambahkan'); render(); });
    document.querySelectorAll('[data-deluser]').forEach((b) => (b.onclick = async () => {
      if (!confirm('Hapus pengguna ini?')) return;
      try { await api(`/api/users/${b.dataset.deluser}`, { method: 'DELETE' }); toast('Pengguna dihapus'); render(); }
      catch (e) { toast(e.message, true); }
    }));
  }, 0);
  return `
    <div class="toolbar"><div></div><button class="btn primary" id="addUser">+ Tambah Pengguna</button></div>
    <div class="panel table-wrap"><table>
      <thead><tr><th>Nama</th><th>Email</th><th>Role</th><th>Dibuat</th><th></th></tr></thead>
      <tbody>${users.map((u) => `<tr><td><b>${esc(u.nama)}</b></td><td>${esc(u.email)}</td>
        <td><span class="badge">${esc(u.role)}</span></td><td class="muted">${esc(u.created_at)}</td>
        <td class="act">${u.id === ME.id ? '' : `<button class="btn sm danger" data-deluser="${u.id}">Hapus</button>`}</td></tr>`).join('')}
      </tbody></table></div>`;
}

async function viewProfil() {
  setTimeout(() => {
    $('#pwForm').onsubmit = async (e) => {
      e.preventDefault();
      try {
        await api('/api/me/password', { method: 'POST', body: Object.fromEntries(new FormData(e.target)) });
        e.target.reset(); toast('Password berhasil diganti');
      } catch (err) { toast(err.message, true); }
    };
  }, 0);
  return `
    <div class="panel pad narrow">
      <h3>${esc(ME.nama)}</h3>
      <p class="muted">${esc(ME.email)} · ${esc(ME.role)}</p>
      <form id="pwForm" class="form-grid one">
        <label>Password lama<input type="password" name="lama" required></label>
        <label>Password baru<input type="password" name="baru" required minlength="6"></label>
        <button class="btn primary">Ganti Password</button>
      </form>
    </div>`;
}

// ---------- router ----------
const TITLES = { dashboard: 'Dashboard', users: 'Manajemen Pengguna', profil: 'Profil' };
let lastRoute = null;

async function render(keepFocus = false) {
  const route = (location.hash.replace('#/', '') || 'dashboard');
  if (route !== lastRoute) { modulState.tab = 'produk'; modulState.q = ''; lastRoute = route; }
  document.querySelectorAll('nav a').forEach((a) => a.classList.toggle('active', a.dataset.route === route));
  $('#pageTitle').textContent = MODUL[route]?.judul || TITLES[route] || 'Dashboard';
  $('#sidebar').classList.remove('open');
  let html;
  try {
    if (MODUL[route]) html = await viewModul(route);
    else if (route === 'users' && ME.role === 'admin') html = await viewUsers();
    else if (route === 'profil') html = await viewProfil();
    else html = await viewDashboard();
  } catch (e) { html = `<div class="panel pad error">${esc(e.message)}</div>`; }
  $('#view').innerHTML = html;
  if (keepFocus && $('#q')) { const q = $('#q'); q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
}

(async function init() {
  ME = (await api('/api/me')).user;
  $('#userBox').innerHTML = `<b>${esc(ME.nama)}</b><div class="muted">${esc(ME.email)}</div>`;
  $('#navUsers').hidden = ME.role !== 'admin';
  $('#logoutBtn').onclick = async () => { await api('/api/logout', { method: 'POST' }); location.href = '/login'; };
  $('#menuBtn').onclick = () => $('#sidebar').classList.toggle('open');
  window.addEventListener('hashchange', () => render());
  render();
})();
