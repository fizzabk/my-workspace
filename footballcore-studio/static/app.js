/* Football Core Studio - frontend */
const $ = (s) => document.querySelector(s);
const el = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") e.className = v;
    else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (v !== undefined && v !== null && v !== false) e.setAttribute(k, v === true ? "" : v);
  }
  for (const k of kids.flat()) if (k != null) e.append(k.nodeType ? k : document.createTextNode(k));
  return e;
};
const api = async (url, opts = {}) => {
  const r = await fetch(url, opts);
  if (!r.ok) throw new Error(await r.text());
  return r.json();
};
const toast = (msg) => { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2200); };
const getP = (o, p) => p.split(".").reduce((a, k) => (a == null ? a : a[k]), o);
const setP = (o, p, v) => { const ks = p.split("."); let a = o; ks.slice(0, -1).forEach((k) => (a = a[k] ??= {})); a[ks.at(-1)] = v; };
const clone = (o) => JSON.parse(JSON.stringify(o));
const fmt = (s) => (s || 0).toFixed(1) + "s";

const BUILTIN_FONTS = ["Silkscreen", "Press Start 2P", "Anton", "Bebas Neue", "Arial", "Arial Black", "Impact", "Verdana", "Georgia", "Courier New", "Trebuchet MS", "sans-serif", "monospace"];

let S = { templates: [], sounds: [], music: [], fonts: [], images: [], clips: [], outputs: [] };
let tpl = null;          // template yang sedang diedit
let dirty = false;
let project = JSON.parse(localStorage.getItem("fcs_project") || "{}");
project.items ??= [];    // [{id,start,end,caption,mute,volume,speed,sfx,gap,card_after}]
const saveProject = () => localStorage.setItem("fcs_project", JSON.stringify(project));
const imgCache = {};

/* ------------------------------------------------------------ data */
async function refresh() {
  S = await api("/api/state");
  // font user
  for (const f of S.fonts) {
    const fam = fontFamilyOf(f);
    if (![...document.fonts].some((x) => x.family === fam)) {
      try { const ff = new FontFace(fam, `url(/media/fonts/${encodeURIComponent(f)})`); await ff.load(); document.fonts.add(ff); } catch (e) { console.warn(e); }
    }
  }
  // sinkronkan item proyek dengan klip di server
  const ids = new Set(S.clips.map((c) => c.id));
  project.items = project.items.filter((it) => ids.has(it.id));
  for (const c of S.clips) if (!project.items.some((it) => it.id === c.id)) project.items.push(newItem(c));
  saveProject();
  if (!S.templates.length) { await api("/api/reset-templates", { method: "POST" }); return refresh(); }
  const keep = tpl && S.templates.find((t) => t.id === tpl.id);
  if (!tpl || (!dirty && keep)) tpl = clone(keep || S.templates.find((t) => t.id === project.template) || S.templates[0]);
  renderAll();
}
const fontFamilyOf = (file) => file.replace(/\.[^.]+$/, "");
const allFonts = () => [...BUILTIN_FONTS, ...S.fonts.map(fontFamilyOf)];
const clipMeta = (id) => S.clips.find((c) => c.id === id);
const newItem = (c) => ({ id: c.id, start: 0, end: +c.duration.toFixed(2), caption: "", mute: false, volume: 1, speed: 1, sfx: "default", gap: "", card_after: true });

