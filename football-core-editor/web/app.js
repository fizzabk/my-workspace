/* Football Core Editor (versi browser): semua diproses di browser, tanpa server. */
(() => {
  const $ = (id) => document.getElementById(id);
  const FPS = 30, FRAME = 1 / FPS;
  const STORE = "fce_settings_v1";

  const DEFAULTS = {
    template: "jeda",
    caption: "football core.", font_size: 40, text_y: 50, text_on_clips: true, text_on_clips_9x16: false,
    gap_duration: 0.5, gap_at_start: false, gap_at_end: false,
    fit_9x16: "fit", fit_16x9: "blur",
    clip_audio: true, clip_volume: 1, backsound_volume: 1, music_volume: 0.6,
    gap_style_9x16: "plain", gap_style_16x9: "colorbar",
    glitch_center_text: "Quicklaugh27", glitch_center_size: 140, glitch_show_caption: false,
    glitch_intensity: 1, glitch_edge: 0.2,
    watermark_text: "Quicklaugh27", watermark_pos: "tr", watermark_size: 30, watermark_opacity: 0.7,
    quality: "terbaik", resolution: "1080", hd_look: false,
    rk_title1: "RANKING", rk_title2: "FOOTBALL CORE", rk_color1: "#ffffff", rk_color2: "#ff2b3d",
    rk_title_font: "barlow", rk_title_size: 94, rk_title_y: 14,
    rk_subtitle: "The last one is the craziest (fr)", rk_center: "football core.",
    rk_label_color: "#ff2b3d", rk_countdown: true, rk_accumulate: false,
    rk_gap_duration: 0.6, rk_gap_at_end: true, rk_fit: "fill",
    loop_end: false, loop_seconds: 2, split_mode: "long", split_max_sec: 30, split_max_clips: 6,
  };
  const BITRATE = { terbaik: 32e6, tinggi: 16e6, cepat: 8e6 }; // untuk 1080p60

  function loadSettings() {
    try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(STORE) || "{}") }; } catch (_) { return { ...DEFAULTS }; }
  }
  const IS_PHONE = window.matchMedia("(max-width: 760px), (hover: none) and (pointer: coarse)").matches;
  if (IS_PHONE && !localStorage.getItem(STORE)) { DEFAULTS.quality = "tinggi"; DEFAULTS.resolution = "1080"; }
  let state = { media: {}, clips: [], settings: loadSettings(), backsound: null, music: null };
  let selId = null, aspect = "9x16", seq = null, frameNo = 0;
  let paintMode = false, lastRect = null, brushErase = false, painting = null; // kuas blur
  let pickMode = false, focusTap = null, pickClip = null;
  const results = [];

  const vA = $("vA"), vB = $("vB"), stage = $("stage"), sc = $("stageCanvas");
  const video = vA; // video untuk mengedit

  // ------------------------------------------------------------ util
  const fmt = (t) => { t = Math.max(0, t || 0); const m = Math.floor(t / 60), s = t - m * 60; return String(m).padStart(2, "0") + ":" + s.toFixed(2).padStart(5, "0"); };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const snap = (t) => Math.round(t * FPS) / FPS;
  const uid = () => Math.random().toString(16).slice(2, 12);
  const sel = () => state.clips.find((c) => c.id === selId) || null;
  const mediaOf = (c) => (c ? state.media[c.media] : null);
  const S = () => state.settings;
  const isRank = () => S().template === "ranking";
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const wait = (el, ev) => new Promise((r) => el.addEventListener(ev, r, { once: true }));

  function toast(msg, kind = "") {
    const t = document.createElement("div");
    t.className = "toast " + kind; t.textContent = msg;
    if (IS_PHONE) for (const o of [...$("toasts").children]) o.remove(); // di HP cukup satu pesan
    $("toasts").appendChild(t);
    setTimeout(() => t.classList.add("out"), 3800);
    setTimeout(() => t.remove(), 4300);
  }
  let saveTimer = null;
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => { try { localStorage.setItem(STORE, JSON.stringify(state.settings)); } catch (_) {} }, 250);
  }

  // ------------------------------------------------------------ dukungan browser & penyimpanan
  const MIMES = ["video/mp4;codecs=avc1.640033,mp4a.40.2", "video/mp4;codecs=avc1.640028,mp4a.40.2", "video/mp4;codecs=avc1,mp4a.40.2",
    "video/mp4", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"];
  const canRecord = typeof MediaRecorder !== "undefined" && !!HTMLCanvasElement.prototype.captureStream;
  const MIME = canRecord ? MIMES.find((m) => { try { return MediaRecorder.isTypeSupported(m); } catch (_) { return false; } }) || "" : "";
  const EXT = MIME.startsWith("video/mp4") ? "mp4" : "webm";
  if (!canRecord) {
    $("browserWarn").hidden = false;
    $("browserWarn").textContent = "Browser ini belum bisa merekam export. Buka halaman ini di Google Chrome atau Microsoft Edge versi terbaru.";
  } else if (EXT !== "mp4") {
    $("browserWarn").hidden = false;
    $("browserWarn").textContent = "Browser ini hanya bisa menyimpan export sebagai WebM. YouTube tetap menerimanya, tapi untuk MP4 pakai Chrome/Edge versi terbaru.";
  }
  $("codecInfo").textContent = canRecord ? `Format file export di browser ini: ${EXT.toUpperCase()}${EXT === "mp4" ? " (H.264 + AAC)" : ""}.` : "";

  let downloadsP = null;
  function downloads() {
    if (!downloadsP) downloadsP = window.claude && typeof window.claude.use === "function"
      ? window.claude.use("downloads").catch(() => null) : Promise.resolve(null);
    return downloadsP;
  }
  if (window.claude) downloads();

  async function saveBlob(blob, filename) {
    const dl = await Promise.race([downloads(), new Promise((r) => setTimeout(() => r(undefined), 4000))]);
    if (dl) {
      try { await dl.save({ filename, data: blob }); toast("Video disimpan: " + filename, "ok"); return; }
      catch (e) { toast("Penyimpanan dibatalkan atau ditolak" + (e && e.message ? ": " + e.message : ""), "warn"); return; }
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }

  // ------------------------------------------------------------ audio
  let AC = null, master, recDest, clipGain = new Map(), bsBuf = null, bsDefault = null, musicBuf = null;
  function audio() {
    if (AC) { if (AC.state === "suspended" && !(seq && seq.paused)) AC.resume().catch(() => {}); return AC; }
    AC = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: "interactive", sampleRate: 48000 });
    master = AC.createGain(); master.connect(AC.destination);
    recDest = AC.createMediaStreamDestination(); master.connect(recDest);
    for (const v of [vA, vB]) {
      const g = AC.createGain();
      AC.createMediaElementSource(v).connect(g); g.connect(master);
      clipGain.set(v, g);
    }
    updateClipGain();
    return AC;
  }
  document.addEventListener("pointerdown", () => audio(), { capture: true });
  document.addEventListener("keydown", () => audio(), { capture: true });
  function updateClipGain() {
    if (!AC) return;
    const v = S().clip_audio ? clamp(S().clip_volume, 0, 2) : 0;
    for (const g of clipGain.values()) g.gain.value = v;
  }
  async function decodeFile(fileOrBuf) {
    const ab = fileOrBuf instanceof ArrayBuffer ? fileOrBuf : await fileOrBuf.arrayBuffer();
    return await audio().decodeAudioData(ab);
  }
  async function backsoundBuffer() {
    if (bsBuf) return bsBuf;
    if (!bsDefault) {
      let ab;
      if (window.FC_BACKSOUND_B64) { // versi satu file (dibuka langsung dari komputer)
        const bin = atob(window.FC_BACKSOUND_B64), u = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
        ab = u.buffer;
      } else ab = await (await fetch("backsound_jeda.mp3")).arrayBuffer();
      bsDefault = await decodeFile(ab);
    }
    return bsDefault;
  }
  function playBuffer(buf, vol, loop = false) {
    if (!buf || vol <= 0) return null;
    const src = AC.createBufferSource(), g = AC.createGain();
    src.buffer = buf; src.loop = loop; g.gain.value = vol;
    src.connect(g); g.connect(master); src.start();
    return src;
  }

  // ------------------------------------------------------------ template
  $("tplSwitch").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-tpl]");
    if (!b || b.dataset.tpl === S().template) return;
    if (seq) stopSequence();
    state.settings.template = b.dataset.tpl;
    applyTemplate(); renderClips(); save();
    toast(isRank() ? "Template Ranking Top 5 (Shorts 9:16) aktif" : "Template Jeda Football Core aktif");
  });
  function applyTemplate() {
    const t = S().template || "jeda";
    for (const b of $("tplSwitch").children) b.classList.toggle("on", b.dataset.tpl === t);
    document.querySelectorAll("[data-tpl]").forEach((el) => { if (!el.closest("#tplSwitch")) el.hidden = el.dataset.tpl !== t; });
    $("aspectSeg").hidden = t === "ranking";
    if (t === "ranking") setAspect("9x16");
    $("exp9Label").textContent = t === "ranking" ? "Export Shorts 9:16" : "Export 9:16";
    $("exp9Sub").textContent = t === "ranking" ? "Template Ranking · 60 fps" : "Shorts / Reels / TikTok · 60 fps";
    $("rankHint").hidden = t !== "ranking";
    applyStageLook();
  }

  // ------------------------------------------------------------ settings
  const VAL_FMT = {
    gap_duration: (v) => v.toFixed(2) + " s", rk_gap_duration: (v) => v.toFixed(2) + " s",
    font_size: (v) => v + " px", text_y: (v) => v + " %", rk_title_y: (v) => v + " %",
    rk_title_size: (v) => v + " px", glitch_center_size: (v) => v + " px", watermark_size: (v) => v + " px",
    glitch_intensity: (v) => (v === 0 ? "mati" : v.toFixed(1) + "×"), glitch_edge: (v) => v.toFixed(2) + " s",
    clip_volume: (v) => Math.round(v * 100) + "%", backsound_volume: (v) => Math.round(v * 100) + "%",
    music_volume: (v) => Math.round(v * 100) + "%", watermark_opacity: (v) => Math.round(v * 100) + "%",
  };
  const INT_KEYS = ["font_size", "text_y", "watermark_size", "glitch_center_size", "rk_title_size", "rk_title_y"];
  function bindSettings() {
    document.querySelectorAll("[id^='s_']").forEach((el) => {
      const k = el.id.slice(2);
      if (!(k in state.settings)) return;
      const v = state.settings[k];
      if (el.type === "checkbox") el.checked = !!v; else el.value = v;
      showVal(k);
      if (el.dataset.bound) return;
      el.dataset.bound = "1";
      el.addEventListener("input", () => {
        let nv = el.type === "checkbox" ? el.checked : (el.type === "range" || el.type === "number") ? parseFloat(el.value) : el.value;
        if (INT_KEYS.includes(k)) nv = Math.round(nv);
        if (k === "loop_seconds") nv = parseFloat(nv);
        state.settings[k] = nv;
        showVal(k); applyStageLook(); updateClipGain();
        if (/gap|caption|rk_|loop_/.test(k)) renderClips();
        save();
      });
    });
  }
  function showVal(k) { const el = $("v_" + k); if (el && VAL_FMT[k]) el.textContent = VAL_FMT[k](Number(state.settings[k])); }

  $("tabs").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-tab]");
    if (!b) return;
    for (const x of $("tabs").children) x.classList.toggle("on", x === b);
    document.querySelectorAll(".tab").forEach((t) => (t.hidden = t.dataset.tab !== b.dataset.tab));
    document.querySelector(".tab-body").scrollTop = 0;
  });
  function setAspect(a) {
    aspect = a;
    for (const x of $("aspectSeg").children) x.classList.toggle("on", x.dataset.aspect === a);
    applyStageLook();
  }
  $("aspectSeg").addEventListener("click", (e) => { const b = e.target.closest("button[data-aspect]"); if (b) setAspect(b.dataset.aspect); });

  // ------------------------------------------------------------ stage (canvas)
  const fitFor = (f) => (isRank() ? S().rk_fit : (S()["fit_" + f] || "fit"));
  function gapStyleFor(f) {
    if (isRank()) return "plain";
    const st = S()["gap_style_" + f] || "plain";
    return S().glitch_intensity > 0 ? st : "plain";
  }
  function applyStageLook() {
    stage.className = "stage a" + aspect;
    const r = stage.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = Math.max(2, Math.round(r.width * dpr)), H = Math.max(2, Math.round(r.height * dpr));
    if (sc.width !== W || sc.height !== H) { sc.width = W; sc.height = H; }
    dirty = true;
  }
  window.addEventListener("resize", applyStageLook);

  let dirty = true;
  const markDirty = () => { dirty = true; };
  function drawEditor() {
    const c = sel();
    if (!dirty && video.paused && !video.seeking && frameNo % 20) return;
    dirty = false;
    const ctx = sc.getContext("2d");
    FC.compose(ctx, sc.width, sc.height, {
      tpl: S().template, mode: c ? "clip" : "none", video, fit: fitFor(aspect), S: S(), vertical: aspect === "9x16",
      gapStyle: gapStyleFor(aspect), edge: 0, f: frameNo, fx: c ? renderFx(c, video.currentTime) : null,
      blur: c ? blurOpt(c, paintMode) : null, onRect: (r) => { lastRect = r; },
      textOnClips: textOnClipsFor(aspect),
      rank: { clips: state.clips, index: Math.max(0, state.clips.indexOf(c)) },
    });
  }

  // ------------------------------------------------------------ efek klip (zoom, kecepatan, warna)
  const FX_DEF = { zoom: 1, motion: "static", px: 0.5, py: 0.5, speed: 1, bri: 100, con: 100, sat: 100, flip: false };
  const fxOf = (c) => ({ ...FX_DEF, ...((c && c.fx) || {}) });
  const speedOf = (c) => fxOf(c).speed || 1;
  const lenOf = (c) => Math.max(0, c.out - c.in) / speedOf(c); // durasi di hasil akhir
  const smooth = (x) => x * x * (3 - 2 * x);
  function renderFx(c, t) {
    const f = fxOf(c), Z = f.zoom;
    const span = Math.max(0.001, c.out - c.in);
    const p = clamp((t - c.in) / span, 0, 1), el = Math.max(0, (t - c.in) / f.speed);
    let z = Z;
    if (f.motion === "in") z = 1 + (Z - 1) * smooth(p);
    else if (f.motion === "out") z = Z - (Z - 1) * smooth(p);
    else if (f.motion === "punch") z = 1 + (Z - 1) * Math.pow(1 - Math.min(1, el / 0.5), 2);
    else if (f.motion === "pulse") z = 1 + (Z - 1) * Math.exp(-Math.pow((p - 0.5) / 0.09, 2));
    const fl = [];
    if (f.bri !== 100) fl.push(`brightness(${f.bri / 100})`);
    if (f.con !== 100) fl.push(`contrast(${f.con / 100})`);
    if (f.sat !== 100) fl.push(`saturate(${f.sat / 100})`);
    if (S().hd_look) fl.push("contrast(1.06) saturate(1.12)");
    return { z, px: f.px, py: f.py, flip: f.flip, filter: fl.join(" ") };
  }
  const textOnClipsFor = (f) => (f === "9x16" ? !!S().text_on_clips_9x16 : !!S().text_on_clips);

  // ------------------------------------------------------------ daftar klip
  const rankOf = (i) => (S().rk_countdown ? state.clips.length - i : i + 1);
  function totalDuration() {
    if (!state.clips.length) return 0;
    return buildSeq(isRank() ? "9x16" : aspect).reduce((t, it) => t + (it.gap ? it.dur : lenOf(it.clip)), 0);
  }

  function rangeText(c) {
    const f = fxOf(c), tags = [];
    if (f.speed !== 1) tags.push(f.speed + "×");
    if (f.zoom > 1) tags.push("zoom");
    if (c.blur && c.blur.strokes.length) tags.push("blur");
    return `${fmt(c.in)} → ${fmt(c.out)} · <b>${lenOf(c).toFixed(1)}s</b>${tags.length ? ` <span class="fx-tag">${tags.join(" · ")}</span>` : ""}`;
  }
  function renderClips() {
    const list = $("clipList");
    list.innerHTML = "";
    const n = state.clips.length;
    $("addCard").classList.toggle("big-empty", n === 0);
    document.body.classList.toggle("no-clips", n === 0);
    const gd = isRank() ? S().rk_gap_duration : S().gap_duration;
    const gapChip = () => {
      const d = document.createElement("div");
      d.className = "gap-chip";
      d.innerHTML = `<span>jeda ${gd.toFixed(2)}s${isRank() ? "" : " · " + esc(S().caption)}</span>`;
      return d;
    };
    if (n && !isRank() && S().gap_at_start) list.appendChild(gapChip());
    state.clips.forEach((c, i) => {
      if (i > 0 && gd > 0) list.appendChild(gapChip());
      const m = mediaOf(c) || { name: "?" };
      const el = document.createElement("div");
      el.className = "clip" + (c.id === selId ? " sel" : "");
      el.draggable = true; el.dataset.id = c.id;
      const badge = isRank() ? `<span class="rank-badge">#${rankOf(i)}</span>` : `<span class="num">${i + 1}</span>`;
      const sub = isRank() ? `<div class="lab ${c.label ? "" : "empty"}">${esc(c.label || "belum ada label")}</div>` : "";
      el.innerHTML = `
        <div class="thumb">${m.thumb ? `<img src="${m.thumb}" alt="">` : ""}${badge}</div>
        <div class="meta">
          <div class="name" title="${esc(m.name)}">${esc(m.name)}</div>
          ${sub}
          <div class="range">${rangeText(c)}</div>
        </div>
        <div class="acts">
          <button data-act="up" title="Naikkan">↑</button>
          <button data-act="down" title="Turunkan">↓</button>
          <button data-act="dup" title="Duplikat">⧉</button>
          <button data-act="del" class="del" title="Hapus">✕</button>
        </div>`;
      el.addEventListener("click", (e) => {
        const b = e.target.closest("button[data-act]");
        if (b) { e.stopPropagation(); clipAction(c.id, b.dataset.act); return; }
        selectClip(c.id);
      });
      el.addEventListener("dragstart", (e) => { el.classList.add("dragging"); e.dataTransfer.setData("text/clip", c.id); });
      el.addEventListener("dragend", () => el.classList.remove("dragging"));
      el.addEventListener("dragover", (e) => { if ([...e.dataTransfer.types].includes("text/clip")) { e.preventDefault(); el.classList.add("drop-before"); } });
      el.addEventListener("dragleave", () => el.classList.remove("drop-before"));
      el.addEventListener("drop", (e) => {
        const from = e.dataTransfer.getData("text/clip");
        el.classList.remove("drop-before");
        if (!from) return;
        e.preventDefault(); e.stopPropagation();
        moveClipBefore(from, c.id);
      });
      list.appendChild(el);
    });
    if (n && ((isRank() && S().rk_gap_at_end && gd > 0) || (!isRank() && S().gap_at_end))) list.appendChild(gapChip());
    list.ondragover = (e) => { if ([...e.dataTransfer.types].includes("text/clip")) e.preventDefault(); };
    list.ondrop = (e) => { const from = e.dataTransfer.getData("text/clip"); if (from) { e.preventDefault(); moveClipBefore(from, null); } };
    $("totalDur").textContent = n ? `${n} klip · ${fmt(totalDuration())}` : "";
    updateLoopUI();
    updateClipText();
  }
  function moveClipBefore(fromId, beforeId) {
    if (fromId === beforeId) return;
    const i = state.clips.findIndex((c) => c.id === fromId);
    const [c] = state.clips.splice(i, 1);
    const j = beforeId ? state.clips.findIndex((x) => x.id === beforeId) : state.clips.length;
    state.clips.splice(j, 0, c);
    renderClips();
  }
  let lastDeleted = null;
  function clipAction(id, act) {
    const i = state.clips.findIndex((c) => c.id === id);
    if (i < 0) return;
    const c = state.clips[i];
    if (act === "up" && i > 0) [state.clips[i - 1], state.clips[i]] = [state.clips[i], state.clips[i - 1]];
    if (act === "down" && i < state.clips.length - 1) [state.clips[i + 1], state.clips[i]] = [state.clips[i], state.clips[i + 1]];
    if (act === "dup") { const nc = { ...c, id: uid() }; state.clips.splice(i + 1, 0, nc); selId = nc.id; }
    if (act === "del") {
      state.clips.splice(i, 1);
      lastDeleted = { clip: c, index: i };
      if (selId === id) selId = (state.clips[i] || state.clips[i - 1] || {}).id || null;
      undoToast();
    }
    renderClips();
    selectClip(selId, act === "up" || act === "down");
  }
  function undoToast() {
    const t = document.createElement("div");
    t.className = "toast";
    t.innerHTML = `Klip dihapus <button class="btn sm">Batalkan</button>`;
    t.querySelector("button").onclick = () => {
      if (!lastDeleted) return;
      state.clips.splice(lastDeleted.index, 0, lastDeleted.clip);
      selId = lastDeleted.clip.id; lastDeleted = null;
      renderClips(); selectClip(selId); t.remove();
    };
    $("toasts").appendChild(t);
    setTimeout(() => t.classList.add("out"), 5000);
    setTimeout(() => t.remove(), 5500);
  }

  // ------------------------------------------------------------ teks per klip (ranking)
  function updateClipText() {
    const c = sel(), i = state.clips.indexOf(c);
    $("clipText").classList.toggle("disabled", !c);
    $("ctRank").textContent = c ? "#" + rankOf(i) : "#";
    if (document.activeElement !== $("clipLabel")) $("clipLabel").value = c ? c.label || "" : "";
    if (document.activeElement !== $("clipNote")) $("clipNote").value = c ? c.note || "" : "";
  }
  for (const [id, key] of [["clipLabel", "label"], ["clipNote", "note"]]) {
    $(id).addEventListener("input", (e) => {
      const c = sel(); if (!c) return;
      c[key] = e.target.value;
      const card = document.querySelector(`.clip[data-id="${c.id}"] .lab`);
      if (card && key === "label") { card.textContent = c.label || "belum ada label"; card.classList.toggle("empty", !c.label); }
    });
  }

  // ------------------------------------------------------------ editor
  function selectClip(id, keepTime) {
    if (seq) stopSequence();
    selId = id;
    const c = sel();
    document.querySelectorAll(".clip").forEach((el) => el.classList.toggle("sel", el.dataset.id === id));
    $("trimUI").classList.toggle("disabled", !c);
    $("stageEmpty").hidden = !!c;
    updateClipText(); updateFxUI(); updateBrushUI();
    if (!c) { video.pause(); video.removeAttribute("src"); video.load(); $("editorTitle").textContent = "Potong & edit"; return; }
    const idx = state.clips.indexOf(c);
    $("editorTitle").textContent = isRank() ? `Klip #${rankOf(idx)} · ${mediaOf(c)?.name || ""}` : `Klip ${idx + 1} · ${mediaOf(c)?.name || ""}`;
    const src = mediaOf(c).url;
    const setT = () => { if (!keepTime || video.currentTime < c.in || video.currentTime > c.out) video.currentTime = c.in; };
    if (video.getAttribute("src") !== src) {
      video.src = src;
      video.addEventListener("loadedmetadata", () => { setT(); updateTrim(); }, { once: true });
    } else setT();
    video.pause();
    applyStageLook(); updateTrim();
  }
  function mediaDur() { const m = mediaOf(sel()); return (isFinite(video.duration) && video.duration) || (m && m.duration) || 1; }
  function updateTrim() {
    const c = sel();
    if (!c) return;
    const D = mediaDur();
    const pi = (c.in / D) * 100, po = (c.out / D) * 100;
    $("trackRange").style.left = pi + "%";
    $("trackRange").style.width = Math.max(0, po - pi) + "%";
    $("handleIn").style.left = pi + "%";
    $("handleOut").style.left = po + "%";
    $("playhead").style.left = clamp((video.currentTime / D) * 100, 0, 100) + "%";
    $("timeNow").textContent = fmt(video.currentTime);
    $("timeDur").textContent = fmt(D);
    if (document.activeElement !== $("inInput")) $("inInput").value = c.in.toFixed(2);
    if (document.activeElement !== $("outInput")) $("outInput").value = c.out.toFixed(2);
    $("clipLen").textContent = (c.out - c.in).toFixed(2) + "s" + (speedOf(c) !== 1 ? ` → ${lenOf(c).toFixed(2)}s` : "");
    $("btnPlay").textContent = video.paused ? "▶" : "❚❚";
  }
  function refreshCard() {
    const c = sel(); if (!c) return;
    const r = document.querySelector(`.clip[data-id="${c.id}"] .range`);
    if (r) r.innerHTML = rangeText(c);
    $("totalDur").textContent = `${state.clips.length} klip · ${fmt(totalDuration())}`;
    updateLoopUI();
  }
  function setIn(t) { const c = sel(); if (!c) return; c.in = snap(clamp(t, 0, Math.max(0, c.out - FRAME * 3))); updateTrim(); refreshCard(); }
  function setOut(t) { const c = sel(); if (!c) return; c.out = snap(clamp(t, c.in + FRAME * 3, mediaDur())); updateTrim(); refreshCard(); }
  function seek(t) { video.currentTime = clamp(t, 0, mediaDur()); updateTrim(); }
  video.addEventListener("timeupdate", () => { if (!seq) updateTrim(); });
  for (const ev of ["seeked", "loadeddata"]) video.addEventListener(ev, markDirty);
  document.addEventListener("input", markDirty, true);
  document.addEventListener("click", markDirty, true);
  if (document.fonts) document.fonts.addEventListener("loadingdone", markDirty);

  let playRangeStop = false;
  (function loop() {
    requestAnimationFrame(loop);
    frameNo++;
    if (seq) return;
    const c = sel();
    if (c && !video.paused) {
      if ($("chkLoop").checked && video.currentTime >= c.out) video.currentTime = c.in;
      if (playRangeStop && video.currentTime >= c.out) { video.pause(); playRangeStop = false; }
      updateTrim();
    }
    drawEditor();
  })();

  function togglePlay() {
    if (seq) { if (!seq.record) stopSequence(); return; }
    const c = sel();
    if (!c) return;
    audio();
    if (video.paused) {
      if ($("chkLoop").checked && (video.currentTime < c.in || video.currentTime >= c.out)) video.currentTime = c.in;
      video.play().catch(() => {});
    } else video.pause();
    updateTrim();
  }
  $("btnPlay").onclick = togglePlay;
  $("btnPrevF").onclick = () => { video.pause(); seek(video.currentTime - FRAME); };
  $("btnNextF").onclick = () => { video.pause(); seek(video.currentTime + FRAME); };
  $("btnBack1s").onclick = () => seek(video.currentTime - 1);
  $("btnFwd1s").onclick = () => seek(video.currentTime + 1);
  $("btnSetIn").onclick = () => setIn(video.currentTime);
  $("btnSetOut").onclick = () => setOut(video.currentTime);
  $("inInput").onchange = (e) => setIn(parseFloat(e.target.value) || 0);
  $("outInput").onchange = (e) => setOut(parseFloat(e.target.value) || 0);
  $("btnPlayRange").onclick = () => { const c = sel(); if (!c) return; audio(); video.currentTime = c.in; playRangeStop = true; video.play().catch(() => {}); };
  $("btnFull").onclick = () => { const c = sel(); if (!c) return; c.in = 0; c.out = snap(mediaDur()); updateTrim(); refreshCard(); };
  $("btnSplitMoment").onclick = () => {
    const c = sel(); if (!c) return;
    const t = snap(video.currentTime);
    const n = { id: uid(), media: c.media, in: t, out: snap(Math.min(mediaDur(), t + 3)), label: "", note: "" };
    state.clips.splice(state.clips.indexOf(c) + 1, 0, n);
    selId = n.id; renderClips(); selectClip(n.id, true);
    toast("Klip baru dibuat dari video yang sama. Atur awal & akhirnya.");
  };
  (function trackDrag() {
    const track = $("track");
    let mode = null;
    const tAt = (e) => clamp((e.clientX - track.getBoundingClientRect().left) / track.clientWidth, 0, 1) * mediaDur();
    track.addEventListener("pointerdown", (e) => {
      if (!sel() || seq) return;
      mode = e.target.id === "handleIn" ? "in" : e.target.id === "handleOut" ? "out" : "seek";
      track.setPointerCapture(e.pointerId);
      if (mode === "seek") { video.pause(); seek(tAt(e)); }
    });
    track.addEventListener("pointermove", (e) => {
      if (!mode) return;
      const t = tAt(e);
      if (mode === "in") { setIn(t); seek(sel().in); } else if (mode === "out") { setOut(t); seek(sel().out - FRAME); } else seek(t);
    });
    const end = () => { mode = null; };
    track.addEventListener("pointerup", end);
    track.addEventListener("pointercancel", end);
  })();
  document.addEventListener("keydown", (e) => {
    if (e.target.matches("input[type=text], input[type=number], select, textarea")) return;
    if (seq && seq.record) return;
    if (document.querySelector(".modal:not([hidden])") || !$("fsView").hidden) return;
    if (e.code === "Space") { e.preventDefault(); togglePlay(); }
    else if (e.code === "KeyI") setIn(video.currentTime);
    else if (e.code === "KeyO") setOut(video.currentTime);
    else if (e.code === "ArrowLeft") { e.preventDefault(); video.pause(); seek(video.currentTime - (e.shiftKey ? 1 : FRAME)); }
    else if (e.code === "ArrowRight") { e.preventDefault(); video.pause(); seek(video.currentTime + (e.shiftKey ? 1 : FRAME)); }
    else if (e.code === "Escape" && seq) stopSequence();
  });

  // ------------------------------------------------------------ pemutar urutan (pratinjau & export)
  // Loop mulus Shorts (9:16 saja): beberapa detik awal klip PERTAMA dipindah ke paling akhir,
  // langsung setelah klip terakhir tanpa jeda. Saat diputar ulang, klip pertama berlanjut mulus.
  function loopFor(fmt) {
    if (fmt !== "9x16" || !S().loop_end || !state.clips.length) return 0;
    const c = state.clips[0], L = S().loop_seconds * speedOf(c); // detik video sumber
    return c.out - c.in >= L + 0.5 ? L : 0;
  }
  const seg = (c, a, b) => ({ ...c, in: a, out: b, _src: c }); // potongan dari klip c
  function buildSeq(fmt) {
    const items = [], n = state.clips.length, L = loopFor(fmt);
    const order = state.clips.map((c, i) => ({ clip: i === 0 && L ? seg(c, c.in + L, c.out) : c, i }));
    const gd = isRank() ? S().rk_gap_duration : S().gap_duration;
    const atStart = !L && !isRank() && S().gap_at_start;
    const atEnd = !L && (isRank() ? S().rk_gap_at_end : S().gap_at_end);
    if (atStart && gd > 0) items.push({ gap: true, i: 0, dur: gd });
    order.forEach((o, k) => {
      if (k > 0 && gd > 0) items.push({ gap: true, i: order[k - 1].i, dur: gd });
      items.push(o);
    });
    if (L) { const c = state.clips[0]; items.push({ clip: seg(c, c.in, c.in + L), i: 0, loopTail: true }); } // tanpa jeda
    else if (atEnd && gd > 0) items.push({ gap: true, i: order[n - 1].i, dur: gd });
    return items;
  }

  // siapkan klip di elemen video: sumber + posisi awal
  async function prepare(el, c) {
    const src = mediaOf(c).url;
    if (el.getAttribute("src") !== src) { el.src = src; if (el.readyState < 1) await wait(el, "loadedmetadata"); }
    if (Math.abs(el.currentTime - c.in) > 0.02 || el.seeking) {
      const p = wait(el, "seeked");
      el.currentTime = c.in;
      await p;
    }
    if (el.readyState < 2) await Promise.race([wait(el, "canplay"), new Promise((r) => setTimeout(r, 3000))]);
  }

  // HP: video hanya boleh diputar dari sentuhan langsung, jadi "buka" kedua video saat tombol ditekan
  function unlockVideos() {
    const first = state.clips[0];
    for (const v of [vA, vB]) {
      if (!v.getAttribute("src") && first) v.src = mediaOf(first).url;
      if (!v.getAttribute("src")) continue;
      const p = v.play();
      if (p) p.then(() => { if (!seq || seq.k < 0) v.pause(); }).catch(() => {});
    }
  }
  let wakeLock = null;
  async function keepAwake(on) {
    try {
      if (on && "wakeLock" in navigator) wakeLock = await navigator.wakeLock.request("screen");
      else if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; }
    } catch (_) {}
  }

  /* opts: { fmt, record, canvas } */
  async function runSequence(opts) {
    const items = buildSeq(opts.fmt);
    const s = {
      items, k: -1, fmt: opts.fmt, record: opts.record, canvas: opts.canvas, cur: null, other: null,
      gapLeft: 0, paused: false, stopped: false, last: performance.now(), done: null, music: null, elapsed: 0,
      total: items.reduce((a, it) => a + (it.gap ? it.dur : lenOf(it.clip)), 0),
      frames: 0, recTime: 0, fs: !!opts.fs,
      ready: new Map(),
    };
    seq = s;
    audio(); updateClipGain();
    vA.pause(); vB.pause();
    const bs = await backsoundBuffer().catch(() => null);
    s.bs = bs;
    // siapkan klip pertama
    const firstClip = items.find((x) => x.clip);
    s.cur = vA; s.other = vB;
    await prepare(vA, firstClip.clip);
    if (s.stopped) return;
    s.ready.set(vA, firstClip.clip);
    if (opts.record) startRecorder(s);
    if (state.music && musicBuf) s.music = playBuffer(musicBuf, clamp(S().music_volume, 0, 2), true);
    s.done = new Promise((r) => (s.resolve = r));
    s.last = performance.now();
    await enter(s, 0);
    tick(s);
    return s.done;
  }

  async function enter(s, k) {
    s.k = k;
    const it = s.items[k];
    if (!it) return finish(s);
    if (it.gap) {
      s.gapLeft = it.dur;
      if (s.cur && s.ready.get(s.cur) !== s.items.slice(k + 1).find((x) => x.clip)?.clip) { s.cur.pause(); s.ready.delete(s.cur); }
      if (s.bs) playBuffer(s.bs, clamp(S().backsound_volume, 0, 2));
      // siapkan klip berikutnya di elemen lain selama jeda
      const nxt = s.items.slice(k + 1).find((x) => x.clip);
      if (nxt) {
        const el = s.ready.get(s.cur) === nxt.clip ? s.cur : s.other;
        s.pending = prepare(el, nxt.clip).then(() => s.ready.set(el, nxt.clip));
      }
      return;
    }
    // klip: pastikan siap; kalau belum, jeda rekaman sampai siap
    let el = [s.cur, s.other].find((e) => s.ready.get(e) === it.clip);
    if (!el) {
      setPaused(s, true, "Menyiapkan klip…");
      if (s.pending) await s.pending.catch(() => {});
      el = [s.cur, s.other].find((e) => s.ready.get(e) === it.clip);
      if (!el) { el = s.other; await prepare(el, it.clip); s.ready.set(el, it.clip); }
      if (s.stopped) return;
      setPaused(s, false);
    }
    if (el !== s.cur) { s.other = s.cur; s.cur = el; }
    s.other.pause();
    s.ready.delete(s.other);
    el.defaultPlaybackRate = el.playbackRate = speedOf(it.clip);
    await el.play().catch(() => {});
    // klip langsung berikutnya tanpa jeda: siapkan di elemen lain
    const nxt = s.items[k + 1];
    if (nxt && nxt.clip) { const o = s.other; s.pending = prepare(o, nxt.clip).then(() => s.ready.set(o, nxt.clip)); }
    if (!s.record) {
      selId = it.clip.id;
      document.querySelectorAll(".clip").forEach((x) => x.classList.toggle("sel", x.dataset.id === it.clip.id));
    }
  }

  function setPaused(s, p, msg) {
    if (s.paused === p) return;
    s.paused = p;
    if (p) {
      s.cur && s.cur.pause();
      if (s.rec && s.rec.state === "recording") s.rec.pause();
      if (AC) AC.suspend().catch(() => {});
      if (msg && s.record) $("emMsg").textContent = msg;
    } else {
      if (AC) AC.resume().catch(() => {});
      if (s.rec && s.rec.state === "paused") s.rec.resume();
      const it = s.items[s.k];
      if (it && it.clip && s.cur) s.cur.play().catch(() => {});
      s.last = performance.now();
      if (s.record) $("emMsg").textContent = "";
    }
  }

  function tick(s) {
    if (s.stopped || seq !== s) return;
    requestAnimationFrame(() => tick(s));
    const now = performance.now();
    const dt = Math.min(0.1, (now - s.last) / 1000);
    s.last = now;
    if (s.paused || s.entering) return;
    const it = s.items[s.k];
    if (!it) return;
    let edge = 0, t = 0, clipDone = 0;
    if (it.gap) {
      s.gapLeft -= dt;
      clipDone = it.dur - s.gapLeft;
    } else {
      const c = it.clip, el = s.cur;
      t = el.currentTime;
      const sp = speedOf(c);
      clipDone = (t - c.in) / sp;
      if (!isRank() && gapStyleFor(s.fmt) !== "plain") {
        const e = S().glitch_edge;
        const prevGap = s.items[s.k - 1] && s.items[s.k - 1].gap, nextGap = s.items[s.k + 1] && s.items[s.k + 1].gap;
        if ((prevGap && (t - c.in) / sp < e) || (nextGap && (c.out - t) / sp < e)) edge = 1;
      }
    }
    draw(s, it, edge, t);
    if (s.record) { s.frames++; s.recTime += dt; }
    const before = s.items.slice(0, s.k).reduce((a, x) => a + (x.gap ? x.dur : lenOf(x.clip)), 0);
    s.elapsed = before + Math.max(0, clipDone);
    if (s.record) progress(s);
    else if (s.fs) fsProgress(s);
    else $("seqInfo").textContent = it.gap ? "jeda" : (isRank() ? `nomor ${rankOf(it.i)}` : `klip ${it.i + 1}/${state.clips.length}`);
    const finished = it.gap ? s.gapLeft <= 0 : (!s.cur.seeking && (t >= it.clip.out - 0.008 || s.cur.ended));
    if (finished) {
      s.entering = true;
      enter(s, s.k + 1).finally(() => { s.entering = false; s.last = performance.now(); });
    }
  }

  function draw(s, it, edge, t) {
    const cvs = s.canvas, ctx = cvs.getContext("2d");
    FC.compose(ctx, cvs.width, cvs.height, {
      tpl: S().template, mode: it.gap ? "gap" : "clip", video: s.cur, fit: fitFor(s.fmt), S: S(),
      vertical: s.fmt === "9x16", gapStyle: gapStyleFor(s.fmt), edge, f: frameNo,
      fx: it.gap ? null : renderFx(it.clip._src || it.clip, t), textOnClips: textOnClipsFor(s.fmt),
      blur: it.gap ? null : blurOpt(it.clip._src || it.clip, false),
      rank: { clips: state.clips, index: it.i },
    });
    if (s.record && frameNo % 3 === 0) {
      const p = $("emPreview");
      p.getContext("2d").drawImage(cvs, 0, 0, p.width, p.height);
    }
  }

  function finish(s) {
    if (s.stopped) return;
    s.stopped = true;
    if (s.music) try { s.music.stop(); } catch (_) {}
    vA.pause(); vB.pause();
    if (s.rec && s.rec.state !== "inactive") s.rec.stop(); else s.resolve && s.resolve(null);
  }

  // ------------------------------------------------------------ pratinjau
  $("btnSeq").onclick = () => (seq ? (seq.record ? null : stopSequence()) : startPreview());
  async function startPreview() {
    if (!state.clips.length) { toast("Tambahkan video dulu", "warn"); return; }
    if (paintMode) setPaint(false);
    audio(); unlockVideos();
    setPreviewLabels(true);
    video.pause();
    $("btnSeq").textContent = "■ Stop"; $("btnSeq").classList.add("live");
    $("seqBadge").hidden = false; $("trimUI").classList.add("disabled"); $("stageEmpty").hidden = true;
    applyStageLook();
    try { await runSequence({ fmt: aspect, record: false, canvas: sc }); }
    catch (e) { toast("Pratinjau gagal: " + e.message, "err"); }
    endPreviewUI();
  }
  function setPreviewLabels(on) {
    $("mbPreviewLabel").textContent = on ? "Stop" : "Pratinjau";
    $("mbPreview").querySelector(".mi").textContent = on ? "■" : "▶";
    $("mbPreview").classList.toggle("live", on);
  }
  function stopSequence() {
    const s = seq;
    if (!s) return;
    if (s.paused) setPaused(s, false);
    finish(s);
  }
  function endPreviewUI() {
    seq = null;
    if (AC && AC.state === "suspended") AC.resume().catch(() => {});
    $("btnSeq").textContent = "▶ Pratinjau"; $("btnSeq").classList.remove("live");
    setPreviewLabels(false);
    $("seqBadge").hidden = true;
    selectClip(selId);
  }

  // ------------------------------------------------------------ export (rekam canvas)
  function exportDims(f) {
    const k = S().resolution === "1440" ? 4 / 3 : 1;
    const [w, h] = f === "9x16" ? [1080, 1920] : [1920, 1080];
    return [Math.round(w * k / 2) * 2, Math.round(h * k / 2) * 2];
  }
  function startRecorder(s) {
    const stream = s.canvas.captureStream(60);
    for (const tr of recDest.stream.getAudioTracks()) stream.addTrack(tr);
    const k = S().resolution === "1440" ? 1.8 : 1;
    const rec = new MediaRecorder(stream, { mimeType: MIME || undefined, videoBitsPerSecond: Math.round((BITRATE[S().quality] || BITRATE.terbaik) * k), audioBitsPerSecond: 320000 });
    const chunks = [];
    rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
    rec.onstop = () => s.resolve(s.cancelled ? null : new Blob(chunks, { type: (MIME || "video/webm").split(";")[0] }));
    rec.start(1000);
    s.rec = rec;
  }
  function progress(s) {
    const p = s.total ? clamp(s.elapsed / s.total, 0, 1) : 0;
    $("emBar").style.width = (p * 100).toFixed(1) + "%";
    if (!s.paused) $("emMsg").textContent = `${fmt(s.elapsed)} / ${fmt(s.total)} · ${Math.round(p * 100)}%`;
  }
  document.addEventListener("visibilitychange", () => {
    const s = seq;
    if (!s || !s.record) return;
    if (document.hidden) { setPaused(s, true); s.hiddenPause = true; }
    else if (s.hiddenPause) { s.hiddenPause = false; keepAwake(true); setPaused(s, false); toast("Export dilanjutkan"); }
  });

  // jendela pilih format export
  function openExportMenu() {
    if (!state.clips.length) { toast("Tambahkan video dulu", "warn"); return; }
    if (seq && !seq.record) stopSequence();
    if (paintMode) setPaint(false);
    $("exSub").textContent = `${state.clips.length} klip · ${isRank() ? "template Ranking" : "template Jeda Football Core"} · 60 fps`;
    updateLoopUI(); renderResults();
    $("exportModal").hidden = false;
  }
  function closeExportMenu() { $("exportModal").hidden = true; }
  $("btnExport").onclick = openExportMenu;
  $("exClose").onclick = closeExportMenu;
  $("exportModal").addEventListener("click", (e) => { if (e.target.id === "exportModal") closeExportMenu(); });
  document.addEventListener("keydown", (e) => { if (e.code === "Escape" && !$("exportModal").hidden) { closeExportMenu(); e.stopPropagation(); } }, true);
  document.querySelectorAll(".btn.export").forEach((b) => {
    b.onclick = () => { closeExportMenu(); (b.dataset.format === "16x9" && !isRank() ? openSplit() : startExport(b.dataset.format)); };
  });

  // ---- bagian bersama: siapkan, rekam satu video, beri nama, catatan kualitas
  async function prepExport() {
    if (!canRecord) { toast("Browser ini belum bisa export. Pakai Chrome atau Edge terbaru.", "err"); return false; }
    if (!state.clips.length) { toast("Tambahkan video dulu", "warn"); return false; }
    if (isRank() && state.clips.length > 10) { toast("Template Ranking maksimal 10 klip", "warn"); return false; }
    if (seq) stopSequence();
    if (paintMode) setPaint(false);
    audio(); unlockVideos();
    await new Promise((r) => setTimeout(r, 50));
    video.pause();
    await Ranking.loadFonts();
    $("emBar").style.width = "0"; $("emMsg").textContent = "Menyiapkan…"; $("emMsg").classList.remove("err");
    $("emSave").hidden = true; $("emPlay").hidden = true; $("emCancel").textContent = "Batal"; $("emList").hidden = true;
    $("expModal").hidden = false;
    keepAwake(true);
    return true;
  }
  function withClips(clips, fn) { const keep = state.clips; state.clips = clips; try { return fn(); } finally { state.clips = keep; } }
  async function recordOne(f, clips, title) {
    const [W, H] = exportDims(f);
    const cvs = document.createElement("canvas");
    cvs.width = W; cvs.height = H;
    let pv = $("emPreview");
    if (!pv) { resetModalPreview(); pv = $("emPreview"); }
    pv.width = f === "9x16" ? 216 : 384; pv.height = f === "9x16" ? 384 : 216;
    $("emTitle").textContent = title;
    $("emSub").textContent = `${W}×${H} · 60 fps · ${EXT.toUpperCase()}. Biarkan tab ini tetap terbuka sampai selesai.`;
    $("emBar").style.width = "0";
    const keep = state.clips;
    state.clips = clips;
    let blob = null, s = null;
    try { blob = await runSequence({ fmt: f, record: true, canvas: cvs }); }
    catch (e) { $("emMsg").textContent = "Export gagal: " + e.message; $("emMsg").classList.add("err"); }
    finally { s = seq; seq = null; state.clips = keep; }
    if (AC && AC.state === "suspended") AC.resume().catch(() => {});
    return { blob, s };
  }
  function stamp() { const d = new Date(), p2 = (n) => String(n).padStart(2, "0"); return `${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}-${p2(d.getHours())}${p2(d.getMinutes())}${p2(d.getSeconds())}`; }
  function fpsNote(s) {
    const fps = s && s.recTime > 0 ? Math.min(60, s.frames / s.recTime) : 60;
    return fps >= 55 ? `<span class="ok-txt">✓ Gerakan mulus: rata-rata ${Math.round(fps)} fps</span>`
      : `<span class="warn-txt">⚠ Laptop/HP agak berat: rata-rata ${Math.round(fps)} fps, jadi gerakan bisa sedikit patah. Tutup tab dan aplikasi lain, colok charger, atau pakai 1080p, lalu export lagi.</span>`;
  }

  async function startExport(f) {
    if (!(await prepExport())) return;
    const label = isRank() ? "Ranking Shorts 9:16" : f === "9x16" ? "9:16" : "16:9";
    const { blob, s } = await recordOne(f, state.clips, "Merekam export " + label + "…");
    keepAwake(false);
    if (s && s.cancelled) { $("expModal").hidden = true; toast("Export dibatalkan"); selectClip(selId); return; }
    if (!blob) { $("emCancel").textContent = "Tutup"; selectClip(selId); return; }
    const name = `${isRank() ? "ranking" : "jeda"}_${f}_${stamp()}.${EXT}`;
    const r = { name, blob, url: URL.createObjectURL(blob) };
    results.unshift(r);
    renderResults();
    $("emTitle").textContent = "Export selesai ✓";
    $("emBar").style.width = "100%";
    const mbps = s && s.total ? (blob.size * 8 / s.total / 1e6) : 0;
    $("emMsg").innerHTML = `${esc(name)} · ${(blob.size / 1048576).toFixed(1)} MB · ${mbps.toFixed(0)} Mbps<br>` + fpsNote(s);
    $("emSave").hidden = false; $("emPlay").hidden = false; $("emCancel").textContent = "Tutup";
    $("emSave").textContent = "⬇ Simpan video";
    $("emSave").onclick = () => saveBlob(blob, name);
    $("emPlay").onclick = () => playResult(r);
    toast("Export selesai. Klik “Simpan video”.", "ok");
    selectClip(selId);
  }

  // ---- export long 16:9 + pecah jadi Shorts 9:16
  function planShorts(maxSec, maxClips) {
    const groups = [];
    let cur = [];
    const durOf = (g) => withClips(g, () => buildSeq("9x16").reduce((t, it) => t + (it.gap ? it.dur : lenOf(it.clip)), 0));
    for (const c of state.clips) {
      let cc = c;
      if (lenOf(c) > maxSec) cc = { ...c, out: c.in + maxSec * speedOf(c), _src: c, _trimmed: true };
      if (cur.length && (cur.length >= maxClips || durOf([...cur, cc]) > maxSec + 0.05)) { groups.push(cur); cur = []; }
      cur.push(cc);
    }
    if (cur.length) groups.push(cur);
    // ratakan: hindari Short terakhir yang terlalu sedikit klipnya (mis. 3+3+1 jadi 3+2+2)
    const k = groups.length, all = groups.flat();
    if (k > 1) {
      const even = [];
      let at = 0;
      for (let g = 0; g < k; g++) { const size = Math.floor(all.length / k) + (g < all.length % k ? 1 : 0); even.push(all.slice(at, at + size)); at += size; }
      if (even.every((g) => g.length <= maxClips && (g.length === 1 || durOf(g) <= maxSec + 0.05))) groups.splice(0, k, ...even);
    }
    return groups.map((g) => ({ clips: g, dur: durOf(g), first: state.clips.indexOf(g[0]._src || g[0]) + 1, last: state.clips.indexOf(g[g.length - 1]._src || g[g.length - 1]) + 1, trimmed: g.some((x) => x._trimmed) }));
  }
  function splitMode() { return document.querySelector('input[name="spMode"]:checked').value; }
  function renderSplit() {
    const mode = splitMode();
    S().split_mode = mode; S().split_max_sec = parseFloat($("spMaxSec").value); S().split_max_clips = parseInt($("spMaxClips").value, 10);
    S().loop_end = $("spLoop").checked; $("s_loop_end").checked = S().loop_end; updateLoopUI();
    save();
    $("spShorts").hidden = mode === "long";
    const plan = planShorts(S().split_max_sec, S().split_max_clips);
    const ul = $("spList");
    ul.innerHTML = "";
    plan.forEach((g, i) => {
      const li = document.createElement("li");
      li.innerHTML = `<b>Short ${i + 1}</b><span>klip ${g.first}${g.last !== g.first ? "–" + g.last : ""} · ${g.clips.length} klip</span><span class="${g.dur > 60 ? "warn-txt" : ""}">${fmt(g.dur)}</span>` +
        (g.trimmed ? `<small class="warn-txt">klip dipotong supaya tidak lebih dari ${S().split_max_sec} detik</small>` : "");
      ul.appendChild(li);
    });
    const n = (mode !== "short" ? 1 : 0) + (mode !== "long" ? plan.length : 0);
    const secs = (mode !== "short" ? withClips(state.clips, () => buildSeq("16x9").reduce((t, it) => t + (it.gap ? it.dur : lenOf(it.clip)), 0)) : 0) + (mode !== "long" ? plan.reduce((a, g) => a + g.dur, 0) : 0);
    $("spSummary").textContent = `${n} video akan dibuat. Perkiraan waktu export: sekitar ${fmt(secs)}${n > 1 ? " (direkam satu per satu)" : ""}.`;
    $("spGo").textContent = n > 1 ? `⬇ Mulai export ${n} video` : "⬇ Mulai export";
    return plan;
  }
  function openSplit() {
    if (!state.clips.length) { toast("Tambahkan video dulu", "warn"); return; }
    const m = S().split_mode || "long";
    document.querySelector(`input[name="spMode"][value="${m}"]`).checked = true;
    $("spMaxSec").value = String(S().split_max_sec || 30);
    $("spMaxClips").value = String(S().split_max_clips || 6);
    $("spLoop").checked = !!S().loop_end;
    renderSplit();
    $("splitModal").hidden = false;
  }
  $("splitModal").addEventListener("input", renderSplit);
  $("spCancel").onclick = () => { $("splitModal").hidden = true; };
  $("spGo").onclick = async () => {
    const mode = splitMode(), plan = renderSplit();
    $("splitModal").hidden = true;
    const jobs = [];
    if (mode !== "short") jobs.push({ f: "16x9", clips: state.clips, name: `jeda_16x9_${stamp()}`, title: "Video long 16:9" });
    if (mode !== "long") plan.forEach((g, i) => jobs.push({ f: "9x16", clips: g.clips, name: `short_${String(i + 1).padStart(2, "0")}_9x16_${stamp()}`, title: `Short ${i + 1} dari ${plan.length} (9:16)` }));
    if (jobs.length === 1 && mode === "long") return startExport("16x9");
    exportBatch(jobs);
  };
  async function exportBatch(jobs) {
    if (!(await prepExport())) return;
    const done = [];
    let cancelled = false, lastS = null;
    for (let k = 0; k < jobs.length; k++) {
      const j = jobs[k];
      $("emMsg").textContent = "Menyiapkan…";
      const { blob, s } = await recordOne(j.f, j.clips, `Merekam ${j.title} · video ${k + 1}/${jobs.length}…`);
      lastS = s;
      if (s && s.cancelled) { cancelled = true; break; }
      if (!blob) break;
      const r = { name: `${j.name}.${EXT}`, blob, url: URL.createObjectURL(blob), title: j.title };
      done.push(r); results.unshift(r); renderResults();
    }
    keepAwake(false);
    selectClip(selId);
    if (!done.length) { if (cancelled) { $("expModal").hidden = true; toast("Export dibatalkan"); } else $("emCancel").textContent = "Tutup"; return; }
    $("emTitle").textContent = cancelled ? `Export dihentikan: ${done.length} dari ${jobs.length} video selesai` : `Selesai: ${done.length} video ✓`;
    $("emSub").textContent = "Simpan satu per satu, atau sekaligus. Browser bisa meminta izin untuk setiap file.";
    $("emBar").style.width = "100%";
    $("emMsg").innerHTML = fpsNote(lastS);
    const ul = $("emList");
    ul.innerHTML = ""; ul.hidden = false;
    for (const r of done) {
      const li = document.createElement("li");
      li.innerHTML = `<span><b>${esc(r.title)}</b><small>${esc(r.name)} · ${(r.blob.size / 1048576).toFixed(1)} MB</small></span><button class="btn sm ghost" data-a="play">▶</button><button class="btn sm" data-a="save">Simpan</button>`;
      li.querySelector('[data-a="play"]').onclick = () => playResult(r);
      li.querySelector('[data-a="save"]').onclick = () => saveBlob(r.blob, r.name);
      ul.appendChild(li);
    }
    $("emSave").hidden = false; $("emSave").textContent = `⬇ Simpan semua (${done.length})`;
    $("emSave").onclick = async () => { for (const r of done) await saveBlob(r.blob, r.name); };
    $("emPlay").hidden = true; $("emCancel").textContent = "Tutup";
    toast(`${done.length} video selesai. Klik “Simpan semua”.`, "ok");
  }
  $("emCancel").onclick = () => {
    const s = seq;
    if (s && s.record) { s.cancelled = true; if (s.paused) setPaused(s, false); finish(s); return; }
    $("expModal").hidden = true;
  };
  function playResult(r) {
    const box = $("expModal").querySelector(".modal-box");
    let v = box.querySelector("video.em-video");
    if (!v) { v = document.createElement("video"); v.className = "em-preview em-video"; v.controls = true; v.playsInline = true; $("emPreview").replaceWith(v); }
    v.src = r.url; v.play().catch(() => {});
  }
  function resetModalPreview() {
    const v = document.querySelector("video.em-video");
    if (v) { v.pause(); const c = document.createElement("canvas"); c.id = "emPreview"; c.className = "em-preview"; v.replaceWith(c); }
  }
  new MutationObserver(() => { if ($("expModal").hidden) resetModalPreview(); }).observe($("expModal"), { attributes: true, attributeFilter: ["hidden"] });

  function renderResults() {
    const ul = $("exportList");
    $("resCount").textContent = results.length ? `(${results.length})` : "";
    ul.innerHTML = results.length ? "" : `<li class="muted">Belum ada.</li>`;
    for (const r of results) {
      const li = document.createElement("li");
      li.innerHTML = `<span title="${esc(r.name)}">${esc(r.name)}</span><a href="#" data-a="play">Putar</a><a href="#" data-a="save">Simpan</a>`;
      li.querySelector('[data-a="play"]').onclick = (e) => {
        e.preventDefault();
        $("emTitle").textContent = r.name; $("emSub").textContent = ""; $("emMsg").textContent = "";
        $("emBar").style.width = "100%"; $("emSave").hidden = false; $("emPlay").hidden = true; $("emCancel").textContent = "Tutup"; $("emSave").textContent = "⬇ Simpan video"; $("emList").hidden = true;
        $("emSave").onclick = () => saveBlob(r.blob, r.name);
        $("expModal").hidden = false; playResult(r);
      };
      li.querySelector('[data-a="save"]').onclick = (e) => { e.preventDefault(); saveBlob(r.blob, r.name); };
      ul.appendChild(li);
    }
    $("results").open = results.length > 0;
  }

  // ------------------------------------------------------------ loop mulus Shorts
  function updateLoopUI() {
    const on = !!S().loop_end, c = state.clips[0];
    $("loopBox").classList.toggle("on", on);
    $("loopSecRow").hidden = !on;
    let msg = "";
    if (on && c) {
      const need = S().loop_seconds * speedOf(c) + 0.5;
      msg = c.out - c.in >= need
        ? `${String(S().loop_seconds).replace(".", ",")} detik awal klip pertama dipindah ke akhir, langsung setelah klip terakhir tanpa jeda. Hanya untuk export 9:16.`
        : `⚠ Klip pertama terlalu pendek (butuh minimal ${need.toFixed(1)} detik), jadi loop tidak dipakai.`;
    } else if (on) msg = "Tambahkan video dulu.";
    $("loopInfo").textContent = msg;
    $("loopInfo").classList.toggle("warn-txt", msg.startsWith("⚠"));
  }

  // ------------------------------------------------------------ panel efek klip
  const FX_IN = { fxZoom: "zoom", fxMotion: "motion", fxSpeed: "speed", fxBri: "bri", fxCon: "con", fxSat: "sat", fxFlip: "flip" };
  function updateFxUI() {
    const c = sel();
    $("fxCard").classList.toggle("disabled", !c);
    const f = fxOf(c);
    $("fxZoom").value = f.zoom; $("fxMotion").value = f.motion; $("fxSpeed").value = String(f.speed);
    $("fxBri").value = f.bri; $("fxCon").value = f.con; $("fxSat").value = f.sat; $("fxFlip").checked = f.flip;
    $("fxZoomVal").textContent = f.zoom.toFixed(2) + "×";
    $("fxBriVal").textContent = f.bri + "%"; $("fxConVal").textContent = f.con + "%"; $("fxSatVal").textContent = f.sat + "%";
    const parts = [];
    if (f.zoom > 1) parts.push(`zoom ${f.zoom.toFixed(2)}×` + (f.motion !== "static" ? " bergerak" : ""));
    if (f.speed !== 1) parts.push(f.speed + "× kecepatan");
    if (f.bri !== 100 || f.con !== 100 || f.sat !== 100) parts.push("warna");
    if (f.flip) parts.push("cermin");
    $("fxSummary").textContent = c ? (parts.join(" · ") || "belum ada efek") : "pilih klip dulu";
    if (pickMode && pickClip !== c) setPick(false);
    $("zoomChip").hidden = !(c && f.zoom > 1);
    if (c && f.zoom > 1) $("zoomChipTxt").textContent = `🔍 Zoom ${f.zoom.toFixed(2)}×` + (f.motion !== "static" ? " bergerak" : "");
    if (c) { video.defaultPlaybackRate = video.playbackRate = f.speed; }
  }
  // riwayat efek: bisa dibatalkan (↶ / Ctrl+Z)
  const fxHist = [];
  let fxLastKey = "", fxLastAt = 0;
  function pushFx(label, clips, key = "") {
    const now = Date.now();
    // geser slider terus-menerus = satu langkah batal
    if (key && key === fxLastKey && now - fxLastAt < 1500) { fxLastAt = now; return; }
    fxLastKey = key; fxLastAt = now;
    fxHist.push({ label, snap: clips.map((c) => [c, c.fx ? { ...c.fx } : null]) });
    if (fxHist.length > 50) fxHist.shift();
    $("fxUndo").disabled = false;
  }
  function undoFx() {
    const h = fxHist.pop();
    fxLastKey = "";
    $("fxUndo").disabled = !fxHist.length;
    if (!h) { toast("Tidak ada efek yang bisa dibatalkan"); return; }
    for (const [c, f] of h.snap) { if (f) c.fx = f; else delete c.fx; }
    renderClips(); updateFxUI(); markDirty();
    toast(`Dibatalkan: ${h.label}`, "ok");
  }
  function fxToast(msg) {
    const t = document.createElement("div");
    t.className = "toast";
    t.innerHTML = `<span></span> <button class="btn sm">↶ Batalkan</button>`;
    t.querySelector("span").textContent = msg;
    t.querySelector("button").onclick = () => { undoFx(); t.remove(); };
    if (IS_PHONE) for (const o of [...$("toasts").children]) o.remove();
    $("toasts").appendChild(t);
    setTimeout(() => t.classList.add("out"), 5000);
    setTimeout(() => t.remove(), 5500);
  }
  function setFx(c, patch, label, key) {
    pushFx(label, [c], key);
    c.fx = { ...fxOf(c), ...patch };
    updateFxUI(); refreshCard(); markDirty();
  }
  const FX_LABEL = { zoom: "ubah zoom", motion: "gerakan zoom", speed: "kecepatan", bri: "kecerahan", con: "kontras", sat: "saturasi", flip: "cermin" };
  for (const [id, key] of Object.entries(FX_IN)) {
    $(id).addEventListener("input", (e) => {
      const c = sel(); if (!c) return;
      const el = e.target;
      const v = el.type === "checkbox" ? el.checked : el.tagName === "SELECT" && key === "motion" ? el.value : parseFloat(el.value);
      const patch = { [key]: v };
      if (key === "motion" && v !== "static" && fxOf(c).zoom <= 1) { patch.zoom = 1.5; toast("Zoom diatur ke 1.5× supaya gerakannya terlihat"); }
      setFx(c, patch, FX_LABEL[key], id);
    });
  }
  $("btnOpenFx").onclick = () => {
    $("tabs").querySelector('[data-tab="efek"]').click();
    if (IS_PHONE) $("tabs").scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const zoomTo = (c, z, label) => setFx(c, z <= 1 ? { zoom: 1, motion: "static" } : { zoom: Math.round(clamp(z, 1, 3) * 20) / 20 }, label);
  $("fxZoomIn").onclick = () => { const c = sel(); if (c) zoomTo(c, fxOf(c).zoom + 0.1, "perbesar zoom"); };
  $("fxZoomOut").onclick = () => { const c = sel(); if (c) zoomTo(c, fxOf(c).zoom - 0.1, "perkecil zoom"); };
  const resetZoom = () => {
    const c = sel(); if (!c) return;
    if (fxOf(c).zoom <= 1) { toast("Zoom sudah di ukuran asli (1×)"); return; }
    setFx(c, { zoom: 1, motion: "static", px: 0.5, py: 0.5 }, "kembalikan zoom");
    fxToast("Zoom dikembalikan ke 1×");
  };
  $("fxZoomReset").onclick = resetZoom;
  $("zoomChipReset").onclick = (e) => { e.stopPropagation(); resetZoom(); };
  $("fxUndo").onclick = undoFx;
  $("fxReset").onclick = () => {
    const c = sel(); if (!c) return;
    if (!c.fx) { toast("Klip ini belum punya efek"); return; }
    pushFx("kembalikan semula", [c]); delete c.fx;
    updateFxUI(); refreshCard(); markDirty(); fxToast("Semua efek klip ini dikembalikan semula");
  };
  $("fxAll").onclick = () => {
    const c = sel(); if (!c) return;
    const f = fxOf(c);
    pushFx("terapkan ke semua klip", state.clips);
    state.clips.forEach((x) => { x.fx = { ...f }; });
    renderClips(); updateFxUI(); markDirty(); fxToast(`Efek diterapkan ke ${state.clips.length} klip`);
  };
  $("fxCenter").onclick = () => { const c = sel(); if (!c) return; setFx(c, { px: 0.5, py: 0.5 }, "titik fokus"); showFocusDot(c); };
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.code === "KeyZ" && !e.target.matches("input[type=text], textarea") && fxHist.length && !paintMode) { e.preventDefault(); undoFx(); }
  });

  // pilih titik fokus: hanya saat tombol 🎯 ditekan (klik biasa di layar tidak mengubah apa pun)
  function setPick(on) {
    pickMode = on && !!sel(); pickClip = pickMode ? sel() : null;
    stage.classList.toggle("focus-pick", pickMode);
    $("pickBadge").hidden = !pickMode;
    $("fxPick").classList.toggle("active", pickMode);
    $("fxPick").textContent = pickMode ? "Batal pilih" : "🎯 Pilih di layar";
    if (pickMode) { if (paintMode) setPaint(false); video.pause(); }
  }
  $("fxPick").onclick = () => setPick(!pickMode);
  $("pickCancel").onclick = (e) => { e.stopPropagation(); setPick(false); };
  document.addEventListener("keydown", (e) => { if (e.code === "Escape" && pickMode) { setPick(false); e.stopPropagation(); } }, true);
  stage.addEventListener("pointerdown", (e) => { if (pickMode && !seq && sel() && !e.target.closest(".paint-badge, .zoom-chip")) focusTap = [e.clientX, e.clientY]; });
  stage.addEventListener("pointerup", (e) => {
    const c = sel();
    if (!pickMode || !focusTap || seq || !c) { focusTap = null; return; }
    const moved = Math.hypot(e.clientX - focusTap[0], e.clientY - focusTap[1]);
    focusTap = null;
    if (moved > 8) return;
    const r = stage.getBoundingClientRect();
    const patch = { px: clamp((e.clientX - r.left) / r.width, 0, 1), py: clamp((e.clientY - r.top) / r.height, 0, 1) };
    const wasFlat = fxOf(c).zoom <= 1;
    if (wasFlat) patch.zoom = 1.5;
    setFx(c, patch, "titik fokus zoom");
    setPick(false); showFocusDot(c);
    fxToast(wasFlat ? "Titik fokus dipilih, zoom 1.5×" : "Titik fokus zoom dipilih");
  });
  function showFocusDot(c) {
    const f = fxOf(c);
    let d = stage.querySelector(".focus-dot");
    if (!d) { d = document.createElement("div"); d.className = "focus-dot"; stage.appendChild(d); }
    d.style.left = f.px * 100 + "%"; d.style.top = f.py * 100 + "%"; d.hidden = false;
    clearTimeout(d._t); d._t = setTimeout(() => (d.hidden = true), 1200);
  }

  // ------------------------------------------------------------ kuas blur teks
  const BLUR_DEF = { strokes: [], strength: 2, style: "blur" };
  const blurOf = (c) => { if (!c.blur) c.blur = { ...BLUR_DEF, strokes: [] }; return c.blur; };
  const masks = new WeakMap(); // klip -> {ver, canvas}
  function maskFor(c) {
    const b = c.blur;
    if (!b || !b.strokes.length) return null;
    const m = mediaOf(c) || {};
    let cache = masks.get(c);
    if (cache && cache.ver === b.ver) return cache.canvas;
    const mw = 640, mh = Math.max(2, Math.round(640 * (m.h || 16) / (m.w || 9)));
    const cvs = (cache && cache.canvas) || document.createElement("canvas");
    cvs.width = mw; cvs.height = mh;
    const x = cvs.getContext("2d");
    x.clearRect(0, 0, mw, mh);
    x.lineCap = "round"; x.lineJoin = "round";
    for (const st of b.strokes) {
      x.globalCompositeOperation = st.erase ? "destination-out" : "source-over";
      x.strokeStyle = x.fillStyle = "#fff";
      const r = st.r * mw;
      if (st.pts.length === 1) { x.beginPath(); x.arc(st.pts[0][0] * mw, st.pts[0][1] * mh, r, 0, 7); x.fill(); continue; }
      x.lineWidth = r * 2;
      x.beginPath(); x.moveTo(st.pts[0][0] * mw, st.pts[0][1] * mh);
      for (const [u, v] of st.pts.slice(1)) x.lineTo(u * mw, v * mh);
      x.stroke();
    }
    x.globalCompositeOperation = "source-over";
    masks.set(c, { ver: b.ver, canvas: cvs });
    return cvs;
  }
  function blurOpt(c, tint) {
    const mask = maskFor(c);
    if (!mask) return null;
    return { mask, strength: c.blur.strength, style: c.blur.style, tint };
  }
  const bump = (c) => { blurOf(c).ver = (c.blur.ver || 0) + 1; markDirty(); };
  function updateBrushUI() {
    const c = sel();
    $("brushCard").classList.toggle("disabled", !c);
    const b = c ? blurOf(c) : BLUR_DEF;
    $("brushStr").value = b.strength; $("brushStyle").value = b.style;
    $("brushStrVal").textContent = { 1: "lembut", 1.25: "lembut", 1.5: "sedang", 1.75: "sedang", 2: "kuat", 2.25: "kuat", 2.5: "sangat kuat", 2.75: "sangat kuat", 3: "maksimal" }[b.strength] || b.strength;
    $("brushSizeVal").textContent = $("brushSize").value + "%";
    $("brushSummary").textContent = !c ? "pilih klip dulu" : b.strokes.length ? `${b.strokes.length} sapuan` : "belum ada area blur";
    $("brushUndo").disabled = !c || !b.strokes.length; $("brushClear").disabled = !c || !b.strokes.length;
  }
  function setPaint(on) {
    if (on && pickMode) setPick(false);
    if (on && !sel()) { toast("Pilih klip dulu", "warn"); return; }
    if (on && seq) stopSequence();
    paintMode = on;
    if (on) video.pause();
    stage.classList.toggle("painting", on);
    $("paintBadge").hidden = !on;
    $("brushCursor").hidden = true;
    for (const id of ["brushToggle", "btnBrush"]) {
      $(id).classList.toggle("active", on);
      $(id).textContent = on ? "✓ Selesai mengecat" : id === "btnBrush" ? "🖌 Blur teks" : "🖌 Mulai mengecat";
    }
    if (on) {
      $("tabs").querySelector('[data-tab="efek"]').click();
      if (!IS_PHONE) $("brushCard").scrollIntoView({ block: "start" });
      toast("Sapukan kuas ke tulisan di layar pratinjau");
    }
    markDirty();
  }
  $("brushToggle").onclick = () => setPaint(!paintMode);
  $("btnBrush").onclick = () => setPaint(!paintMode);
  $("paintDone").onclick = (e) => { e.stopPropagation(); setPaint(false); };
  $("brushMode").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-m]"); if (!b) return;
    brushErase = b.dataset.m === "erase";
    for (const x of $("brushMode").children) x.classList.toggle("on", x === b);
    $("brushCursor").classList.toggle("erase", brushErase);
  });
  $("brushSize").addEventListener("input", updateBrushUI);
  $("brushStr").addEventListener("input", (e) => { const c = sel(); if (!c) return; blurOf(c).strength = parseFloat(e.target.value); bump(c); updateBrushUI(); });
  $("brushStyle").addEventListener("input", (e) => { const c = sel(); if (!c) return; blurOf(c).style = e.target.value; bump(c); });
  $("brushUndo").onclick = () => { const c = sel(); if (!c || !c.blur) return; c.blur.strokes.pop(); bump(c); updateBrushUI(); refreshCard(); };
  $("brushClear").onclick = () => { const c = sel(); if (!c || !c.blur) return; c.blur.strokes = []; bump(c); updateBrushUI(); refreshCard(); toast("Area blur dihapus"); };
  $("brushSame").onclick = () => {
    const c = sel(); if (!c) return;
    const b = blurOf(c);
    let n = 0;
    for (const x of state.clips) if (x !== c && x.media === c.media) { x.blur = JSON.parse(JSON.stringify(b)); bump(x); n++; }
    renderClips();
    toast(n ? `Area blur disalin ke ${n} klip lain` : "Tidak ada klip lain dari video yang sama", n ? "ok" : "warn");
  };
  // koordinat layar -> koordinat video (0..1)
  function toVideo(e) {
    if (!lastRect) return null;
    const r = sc.getBoundingClientRect();
    const cx = (e.clientX - r.left) * (sc.width / r.width), cy = (e.clientY - r.top) * (sc.height / r.height);
    let u = (cx - lastRect.x) / lastRect.w;
    const v = (cy - lastRect.y) / lastRect.h;
    if (lastRect.flip) u = 1 - u;
    return [clamp(u, -0.05, 1.05), clamp(v, -0.05, 1.05)];
  }
  function moveCursor(e) {
    const cur = $("brushCursor");
    if (!paintMode || !lastRect) { cur.hidden = true; return; }
    const r = stage.getBoundingClientRect();
    const d = (parseFloat($("brushSize").value) / 100) * 2 * lastRect.w * (r.width / sc.width);
    cur.hidden = false;
    cur.style.width = cur.style.height = d + "px";
    cur.style.left = e.clientX - r.left + "px"; cur.style.top = e.clientY - r.top + "px";
  }
  stage.addEventListener("pointerdown", (e) => {
    if (!paintMode || seq || e.target.closest(".paint-badge")) return;
    const c = sel(), p = toVideo(e);
    if (!c || !p) return;
    e.preventDefault();
    stage.setPointerCapture(e.pointerId);
    painting = { erase: brushErase, r: parseFloat($("brushSize").value) / 100, pts: [p] };
    blurOf(c).strokes.push(painting); bump(c); moveCursor(e);
  });
  stage.addEventListener("pointermove", (e) => {
    moveCursor(e);
    if (!painting) return;
    const c = sel(), p = toVideo(e);
    if (!c || !p) return;
    const last = painting.pts[painting.pts.length - 1];
    if (Math.hypot(p[0] - last[0], p[1] - last[1]) < 0.004) return;
    painting.pts.push(p); bump(c);
  });
  const endPaint = () => { if (painting) { painting = null; updateBrushUI(); refreshCard(); } };
  stage.addEventListener("pointerup", endPaint);
  stage.addEventListener("pointercancel", endPaint);
  stage.addEventListener("pointerleave", () => { if (!painting) $("brushCursor").hidden = true; });

  // ------------------------------------------------------------ pratinjau layar penuh
  let fsFmt = "9x16", fsIdle = null;
  const fsView = $("fsView"), fsCanvas = $("fsCanvas");
  function sizeFs() {
    const [ew, eh] = exportDims(fsFmt);
    const ar = ew / eh, vw = window.innerWidth, vh = window.innerHeight;
    let w = vw, h = vw / ar;
    if (h > vh) { h = vh; w = vh * ar; }
    fsCanvas.style.width = Math.floor(w) + "px"; fsCanvas.style.height = Math.floor(h) + "px";
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const pw = Math.min(ew, Math.round(w * dpr));
    fsCanvas.width = Math.round(pw / 2) * 2; fsCanvas.height = Math.round(pw / ar / 2) * 2;
  }
  function fsWake() {
    fsView.classList.remove("idle");
    clearTimeout(fsIdle);
    fsIdle = setTimeout(() => { if (seq && seq.fs) fsView.classList.add("idle"); }, 2500);
  }
  fsView.addEventListener("pointermove", fsWake);
  fsView.addEventListener("pointerdown", fsWake);
  async function openFs(f) {
    if (!state.clips.length) { toast("Tambahkan video dulu", "warn"); return; }
    fsFmt = isRank() ? "9x16" : (f || aspect);
    if (paintMode) setPaint(false);
    if (seq) stopSequence();
    audio(); unlockVideos();
    fsView.hidden = false;
    if (fsView.requestFullscreen && !document.fullscreenElement) { try { await fsView.requestFullscreen({ navigationUI: "hide" }); } catch (_) {} }
    playFs();
  }
  async function playFs() {
    if (seq) { stopSequence(); await new Promise((r) => setTimeout(r, 60)); }
    $("fsSeg").hidden = isRank();
    for (const b of $("fsSeg").children) b.classList.toggle("on", b.dataset.f === fsFmt);
    $("fsInfo").textContent = (isRank() ? "Ranking Shorts" : "Jeda Football Core") + " · " + (fsFmt === "9x16" ? "9:16" : "16:9") + " · pratinjau";
    $("fsPlay").textContent = "↻ Putar dari awal";
    sizeFs(); fsWake();
    try { await runSequence({ fmt: fsFmt, record: false, canvas: fsCanvas, fs: true }); }
    catch (e) { toast("Pratinjau gagal: " + e.message, "err"); }
    if (seq && seq.fs) seq = null;
    if (AC && AC.state === "suspended") AC.resume().catch(() => {});
    if (!fsView.hidden) { $("fsPlay").textContent = "↻ Putar lagi"; fsView.classList.remove("idle"); clearTimeout(fsIdle); }
  }
  function fsProgress(s) {
    $("fsBar").style.width = (s.total ? clamp(s.elapsed / s.total, 0, 1) * 100 : 0).toFixed(1) + "%";
    $("fsTime").textContent = `${fmt(s.elapsed)} / ${fmt(s.total)}`;
  }
  async function closeFs() {
    if (fsView.hidden) return;
    if (seq && seq.fs) stopSequence();
    fsView.hidden = true;
    if (document.fullscreenElement) { try { await document.exitFullscreen(); } catch (_) {} }
    selectClip(selId);
  }
  document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement && !fsView.hidden) closeFs(); else if (!fsView.hidden) sizeFs(); });
  window.addEventListener("resize", () => { if (!fsView.hidden) sizeFs(); });
  $("fsClose").onclick = closeFs;
  $("fsPlay").onclick = () => { audio(); unlockVideos(); playFs(); };
  $("fsSeg").addEventListener("click", (e) => { const b = e.target.closest("button[data-f]"); if (b && b.dataset.f !== fsFmt) { fsFmt = b.dataset.f; playFs(); } });
  $("fsExport").onclick = async () => { const f = fsFmt; await closeFs(); (f === "16x9" && !isRank() ? openSplit() : startExport(f)); };
  document.addEventListener("keydown", (e) => { if (e.code === "Escape" && !fsView.hidden) closeFs(); }, true);
  $("btnFs").onclick = () => openFs(aspect);
  $("btnFs2").onclick = () => { closeExportMenu(); openFs(aspect); };

  // ------------------------------------------------------------ tambah video
  function thumbOf(url) {
    return new Promise((resolve) => {
      const v = document.createElement("video");
      v.muted = true; v.preload = "auto"; v.src = url;
      const fail = () => resolve({ thumb: "", duration: 0, ok: false });
      const to = setTimeout(fail, 15000);
      v.onerror = () => { clearTimeout(to); fail(); };
      v.onloadedmetadata = () => { v.currentTime = Math.min(0.5, (v.duration || 1) / 3); };
      v.onseeked = () => {
        clearTimeout(to);
        const c = document.createElement("canvas");
        const w = 160, h = Math.round(160 * (v.videoHeight || 9) / (v.videoWidth || 16));
        c.width = w; c.height = Math.max(1, h);
        let thumb = "";
        try { c.getContext("2d").drawImage(v, 0, 0, w, h); thumb = c.toDataURL("image/jpeg", 0.7); } catch (_) {}
        resolve({ thumb, duration: v.duration || 0, ok: !!v.videoWidth, w: v.videoWidth, h: v.videoHeight });
      };
    });
  }
  async function addVideos(files) {
    const vids = [...files].filter((f) => f.type.startsWith("video/") || /\.(mp4|mov|m4v|webm|mkv|avi)$/i.test(f.name));
    if (!vids.length) { toast("File itu bukan video", "warn"); return; }
    let last = null, ok = 0;
    for (const f of vids) {
      const row = document.createElement("div");
      row.className = "upl"; row.innerHTML = `<span>${esc(f.name)}</span><div class="bar"><i style="width:60%"></i></div>`;
      $("uploads").appendChild(row);
      const url = URL.createObjectURL(f);
      const info = await thumbOf(url);
      row.remove();
      if (!info.ok) {
        URL.revokeObjectURL(url);
        toast(`“${f.name}” tidak bisa diputar di browser ini (mungkin format HEVC). Coba Chrome/Edge terbaru, atau simpan ulang videonya sebagai MP4 H.264.`, "err");
        continue;
      }
      const id = uid();
      state.media[id] = { id, name: f.name, url, duration: info.duration, thumb: info.thumb, w: info.w, h: info.h };
      const clip = { id: uid(), media: id, in: 0, out: snap(info.duration), label: "", note: "" };
      state.clips.push(clip);
      last = clip.id; ok++;
      renderClips();
    }
    if (last) { selectClip(last); toast(`${ok} video ditambahkan`, "ok"); }
  }
  $("mbPreview").onclick = () => openFs(aspect);
  $("mbSettings").onclick = () => $("tabs").scrollIntoView({ behavior: "smooth", block: "start" });
  $("mbExport").onclick = openExportMenu;
  for (const id of ["fileInput", "fileInput2", "fileInput3"]) $(id).onchange = (e) => { addVideos(e.target.files); e.target.value = ""; };
  let dragDepth = 0;
  const hasFiles = (e) => [...(e.dataTransfer?.types || [])].includes("Files");
  window.addEventListener("dragenter", (e) => { if (hasFiles(e)) { dragDepth++; $("dropOverlay").hidden = false; } });
  window.addEventListener("dragleave", (e) => { if (hasFiles(e) && --dragDepth <= 0) { dragDepth = 0; $("dropOverlay").hidden = true; } });
  window.addEventListener("dragover", (e) => { if (hasFiles(e)) e.preventDefault(); });
  window.addEventListener("drop", (e) => {
    if (!hasFiles(e)) return;
    e.preventDefault(); dragDepth = 0; $("dropOverlay").hidden = true;
    addVideos(e.dataTransfer.files);
  });

  // ------------------------------------------------------------ audio: backsound & musik
  function renderAudioNames() {
    $("bsName").textContent = state.backsound || "Bawaan";
    $("musicName").textContent = state.music || "Tidak ada";
  }
  $("bsInput").onchange = async (e) => {
    const f = e.target.files[0]; e.target.value = "";
    if (!f) return;
    try { bsBuf = await decodeFile(f); state.backsound = f.name; renderAudioNames(); toast("Backsound diganti", "ok"); }
    catch (_) { toast("File audio itu tidak bisa dibaca", "err"); }
  };
  $("btnBsReset").onclick = () => { bsBuf = null; state.backsound = null; renderAudioNames(); };
  $("btnBsTest").onclick = async () => { audio(); const b = await backsoundBuffer().catch(() => null); playBuffer(b, clamp(S().backsound_volume, 0, 2)); };
  $("musicInput").onchange = async (e) => {
    const f = e.target.files[0]; e.target.value = "";
    if (!f) return;
    try { musicBuf = await decodeFile(f); state.music = f.name; renderAudioNames(); toast("Musik latar ditambahkan", "ok"); }
    catch (_) { toast("File audio itu tidak bisa dibaca", "err"); }
  };
  $("btnMusicRemove").onclick = () => { musicBuf = null; state.music = null; renderAudioNames(); };

  $("btnReset").onclick = () => {
    if (!confirm("Mulai proyek baru? Semua klip di daftar akan dihapus. Pengaturan teks tetap tersimpan.")) return;
    if (seq) stopSequence();
    for (const m of Object.values(state.media)) URL.revokeObjectURL(m.url);
    state.media = {}; state.clips = []; selId = null;
    renderClips(); selectClip(null);
    toast("Proyek baru siap");
  };
  window.addEventListener("beforeunload", (e) => { if (state.clips.length || results.length) { e.preventDefault(); e.returnValue = ""; } });

  // ------------------------------------------------------------ mulai
  bindSettings(); applyTemplate(); renderClips(); renderAudioNames(); renderResults(); selectClip(null);
  Ranking.loadFonts();
  document.fonts && document.fonts.load('500 40px Montserrat').catch(() => {});
  window.__fce = { state, startExport, results };
})();
