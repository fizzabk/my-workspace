/* Tampilan HP: satu layar tanpa scroll. Kontrol yang sama dari index.html hanya DIPINDAH ke tata letak baru,
   jadi fungsi, pengaturan dan draft tidak berubah. */
(() => {
  "use strict";
  if (!window.FCAndroid && !matchMedia("(max-width: 760px)").matches) return;
  const $ = (id) => document.getElementById(id);
  const mk = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const field = (id) => $(id).closest(".field, .chk");
  const ic = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const I = {
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    klip: '<circle cx="6" cy="7" r="2.6"/><circle cx="6" cy="17" r="2.6"/><path d="M8.2 8.6 20 17M8.2 15.4 20 7"/>',
    ukuran: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    zoom: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5M11 8.2v5.6M8.2 11h5.6"/>',
    efek: '<path d="M5 4v5M5 13v7M12 4v9M12 17v3M19 4v3M19 11v9M2.8 11h4.4M9.8 15h4.4M16.8 9h4.4"/>',
    teks: '<path d="M5 7V4.5h14V7M12 4.5v15M9 19.5h6"/>',
    jeda: '<rect x="3" y="5" width="6" height="14" rx="1.5"/><rect x="15" y="5" width="6" height="14" rx="1.5"/><path d="M12 8v2M12 14v2"/>',
    suara: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/>',
    blur: '<path d="M12 3.5s6.5 6.6 6.5 11a6.5 6.5 0 0 1-13 0c0-4.4 6.5-11 6.5-11z"/><path d="M9 15a3 3 0 0 0 3 3"/>',
    left: '<path d="M19 12H5M11 6l-6 6 6 6"/>', right: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    dup: '<rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2"/><path d="M15.5 5.5V4H4v11.5h1.5"/>',
    add: '<path d="M12 5v14M5 12h14"/>', del: '<path d="M5 7h14M9.5 7V4.5h5V7M7 7l1 12.5h8L17 7"/>',
    draft: '<path d="M4 6.5A1.5 1.5 0 0 1 5.5 5H10l2 2.5h6.5A1.5 1.5 0 0 1 20 9v8.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z"/>',
    baru: '<path d="M6 3.5h8l4 4v13H6zM12 10.5v6M9 13.5h6"/>',
    awal: '<path d="M5 5v14M20 12H9M13 8l-4 4 4 4"/>', akhir: '<path d="M19 5v14M4 12h11M11 8l4 4-4 4"/>',
  };
  document.body.classList.add("m");

  const app = mk(`<div class="m-app">
    <header class="m-top">
      <button type="button" class="m-menu" id="mMenu">${ic(I.menu)}<span>Menu</span></button>
      <span class="m-mid"></span>
      <button type="button" class="btn primary m-export" id="mExport">Export</button>
    </header>
    <div class="m-stage"></div>
    <div class="m-low">
      <p class="m-hint">Geser pegangan putih untuk memotong <span class="m-len"></span></p>
      <div class="m-cutrow"><div class="m-track"></div></div>
      <div class="m-strip"></div>
      <div class="m-main"><button type="button" class="m-edit" id="mEdit">${ic(I.efek)}Edit</button></div>
      <section class="m-sheet" hidden><div class="m-shead"><button type="button" class="m-back" aria-label="Kembali ke daftar alat">${ic(I.left)}</button><b></b><button type="button" class="m-splay" aria-label="Putar / jeda"></button><button type="button" class="m-done">Selesai</button></div><div class="m-sbody"></div></section>
    </div>
  </div>`);
  const q = (s) => app.querySelector(s);
  document.body.prepend(app);
  app.prepend($("browserWarn"));

  // atas + layar video
  q(".m-stage").append(document.querySelector(".stage-wrap"));
  $("mExport").onclick = () => $("mbExport").click();
  document.querySelector(".stage-empty > div").replaceChildren(
    mk(`<p class="se-title">Mau edit video apa?</p>`),
    mk(`<label for="fileInput3" class="btn primary se-add">${ic(I.add)}Pilih video</label>`),
    mk(`<button type="button" class="btn se-draft">${ic(I.draft)}Buka draft</button>`),
    mk(`<p class="se-note">Bisa pilih beberapa video sekaligus. Semua diproses di perangkat ini.</p>`));
  document.querySelector(".se-draft").onclick = () => $("mbDraft").click();

  // potong
  q(".m-len").append($("clipLen"));
  q(".m-track").append($("track"));
  const inB = $("btnSetIn"), outB = $("btnSetOut");
  inB.innerHTML = ic(I.awal) + "Potong awal"; outB.innerHTML = "Potong akhir" + ic(I.akhir);
  inB.className = outB.className = "m-cut";
  $("btnPlay").setAttribute("aria-label", "Putar / jeda");
  q(".m-cutrow").prepend($("btnPlay"));

  // deretan klip
  q(".m-strip").append($("clipList"), mk(`<label for="fileInput3" class="m-add" aria-label="Tambah video">${ic(I.add)}</label>`));
  q(".m-main").append($("btnNextClip"));
  $("mEdit").onclick = () => openSheet("alat");
  const addBtn = q(".m-add");
  const follow = () => {
    $("clipList").append(addBtn);
    const n = document.querySelectorAll(".clip").length, i = [...document.querySelectorAll(".clip")].findIndex((e) => e.classList.contains("sel"));
    q(".m-mid").textContent = n ? `Video ${i + 1} dari ${n}` : "";
    const next = i < n - 1 ? "Video berikutnya" : "Selesai, Export";
    $("btnNextClip").classList.toggle("last", i >= n - 1);
    if ($("btnNextClip").dataset.t !== next) $("btnNextClip").dataset.t = next;
    const s = document.querySelector(".clip.sel"), l = $("clipList");
    if (s) l.scrollTo({ left: s.offsetLeft - l.offsetLeft - l.clientWidth / 2 + s.offsetWidth / 2, behavior: "smooth" });
  };
  let fq = 0;
  new MutationObserver((ms) => {
    if (ms.every((m) => [...m.addedNodes, ...m.removedNodes].every((x) => x === addBtn) && m.type === "childList")) return;
    cancelAnimationFrame(fq); fq = requestAnimationFrame(() => { follow(); syncSheet(); });
  }).observe($("clipList"), { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });

  // ---- panel alat
  const card = (act) => { const b = document.querySelector(`.clip.sel [data-act="${act}"]`); if (b) b.click(); };
  const big = (icon, text, fn, cls = "") => { const b = mk(`<button type="button" class="m-act ${cls}">${ic(I[icon])}<span>${text}</span></button>`); b.onclick = fn; return b; };
  const row = (cls, ...n) => { const d = document.createElement("div"); d.className = cls; d.append(...n); return d; };
  const tpl = (t, ...n) => { const d = row("", ...n); d.dataset.tpl = t; return d; };
  const more = (title, ...n) => { const d = mk(`<details class="m-more"><summary>${title}</summary></details>`); d.append(...n); return d; };
  const rename = (id, text) => { const l = field(id), t = [...l.childNodes].find((x) => x.nodeType === 3 && x.data.trim()); if (t) t.data = text + " "; return l; };
  const kids = (name) => [...document.querySelector(`.tab[data-tab="${name}"]`).children];

  $("btnFull").textContent = "Pakai video penuh"; $("btnPrevF").textContent = "‹ 1 frame"; $("btnNextF").textContent = "1 frame ›";
  $("fitAll").textContent = "Pakai untuk semua klip";
  for (const [k, t] of [["fill", "Penuh layar"], ["fit", "Utuh, bar hitam"], ["blur", "Utuh, latar blur"]])
    $("fitSeg").querySelector(`[data-fit="${k}"]`).innerHTML = `<i class="fit-ic ${k === "fit" ? "" : k}"></i><span>${t}</span>`;
  $("fxPick").textContent = "Pilih titik di video"; $("fxCenter").textContent = "Tengah"; $("fxZoomReset").textContent = "Tanpa zoom";
  $("fxUndo").textContent = "Batalkan"; $("fxReset").textContent = "Hapus efek"; $("fxAll").textContent = "Pakai untuk semua klip";
  const defFit = more("Bawaan untuk video baru", tpl("ranking", field("s_rk_fit")), tpl("jeda", field("s_fit_9x16"), field("s_fit_16x9")));

  const PANES = {
    alat: ["Mau edit apa?", () => [row("m-tools")]],
    klip: ["Urutan & hapus", () => [
      row("m-acts", big("left", "Geser kiri", () => card("up")), big("right", "Geser kanan", () => card("down")), big("dup", "Duplikat", () => card("dup")),
        big("add", "Momen lain", () => $("btnSplitMoment").click()), big("del", "Hapus", () => { closeSheet(); card("del"); }, "danger")),
      row("m-pair", mk(`<label class="field">Mulai (detik)</label>`), mk(`<label class="field">Selesai (detik)</label>`)),
      row("m-pair", $("btnPrevF"), $("btnNextF")), row("m-pair", inB, outB), $("btnFull"), $("chkLoop").closest("label"), $("landBar")]],
    ukuran: ["Ukuran layar", () => [$("aspectSeg"), $("fitBar"), mk(`<p class="hint m-fitok">Bentuk video ini sudah pas dengan layar, jadi tidak perlu diatur.</p>`), defFit]],
    zoom: ["Zoom", () => [field("fxZoom"), field("fxMotion"), document.querySelector(".fx-focus")]],
    efek: ["Kecepatan & warna", () => [field("fxSpeed"), field("fxBri"), field("fxCon"), field("fxSat"), field("fxFlip"), $("fxUndo").parentNode]],
    teks: ["Teks", () => [$("clipText"), ...kids("teks")]],
    jeda: ["Jeda antar klip", () => kids("tampilan")],
    suara: ["Suara", () => kids("audio")],
    blur: ["Blur tulisan", () => [$("brushCard")]],
  };
  const LABEL = { klip: "Urutan, hapus", ukuran: "Ukuran layar", zoom: "Zoom", efek: "Kecepatan, warna", teks: "Teks", jeda: "Jeda", suara: "Suara", blur: "Blur tulisan" };
  const sheet = q(".m-sheet"), body = q(".m-sbody");
  let cur = "";
  for (const k in PANES) {
    const p = document.createElement("div"); p.className = "m-pane"; p.dataset.k = k; p.hidden = true;
    p.append(...PANES[k][1]()); body.append(p);
    if (k === "alat") continue;
    const b = mk(`<button type="button" class="m-tool" data-k="${k}">${ic(I[k])}<span>${LABEL[k]}</span></button>`);
    b.onclick = () => openSheet(k); q(".m-tools").append(b);
  }
  const klip = body.querySelector('.m-pane[data-k="klip"]').querySelector(".m-pair").children;
  klip[0].append($("inInput")); klip[1].append($("outInput"));
  for (const h of body.querySelectorAll('.m-pane[data-k="jeda"] h3')) h.remove(); // isinya sudah jelas dari judul panel
  // blur: kuas manual dulu, pencarian otomatis di bawahnya
  const bc = $("brushCard"), auto = bc.querySelector(".auto-blur");
  for (const h of bc.querySelectorAll(":scope > .hint")) h.remove();
  $("brushToggle").textContent = "Mulai blur dengan jari";
  bc.prepend(mk(`<p class="hint">Tekan tombol ini, lalu usap tulisan di video yang mau disamarkan.</p>`), $("brushToggle"));
  bc.append(auto);
  auto.querySelector("b").textContent = "Blur tulisan otomatis"; auto.querySelector("small").textContent = "Dicari sendiri setiap kali kamu menambah video.";
  $("autoBlurOne").textContent = "Cari di klip ini"; $("autoBlurAll").textContent = "Cari di semua klip";
  $("aspectSeg").querySelector('[data-aspect="9x16"]').textContent = "9:16 Shorts"; $("aspectSeg").querySelector('[data-aspect="16x9"]').textContent = "16:9 YouTube";
  // tonton hasil dulu, tepat di atas tombol Export
  $("btnFs2").textContent = "Tonton hasilnya dulu"; $("btnFs2").classList.add("m-watch"); $("exGo").before($("btnFs2"));
  // kualitas ikut menu Export
  $("exportModal").querySelector(".ex-more").append(rename("s_quality", "Kualitas file"), field("s_hd_look"));

  function openSheet(k) {
    leaveMode(); cur = k; sheet.hidden = false; app.classList.add("open");
    sheet.querySelector(".m-back").hidden = k === "alat";
    sheet.querySelector("b").textContent = PANES[k][0];
    for (const p of body.children) p.hidden = p.dataset.k !== k;
    body.scrollTop = 0; syncSheet();
  }
  function leaveMode() {
    if (!$("paintBadge").hidden) $("paintDone").click();
    if (!$("pickBadge").hidden) $("pickCancel").click();
  }
  function closeSheet() {
    if (!cur) return false;
    leaveMode();
    if (document.activeElement) document.activeElement.blur();
    cur = ""; sheet.hidden = true; app.classList.remove("open"); return true;
  }
  function syncSheet() {
    if (!document.querySelector(".clip")) closeSheet();
    q(".m-fitok").hidden = !$("fitBar").hidden;
  }
  new MutationObserver(syncSheet).observe($("fitBar"), { attributes: true, attributeFilter: ["hidden"] });
  sheet.querySelector(".m-done").onclick = closeSheet;
  sheet.querySelector(".m-back").onclick = () => openSheet("alat");
  sheet.querySelector(".m-splay").onclick = () => $("btnPlay").click();

  // ---- menu proyek
  const menu = mk(`<div class="modal m-menubox" id="mMenuModal" hidden><div class="modal-box" role="dialog" aria-modal="true" aria-label="Menu">
    <div class="ex-head"><h2>Menu</h2><button type="button" class="fs-x sm-x" id="mMenuX" aria-label="Tutup">✕</button></div>
    <button type="button" class="m-item" id="mDraft">${ic(I.draft)}<span><b>Draft</b><small>Simpan atau buka editan</small></span></button>
    <button type="button" class="m-item" id="mNew">${ic(I.baru)}<span><b>Proyek baru</b><small>Mulai dari kosong, editan sekarang tersimpan di Draft</small></span></button>
    <h3>Gaya video</h3></div></div>`);
  document.body.append(menu);
  menu.firstElementChild.append($("tplSwitch"));
  $("tplSwitch").querySelector('[data-tpl="jeda"] small').textContent = "Jeda di antara klip, 9:16 dan 16:9";
  $("tplSwitch").querySelector('[data-tpl="ranking"] small').textContent = "Daftar nomor 5 sampai 1, 9:16";
  const closeMenu = () => { if (menu.hidden) return false; menu.hidden = true; return true; };
  $("mMenu").onclick = () => { menu.hidden = false; };
  $("mMenuX").onclick = closeMenu;
  menu.addEventListener("click", (e) => { if (e.target === menu || e.target.closest("#tplSwitch button")) setTimeout(closeMenu); });
  $("mDraft").onclick = () => { closeMenu(); $("mbDraft").click(); };
  $("mNew").onclick = () => { closeMenu(); $("btnReset").dataset.sure = "1"; $("btnReset").click(); }; // editan sekarang disimpan otomatis dulu

  // ketuk video = putar / jeda
  let tap = null;
  const st = $("stage");
  st.addEventListener("pointerdown", (e) => {
    tap = e.target.closest("button, label, .stage-empty") || st.classList.contains("painting") || !$("pickBadge").hidden ? null : [e.clientX, e.clientY];
  }, true);
  st.addEventListener("click", (e) => {
    if (tap && Math.hypot(e.clientX - tap[0], e.clientY - tap[1]) < 8 && document.querySelector(".clip")) $("btnPlay").click();
    tap = null;
  });
  new ResizeObserver(() => window.dispatchEvent(new Event("resize"))).observe(st);
  window.__fcSheetBack = () => closeMenu() || (cur && cur !== "alat" ? (openSheet("alat"), true) : closeSheet()); // tombol kembali Android
  follow(); syncSheet();
  window.dispatchEvent(new Event("resize"));
})();