/* ------------------------------------------------------------ template form */
const FORM = [
  ["Kartu jeda (layar di antara video)"],
  ["card.enabled", "Aktifkan kartu jeda", "check"],
  ["card.duration", "Durasi jeda (detik)", "num", { step: 0.05, min: 0.1 }],
  ["card.text", "Teks kartu", "textarea"],
  ["card.font", "Font", "font"],
  ["card.weight", "Tebal", "select", ["300", "400", "700", "900"]],
  ["card.size", "Ukuran teks", "range", { min: 10, max: 300, step: 1 }],
  ["card.letter_spacing", "Jarak huruf", "range", { min: 0, max: 40, step: 1 }],
  ["card.y", "Posisi vertikal %", "range", { min: 0, max: 100, step: 1 }],
  ["card.color", "Warna teks", "color"],
  ["card.stroke", "Garis tepi (px)", "range", { min: 0, max: 20, step: 1 }],
  ["card.stroke_color", "Warna garis tepi", "color"],
  ["card.glow", "Glow", "range", { min: 0, max: 80, step: 1 }],
  ["card.bg", "Warna latar", "color"],
  ["card.bg_image", "Gambar latar", "image"],
  ["card.at_start", "Kartu juga di awal video", "check"],
  ["card.at_end", "Kartu juga di akhir video", "check"],
  ["Suara jeda"],
  ["sfx.file", "Suara default", "sound"],
  ["sfx.volume", "Volume suara jeda", "range", { min: 0, max: 2, step: 0.05 }],
  ["sfx.offset", "Mulai suara (detik)", "num", { step: 0.05, min: 0 }],
  ["Watermark (di atas klip)"],
  ["watermark.enabled", "Tampilkan watermark", "check"],
  ["watermark.text", "Teks", "text"],
  ["watermark.font", "Font", "font"],
  ["watermark.size", "Ukuran", "range", { min: 10, max: 120, step: 1 }],
  ["watermark.color", "Warna", "color"],
  ["watermark.opacity", "Opasitas", "range", { min: 0, max: 1, step: 0.05 }],
  ["watermark.y", "Posisi vertikal %", "range", { min: 0, max: 100, step: 1 }],
  ["Caption per klip (mis. “THERE IS NO WAY 😭”)"],
  ["caption.style", "Gaya", "select", ["pill", "outline", "yellow", "none"]],
  ["caption.font", "Font", "font"],
  ["caption.weight", "Tebal", "select", ["400", "700", "900"]],
  ["caption.size", "Ukuran", "range", { min: 16, max: 120, step: 1 }],
  ["caption.y", "Posisi vertikal %", "range", { min: 0, max: 100, step: 1 }],
  ["Klip & output"],
  ["fit", "Mode frame", "select", [["crop", "Crop penuh 9:16"], ["blur", "Latar blur"], ["contain", "Bar hitam"]]],
  ["clip_volume", "Volume audio asli klip", "range", { min: 0, max: 2, step: 0.05 }],
  ["width", "Lebar", "num", { step: 2 }],
  ["height", "Tinggi", "num", { step: 2 }],
  ["fps", "FPS", "num", { step: 1 }],
  ["Musik latar (opsional, sepanjang video)"],
  ["music.file", "Musik", "music"],
  ["music.volume", "Volume musik", "range", { min: 0, max: 1.5, step: 0.05 }],
  ["music.fade_out", "Fade out akhir (detik)", "num", { step: 0.5, min: 0 }],
];

function opts(list, cur) {
  return list.map((o) => { const [v, l] = Array.isArray(o) ? o : [o, o]; return el("option", { value: v, selected: String(cur) === String(v) }, l); });
}

function renderForm() {
  const box = $("#tplForm"); box.innerHTML = "";
  $("#tplName").value = tpl.name || "";
  for (const row of FORM) {
    if (row.length === 1) { box.append(el("h3", {}, row[0])); continue; }
    const [path, label, type, o] = row;
    const cur = getP(tpl, path);
    let ctl, valSpan;
    const onChange = (v) => { setP(tpl, path, v); markDirty(); if (valSpan) valSpan.textContent = v; drawPreviews(); };
    switch (type) {
      case "check": ctl = el("input", { type: "checkbox", checked: !!cur, onchange: (e) => onChange(e.target.checked) }); break;
      case "num": ctl = el("input", { type: "number", value: cur ?? 0, step: o.step, min: o.min, oninput: (e) => onChange(parseFloat(e.target.value) || 0) }); break;
      case "range":
        valSpan = el("span", { class: "val" }, String(cur ?? 0));
        ctl = el("input", { type: "range", min: o.min, max: o.max, step: o.step, value: cur ?? 0, oninput: (e) => onChange(parseFloat(e.target.value)) }); break;
      case "color": ctl = el("input", { type: "color", value: cur || "#ffffff", oninput: (e) => onChange(e.target.value) }); break;
      case "text": ctl = el("input", { value: cur ?? "", oninput: (e) => onChange(e.target.value) }); break;
      case "textarea": ctl = el("textarea", { rows: 2, oninput: (e) => onChange(e.target.value) }, cur ?? ""); break;
      case "select": ctl = el("select", { onchange: (e) => onChange(e.target.value) }, opts(o, cur)); break;
      case "font": ctl = el("select", { onchange: (e) => onChange(e.target.value) }, opts(allFonts(), cur)); break;
      case "sound": ctl = el("select", { onchange: (e) => onChange(e.target.value) }, opts([["", "(hening)"], ...S.sounds], cur || "")); break;
      case "music": ctl = el("select", { onchange: (e) => onChange(e.target.value) }, opts([["", "(tanpa musik)"], ...S.music], cur || "")); break;
      case "image": ctl = el("select", { onchange: (e) => onChange(e.target.value) }, opts([["", "(tidak ada)"], ...S.images], cur || "")); break;
    }
    const wide = type === "textarea";
    box.append(el("div", { class: "field" + (wide ? " wide" : "") }, el("label", {}, label), el("div", { class: "ctl" }, ctl, valSpan)));
  }
}

function renderTplSelect() {
  const s = $("#tplSelect"); s.innerHTML = "";
  s.append(...S.templates.map((t) => el("option", { value: t.id, selected: t.id === tpl.id }, t.name)));
  if (!S.templates.some((t) => t.id === tpl.id)) s.append(el("option", { value: tpl.id || "", selected: true }, (tpl.name || "baru") + " (belum disimpan)"));
}
function markDirty(v = true) { dirty = v; $("#dirty").textContent = v ? "● belum disimpan" : ""; }

/* ------------------------------------------------------------ canvas renderers */
async function ensureFont(font, weight, size, text) {
  try { await document.fonts.load(`${weight || 400} ${size}px "${font}"`, text || "A"); } catch (e) {}
}
function loadImg(src) {
  if (imgCache[src]) return imgCache[src];
  return (imgCache[src] = new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; }));
}
function drawLines(ctx, text, cx, cy, size, lh = 1.15) {
  const lines = String(text).split("\n");
  const total = (lines.length - 1) * size * lh;
  lines.forEach((ln, i) => {
    const y = cy - total / 2 + i * size * lh;
    if (ctx._stroke) ctx.strokeText(ln, cx, y);
    ctx.fillText(ln, cx, y);
  });
}
async function renderCard(t) {
  const W = t.width, H = t.height, c = t.card;
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const ctx = cv.getContext("2d");
  ctx.fillStyle = c.bg || "#000"; ctx.fillRect(0, 0, W, H);
  if (c.bg_image) {
    const img = await loadImg(`/media/images/${encodeURIComponent(c.bg_image)}`);
    if (img) { const s = Math.max(W / img.width, H / img.height); ctx.drawImage(img, (W - img.width * s) / 2, (H - img.height * s) / 2, img.width * s, img.height * s); }
  }
  await ensureFont(c.font, c.weight, c.size, c.text);
  ctx.font = `${c.weight || 400} ${c.size}px "${c.font}"`;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  if ("letterSpacing" in ctx) ctx.letterSpacing = `${c.letter_spacing || 0}px`;
  ctx.fillStyle = c.color;
  if (c.glow) { ctx.shadowColor = c.color; ctx.shadowBlur = c.glow; }
  if (c.stroke) { ctx._stroke = true; ctx.lineWidth = c.stroke * 2; ctx.strokeStyle = c.stroke_color; ctx.lineJoin = "round"; }
  drawLines(ctx, c.text || "", W / 2, (H * (c.y ?? 50)) / 100, c.size);
  return cv;
}
async function renderWatermark(t) {
  const W = t.width, H = t.height, w = t.watermark || {};
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  if (!w.enabled || !w.text) return cv;
  const ctx = cv.getContext("2d");
  await ensureFont(w.font, 400, w.size, w.text);
  ctx.globalAlpha = w.opacity ?? 0.85;
  ctx.font = `400 ${w.size}px "${w.font}"`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillStyle = w.color; ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 6;
  drawLines(ctx, w.text, W / 2, (H * w.y) / 100, w.size);
  return cv;
}
async function renderCaption(t, text) {
  const W = t.width, H = t.height, c = t.caption || {};
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  if (!text || c.style === "none") return null;
  const ctx = cv.getContext("2d");
  await ensureFont(c.font, c.weight, c.size, text);
  ctx.font = `${c.weight || 700} ${c.size}px "${c.font}"`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const lines = String(text).split("\n");
  const lh = c.size * 1.25;
  const cy = (H * c.y) / 100;
  if (c.style === "pill") {
    const tw = Math.max(...lines.map((l) => ctx.measureText(l).width));
    const pw = tw + c.size * 1.1, ph = lh * lines.length + c.size * 0.55;
    const r = Math.min(ph / 2, c.size);
    ctx.fillStyle = "rgba(0,0,0,0.92)";
    ctx.beginPath(); ctx.roundRect(W / 2 - pw / 2, cy - ph / 2, pw, ph, r); ctx.fill();
    ctx.fillStyle = "#fff";
  } else {
    ctx.lineWidth = Math.max(4, c.size / 7); ctx.strokeStyle = "#000"; ctx.lineJoin = "round";
    ctx.fillStyle = c.style === "yellow" ? "#ffe100" : "#fff";
  }
  lines.forEach((ln, i) => {
    const y = cy - ((lines.length - 1) * lh) / 2 + i * lh;
    if (c.style !== "pill") ctx.strokeText(ln, W / 2, y);
    ctx.fillText(ln, W / 2, y);
  });
  return cv;
}
function blit(dst, src) {
  const ctx = dst.getContext("2d");
  dst.width = 360; dst.height = 640;
  ctx.clearRect(0, 0, dst.width, dst.height);
  if (src) ctx.drawImage(src, 0, 0, dst.width, dst.height);
}

let selected = null; // id klip untuk preview
let drawTimer;
function drawPreviews() {
  clearTimeout(drawTimer);
  drawTimer = setTimeout(async () => {
    blit($("#cardPreview"), await renderCard(tpl));
    blit($("#pvCard"), await renderCard(tpl));
    await drawOverlay();
  }, 60);
}
async function drawOverlay(item) {
  item ??= project.items.find((i) => i.id === selected) || project.items[0];
  const o = $("#pvOverlay"); o.width = 360; o.height = 640;
  const ctx = o.getContext("2d");
  ctx.drawImage(await renderWatermark(tpl), 0, 0, 360, 640);
  const cap = item && (await renderCaption(tpl, item.caption));
  if (cap) ctx.drawImage(cap, 0, 0, 360, 640);
  const pv = $("#pv");
  pv.style.objectFit = tpl.fit === "crop" ? "cover" : "contain";
}

/* ------------------------------------------------------------ clips UI */
function renderClips() {
  const list = $("#clipList"); list.innerHTML = "";
  let total = 0;
  const gapDur = (it) => (it.gap ? +it.gap : tpl.card.duration);
  project.items.forEach((it, idx) => {
    const m = clipMeta(it.id); if (!m) return;
    const last = idx === project.items.length - 1;
    total += (it.end - it.start) / (it.speed || 1);
    const showGap = tpl.card.enabled && it.card_after && (!last || tpl.card.at_end);
    if (showGap) total += gapDur(it);
    const upd = (k, v) => { it[k] = v; saveProject(); if (["start", "end", "gap", "card_after", "speed"].includes(k)) updateTotal(); if (k === "caption") drawOverlay(it); };
    const vid = el("video", { src: `/media/clips/${m.file}#t=${it.start + 0.1}`, muted: true, preload: "metadata", title: "klik untuk preview",
      onclick: () => selectClip(it) });
    const card = el("div", { class: "clip", draggable: "true", "data-id": it.id },
      el("div", { class: "handle" }, el("b", {}, String(idx + 1)), "⋮⋮",
        el("button", { class: "small", title: "naik", onclick: () => move(idx, -1) }, "↑"),
        el("button", { class: "small", title: "turun", onclick: () => move(idx, 1) }, "↓"),
        el("button", { class: "small danger", title: "hapus", onclick: () => delClip(it.id) }, "✕")),
      vid,
      el("div", { class: "meta" },
        el("div", { class: "title", title: m.name }, m.name),
        el("div", { class: "muted small" }, `${m.width}×${m.height} · ${fmt(m.duration)} · ${m.has_audio ? "ada audio" : "tanpa audio"}`),
        el("div", { class: "grid" },
          "Mulai", el("div", {}, el("input", { type: "number", step: 0.1, min: 0, max: m.duration, value: it.start, oninput: (e) => upd("start", +e.target.value) }),
            el("button", { class: "small", title: "ambil dari posisi preview", onclick: () => grabTime(it, "start") }, "⌖")),
          "Selesai", el("div", {}, el("input", { type: "number", step: 0.1, min: 0, max: m.duration, value: it.end, oninput: (e) => upd("end", +e.target.value) }),
            el("button", { class: "small", title: "ambil dari posisi preview", onclick: () => grabTime(it, "end") }, "⌖")),
          "Caption", el("input", { class: "cap", placeholder: "opsional, mis. THERE IS NO WAY 😭", value: it.caption, oninput: (e) => upd("caption", e.target.value) }),
          "Audio", el("div", {},
            el("label", {}, el("input", { type: "checkbox", checked: it.mute, onchange: (e) => upd("mute", e.target.checked) }), " mute "),
            el("input", { type: "range", min: 0, max: 2, step: 0.05, value: it.volume, style: "width:80px", oninput: (e) => upd("volume", +e.target.value) })),
          "Speed", el("select", { onchange: (e) => upd("speed", +e.target.value) }, opts([0.5, 0.75, 1, 1.25, 1.5, 2], it.speed || 1))),
        el("div", { class: "gapbox" },
          el("label", {}, el("input", { type: "checkbox", checked: it.card_after, onchange: (e) => { upd("card_after", e.target.checked); renderClips(); } }), last ? " Jeda di akhir" : " Jeda setelah klip ini"),
          el("span", { class: "muted" }, "suara:"),
          el("select", { onchange: (e) => upd("sfx", e.target.value) },
            opts([["default", `default (${tpl.sfx.file || "hening"})`], ["none", "(hening)"], ...S.sounds], it.sfx || "default")),
          el("input", { type: "number", step: 0.05, min: 0.1, placeholder: String(tpl.card.duration), value: it.gap, title: "durasi jeda khusus (kosong = default template)", style: "width:62px", oninput: (e) => upd("gap", e.target.value) }),
          el("span", { class: "muted" }, "dtk"),
          el("button", { class: "small", title: "dengar", onclick: () => playSound(it.sfx === "default" ? tpl.sfx.file : it.sfx === "none" ? "" : it.sfx) }, "🔊"),
          last && !tpl.card.at_end ? el("span", { class: "muted small" }, "(aktifkan 'Kartu di akhir' di template)") : null)));
    list.append(card);
  });
  $("#clipCount").textContent = `(${project.items.length})`;
  updateTotal();
  setupDnD();
}
function updateTotal() {
  let t = tpl.card.enabled && tpl.card.at_start ? tpl.card.duration : 0;
  project.items.forEach((it, i) => {
    t += Math.max(0, it.end - it.start) / (it.speed || 1);
    if (tpl.card.enabled && it.card_after && (i < project.items.length - 1 || tpl.card.at_end)) t += it.gap ? +it.gap : tpl.card.duration;
  });
  $("#totalDur").textContent = `Total ±${t.toFixed(1)} detik` + (t > 60 ? " (lebih dari 60 dtk — cek batas Shorts)" : "");
}
function move(i, d) {
  const j = i + d; if (j < 0 || j >= project.items.length) return;
  [project.items[i], project.items[j]] = [project.items[j], project.items[i]];
  saveProject(); renderClips();
}
async function delClip(id) {
  if (!confirm("Hapus klip ini dari proyek (file juga dihapus)?")) return;
  await api(`/api/clips/${id}`, { method: "DELETE" }); await refresh();
}
function setupDnD() {
  let dragId = null;
  document.querySelectorAll(".clip").forEach((c) => {
    c.addEventListener("dragstart", () => { dragId = c.dataset.id; c.classList.add("dragging"); });
    c.addEventListener("dragend", () => c.classList.remove("dragging"));
    c.addEventListener("dragover", (e) => { e.preventDefault(); c.classList.add("dropbefore"); });
    c.addEventListener("dragleave", () => c.classList.remove("dropbefore"));
    c.addEventListener("drop", (e) => {
      e.preventDefault(); c.classList.remove("dropbefore");
      if (!dragId || dragId === c.dataset.id) return;
      const from = project.items.findIndex((x) => x.id === dragId);
      const [it] = project.items.splice(from, 1);
      const to = project.items.findIndex((x) => x.id === c.dataset.id);
      project.items.splice(to, 0, it); saveProject(); renderClips();
    });
  });
}
function selectClip(it) {
  stopSeq();
  selected = it.id; const m = clipMeta(it.id); const pv = $("#pv");
  pv.src = `/media/clips/${m.file}`; pv.muted = false; pv.controls = true;
  pv.onloadedmetadata = () => { pv.currentTime = it.start; };
  $("#pvCard").style.display = "none";
  drawOverlay(it);
}
function grabTime(it, key) {
  const pv = $("#pv");
  if (selected !== it.id) { selectClip(it); toast("Klip dibuka di preview — geser videonya lalu klik ⌖ lagi"); return; }
  it[key] = +pv.currentTime.toFixed(2); saveProject(); renderClips();
}

async function uploadClips(files) {
  const fd = new FormData(); [...files].forEach((f) => fd.append("files", f));
  toast(`Mengupload ${files.length} file…`);
  const added = await api("/api/clips", { method: "POST", body: fd });
  toast(`${added.length} klip ditambahkan`);
  await refresh();
}

/* ------------------------------------------------------------ sound */
let audioEl = new Audio();
function playSound(file, vol = tpl.sfx.volume) {
  audioEl.pause(); if (!file) return toast("(hening)");
  audioEl = new Audio(`/media/sounds/${encodeURIComponent(file)}`); audioEl.volume = Math.min(1, vol ?? 1); audioEl.play();
}

/* ------------------------------------------------------------ sequence preview */
let seqToken = 0;
function stopSeq() { seqToken++; const pv = $("#pv"); pv.pause(); $("#pvCard").style.display = "none"; audioEl.pause(); $("#seqInfo").textContent = ""; }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function playSeq() {
  stopSeq(); const my = ++seqToken; const pv = $("#pv"); pv.controls = false;
  const card = $("#pvCard");
  const showCard = async (it) => {
    card.style.display = "block";
    const f = !it ? tpl.sfx.file : it.sfx === "default" ? tpl.sfx.file : it.sfx === "none" ? "" : it.sfx;
    if (f) playSound(f);
    await sleep(((it && it.gap ? +it.gap : tpl.card.duration) || 1) * 1000);
    card.style.display = "none";
  };
  if (tpl.card.enabled && tpl.card.at_start) await showCard(null);
  for (let i = 0; i < project.items.length; i++) {
    if (my !== seqToken) return;
    const it = project.items[i], m = clipMeta(it.id);
    $("#seqInfo").textContent = `Klip ${i + 1}/${project.items.length}`;
    await drawOverlay(it);
    pv.src = `/media/clips/${m.file}`; pv.muted = it.mute; pv.volume = Math.min(1, (it.volume ?? 1) * (tpl.clip_volume ?? 1));
    pv.playbackRate = it.speed || 1;
    await new Promise((r) => (pv.onloadedmetadata = r));
    pv.currentTime = it.start; await pv.play().catch(() => {});
    await new Promise((r) => { const chk = () => { if (my !== seqToken || pv.currentTime >= it.end - 0.03 || pv.ended) { pv.removeEventListener("timeupdate", chk); r(); } }; pv.addEventListener("timeupdate", chk); pv.addEventListener("ended", r, { once: true }); });
    pv.pause();
    if (my !== seqToken) return;
    const last = i === project.items.length - 1;
    if (tpl.card.enabled && it.card_after && (!last || tpl.card.at_end)) await showCard(it);
  }
  $("#seqInfo").textContent = "Selesai.";
}

/* ------------------------------------------------------------ library */
function renderLibrary() {
  const row = (kind, name, extra) => el("div", { class: "libitem" }, el("span", { title: name }, name), extra,
    el("button", { class: "small danger", onclick: async () => { if (confirm(`Hapus ${name}?`)) { await api(`/api/asset/${kind}/${encodeURIComponent(name)}`, { method: "DELETE" }); refresh(); } } }, "✕"));
  $("#libSounds").replaceChildren(...S.sounds.map((s) => row("sounds", s, el("button", { class: "small", onclick: () => playSound(s, 1) }, "▶"))));
  $("#libMusic").replaceChildren(...S.music.map((s) => row("music", s, el("button", { class: "small", onclick: () => { audioEl.pause(); audioEl = new Audio(`/media/music/${encodeURIComponent(s)}`); audioEl.play(); } }, "▶"))));
  $("#libFonts").replaceChildren(...S.fonts.map((s) => row("fonts", s, el("span", { style: `font-family:"${fontFamilyOf(s)}"` }, "Abc 123"))));
  $("#libImages").replaceChildren(...S.images.map((s) => row("images", s, null)));
  $("#outputs").replaceChildren(...S.outputs.slice(0, 6).map((o) => el("div", { class: "out" },
    el("div", { class: "row gap" }, el("b", {}, o), el("a", { href: `/media/output/${encodeURIComponent(o)}`, download: o }, "⬇ download"),
      el("button", { class: "small danger", onclick: async () => { if (confirm(`Hapus ${o}?`)) { await api(`/api/asset/output/${encodeURIComponent(o)}`, { method: "DELETE" }); refresh(); } } }, "✕")),
    el("video", { src: `/media/output/${encodeURIComponent(o)}`, controls: true, preload: "metadata" }))));
}

/* ------------------------------------------------------------ render */
async function doRender() {
  if (!project.items.length) return toast("Tambahkan klip dulu");
  const btn = $("#renderBtn"); btn.disabled = true; btn.textContent = "⏳ Menyiapkan…";
  try {
    const clips = [];
    for (const it of project.items) {
      const cap = await renderCaption(tpl, it.caption);
      clips.push({ ...it, caption_png: cap ? cap.toDataURL("image/png") : null });
    }
    const payload = {
      template: tpl, clips, output_name: $("#outName").value,
      card_png: (await renderCard(tpl)).toDataURL("image/png"),
      watermark_png: (await renderWatermark(tpl)).toDataURL("image/png"),
    };
    const { job } = await api("/api/render", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    btn.textContent = "⏳ Merender…";
    while (true) {
      await sleep(700);
      const j = await api(`/api/jobs/${job}`);
      $("#bar").style.width = j.progress + "%";
      $("#log").textContent = j.log.join("\n"); $("#log").scrollTop = 1e9;
      if (j.status === "done") { toast("Render selesai!"); break; }
      if (j.status === "error") { toast("Render gagal — lihat log"); break; }
    }
    await refresh();
  } catch (e) { $("#log").textContent = String(e); }
  btn.disabled = false; btn.textContent = "🎬 RENDER VIDEO";
}

/* ------------------------------------------------------------ wiring */
function renderAll() {
  renderTplSelect(); renderForm(); renderClips(); renderLibrary(); drawPreviews();
  const pv = $("#pv");
  if (!pv.src && project.items[0]) { const m = clipMeta(project.items[0].id); selected = m.id; pv.src = `/media/clips/${m.file}`; pv.controls = true; }
}

$("#tplSelect").onchange = (e) => {
  if (dirty && !confirm("Perubahan template belum disimpan. Tetap ganti?")) { renderTplSelect(); return; }
  tpl = clone(S.templates.find((t) => t.id === e.target.value)); project.template = tpl.id; saveProject(); markDirty(false); renderAll();
};
$("#tplName").oninput = (e) => { tpl.name = e.target.value; markDirty(); };
$("#tplNew").onclick = () => { tpl = clone(tpl); delete tpl.id; tpl.name = (tpl.name || "Template") + " (salinan)"; markDirty(); renderAll(); toast("Salinan dibuat — ubah lalu Simpan"); };
$("#tplSave").onclick = async () => {
  const saved = await api("/api/templates", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(tpl) });
  tpl = saved; project.template = saved.id; saveProject(); markDirty(false); toast("Template disimpan"); await refresh();
};
$("#tplDelete").onclick = async () => {
  if (!tpl.id || !confirm(`Hapus template "${tpl.name}"?`)) return;
  await api(`/api/templates/${tpl.id}`, { method: "DELETE" }); tpl = null; markDirty(false); await refresh();
};
$("#tplExport").onclick = () => {
  const a = el("a", { href: URL.createObjectURL(new Blob([JSON.stringify(tpl, null, 2)], { type: "application/json" })), download: (tpl.id || "template") + ".json" }); a.click();
};
$("#tplImport").onchange = async (e) => {
  const f = e.target.files[0]; if (!f) return;
  const t = JSON.parse(await f.text()); delete t.id;
  tpl = await api("/api/templates", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(t) });
  markDirty(false); toast("Template diimpor"); e.target.value = ""; await refresh();
};
$("#clipInput").onchange = (e) => { if (e.target.files.length) uploadClips(e.target.files); e.target.value = ""; };
const drop = $("#drop");
["dragenter", "dragover"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add("over"); }));
["dragleave", "drop"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove("over"); }));
drop.addEventListener("drop", (e) => { const fs = [...e.dataTransfer.files].filter((f) => f.type.startsWith("video") || /\.(mp4|mov|mkv|webm|avi|m4v)$/i.test(f.name)); if (fs.length) uploadClips(fs); });
$("#shuffle").onclick = () => { project.items.sort(() => Math.random() - 0.5); saveProject(); renderClips(); };
$("#clearClips").onclick = async () => { if (!confirm("Hapus SEMUA klip?")) return; for (const it of project.items) await api(`/api/clips/${it.id}`, { method: "DELETE" }); await refresh(); };
document.querySelectorAll("input[data-kind]").forEach((inp) => inp.onchange = async (e) => {
  const fd = new FormData(); [...e.target.files].forEach((f) => fd.append("files", f));
  await api(`/api/upload/${e.target.dataset.kind}`, { method: "POST", body: fd }); e.target.value = ""; toast("Terupload"); await refresh();
});
$("#playSfx").onclick = () => playSound(tpl.sfx.file);
$("#playSeq").onclick = playSeq;
$("#stopSeq").onclick = stopSeq;
$("#renderBtn").onclick = doRender;
$("#outName").value = project.outName || "football_core";
$("#outName").oninput = (e) => { project.outName = e.target.value; saveProject(); };
window.addEventListener("beforeunload", (e) => { if (dirty) { e.preventDefault(); e.returnValue = ""; } });

refresh();
