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
    quality: "terbaik", resolution: "1080", fps: 60, hd_look: false,
    rk_title1: "RANKING", rk_title2: "FOOTBALL CORE", rk_color1: "#ffffff", rk_color2: "#ff2b3d",
    rk_title_font: "barlow", rk_title_size: 94, rk_title_y: 14,
    rk_subtitle: "The last one is the craziest (fr)", rk_center: "football core.",
    rk_label_color: "#ff2b3d", rk_countdown: true, rk_accumulate: false,
    rk_gap_duration: 0.6, rk_gap_at_end: true, rk_fit: "fill",
    loop_end: false, loop_seconds: 2, split_mode: "both", split_max_sec: 0, split_max_clips: 8, split8: true,
    auto_landscape: true, auto_blur_text: false, asli: true,
  };
  const BITRATE = { terbaik: 32e6, tinggi: 16e6, cepat: 8e6 }; // untuk 1080p60

  function loadSettings() {
    try { return mergeSettings(JSON.parse(localStorage.getItem(STORE) || "{}")); } catch (_) { return { ...DEFAULTS }; }
  }
  // Pengaturan lama (sebelum "video tampil sesuai aslinya"): matikan blur otomatis satu kali, pakai kualitas terbaik.
  function mergeSettings(old) {
    const s = { ...DEFAULTS, ...old };
    if (Object.keys(old).length && !old.asli) { s.auto_blur_text = false; if (s.quality === "tinggi") s.quality = "terbaik"; s.asli = true; }
    if (!old.split8) { s.split_max_sec = 0; s.split_max_clips = 8; s.split8 = true; } // sekarang: 8 klip per Short, tanpa batas durasi
    return s;
  }
  const IS_PHONE = window.matchMedia("(max-width: 760px), (hover: none) and (pointer: coarse)").matches;
  if (IS_PHONE) DEFAULTS.fps = 30;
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
  $("codecInfo").textContent = (typeof VideoEncoder !== "undefined" && window.Mp4Muxer) ? "Export dirender per frame (MP4 H.264): gambar mulus dan suara selalu sinkron, berapa pun kecepatan laptop." : canRecord ? `Format file export di browser ini: ${EXT.toUpperCase()}${EXT === "mp4" ? " (H.264 + AAC)" : ""}.` : "";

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
  let AC = null, master, recDest = null, clipGain = new Map(), bsBuf = null, bsDefault = {}, musicBuf = null;
  function audio() {
    if (AC) { if (AC.state === "suspended" && !(seq && seq.paused)) AC.resume().catch(() => {}); return AC; }
    // HP: buffer besar ("playback") supaya backsound & musik tidak serak saat prosesor sibuk
    AC = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: IS_PHONE ? "playback" : "interactive", sampleRate: 48000 });
    master = AC.createGain(); master.connect(AC.destination);
    if (!IS_PHONE) routeVideos();
    return AC;
  }
  // Lewatkan suara video ke Web Audio. Di HP hanya dipakai saat mode rekam: untuk memutar biasa, suara video
  // langsung dari pemutar bawaan HP (jauh lebih tahan terhadap prosesor sibuk, tidak serak / putus-putus).
  function routeVideos() {
    if (clipGain.size) return;
    for (const v of [vA, vB]) {
      const g = AC.createGain();
      AC.createMediaElementSource(v).connect(g); g.connect(master);
      clipGain.set(v, g); v.volume = 1;
    }
    updateClipGain();
  }
  document.addEventListener("pointerdown", () => audio(), { capture: true });
  document.addEventListener("keydown", () => audio(), { capture: true });
  function updateClipGain() {
    const v = S().clip_audio ? clamp(S().clip_volume, 0, 2) : 0;
    if (!clipGain.size) { vA.volume = vB.volume = Math.min(1, v); return; }
    for (const g of clipGain.values()) g.gain.value = v;
  }
  async function decodeFile(fileOrBuf) {
    const ab = fileOrBuf instanceof ArrayBuffer ? fileOrBuf : await fileOrBuf.arrayBuffer();
    return await audio().decodeAudioData(ab);
  }
  // Suara jeda bawaan dipilih otomatis: 16:9 (YouTube long) dan 9:16 (Shorts) punya suara sendiri.
  const BS_FILE = { "16x9": "backsound_long.mp3", "9x16": "backsound_jeda.mp3" };
  async function backsoundBuffer(f) {
    if (bsBuf) return bsBuf; // pilihan sendiri berlaku untuk semua format
    const name = BS_FILE[f] || BS_FILE["9x16"];
    if (!bsDefault[name]) {
      let ab;
      const b64 = window.FC_BACKSOUND_B64 && window.FC_BACKSOUND_B64[name];
      if (b64) { // versi satu file (dibuka langsung dari komputer)
        const bin = atob(b64), u = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
        ab = u.buffer;
      } else ab = await (await fetch(name)).arrayBuffer();
      bsDefault[name] = trimLead(await decodeFile(ab));
    }
    return bsDefault[name];
  }
  // buang hening di awal file supaya suara pas dengan mulainya jeda
  function trimLead(buf) {
    const ch = [...Array(buf.numberOfChannels)].map((_, i) => buf.getChannelData(i));
    let n = 0;
    while (n < buf.length && ch.every((d) => Math.abs(d[n]) < 0.006)) n++;
    n = Math.max(0, n - Math.round(buf.sampleRate * 0.003));
    if (n < buf.sampleRate * 0.02 || n >= buf.length) return buf;
    const out = audio().createBuffer(ch.length, buf.length - n, buf.sampleRate);
    ch.forEach((d, i) => out.copyToChannel(d.subarray(n), i));
    return out;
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
    applyTemplate(); renderClips(); selectClip(selId, true); save();
    toast(isRank() ? "Template Ranking Top 5 (Shorts 9:16) aktif" : "Template Jeda Football Core aktif");
  });
  function applyTemplate() {
    const t = S().template || "jeda";
    for (const b of $("tplSwitch").children) b.classList.toggle("on", b.dataset.tpl === t);
    document.querySelectorAll("[data-tpl]").forEach((el) => { if (!el.closest("#tplSwitch")) el.hidden = el.dataset.tpl !== t; });
    $("aspectSeg").hidden = t === "ranking";
    if (t === "ranking") setAspect("9x16");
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
        if (k === "auto_landscape" && nv) { const r = landscapeFirst(); renderClips(); selectClip(selId); if (r.moved) toast(`${r.n} video landscape dipindah ke awal`, "ok"); }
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
    applyStageLook(); updateFitBar();
  }
  $("aspectSeg").addEventListener("click", (e) => { const b = e.target.closest("button[data-aspect]"); if (b) setAspect(b.dataset.aspect); });

  // ------------------------------------------------------------ stage (canvas)
  const fitFor = (f) => (isRank() ? S().rk_fit : (S()["fit_" + f] || "fit"));
  // pilihan layar per klip ("Penuh layar" dll.) didahulukan dari pengaturan template
  const fitOf = (c, f) => (c && c.fits && c.fits[f]) || fitFor(f);
  const aspectOf = (c) => { const m = mediaOf(c); return (m && (m.cAspect || m.w / m.h)) || 0; };
  const needsFit = (c, f) => { const a = aspectOf(c); return a > 0 && (f === "9x16" ? a > 0.75 : a < 1.4); }; // bentuk video beda dengan layar
  const setFit = (c, f, v) => { c.fits = { ...c.fits, [f]: v }; };
  let forceGapStyle = null; // dipakai saat export Shorts hasil pecahan video long
  function gapStyleFor(f) {
    if (isRank()) return "plain";
    if (forceGapStyle) return forceGapStyle;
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
  // Gambar ulang hanya saat ada frame video baru (video 30 fps tidak perlu digambar 60-120x per detik).
  const newFrame = new Map(), lastDraw = new Map();
  for (const v of [vA, vB]) if (v.requestVideoFrameCallback) {
    const f = () => { newFrame.set(v, true); v.requestVideoFrameCallback(f); };
    v.requestVideoFrameCallback(f);
  }
  function hasNewFrame(v) {
    const now = performance.now();
    if (v.requestVideoFrameCallback && !newFrame.get(v) && now - (lastDraw.get(v) || 0) < 200) return false;
    newFrame.set(v, false); lastDraw.set(v, now);
    return true;
  }
  // HP: kalau klip tidak memakai blur / warna / glitch, video ASLI ditampilkan langsung oleh pemutar HP
  // (tanpa digambar ulang), kanvas di atasnya hanya berisi teks. Selain itu digambar di kanvas seperti biasa.
  const vids = $("vids");
  function showDirect(cvs, v, r) {
    vids.classList.toggle("direct", !!v);
    for (const e of [vA, vB]) {
      const css = e === v ? `left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px;opacity:1;transform:${r.flip ? "scaleX(-1)" : "none"}` : "";
      if (e._css !== css) { e.style.cssText = css; e._css = css; }
    }
    if (!v) return;
    const box = `left:${cvs.offsetLeft}px;top:${cvs.offsetTop}px;width:${cvs.offsetWidth}px;height:${cvs.offsetHeight}px`;
    if (vids._css !== box) { vids.style.cssText = box; vids._css = box; }
  }
  function paintCanvas(cvs, o) {
    const W = cvs.width, H = cvs.height, ctx = cvs.getContext("2d");
    if (IS_PHONE && o.mode === "clip" && !o.blur && !o.edge && !(o.fx && o.fx.filter) && o.video.videoWidth) {
      const r = FC.fitRect(W, H, o.video, o.fit, o.fx), k = cvs.offsetWidth / W;
      const full = r.x <= 1 && r.y <= 1 && r.x + r.w >= W - 1 && r.y + r.h >= H - 1;
      if (k && (o.fit !== "blur" || (full && !(o.fx && (o.fx.cw < 1 || o.fx.ch < 1))))) {
        if (o.onRect) o.onRect(r);
        showDirect(cvs, o.video, { x: r.x * k, y: r.y * k, w: r.w * k, h: r.h * k, flip: r.flip });
        FC.overlay(ctx, W, H, o);
        return;
      }
    }
    if (IS_PHONE) showDirect(cvs, null);
    FC.compose(ctx, W, H, o);
  }
  function drawEditor() {
    const c = sel();
    if (!dirty && (video.paused ? !video.seeking && frameNo % 20 : !hasNewFrame(video))) return;
    dirty = false;
    paintCanvas(sc, {
      tpl: S().template, mode: c ? "clip" : "none", video, fit: fitOf(c, aspect), S: S(), vertical: aspect === "9x16",
      gapStyle: gapStyleFor(aspect), edge: 0, f: frameNo, fx: c ? renderFx(c, video.currentTime, aspect) : null,
      blur: c ? blurOpt(c, paintMode) : null, onRect: (r) => { lastRect = r; },
      textOnClips: textOnClipsFor(aspect), lite: IS_PHONE,
      rank: { clips: state.clips, index: Math.max(0, state.clips.indexOf(c)) },
    });
  }

  // ------------------------------------------------------------ efek klip (zoom, kecepatan, warna)
  const FX_DEF = { zoom: 1, motion: "static", px: 0.5, py: 0.5, speed: 1, bri: 100, con: 100, sat: 100, flip: false };
  const fxOf = (c) => ({ ...FX_DEF, ...((c && c.fx) || {}) });
  const speedOf = (c) => fxOf(c).speed || 1;
  const lenOf = (c) => Math.max(0, c.out - c.in) / speedOf(c); // durasi di hasil akhir
  const smooth = (x) => x * x * (3 - 2 * x);
  function renderFx(c, t, fmt) {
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
    const out = { z, px: f.px, py: f.py, flip: f.flip, filter: fl.join(" ") };
    if (c.fits && (c.fits[fmt] === "fill" || c.fits[fmt] === "blur")) { // ukur dari ISI video (bar hitam bawaan file dibuang)
      const m = mediaOf(c), a = m ? m.w / m.h : 0, k = a ? aspectOf(c) / a : 1;
      out.pan = c.pan ?? 0.5; 
      // dilebihkan 4% supaya tidak tersisa garis hitam di tepi
      out.cw = k < 0.97 ? k * 0.96 : 1; out.ch = 1 / k < 0.97 ? 0.96 / k : 1;
    }
    return out;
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
    if (hasBlur(c)) tags.push(c.blur.rects && c.blur.rects.length && !c.blur.strokes.length ? "blur otomatis" : "blur");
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
          <div class="name" title="${esc(m.name)}">${isLand(c) ? `<span class="orient-tag" title="Isi video landscape">▭ landscape</span>` : ""}${esc(m.name)}</div>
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
    const nl = state.clips.filter(isLand).length;
    $("landBar").hidden = n < 2;
    $("landInfo").textContent = nl ? `${nl} landscape · ${n - nl} lainnya` : "belum ada video landscape";
    updateLoopUI();
    updateClipText(); updateNav();
  }
  // tombol pindah klip di bawah garis potong
  function updateNav() {
    const n = state.clips.length, i = state.clips.indexOf(sel());
    $("clipNav").hidden = n < 2 || i < 0;
    $("btnPrevClip").disabled = i <= 0;
    $("clipPos").textContent = `${i + 1} / ${n}`;
    updateFitBar();
    $("btnNextClip").textContent = i < n - 1 ? "Video berikutnya ›" : "✓ Selesai, Export";
  }
  // ---- menu ukuran layar: muncul sendiri kalau bentuk video beda dengan layar (mis. video 16:9 di layar 9:16)
  const FIT_MSG = { fill: "Penuh layar. Geser video kiri–kanan untuk atur bagian yang tampil", fit: "Video utuh dengan bar hitam", blur: "Video utuh dengan latar blur" };
  function updateFitBar() {
    const c = sel(), show = !!c && needsFit(c, aspect), v = c ? fitOf(c, aspect) : "";
    $("fitBar").hidden = !show;
    for (const b of $("fitSeg").children) b.classList.toggle("on", b.dataset.fit === v);
    $("fitAll").hidden = state.clips.filter((x) => needsFit(x, aspect)).length < 2;
    stage.classList.toggle("can-pan", canPan());
  }
  function canPan() { const c = sel(); return !!c && !paintMode && !pickMode && !seq && needsFit(c, aspect) && !!(c.fits && c.fits[aspect] === "fill"); }
  function afterFit(v) { updateFitBar(); markDirty(); if (v) toast(FIT_MSG[v], "ok"); }
  $("fitSeg").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-fit]"), c = sel();
    if (!b || !c) return;
    if (seq) stopSequence();
    setFit(c, aspect, b.dataset.fit); afterFit(b.dataset.fit);
  });
  $("fitAll").onclick = () => {
    const c = sel(); if (!c) return;
    const v = fitOf(c, aspect), all = state.clips.filter((x) => needsFit(x, aspect));
    for (const x of all) setFit(x, aspect, v);
    afterFit(); toast(`Diterapkan ke ${all.length} klip`, "ok");
  };
  let fitClips = [];
  function askFit(clips) { // langsung ditanyakan setelah impor
    fitClips = clips.filter((c) => needsFit(c, aspect));
    if (!fitClips.length) return;
    const wide = aspect === "9x16";
    $("fmTitle").textContent = `${fitClips.length} video ${wide ? "landscape" : "portrait"} di layar ${wide ? "9:16" : "16:9"}`;
    $("fitModal").hidden = false;
  }
  const closeFit = () => { $("fitModal").hidden = true; };
  $("fmClose").onclick = closeFit;
  $("fitModal").addEventListener("click", (e) => {
    if (e.target.id === "fitModal") { closeFit(); return; }
    const b = e.target.closest("button[data-fit]"); if (!b) return;
    for (const c of fitClips) setFit(c, aspect, b.dataset.fit);
    closeFit(); afterFit(b.dataset.fit);
  });
  document.addEventListener("keydown", (e) => { if (e.code === "Escape" && !$("fitModal").hidden) { closeFit(); e.stopPropagation(); } }, true);
  // geser video di layar saat "Penuh layar"
  let pan = null;
  stage.addEventListener("pointerdown", (e) => {
    if (!canPan() || e.target.closest("button, label")) return;
    const c = sel();
    pan = { c, x: e.clientX, y: e.clientY, p: c.pan ?? 0.5 };
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener("pointermove", (e) => {
    if (!pan || !lastRect) return;
    const box = stage.getBoundingClientRect(), k = box.width / sc.width, f = renderFx(pan.c, video.currentTime, aspect);
    const overX = (lastRect.w * f.cw) * k - box.width, overY = (lastRect.h * f.ch) * k - box.height;
    const d = overX > overY ? (e.clientX - pan.x) / overX : (e.clientY - pan.y) / Math.max(1, overY);
    pan.c.pan = clamp(pan.p - d, 0, 1); markDirty();
  });
  for (const ev of ["pointerup", "pointercancel"]) stage.addEventListener(ev, () => { pan = null; });

  function goClip(d) {
    const i = state.clips.indexOf(sel()), c = state.clips[i + d];
    if (i < 0) return;
    if (c) selectClip(c.id); else if (d > 0) openExportMenu();
  }
  $("btnPrevClip").onclick = () => goClip(-1);
  $("btnNextClip").onclick = () => goClip(1);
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
    updateClipText(); updateFxUI(); updateBrushUI(); updateNav();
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
      if (!IS_PHONE || frameNo % 4 === 0) updateTrim();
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
    const bs = await backsoundBuffer(s.fmt).catch(() => null);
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
    // jeda hitam polos cukup digambar sekali; klip digambar saat ada frame baru
    const still = it.gap && gapStyleFor(s.fmt) === "plain";
    if (s.record || s.drawnK !== s.k || (it.gap ? !still : edge || hasNewFrame(s.cur))) { draw(s, it, edge, t); s.drawnK = s.k; }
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
    const cvs = s.canvas;
    (s.record ? (c, o) => FC.compose(c.getContext("2d"), c.width, c.height, o) : paintCanvas)(cvs, {
      tpl: S().template, mode: it.gap ? "gap" : "clip", video: s.cur, fit: fitOf(it.clip, s.fmt), S: S(),
      vertical: s.fmt === "9x16", gapStyle: gapStyleFor(s.fmt), edge, f: frameNo,
      fx: it.gap ? null : renderFx(it.clip._src || it.clip, t, s.fmt), textOnClips: textOnClipsFor(s.fmt),
      blur: it.gap ? null : blurOpt(it.clip._src || it.clip, false), lite: IS_PHONE && !s.record,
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
    const k = S().resolution === "1440" ? 4 / 3 : S().resolution === "720" ? 2 / 3 : 1;
    const [w, h] = f === "9x16" ? [1080, 1920] : [1920, 1080];
    return [Math.round(w * k / 2) * 2, Math.round(h * k / 2) * 2];
  }
  function startRecorder(s) {
    const stream = s.canvas.captureStream(60);
    routeVideos();
    if (!recDest) recDest = AC.createMediaStreamDestination();
    master.connect(recDest);
    for (const tr of recDest.stream.getAudioTracks()) stream.addTrack(tr);
    const k = S().resolution === "1440" ? 1.8 : 1;
    const rec = new MediaRecorder(stream, { mimeType: MIME || undefined, videoBitsPerSecond: Math.round((BITRATE[S().quality] || BITRATE.terbaik) * k), audioBitsPerSecond: 320000 });
    const chunks = [];
    rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
    rec.onstop = () => { try { master.disconnect(recDest); } catch (_) {} s.resolve(s.cancelled ? null : new Blob(chunks, { type: (MIME || "video/webm").split(";")[0] })); };
    rec.start(1000);
    s.rec = rec;
  }
  // ------------------------------------------------------------ export render per frame (WebCodecs)
  // Video digambar frame demi frame dengan cap waktu pasti (bukan rekam layar), suara dirakit
  // terpisah di timeline yang sama (OfflineAudioContext). Hasil: tidak patah dan suara selalu sinkron.
  const OFF_BITRATE = { terbaik: 20e6, tinggi: 12e6, cepat: 6e6 }; // untuk 1080p60
  const CAN_OFFLINE = typeof VideoEncoder !== "undefined" && typeof AudioEncoder !== "undefined" &&
    typeof VideoFrame !== "undefined" && typeof AudioData !== "undefined" && typeof OfflineAudioContext !== "undefined" &&
    typeof window.Mp4Muxer !== "undefined";
  const mediaAudio = new Map(); // media id -> AudioBuffer | null
  async function audioOfMedia(m) {
    if (mediaAudio.has(m.id)) return mediaAudio.get(m.id);
    let buf = null;
    try { const ab = m.file ? await m.file.arrayBuffer() : await (await fetch(m.url)).arrayBuffer(); buf = await audio().decodeAudioData(ab); } catch (_) { buf = null; }
    mediaAudio.set(m.id, buf);
    return buf;
  }
  // Encoder HP berbeda-beda: ada yang menolak 60 fps, level tinggi, atau ukuran yang bukan kelipatan 16 (1080!).
  // Jadi tiap setelan DICOBA sungguhan dulu, dari yang diminta sampai yang paling ringan, dan dipakai yang berhasil.
  const pad16 = (n) => Math.ceil(n / 16) * 16;
  function encoderPlans(W, H, fps) {
    const sizes = [[W, H, fps]], small = Math.min(W, H);
    if (fps > 30) sizes.push([W, H, 30]);
    if (small > 1080) sizes.push([Math.round(W * 1080 / small), Math.round(H * 1080 / small), 30]);
    if (small > 720) sizes.push([Math.round(W * 720 / small), Math.round(H * 720 / small), 30]);
    const out = [];
    for (const [w, h, f] of sizes) {
      const big = w * h * f > 1920 * 1088 * 60, lv = big ? "33" : "2a";
      const base = OFF_BITRATE[S().quality] || OFF_BITRATE.terbaik;
      const bitrate = Math.round(base * Math.max(0.3, w * h / (1920 * 1080)) * (f > 30 ? 1 : 0.7));
      for (const [codec, hw, mode, lat] of [["avc1.6400" + lv, "prefer-hardware", "variable", "quality"], ["avc1.6400" + lv, "no-preference", "variable", "quality"],
        ["avc1.4d00" + lv, "no-preference", "variable", "quality"], ["avc1.42e0" + lv, "no-preference", "constant", "realtime"], ["avc1.42e0" + lv, "prefer-software", "variable", "quality"]]) {
        const cfg = { codec, bitrate, framerate: f, bitrateMode: mode, latencyMode: lat, hardwareAcceleration: hw, avc: { format: "avc" } };
        out.push({ w, h, fps: f, mux: "avc", cfg: { ...cfg, width: w, height: h } });
        if (w % 16 || h % 16) out.push({ w, h, fps: f, mux: "avc", pad: true, cfg: { ...cfg, width: pad16(w), height: pad16(h) } });
      }
    }
    // jalan terakhir: VP9 lewat prosesor, selalu tersedia di mesin Chrome
    const [w, h] = sizes[sizes.length - 1];
    out.push({ w, h, fps: 30, mux: "vp9", cfg: { codec: "vp09.00.40.08", width: w, height: h, bitrate: 6e6, framerate: 30, bitrateMode: "variable", latencyMode: "realtime" } });
    return out;
  }
  // Ukuran dilebihkan ke kelipatan 16, lalu kelebihannya dipotong lewat "cropping" di header H.264 (SPS): hasil tetap pas 1080.
  function cropAvcC(desc, right, bottom) {
    try {
      const d = desc instanceof ArrayBuffer ? new Uint8Array(desc) : new Uint8Array(desc.buffer, desc.byteOffset, desc.byteLength);
      const len = (d[6] << 8) | d[7], sps = d.subarray(8, 8 + len), raw = [];
      for (let i = 0; i < sps.length; i++) { if (i > 1 && sps[i] === 3 && !sps[i - 1] && !sps[i - 2]) continue; raw.push(sps[i]); }
      const bits = raw.map((x) => x.toString(2).padStart(8, "0")).join("");
      let p = 32;
      const u = (n) => { p += n; return parseInt(bits.slice(p - n, p), 2); };
      const ue = () => { let z = 0; while (bits[p] === "0") { z++; p++; if (z > 31) throw 0; } p++; return z ? (1 << z) - 1 + u(z) : 0; };
      ue();
      if ([100, 110, 122, 244].includes(raw[1])) { if (ue() === 3) return null; ue(); ue(); u(1); if (u(1)) return null; }
      ue();
      const poc = ue();
      if (poc === 0) ue(); else if (poc === 1) { u(1); ue(); ue(); for (let n = ue(); n > 0; n--) ue(); }
      ue(); u(1); ue(); ue();
      if (!u(1)) return null; // interlaced: tidak dipakai
      u(1);
      const at = p; let c = [0, 0, 0, 0];
      if (u(1)) c = [ue(), ue(), ue(), ue()];
      // encoder sudah memotong sendiri: jangan dipotong dua kali
      const e = (v) => { const b = (v + 1).toString(2); return "0".repeat(b.length - 1) + b; };
      let nb = bits.slice(0, at) + "1" + e(c[0]) + e(Math.max(c[1], right / 2)) + e(c[2]) + e(Math.max(c[3], bottom / 2)) + bits.slice(p, bits.lastIndexOf("1") + 1);
      nb = nb.padEnd(Math.ceil(nb.length / 8) * 8, "0");
      const out = [];
      for (let i = 0, z = 0; i < nb.length; i += 8) { const v = parseInt(nb.slice(i, i + 8), 2); if (z >= 2 && v <= 3) { out.push(3); z = 0; } out.push(v); z = v ? 0 : z + 1; }
      return new Uint8Array([...d.subarray(0, 6), out.length >> 8, out.length & 255, ...out, ...d.subarray(8 + len)]);
    } catch (_) { return null; }
  }
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  async function tryEncoder(pl) {
    let enc = null, err = null, chunks = 0, desc = null;
    try {
      if (!(await VideoEncoder.isConfigSupported(pl.cfg)).supported) return false;
      const { width, height, framerate } = pl.cfg, cv = document.createElement("canvas");
      cv.width = width; cv.height = height;
      const x = cv.getContext("2d");
      enc = new VideoEncoder({ output: (_, m) => { chunks++; if (m && m.decoderConfig && m.decoderConfig.description) desc = m.decoderConfig.description; }, error: (e) => { err = e; } });
      enc.configure(pl.cfg);
      for (let i = 0; i < 4 && !err; i++) {
        x.fillStyle = `hsl(${i * 80} 60% 50%)`; x.fillRect(0, 0, width, height);
        const vf = new VideoFrame(cv, { timestamp: Math.round(i * 1e6 / framerate), duration: Math.round(1e6 / framerate) });
        enc.encode(vf, { keyFrame: i === 0 }); vf.close();
      }
      const fl = enc.flush(); fl.catch(() => {});
      let ok = false; fl.then(() => { ok = true; }, (e) => { err = err || e; });
      for (let w = 0; !ok && !err && w < 5000; w += 20) await sleep(20); // berhenti begitu encoder menolak
      if (!ok || err || !chunks || (pl.mux === "avc" && !desc)) return false;
      return !pl.pad || !!cropAvcC(desc, pl.cfg.width - pl.w, pl.cfg.height - pl.h);
    } catch (_) { return false; }
    finally { try { if (enc && enc.state !== "closed") enc.close(); } catch (_) {} if (IS_PHONE) await sleep(120); } // beri waktu HP melepas encoder
  }
  const goodPlan = new Map(); // setelan yang sudah terbukti jalan di HP ini
  async function pickEncoder(W, H, fps, from, s) {
    const plans = encoderPlans(W, H, fps), key = [W, H, fps].join();
    for (let i = Math.max(from, goodPlan.get(key) || 0); i < plans.length; i++) {
      if (s.stopped) return null;
      if (await tryEncoder(plans[i])) { goodPlan.set(key, i); return { ...plans[i], i }; }
    }
    return null;
  }
  async function pickAudioCodec() {
    for (const [codec, mux] of [["mp4a.40.2", "aac"], ["opus", "opus"]]) {
      const cfg = { codec, sampleRate: 48000, numberOfChannels: 2, bitrate: mux === "aac" ? 256000 : 192000 };
      try { const r = await AudioEncoder.isConfigSupported(cfg); if (r.supported) return { cfg, mux }; } catch (_) {}
    }
    return null;
  }
  function blobWriter() {
    let parts = [], size = 0;
    const patches = [];
    return {
      onData(d, pos) {
        const c = new Uint8Array(d);
        if (pos === size) { parts.push(new Blob([c])); size += c.length; }
        else if (pos > size) { parts.push(new Blob([new Uint8Array(pos - size), c])); size = pos + c.length; }
        else patches.push({ pos, c });
      },
      blob(type) {
        let b = new Blob(parts);
        for (const p of patches) b = new Blob([b.slice(0, p.pos), p.c, b.slice(p.pos + p.c.length)]);
        parts = null;
        return new Blob([b], { type });
      },
    };
  }

  // rakit semua suara (klip, backsound jeda, musik) di timeline yang sama dengan video
  async function renderAudioOffline(items, starts, total, s) {
    const SR = 48000, len = Math.max(1, Math.ceil(total * SR));
    const oac = new OfflineAudioContext(2, len, SR);
    const clipVol = S().clip_audio ? clamp(S().clip_volume, 0, 2) : 0;
    let missing = false;
    for (let k = 0; k < items.length; k++) {
      if (s.stopped) return null;
      const it = items[k], t0 = starts[k];
      if (it.gap) {
        if (s.bs && S().backsound_volume > 0) {
          const src = oac.createBufferSource(), g = oac.createGain();
          src.buffer = s.bs; g.gain.value = clamp(S().backsound_volume, 0, 2);
          src.connect(g); g.connect(oac.destination); src.start(t0);
        }
        continue;
      }
      if (clipVol <= 0) continue;
      const c = it.clip, m = mediaOf(c._src || c) || mediaOf(c);
      const buf = m ? await audioOfMedia(m) : null;
      if (!buf) { missing = true; continue; }
      const sp = speedOf(c), dur = lenOf(c);
      if (dur <= 0 || c.in >= buf.duration) continue;
      const src = oac.createBufferSource(), g = oac.createGain();
      src.buffer = buf; src.playbackRate.value = sp;
      const f = Math.min(0.004, dur / 4); // fade sangat singkat supaya tidak ada bunyi "klik" di sambungan
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(clipVol, t0 + f);
      g.gain.setValueAtTime(clipVol, t0 + dur - f); g.gain.linearRampToValueAtTime(0, t0 + dur);
      src.connect(g); g.connect(oac.destination);
      src.start(t0, c.in, Math.max(0, c.out - c.in));
    }
    if (state.music && musicBuf && S().music_volume > 0) {
      const src = oac.createBufferSource(), g = oac.createGain();
      src.buffer = musicBuf; src.loop = true; g.gain.value = clamp(S().music_volume, 0, 2);
      src.connect(g); g.connect(oac.destination); src.start(0);
    }
    s.audioMissing = missing && clipVol > 0;
    const out = await oac.startRendering();
    let pk = 0;
    for (let ch = 0; ch < out.numberOfChannels; ch++) { const d = out.getChannelData(ch); for (let i = 0; i < d.length; i += 7) { const v = Math.abs(d[i]); if (v > pk) pk = v; } }
    s.audioPeak = pk;
    return out;
  }

  // tunggu frame video berikutnya yang benar-benar tampil; hasil: waktu media frame itu
  function nextVideoFrame(el) {
    return new Promise((resolve) => {
      if (el.requestVideoFrameCallback) {
        let done = false;
        const id = el.requestVideoFrameCallback((_, meta) => { if (!done) { done = true; resolve(meta.mediaTime); } });
        setTimeout(() => { if (!done) { done = true; try { el.cancelVideoFrameCallback(id); } catch (_) {} resolve(null); } }, 1500);
      } else requestAnimationFrame(() => resolve(el.currentTime));
    });
  }
  async function seekExact(el, t) {
    if (Math.abs(el.currentTime - t) < 0.001 && !el.seeking) return;
    const p = wait(el, "seeked");
    el.currentTime = t;
    await Promise.race([p, new Promise((r) => setTimeout(r, 5000))]);
  }

  // Jalur cepat: baca frame langsung dari file lewat decoder (tidak diputar), jadi secepat kemampuan HP/laptop.
  const readers = new WeakMap();
  async function openReader(m) {
    if (!window.Mediabunny || typeof VideoDecoder === "undefined" || !m) return null;
    if (!readers.has(m)) {
      const MB = window.Mediabunny, blob = m.file || await (await fetch(m.url)).blob();
      const input = new MB.Input({ source: new MB.BlobSource(blob), formats: MB.ALL_FORMATS });
      const track = await input.getPrimaryVideoTrack();
      readers.set(m, track && await track.canDecode() ? new MB.VideoSampleSink(track) : null);
    }
    return readers.get(m);
  }
  const within = (p, ms) => { let id; return Promise.race([p, new Promise((_, no) => { id = setTimeout(() => no(new Error("decoder tidak merespons")), ms); })]).finally(() => clearTimeout(id)); };

  async function renderOffline(fmt, cvs, from = 0) {
    const items = buildSeq(fmt);
    const starts = [];
    let acc = 0;
    for (const it of items) { starts.push(acc); acc += it.gap ? it.dur : lenOf(it.clip); }
    const total = acc;
    const s = { items, k: -1, fmt, record: true, offline: true, canvas: cvs, cur: vA, other: vB, paused: false, stopped: false,
      total, elapsed: 0, frames: 0, recTime: 0, resolve: () => {}, ready: new Map() };
    seq = s;
    audio();
    vA.pause(); vB.pause();
    const muted = [vA.muted, vB.muted];
    vA.muted = vB.muted = true;
    if (IS_PHONE) { for (const v of [vA, vB]) { v.removeAttribute("src"); v.load(); } await sleep(150); } // HP: lepas pemutar, sisakan jatah untuk encoder
    $("emMsg").textContent = "Menyiapkan encoder…";
    const [W0, H0] = exportDims(fmt);
    const plan = await pickEncoder(W0, H0, S().fps, from, s);
    if (s.stopped) { vA.muted = muted[0]; vB.muted = muted[1]; return { blob: null, s }; }
    const acfg = await pickAudioCodec();
    if (plan) { s.plan = plan; cvs.width = plan.w; cvs.height = plan.h; showExportInfo(plan.w, plan.h, plan.fps); }
    const W = cvs.width, H = cvs.height, OFF_FPS = plan ? plan.fps : 30, nFrames = Math.max(1, Math.round(total * OFF_FPS));
    if (!plan || !acfg) { vA.muted = muted[0]; vB.muted = muted[1]; return { fallback: true, s }; }

    $("emMsg").textContent = "Menyiapkan suara…";
    s.bs = await backsoundBuffer(fmt).catch(() => null);
    const abuf = await renderAudioOffline(items, starts, total, s);
    if (s.stopped) { vA.muted = muted[0]; vB.muted = muted[1]; return { blob: null, s }; }
    s.acodec = acfg.mux;
    // suara video sumber tidak bisa dibaca: pakai mode rekam (suara diambil langsung dari video yang diputar)
    if (s.audioMissing) { vA.muted = muted[0]; vB.muted = muted[1]; return { fallback: true, reason: "audio", s }; }

    const writer = blobWriter();
    const muxer = new Mp4Muxer.Muxer({
      target: new Mp4Muxer.StreamTarget({ onData: writer.onData, chunked: true }),
      video: { codec: plan.mux, width: W, height: H, frameRate: OFF_FPS },
      audio: { codec: acfg.mux, numberOfChannels: 2, sampleRate: 48000 },
      fastStart: false, firstTimestampBehavior: "offset",
    });
    let encErr = null;
    const pcv = plan.pad ? document.createElement("canvas") : null, pcx = pcv && pcv.getContext("2d");
    if (pcv) { pcv.width = plan.cfg.width; pcv.height = plan.cfg.height; }
    const venc = new VideoEncoder({ output: (c, m) => {
      if (pcv && m && m.decoderConfig && m.decoderConfig.description)
        m = { ...m, decoderConfig: { ...m.decoderConfig, codedWidth: W, codedHeight: H, description: cropAvcC(m.decoderConfig.description, pcv.width - W, pcv.height - H) || m.decoderConfig.description } };
      muxer.addVideoChunk(c, m);
    }, error: (e) => { encErr = e; } });
    venc.configure(plan.cfg);
    const aenc = new AudioEncoder({ output: (c, m) => muxer.addAudioChunk(c, m), error: (e) => { encErr = e; } });
    aenc.configure(acfg.cfg);

    // suara: encode semuanya dulu (cepat)
    const SR = 48000, CH = 2, BLK = 4800;
    const L = abuf.getChannelData(0), R = abuf.numberOfChannels > 1 ? abuf.getChannelData(1) : L;
    for (let i = 0; i < abuf.length; i += BLK) {
      const n = Math.min(BLK, abuf.length - i), d = new Float32Array(n * CH);
      d.set(L.subarray(i, i + n), 0); d.set(R.subarray(i, i + n), n);
      const ad = new AudioData({ format: "f32-planar", sampleRate: SR, numberOfFrames: n, numberOfChannels: CH, timestamp: Math.round(i * 1e6 / SR), data: d });
      aenc.encode(ad); ad.close();
      while (aenc.encodeQueueSize > 20 && !encErr) await Promise.race([new Promise((r) => aenc.addEventListener("dequeue", r, { once: true })), sleep(500)]);
      if (encErr) break;
    }

    const snap = document.createElement("canvas"), sctx = snap.getContext("2d");
    const prev = document.createElement("canvas"), prctx = prev.getContext("2d");
    const keepPrev = () => {
      if (prev.width !== snap.width || prev.height !== snap.height) { prev.width = snap.width; prev.height = snap.height; }
      prev.videoWidth = snap.videoWidth; prev.videoHeight = snap.videoHeight;
      prctx.drawImage(snap, 0, 0);
    };
    const snapPrev = () => prev;
    const ctx = cvs.getContext("2d");
    const pv = $("emPreview"), pctx = pv && pv.getContext("2d");
    let n = 0, last = null, dropped = 0;
    const t0 = performance.now();
    const itemAt = (fi) => { const t = (fi + 0.5) / OFF_FPS; let j = 0; while (j + 1 < items.length && starts[j + 1] <= t) j++; return j; };
    const drain = async () => { while (venc.encodeQueueSize > 6 && !encErr) await Promise.race([new Promise((r) => venc.addEventListener("dequeue", r, { once: true })), sleep(500)]); };
    const emit = (j, el, ts) => {
      const it = items[j];
      let edge = 0;
      if (!it.gap && !isRank() && gapStyleFor(fmt) !== "plain") {
        const c = it.clip, sp = speedOf(c), e = S().glitch_edge;
        const prevGap = items[j - 1] && items[j - 1].gap, nextGap = items[j + 1] && items[j + 1].gap;
        if ((prevGap && (ts - c.in) / sp < e) || (nextGap && (c.out - ts) / sp < e)) edge = 1;
      }
      FC.compose(ctx, W, H, {
        tpl: S().template, mode: it.gap ? "gap" : "clip", video: el, fit: fitOf(it.clip, fmt), S: S(),
        vertical: fmt === "9x16", gapStyle: gapStyleFor(fmt), edge, still: true, f: Math.round(n * 60 / OFF_FPS),
        fx: it.gap ? null : renderFx(it.clip._src || it.clip, ts, fmt), textOnClips: textOnClipsFor(fmt),
        blur: it.gap ? null : blurOpt(it.clip._src || it.clip, false),
        rank: { clips: state.clips, index: it.i },
      });
      if (encErr) throw encErr;
      if (pcv) { // isi kelebihan tepi dengan ulangan baris/kolom terakhir (nanti dipotong)
        if (pcv.height > H) pcx.drawImage(cvs, 0, H - 1, W, 1, 0, H, W, pcv.height - H);
        if (pcv.width > W) pcx.drawImage(cvs, W - 1, 0, 1, H, W, 0, pcv.width - W, H);
        pcx.drawImage(cvs, 0, 0);
      }
      const vf = new VideoFrame(pcv || cvs, { timestamp: Math.round(n * 1e6 / OFF_FPS), duration: Math.round(1e6 / OFF_FPS) });
      venc.encode(vf, { keyFrame: n % (OFF_FPS * 2) === 0 });
      vf.close();
      if (pctx && n % 15 === 0) pctx.drawImage(cvs, 0, 0, pv.width, pv.height);
      n++; s.frames = n; s.elapsed = n / OFF_FPS;
      if (n % 10 === 0) { progress(s); s.recTime = (performance.now() - t0) / 1000; }
    };
    const waitVisible = async (el) => {
      if (!document.hidden) return;
      el && el.pause();
      $("emMsg").textContent = "Tab disembunyikan, export dijeda. Kembali ke tab ini untuk melanjutkan.";
      await new Promise((r) => { const h = () => { if (!document.hidden) { document.removeEventListener("visibilitychange", h); r(); } }; document.addEventListener("visibilitychange", h); });
    };

    // true kalau klip selesai; false = lanjutkan dari frame n lewat jalur cadangan
    const fastClip = async (j, c, endF, tsOf) => {
      let it = null, held = null;
      try {
        const sink = await within(openReader(mediaOf(c._src || c) || mediaOf(c)), 15000);
        if (!sink) return false;
        const first = await within(sink.getSample(tsOf(n)), 10000) || await within(sink.samples().next(), 10000).then((r) => r.value);
        if (!first) return false;
        const t0v = first.timestamp; first.close();
        const from = n, times = (function* () { for (let k = from; k < endF; k++) yield Math.max(t0v, Math.min(tsOf(k), c.out)); })();
        it = sink.samplesAtTimestamps(times);
        while (n < endF && !s.stopped && !encErr) {
          await waitVisible(null);
          const r = await within(it.next(), 10000);
          if (r.done) break;
          const sm = r.value;
          if (sm) {
            if (held) { held.close(); held = null; }
            if (sm.rotation) { // video HP yang direkam miring: putar dulu
              if (snap.width !== sm.displayWidth || snap.height !== sm.displayHeight) { snap.width = sm.displayWidth; snap.height = sm.displayHeight; }
              snap.videoWidth = snap.width; snap.videoHeight = snap.height;
              sm.draw(sctx, 0, 0, snap.width, snap.height);
            } else { held = sm.toVideoFrame(); held.videoWidth = held.displayWidth; held.videoHeight = held.displayHeight; }
            sm.close();
          }
          emit(j, held || snap, Math.min(c.out, tsOf(n)));
          if (venc.encodeQueueSize > 6) await drain();
        }
        return s.stopped || !!encErr || n >= endF;
      } catch (e) {
        if (encErr) throw encErr;
        console.warn("jalur cepat gagal", e); return false;
      } finally { if (held) held.close(); if (it) it.return().catch(() => {}); }
    };

    try {
      while (n < nFrames && !s.stopped && !encErr) {
        const j = itemAt(n), it = items[j];
        s.k = j;
        const endF = j + 1 < items.length ? Math.round(starts[j + 1] * OFF_FPS) : nFrames;
        if (it.gap) {
          while (n < endF && !s.stopped) { await waitVisible(null); emit(j, last, 0); await drain(); }
          continue;
        }
        // klip: putar video (tanpa suara), ambil "foto" tiap frame yang tampil beserta cap waktunya
        const c = it.clip, sp = speedOf(c), el = s.cur;
        const tsOf = (fi) => c.in + (fi / OFF_FPS - starts[j]) * sp;
        if (await fastClip(j, c, endF, tsOf)) continue;
        // jalur cadangan (format tidak bisa dibaca langsung): putar videonya
        s.slow = true;
        $("emMsg").textContent = "";
        await prepare(el, c);
        await seekExact(el, tsOf(n));
        const grab = () => {
          let vf;
          try { vf = new VideoFrame(el); } catch (_) { vf = null; }
          if (!vf) { // cadangan: salin langsung dari elemen video
            snap.width = el.videoWidth || 2; snap.height = el.videoHeight || 2;
            snap.videoWidth = snap.width; snap.videoHeight = snap.height;
            sctx.drawImage(el, 0, 0, snap.width, snap.height);
            return el.currentTime;
          }
          const w = vf.displayWidth, h = vf.displayHeight;
          if (snap.width !== w || snap.height !== h) { snap.width = w; snap.height = h; }
          snap.videoWidth = w; snap.videoHeight = h;
          sctx.drawImage(vf, 0, 0, w, h);
          const t = vf.timestamp / 1e6;
          vf.close();
          return t;
        };
        let heldT = grab();
        last = snap;
        let rate = s.rate || 1, srcDt = 1 / 24, okRun = 0;
        while (n < endF && !s.stopped && !encErr) {
          await waitVisible(el);
          if (el.paused) { el.playbackRate = sp * rate; await el.play().catch(() => {}); }
          const mt = await nextVideoFrame(el);
          if (s.stopped) break;
          if (mt === null || el.ended || el.currentTime >= c.out - 0.001) {
            if (mt === null && !el.ended && el.currentTime < c.out - 0.05) { el.pause(); await seekExact(el, tsOf(n)); heldT = grab(); continue; }
            el.pause();
            keepPrev();
            const tf = grab();
            if (tf > heldT) { while (n < endF && tsOf(n) < tf - 1e-4) { emit(j, snapPrev(), tsOf(n)); await drain(); } }
            while (n < endF && !s.stopped) { emit(j, snap, Math.min(c.out, tsOf(n))); await drain(); } // sisa frame klip
            break;
          }
          // simpan frame lama sebentar, lalu ambil frame baru
          keepPrev();
          const tf = grab();
          if (tf <= heldT + 1e-6) continue;
          const need = tsOf(n), step = tf - heldT;
          if (step > 0 && step < srcDt) srcDt = step; // jarak antar frame video sumber
          if (step > srcDt * 1.6 && tf > need + 1e-4) { // ada frame sumber yang terlewat (laptop berat): pelankan, ambil ulang
            dropped++; okRun = 0; rate = Math.max(0.1, rate * 0.7);
            el.pause(); await seekExact(el, heldT + srcDt + 0.001);
            const t2 = grab(); // prev masih berisi frame lama
            if (t2 > heldT) { while (n < endF && tsOf(n) < t2 - 1e-4 && !s.stopped) emit(j, snapPrev(), tsOf(n)); heldT = t2; }
            await drain();
            continue;
          }
          if (++okRun > 90 && rate < 1) { rate = Math.min(1, rate * 1.15); el.playbackRate = sp * rate; okRun = 0; }
          // frame hasil sebelum frame baru ini memakai frame lama
          while (n < endF && tsOf(n) < tf - 1e-4 && !s.stopped) emit(j, snapPrev(), tsOf(n));
          heldT = tf;
          if (venc.encodeQueueSize > 6) { el.pause(); await drain(); } // encoder sibuk: tahan video dulu
        }
        el.pause();
        s.rate = rate;
        if (!IS_PHONE) [s.cur, s.other] = [s.other, s.cur];
      }
      if (encErr) throw encErr;
      if (s.stopped) { try { venc.close(); aenc.close(); } catch (_) {} return { blob: null, s }; }
      $("emMsg").textContent = "Menyelesaikan file…";
      await venc.flush(); await aenc.flush();
      muxer.finalize();
      s.recTime = (performance.now() - t0) / 1000; s.dropped = dropped;
      if (encErr) throw encErr;
      return { blob: writer.blob("video/mp4"), s };
    } catch (e) { throw encErr || e; } finally {
      vA.pause(); vB.pause();
      vA.muted = muted[0]; vB.muted = muted[1];
      vA.playbackRate = vB.playbackRate = 1;
      try { if (venc.state !== "closed") venc.close(); } catch (_) {}
      try { if (aenc.state !== "closed") aenc.close(); } catch (_) {}
    }
  }

  function progress(s) {
    const p = s.total ? clamp(s.elapsed / s.total, 0, 1) : 0;
    $("emBar").style.width = (p * 100).toFixed(1) + "%";
    if (s.paused) return;
    s.t0 = s.t0 || performance.now();
    const run = (performance.now() - s.t0) / 1000, left = p > 0.04 && run > 3 ? run / p * (1 - p) : 0;
    $("emPct").textContent = Math.round(p * 100) + "%";
    $("emMsg").textContent = left ? `Sisa sekitar ${left < 60 ? Math.ceil(left) + " detik" : Math.ceil(left / 60) + " menit"}` : "Sedang diexport…";
  }
  document.addEventListener("visibilitychange", () => {
    const s = seq;
    if (!s || !s.record || s.offline) return;
    if (document.hidden) { setPaused(s, true); s.hiddenPause = true; }
    else if (s.hiddenPause) { s.hiddenPause = false; keepAwake(true); setPaused(s, false); toast("Export dilanjutkan"); }
  });

  // jendela pilih format export
  function openExportMenu() {
    if (!state.clips.length) { toast("Tambahkan video dulu", "warn"); return; }
    if (seq && !seq.record) stopSequence();
    if (paintMode) setPaint(false);
    exFmt = isRank() ? "9x16" : aspect;
    updateExportUI();
    updateLoopUI(); renderResults();
    $("exportModal").hidden = false;
  }
  let exFmt = "9x16";
  function updateExportUI() {
    const on = (id, v) => { for (const b of $(id).children) b.classList.toggle("on", b.dataset.v === String(v)); };
    on("exFmt", exFmt); on("exRes", S().resolution); on("exFps", S().fps);
    $("exFmtRow").hidden = isRank(); $("exSplit").hidden = isRank();
    const tot = buildSeq(exFmt).reduce((t, it) => t + (it.gap ? it.dur : lenOf(it.clip)), 0);
    const mb = (OFF_BITRATE[S().quality] || OFF_BITRATE.terbaik) * ({ 720: 0.45, 1440: 1.8 }[S().resolution] || 1) * (S().fps > 30 ? 1 : 0.7) * tot / 8e6;
    $("exSub").textContent = `${state.clips.length} klip jadi 1 video · ${fmt(tot).split(".")[0]} · maks. ± ${Math.max(1, Math.round(mb))} MB`;
  }
  for (const [id, fn] of [["exFmt", (v) => { exFmt = v; }], ["exRes", (v) => { S().resolution = v; $("s_resolution").value = v; }], ["exFps", (v) => { S().fps = parseInt(v, 10); }]])
    $(id).addEventListener("click", (e) => { const b = e.target.closest("button[data-v]"); if (b) { fn(b.dataset.v); updateExportUI(); save(); } });
  $("exGo").onclick = () => { closeExportMenu(); startExport(exFmt); };
  $("exSplit").onclick = () => { closeExportMenu(); openSplit(); };
  function closeExportMenu() { $("exportModal").hidden = true; }
  $("btnExport").onclick = openExportMenu;
  $("exClose").onclick = closeExportMenu;
  $("exportModal").addEventListener("click", (e) => { if (e.target.id === "exportModal") closeExportMenu(); });
  document.addEventListener("keydown", (e) => { if (e.code === "Escape" && !$("exportModal").hidden) { closeExportMenu(); e.stopPropagation(); } }, true);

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
    if (blurJob) { // blur otomatis belum selesai: tuntaskan dulu supaya tulisan tidak lolos ke hasil export
      toast("Menyelesaikan blur otomatis dulu, lalu export dimulai…");
      blurRush = true;
      try { while (blurJob) await blurJob; } finally { blurRush = false; }
      video.pause();
    }
    await Ranking.loadFonts();
    $("emBar").style.width = "0"; $("emMsg").textContent = "Menyiapkan…"; $("emMsg").classList.remove("err"); $("emPct").textContent = "";
    $("emShare").hidden = true;
    $("emSave").hidden = true; $("emPlay").hidden = true; $("emCancel").textContent = "Batal"; $("emList").hidden = true;
    $("expModal").hidden = false;
    keepAwake(true);
    return true;
  }
  // baca ulang suara dari file hasil export (0 = tidak ada suara / tidak bisa dibaca)
  async function blobAudioPeak(blob) {
    try {
      const b = await audio().decodeAudioData(await blob.arrayBuffer());
      let pk = 0;
      for (let ch = 0; ch < b.numberOfChannels; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < d.length; i += 7) { const v = Math.abs(d[i]); if (v > pk) pk = v; } }
      return pk;
    } catch (_) { return 0; }
  }
  function withClips(clips, fn) { const keep = state.clips; state.clips = clips; try { return fn(); } finally { state.clips = keep; } }
  function showExportInfo(W, H, fps) { $("emSub").textContent = `${W}×${H} · ${fps} fps · ${CAN_OFFLINE ? "MP4" : EXT.toUpperCase()}. Biarkan tab ini tetap terbuka dan terlihat sampai selesai.`; }
  async function recordOne(f, clips, title) {
    const [W, H] = exportDims(f);
    const cvs = document.createElement("canvas");
    cvs.width = W; cvs.height = H;
    let pv = $("emPreview");
    if (!pv) { resetModalPreview(); pv = $("emPreview"); }
    pv.width = f === "9x16" ? 216 : 384; pv.height = f === "9x16" ? 384 : 216;
    $("emTitle").textContent = title;
    showExportInfo(W, H, S().fps);
    $("emBar").style.width = "0";
    const keep = state.clips;
    state.clips = clips;
    let blob = null, s = null, ext = EXT;
    try {
      let done = false;
      if (CAN_OFFLINE) {
        let r = null;
        for (let from = 0, n = 0; !r; n++) {
          try { r = await renderOffline(f, cvs, from); }
          catch (e) { // encoder berhenti di tengah jalan: ulangi otomatis dengan setelan berikutnya yang lebih ringan
            const pl = seq && seq.plan;
            if (!pl || seq.cancelled || n >= 5) throw e;
            from = pl.i + 1; goodPlan.clear(); seq = null;
            $("emBar").style.width = "0"; $("emPct").textContent = "";
            toast("Encoder HP menolak setelan itu, dicoba lagi otomatis…", "warn");
            await sleep(400);
          }
        }
        if (!r.fallback && r.blob && r.s && r.s.audioPeak > 0.002) {
          $("emMsg").textContent = "Memeriksa suara hasil export…";
          const pk = await blobAudioPeak(r.blob);
          if (pk < r.s.audioPeak * 0.05) { r.fallback = true; r.reason = "verify"; }
        }
        if (!r.fallback) { blob = r.blob; ext = "mp4"; done = true; }
        else {
          seq = null;
          toast(r.reason ? "Suara tidak ikut di mode render per frame, export diulang dengan mode rekam supaya suaranya ada." : "Browser ini belum mendukung render per frame, export memakai mode rekam.", "warn");
          $("emBar").style.width = "0";
        }
      }
      if (!done) blob = await runSequence({ fmt: f, record: true, canvas: cvs });
    }
    catch (e) { $("emMsg").textContent = "Export gagal: " + e.message; $("emMsg").classList.add("err"); }
    finally { s = seq; seq = null; state.clips = keep; }
    if (AC && AC.state === "suspended") AC.resume().catch(() => {});
    return { blob, s, ext };
  }
  function stamp() { const d = new Date(), p2 = (n) => String(n).padStart(2, "0"); return `${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}-${p2(d.getHours())}${p2(d.getMinutes())}${p2(d.getSeconds())}`; }
  function fpsNote(s) {
    if (s && s.offline) return `<span class="ok-txt">✓ ${s.plan ? `${s.plan.w}×${s.plan.h} · ${s.plan.fps} fps` : "Selesai"}, suara sinkron dengan gambar</span><br>Selesai dalam ${Math.max(1, Math.round(s.recTime))} detik${s.slow ? " (mode lambat: format video ini harus diputar)" : ""}` + (s.plan && s.plan.mux === "vp9" ? `<br><span class="warn-txt">Encoder H.264 HP ini tidak bisa dipakai, jadi video disimpan sebagai MP4 VP9.</span>` : "") + audioNote(s);
    const fps = s && s.recTime > 0 ? Math.min(60, s.frames / s.recTime) : 60;
    return fps >= 55 ? `<span class="ok-txt">✓ Gerakan mulus: rata-rata ${Math.round(fps)} fps</span>`
      : `<span class="warn-txt">⚠ Laptop/HP agak berat: rata-rata ${Math.round(fps)} fps, jadi gerakan bisa sedikit patah. Tutup tab dan aplikasi lain, colok charger, atau pakai 1080p, lalu export lagi.</span>`;
  }

  function audioNote(s) {
    if (!s || !s.offline) return "";
    if (!(s.audioPeak > 0.002)) return `<br><span class="warn-txt">⚠ Video ini tanpa suara: suara klip mati / volume 0, dan tidak ada backsound atau musik.</span>`;
    if (s.acodec === "opus") return `<br><span class="warn-txt">Suara format Opus. YouTube, Chrome dan VLC bisa memutarnya; pemutar bawaan Windows/iPhone kadang tidak. Kalau tidak terdengar, cek dulu di Chrome atau VLC.</span>`;
    return `<br><span class="ok-txt">✓ Suara AAC ikut di video</span>`;
  }
  // aplikasi HP: hasil langsung masuk Galeri tanpa menekan apa pun lagi
  async function autoSave(list) {
    if (!window.FCAndroid) return false;
    try {
      for (const r of list) { await FCAndroid.save(r.name, r.blob); }
      $("emShare").hidden = list.length !== 1; $("emShare").onclick = () => FCAndroid.share(list[0].name);
      return true;
    } catch (e) { toast("Belum tersimpan ke Galeri: " + e.message, "err"); return false; }
  }
  async function startExport(f) {
    if (!(await prepExport())) return;
    const label = isRank() ? "Ranking Shorts 9:16" : f === "9x16" ? "9:16" : "16:9";
    const { blob, s, ext } = await recordOne(f, state.clips, (CAN_OFFLINE ? "Merender export " : "Merekam export ") + label + "…");
    keepAwake(false);
    if (s && s.cancelled) { $("expModal").hidden = true; toast("Export dibatalkan"); selectClip(selId); return; }
    if (!blob) { $("emCancel").textContent = "Tutup"; selectClip(selId); return; }
    const name = `${isRank() ? "ranking" : "jeda"}_${f}_${stamp()}.${ext}`;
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
    $("emPct").textContent = "";
    if (window.FCAndroid) $("emTitle").textContent = "Menyimpan ke Galeri…";
    if (await autoSave([r])) { $("emTitle").textContent = "Tersimpan di Galeri ✓"; $("emSave").hidden = true; }
    $("emPlay").onclick = () => playResult(r);
    if (!$("emSave").hidden) toast("Export selesai. Klik “Simpan video”.", "ok");
    selectClip(selId);
  }

  // ---- export long 16:9 + pecah jadi Shorts 9:16
  function planShorts(limitSec, maxClips) { // limitSec 0 = tanpa batas durasi, tiap Short penuh sesuai jumlah klip
    const maxSec = limitSec || Infinity;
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
    if (k > 1 && limitSec) {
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
      li.innerHTML = `<b>Short ${i + 1}</b><span>klip ${g.first}${g.last !== g.first ? "–" + g.last : ""} · ${g.clips.length} klip</span><span class="${g.dur > 180 ? "warn-txt" : ""}">${fmt(g.dur)}</span>` +
        (g.trimmed ? `<small class="warn-txt">klip dipotong supaya tidak lebih dari ${S().split_max_sec} detik</small>` : "");
      ul.appendChild(li);
    });
    const lastG = plan[plan.length - 1], per = S().split_max_clips;
    $("spNote").textContent = plan.some((g) => g.dur > 180) ? "Ada Short lebih dari 3 menit. YouTube tidak menghitungnya sebagai Shorts, jadi kurangi klip atau batasi durasinya."
      : !S().split_max_sec && lastG && lastG.clips.length < per ? `Total ${state.clips.length} klip, jadi Short ${plan.length > 1 ? "terakhir" : "ini"} berisi ${lastG.clips.length} klip.` : "";
    const n = (mode !== "short" ? 1 : 0) + (mode !== "long" ? plan.length : 0);
    const secs = (mode !== "short" ? withClips(state.clips, () => buildSeq("16x9").reduce((t, it) => t + (it.gap ? it.dur : lenOf(it.clip)), 0)) : 0) + (mode !== "long" ? plan.reduce((a, g) => a + g.dur, 0) : 0);
    $("spSummary").textContent = `${n} video akan dibuat. Perkiraan waktu export: sekitar ${fmt(secs)}${n > 1 ? " (direkam satu per satu)" : ""}.`;
    $("spGo").textContent = n > 1 ? `⬇ Mulai export ${n} video` : "⬇ Mulai export";
    return plan;
  }
  function openSplit() {
    if (!state.clips.length) { toast("Tambahkan video dulu", "warn"); return; }
    const m = S().split_mode === "short" ? "short" : "both"; // menu ini dibuka memang untuk membuat Shorts
    document.querySelector(`input[name="spMode"][value="${m}"]`).checked = true;
    $("spMaxSec").value = String(S().split_max_sec || 0);
    $("spMaxClips").value = String(S().split_max_clips || 8);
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
    if (mode !== "long") plan.forEach((g, i) => jobs.push({ f: "9x16", gapStyle: "plain", clips: g.clips, name: `short_${String(i + 1).padStart(2, "0")}_9x16_${stamp()}`, title: `Short ${i + 1} dari ${plan.length} (9:16)` }));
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
      forceGapStyle = j.gapStyle || null;
      const { blob, s, ext } = await recordOne(j.f, j.clips, `${CAN_OFFLINE ? "Merender" : "Merekam"} ${j.title} · video ${k + 1}/${jobs.length}…`);
      forceGapStyle = null;
      lastS = s;
      if (s && s.cancelled) { cancelled = true; break; }
      if (!blob) break;
      const r = { name: `${j.name}.${ext}`, blob, url: URL.createObjectURL(blob), title: j.title };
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
    $("emPct").textContent = "";
    if (await autoSave(done)) { $("emTitle").textContent = `${done.length} video tersimpan di Galeri ✓`; $("emSub").textContent = ""; $("emSave").hidden = true; }
    else toast(`${done.length} video selesai. Klik “Simpan semua”.`, "ok");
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
  const hasBlur = (c) => !!(c && c.blur && (c.blur.strokes.length || (c.blur.rects && c.blur.rects.length)));
  const masks = new WeakMap(); // klip -> {ver, canvas}
  function maskFor(c) {
    const b = c.blur;
    if (!hasBlur(c)) return null;
    const m = mediaOf(c) || {};
    let cache = masks.get(c);
    if (cache && cache.ver === b.ver) return cache.canvas;
    const mw = 640, mh = Math.max(2, Math.round(640 * (m.h || 16) / (m.w || 9)));
    const cvs = (cache && cache.canvas) || document.createElement("canvas");
    cvs.width = mw; cvs.height = mh;
    const x = cvs.getContext("2d");
    x.clearRect(0, 0, mw, mh);
    x.lineCap = "round"; x.lineJoin = "round";
    x.fillStyle = "#fff";
    for (const r of b.rects || []) { // tulisan yang terdeteksi otomatis
      const rx = r.x * mw, ry = r.y * mh, rw = r.w * mw, rh = r.h * mh, rr = Math.min(rw, rh) * 0.3;
      x.beginPath(); x.roundRect ? x.roundRect(rx, ry, rw, rh, rr) : x.rect(rx, ry, rw, rh); x.fill();
    }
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
    return { mask, ver: c.id + ":" + c.blur.ver, strength: c.blur.strength, style: c.blur.style, tint };
  }
  const bump = (c) => { blurOf(c).ver = (c.blur.ver || 0) + 1; markDirty(); };
  function updateBrushUI() {
    const c = sel();
    $("brushCard").classList.toggle("disabled", !c);
    const b = c ? blurOf(c) : BLUR_DEF;
    $("brushStr").value = b.strength; $("brushStyle").value = b.style;
    $("brushStrVal").textContent = { 1: "lembut", 1.25: "lembut", 1.5: "sedang", 1.75: "sedang", 2: "kuat", 2.25: "kuat", 2.5: "sangat kuat", 2.75: "sangat kuat", 3: "maksimal" }[b.strength] || b.strength;
    $("brushSizeVal").textContent = $("brushSize").value + "%";
    const nr = (b.rects || []).length;
    $("brushSummary").textContent = !c ? "pilih klip dulu" : [nr ? `${nr} tulisan diblur otomatis` : "", b.strokes.length ? `${b.strokes.length} sapuan` : ""].filter(Boolean).join(" · ") || "belum ada area blur";
    $("autoBlurClear").disabled = !c || !nr;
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
  $("brushClear").onclick = () => { const c = sel(); if (!c || !c.blur) return; c.blur.strokes = []; c.blur.rects = []; bump(c); updateBrushUI(); refreshCard(); toast("Area blur dihapus"); };
  $("autoBlurClear").onclick = () => {
    const c = sel(); if (!c || !c.blur) return;
    const old = c.blur.rects || [];
    c.blur.rects = []; bump(c); updateBrushUI(); refreshCard();
    const t = document.createElement("div"); t.className = "toast";
    t.innerHTML = `Blur otomatis klip ini dihapus <button class="btn sm">↶ Batalkan</button>`;
    t.querySelector("button").onclick = () => { blurOf(c).rects = old; bump(c); updateBrushUI(); refreshCard(); t.remove(); };
    $("toasts").appendChild(t); setTimeout(() => t.classList.add("out"), 5000); setTimeout(() => t.remove(), 5500);
  };
  $("autoBlurOne").onclick = async () => { const c = sel(); if (!c) return; await autoBlurClips([c], true); };
  $("autoBlurAll").onclick = async () => { if (!state.clips.length) return; await autoBlurClips(state.clips, true); };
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
    const pw = Math.min(IS_PHONE ? 720 * Math.max(1, ar) : ew, Math.round(w * dpr)); // HP: kanvas 720p cukup (video asli tampil terpisah)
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
    fsView.insertBefore(vids, fsCanvas); // video ikut ke layar penuh (di bawah kanvas teks)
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
    stage.insertBefore(vids, sc);
    if (document.fullscreenElement) { try { await document.exitFullscreen(); } catch (_) {} }
    selectClip(selId);
  }
  document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement && !fsView.hidden) closeFs(); else if (!fsView.hidden) sizeFs(); });
  window.addEventListener("resize", () => { if (!fsView.hidden) sizeFs(); });
  $("fsClose").onclick = closeFs;
  $("fsPlay").onclick = () => { audio(); unlockVideos(); playFs(); };
  $("fsSeg").addEventListener("click", (e) => { const b = e.target.closest("button[data-f]"); if (b && b.dataset.f !== fsFmt) { fsFmt = b.dataset.f; playFs(); } });
  $("fsExport").onclick = async () => { const f = fsFmt; await closeFs(); if (!isRank()) setAspect(f); openExportMenu(); };
  document.addEventListener("keydown", (e) => { if (e.code === "Escape" && !fsView.hidden) closeFs(); }, true);
  $("btnFs").onclick = () => openFs(aspect);
  $("btnFs2").onclick = () => { closeExportMenu(); openFs(aspect); };

  // ------------------------------------------------------------ tambah video
  // Ukur bentuk ISI video, tanpa bar hitam. Video 9:16 yang isinya landscape (bar hitam di atas-bawah)
  // tetap dihitung landscape. Hasil: lebar/tinggi isi.
  function contentAspect(v) {
    const vw = v.videoWidth, vh = v.videoHeight;
    if (!vw || !vh) return 0;
    const W = 72, H = Math.max(8, Math.round(72 * vh / vw));
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const g = c.getContext("2d", { willReadFrequently: true });
    let d;
    try { g.drawImage(v, 0, 0, W, H); d = g.getImageData(0, 0, W, H).data; } catch (_) { return vw / vh; }
    const lit = new Uint8Array(W * H);
    for (let i = 0, p = 0; i < d.length; i += 4, p++) lit[p] = (0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]) > 26 ? 1 : 0;
    // baris yang sebagian besar terisi gambar = isi video (teks di bar hitam hanya mengisi sebagian baris)
    const runOf = (n, full) => {
      let best = [0, -1], st = -1, gap = 0;
      for (let i = 0; i <= n; i++) {
        const on = i < n && full(i);
        if (on) { if (st < 0) st = i; gap = 0; }
        else if (st >= 0 && (++gap > 2 || i === n)) { const e = i - gap; if (e - st > best[1] - best[0]) best = [st, e]; st = -1; gap = 0; }
      }
      return best[1] - best[0] + 1;
    };
    const rowFull = (y) => { let k = 0; for (let x = 0; x < W; x++) k += lit[y * W + x]; return k / W > 0.45; };
    const colFull = (x) => { let k = 0; for (let y = 0; y < H; y++) k += lit[y * W + x]; return k / H > 0.2; };
    const rows = runOf(H, rowFull), cols = runOf(W, colFull);
    if (rows < H * 0.15 || cols < W * 0.15) return vw / vh; // terlalu gelap untuk diukur: pakai ukuran file
    return (cols / W * vw) / (rows / H * vh);
  }
  const orientOf = (a) => (a >= 1.15 ? "landscape" : a <= 0.87 ? "portrait" : "square");
  function thumbOf(url) {
    return new Promise((resolve) => {
      const v = document.createElement("video");
      v.muted = true; v.preload = "auto"; v.src = url;
      // lepas pemutar sementara ini: jumlah decoder video di HP terbatas
      const free = () => { v.onerror = v.onseeked = v.onloadedmetadata = null; v.removeAttribute("src"); v.load(); };
      const fail = () => { free(); resolve({ thumb: "", duration: 0, ok: false }); };
      const to = setTimeout(fail, 20000);
      v.onerror = () => { clearTimeout(to); fail(); };
      let thumb = "", step = 0;
      const ratios = [];
      v.onloadedmetadata = () => { v.currentTime = Math.min(0.5, (v.duration || 1) / 3); };
      v.onseeked = () => {
        if (step === 0) {
          const c = document.createElement("canvas");
          const w = 160, h = Math.round(160 * (v.videoHeight || 9) / (v.videoWidth || 16));
          c.width = w; c.height = Math.max(1, h);
          try { c.getContext("2d").drawImage(v, 0, 0, w, h); thumb = c.toDataURL("image/jpeg", 0.7); } catch (_) {}
        }
        const r = contentAspect(v); if (r) ratios.push(r);
        step++;
        const D = v.duration || 0;
        if (step < 3 && D > 1.5) { v.currentTime = D * (step === 1 ? 0.45 : 0.8); return; }
        clearTimeout(to);
        ratios.sort((x, y) => x - y);
        const cAspect = ratios.length ? ratios[Math.floor(ratios.length / 2)] : (v.videoWidth / v.videoHeight || 1);
        const info = { thumb, duration: D, ok: !!v.videoWidth, w: v.videoWidth, h: v.videoHeight, cAspect, orient: orientOf(cAspect) };
        free(); resolve(info);
      };
    });
  }
  // ------------------------------------------------------------ deteksi tulisan bawaan video (untuk blur otomatis)
  // Tulisan tempelan (caption TikTok, username, skor, watermark) punya tepi tajam yang DIAM di tempat,
  // sedangkan isi video bergerak. Ambil beberapa frame, cari tepi tajam yang tetap, lalu ambil yang
  // bentuknya seperti baris tulisan. Hasil: kotak dalam koordinat video (0..1).
  // Pencarian tulisan berat: tunggu dulu selama video sedang diputar (kecuali export sudah menunggu).
  let blurJob = null, blurRush = false;
  async function waitIdle() { while (!blurRush && (seq || !video.paused)) await new Promise((r) => setTimeout(r, 250)); }
  async function detectTextRects(m, t0, t1) {
    await waitIdle();
    const v = document.createElement("video");
    v.muted = true; v.preload = "auto"; v.src = m.url;
    await new Promise((r, j) => { v.onloadeddata = r; v.onerror = j; setTimeout(r, 8000); }).catch(() => {});
    if (!v.videoWidth) return [];
    const AW = 256, AH = Math.max(32, Math.round(256 * v.videoHeight / v.videoWidth));
    const c = document.createElement("canvas"); c.width = AW; c.height = AH;
    const g = c.getContext("2d", { willReadFrequently: true });
    const N = 7, a = Math.max(0, t0 + 0.05), b = Math.max(a + 0.01, Math.min(t1, v.duration || t1) - 0.05);
    const cnt = new Uint8Array(AW * AH), L = new Float32Array(AW * AH), E = new Uint8Array(AW * AH);
    const lo = new Float32Array(AW * AH).fill(255), hi = new Float32Array(AW * AH);
    let got = 0;
    for (let k = 0; k < N; k++) {
      await waitIdle();
      const t = a + (b - a) * (N === 1 ? 0.5 : k / (N - 1));
      await new Promise((r) => { const f = () => { v.removeEventListener("seeked", f); r(); }; v.addEventListener("seeked", f); v.currentTime = t; setTimeout(f, 3000); });
      let d;
      try { g.drawImage(v, 0, 0, AW, AH); d = g.getImageData(0, 0, AW, AH).data; } catch (_) { break; }
      for (let i = 0, p = 0; i < d.length; i += 4, p++) {
        const l = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2];
        L[p] = l; if (l < lo[p]) lo[p] = l; if (l > hi[p]) hi[p] = l;
      }
      E.fill(0);
      for (let y = 1; y < AH - 1; y++) for (let x = 1; x < AW - 1; x++) {
        const p = y * AW + x;
        const gx = L[p + 1] - L[p - 1], gy = L[p + AW] - L[p - AW];
        if (Math.abs(gx) + Math.abs(gy) > 110) E[p] = 1;
      }
      // sedikit dilebarkan supaya huruf yang berganti (caption berubah) tetap di baris yang sama
      for (let y = 0; y < AH; y++) for (let x = 0; x < AW; x++) {
        const p = y * AW + x;
        if (E[p] || (x > 0 && E[p - 1]) || (x < AW - 1 && E[p + 1])) cnt[p]++;
      }
      got++;
    }
    v.removeAttribute("src"); v.load();
    if (got < 3) return [];
    const need = Math.max(3, Math.ceil(got * 0.6));
    const S0 = new Uint8Array(AW * AH), stab = 26;
    // tepi tajam yang muncul di banyak frame DAN warnanya hampir sama persis di setiap frame (tulisan tempelan)
    for (let p = 0; p < S0.length; p++) S0[p] = cnt[p] >= need && hi[p] - lo[p] < stab ? 1 : 0;
    // satukan huruf jadi baris: lebarkan ke samping
    const gx = Math.max(2, Math.round(AW * 0.022));
    const D = new Uint8Array(AW * AH);
    for (let y = 0; y < AH; y++) {
      let last = -1e9;
      for (let x = 0; x < AW; x++) { if (S0[y * AW + x]) { if (x - last <= gx * 2) for (let q = Math.max(0, last); q <= x; q++) D[y * AW + q] = 1; D[y * AW + x] = 1; last = x; } }
    }
    // komponen terhubung
    const lab = new Int32Array(AW * AH), out = [];
    let id = 0;
    const stack = [];
    for (let p0 = 0; p0 < D.length; p0++) {
      if (!D[p0] || lab[p0]) continue;
      id++; stack.length = 0; stack.push(p0); lab[p0] = id;
      let x0 = AW, y0 = AH, x1 = 0, y1 = 0, px = 0;
      while (stack.length) {
        const p = stack.pop(), x = p % AW, y = (p / AW) | 0;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; px++;
        for (const q of [p - 1, p + 1, p - AW, p + AW]) {
          if (q < 0 || q >= D.length || lab[q] || !D[q]) continue;
          if ((q === p - 1 && x === 0) || (q === p + 1 && x === AW - 1)) continue;
          lab[q] = id; stack.push(q);
        }
      }
      const bw = x1 - x0 + 1, bh = y1 - y0 + 1, short = Math.min(AW, AH);
      if (bh < 3 || bh > short * 0.16 || bw < bh * 1.6 || bw * bh > AW * AH * 0.2) continue;
      let on = 0, trans = 0;
      for (let y = y0; y <= y1; y++) { let prev = 0; for (let x = x0; x <= x1; x++) { const s = S0[y * AW + x]; on += s; if (s !== prev) trans++; prev = s; } }
      const dens = on / (bw * bh), tpr = trans / bh / bw; // tulisan: banyak garis tegak pendek
      if (dens < 0.12 || dens > 0.75 || tpr < 0.05) continue;
      out.push({ x0, y0, x1, y1 });
    }
    // gabung kotak yang saling dekat (tulisan beberapa baris), lalu beri sedikit ruang
    let merged = true;
    while (merged) {
      merged = false;
      for (let i = 0; i < out.length && !merged; i++) for (let j = i + 1; j < out.length; j++) {
        const A = out[i], B = out[j], h = Math.max(A.y1 - A.y0, B.y1 - B.y0) + 1;
        const gapY = Math.max(0, Math.max(A.y0, B.y0) - Math.min(A.y1, B.y1)), gapX = Math.max(0, Math.max(A.x0, B.x0) - Math.min(A.x1, B.x1));
        if (gapY <= h * 0.8 && gapX <= h * 1.5) { out[i] = { x0: Math.min(A.x0, B.x0), y0: Math.min(A.y0, B.y0), x1: Math.max(A.x1, B.x1), y1: Math.max(A.y1, B.y1) }; out.splice(j, 1); merged = true; break; }
      }
    }
    return out.map((r) => {
      const ph = (r.y1 - r.y0 + 1) * 0.45 + 1, pw = ph;
      const x = Math.max(0, r.x0 - pw), y = Math.max(0, r.y0 - ph), x2 = Math.min(AW, r.x1 + 1 + pw), y2 = Math.min(AH, r.y1 + 1 + ph);
      return { x: x / AW, y: y / AH, w: (x2 - x) / AW, h: (y2 - y) / AH };
    }).filter((r) => r.w * r.h < 0.3);
  }
  function autoBlurClips(clips, manual) {
    const p = (blurJob || Promise.resolve()).then(() => autoBlurRun(clips, manual));
    blurJob = p.catch(() => {}); const mine = blurJob;
    mine.then(() => { if (blurJob === mine) blurJob = null; });
    return p;
  }
  async function autoBlurRun(clips, manual) {
    const row = document.createElement("div"); row.className = "upl";
    $("uploads").appendChild(row);
    let found = 0, nClips = 0;
    try {
      for (let i = 0; i < clips.length; i++) {
        const c = clips[i], m = mediaOf(c); if (!m || !state.clips.includes(c)) continue;
        row.innerHTML = `<span>🔍 Mencari tulisan di video ${i + 1}/${clips.length}…</span><div class="bar"><i style="width:${Math.round((i + 0.5) / clips.length * 100)}%"></i></div>`;
        const rects = await detectTextRects(m, c.in, c.out).catch(() => []);
        const b = blurOf(c); b.rects = rects; bump(c);
        if (rects.length) { found += rects.length; nClips++; }
      }
    } finally { row.remove(); }
    renderClips(); updateBrushUI(); markDirty();
    if (manual || found) toast(found ? `✨ ${found} tulisan di ${nClips} klip diblur otomatis. Teks buatanmu tidak ikut diblur.` : "Tidak ada tulisan yang terdeteksi", found ? "ok" : "");
  }
  const isLand = (c) => { const m = mediaOf(c); return !!m && (m.orient ? m.orient === "landscape" : m.w > m.h * 1.15); };
  // video landscape di awal, urutan lain tetap
  function landscapeFirst() {
    const land = state.clips.filter(isLand), rest = state.clips.filter((c) => !isLand(c));
    const moved = state.clips.some((c, i) => c !== [...land, ...rest][i]);
    state.clips = [...land, ...rest];
    return { moved, n: land.length };
  }
  async function addVideos(files) {
    const vids = [...files].filter((f) => f.type.startsWith("video/") || /\.(mp4|mov|m4v|webm|mkv|avi)$/i.test(f.name));
    if (!vids.length) { toast("File itu bukan video", "warn"); return; }
    let last = null, ok = 0;
    const newClips = [];
    for (let f of vids) {
      const row = document.createElement("div");
      row.className = "upl"; row.innerHTML = `<span>${esc(f.name)}</span><div class="bar"><i style="width:60%"></i></div>`;
      $("uploads").appendChild(row);
      // HP: salin dulu dari Galeri/Google Foto, supaya pemutaran tidak tersendat menunggu file dibaca
      if (IS_PHONE && f.size < 200 * 1048576) { try { f = new File([await f.arrayBuffer()], f.name, { type: f.type }); } catch (_) {} }
      const url = URL.createObjectURL(f);
      const info = await thumbOf(url);
      row.remove();
      if (!info.ok) {
        URL.revokeObjectURL(url);
        toast(`“${f.name}” tidak bisa diputar di browser ini (mungkin format HEVC). Coba Chrome/Edge terbaru, atau simpan ulang videonya sebagai MP4 H.264.`, "err");
        continue;
      }
      const id = uid();
      state.media[id] = { id, name: f.name, url, file: f, duration: info.duration, thumb: info.thumb, w: info.w, h: info.h, cAspect: info.cAspect, orient: info.orient };
      const clip = { id: uid(), media: id, in: 0, out: snap(info.duration), label: "", note: "" };
      state.clips.push(clip); newClips.push(clip);
      last = clip.id; ok++;
      renderClips();
    }
    if (last) {
      let msg = `${ok} video ditambahkan`;
      if (S().auto_landscape) { const r = landscapeFirst(); if (r.moved) msg += ` · ${r.n} video landscape dipindah ke awal`; renderClips(); }
      // mulai dari video baru yang paling atas, lalu lanjut dengan tombol "Video berikutnya"
      selectClip((state.clips.find((c) => newClips.includes(c)) || {}).id || last); toast(msg, "ok");
      askFit(newClips);
      if (S().auto_blur_text) await autoBlurClips(newClips, false);
    }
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
    const own = state.backsound;
    $("bsLong").textContent = own || "Biww (kejut listrik)"; $("bsShort").textContent = own || "Backsound Shorts";
    $("btnBsReset").hidden = !own;
    $("musicName").textContent = state.music || "Tidak ada";
  }
  $("bsInput").onchange = async (e) => {
    const f = e.target.files[0]; e.target.value = "";
    if (!f) return;
    try { bsBuf = await decodeFile(f); state.backsound = f.name; state.bsFile = f; renderAudioNames(); toast("Suara jeda diganti untuk semua format", "ok"); }
    catch (_) { toast("File audio itu tidak bisa dibaca", "err"); }
  };
  $("btnBsReset").onclick = () => { bsBuf = null; state.backsound = null; state.bsFile = null; renderAudioNames(); };
  for (const [id, f] of [["btnBsLong", "16x9"], ["btnBsShort", "9x16"]])
    $(id).onclick = async () => { audio(); const b = await backsoundBuffer(f).catch(() => null); playBuffer(b, clamp(S().backsound_volume, 0, 2)); };
  $("musicInput").onchange = async (e) => {
    const f = e.target.files[0]; e.target.value = "";
    if (!f) return;
    try { musicBuf = await decodeFile(f); state.music = f.name; state.musicFile = f; renderAudioNames(); toast("Musik latar ditambahkan", "ok"); }
    catch (_) { toast("File audio itu tidak bisa dibaca", "err"); }
  };
  $("btnMusicRemove").onclick = () => { musicBuf = null; state.music = null; state.musicFile = null; renderAudioNames(); };

  $("btnReset").onclick = async () => {
    const rb = $("btnReset");
    if (state.clips.length && !rb.dataset.sure) {
      rb.dataset.sure = "1"; rb.classList.add("danger"); rb.textContent = "Yakin?";
      toast("Klik ⟲ sekali lagi untuk proyek baru. Editan sekarang tetap ada di Draft.");
      setTimeout(() => { delete rb.dataset.sure; rb.classList.remove("danger"); rb.textContent = "⟲"; }, 3000);
      return;
    }
    delete rb.dataset.sure; rb.classList.remove("danger"); rb.textContent = "⟲";
    if (state.clips.length && draftSig() !== lastSig) { while (draftBusy) await new Promise((r) => setTimeout(r, 100)); await saveDraft({ auto: true }); }
    draftId = null; draftName = ""; lastSig = ""; setDraftStatus("");
    if (seq) stopSequence();
    for (const m of Object.values(state.media)) URL.revokeObjectURL(m.url);
    state.media = {}; state.clips = []; selId = null; fxHist.length = 0; $("fxUndo").disabled = true;
    renderClips(); selectClip(null);
    toast("Proyek baru siap");
  };
  window.addEventListener("beforeunload", (e) => { if ((state.clips.length && draftSig() !== lastSig) || results.length) { e.preventDefault(); e.returnValue = ""; } });

  // ------------------------------------------------------------ draft (simpan & lanjutkan editan)
  // Disimpan di IndexedDB browser ini: file video disimpan sekali per video, draft menyimpan klip & pengaturan.
  const DB_NAME = "fce-drafts", DB_VER = 1;
  let dbP = null, draftId = null, draftName = "", lastSig = "", draftBusy = false;
  function db() {
    if (!dbP) dbP = new Promise((res, rej) => {
      try {
        const r = indexedDB.open(DB_NAME, DB_VER);
        r.onupgradeneeded = () => {
          const d = r.result;
          if (!d.objectStoreNames.contains("media")) d.createObjectStore("media", { keyPath: "id" });
          if (!d.objectStoreNames.contains("drafts")) d.createObjectStore("drafts", { keyPath: "id" });
        };
        r.onsuccess = () => res(r.result);
        r.onerror = () => rej(r.error);
      } catch (e) { rej(e); }
    });
    return dbP;
  }
  const req = (r) => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  async function tx(stores, mode, fn) {
    const d = await db(), t = d.transaction(stores, mode);
    const out = await fn(t);
    await new Promise((res, rej) => { t.oncomplete = res; t.onerror = () => rej(t.error); t.onabort = () => rej(t.error || new Error("dibatalkan")); });
    return out;
  }
  const listDrafts = () => tx(["drafts"], "readonly", (t) => req(t.objectStore("drafts").getAll()))
    .then((a) => a.sort((x, y) => y.updated - x.updated));
  const draftStamp = (ms) => { const d = new Date(ms), p2 = (n) => String(n).padStart(2, "0"); return `${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()} ${p2(d.getHours())}.${p2(d.getMinutes())}`; };
  const cleanClip = (c) => JSON.parse(JSON.stringify(c, (k, v) => (k === "_src" ? undefined : v)));
  function draftSig() { return JSON.stringify([state.clips.map(cleanClip), state.settings, state.backsound, state.music, aspect]); }

  async function saveDraft(opts = {}) {
    if (draftBusy) return false;
    if (!state.clips.length) { if (!opts.auto) toast("Belum ada klip untuk disimpan", "warn"); return false; }
    draftBusy = true;
    try {
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
      if (!draftId) { draftId = uid(); draftName = draftName || "Draft " + draftStamp(Date.now()); }
      if (opts.name) draftName = opts.name;
      // potret keadaan sekarang dulu, supaya perubahan selama menyimpan tidak tercampur
      const myId = draftId, myName = draftName, sig0 = draftSig();
      const clips = state.clips.map(cleanClip), mediaNow = { ...state.media }, settings = { ...state.settings }, asp = aspect, selNow = selId;
      const bsNow = state.backsound && state.bsFile ? { name: state.backsound, blob: state.bsFile } : null;
      const musicNow = state.music && state.musicFile ? { name: state.music, blob: state.musicFile } : null;
      const ids = [...new Set(clips.map((c) => c.media))].filter((id) => mediaNow[id]);
      // simpan file video yang belum ada di penyimpanan
      for (const id of ids) {
        const have = await tx(["media"], "readonly", (t) => req(t.objectStore("media").getKey(id)));
        if (have) continue;
        const m = mediaNow[id];
        const blob = m.file || await (await fetch(m.url)).blob();
        await tx(["media"], "readwrite", (t) => { t.objectStore("media").put({ id, name: m.name, blob }); });
      }
      const meta = {};
      for (const id of ids) { const m = mediaNow[id]; meta[id] = { name: m.name, duration: m.duration, thumb: m.thumb, w: m.w, h: m.h, cAspect: m.cAspect, orient: m.orient }; }
      const first = mediaNow[clips[0].media];
      const rec = {
        id: myId, name: myName, updated: Date.now(), clips, media: meta,
        settings, aspect: asp, selId: selNow, backsound: bsNow, music: musicNow,
        thumb: first ? first.thumb : "",
      };
      await tx(["drafts"], "readwrite", (t) => { t.objectStore("drafts").put(rec); });
      if (myId === draftId) lastSig = sig0;
      setDraftStatus("Tersimpan " + draftStamp(rec.updated).split(" ")[1]);
      if (!opts.auto) toast("Draft disimpan: " + draftName, "ok");
      if (!$("draftModal").hidden) renderDraftList();
      return true;
    } catch (e) {
      const full = e && (e.name === "QuotaExceededError" || /quota/i.test(e.message || ""));
      setDraftStatus("Draft gagal disimpan");
      toast(full ? "Penyimpanan laptop/browser penuh. Hapus draft lama lalu coba lagi." : "Draft gagal disimpan: " + (e && e.message ? e.message : e), "err");
      return false;
    } finally { draftBusy = false; }
  }

  async function openDraft(id) {
    if (seq) stopSequence();
    if (paintMode) setPaint(false);
    try {
      const rec = await tx(["drafts"], "readonly", (t) => req(t.objectStore("drafts").get(id)));
      if (!rec) { toast("Draft tidak ditemukan", "err"); return; }
      const media = {};
      let missing = 0;
      for (const mid of Object.keys(rec.media)) {
        const row = await tx(["media"], "readonly", (t) => req(t.objectStore("media").get(mid)));
        if (!row) { missing++; continue; }
        const file = row.blob instanceof File ? row.blob : new File([row.blob], row.name, { type: row.blob.type || "video/mp4" });
        media[mid] = { id: mid, ...rec.media[mid], url: URL.createObjectURL(file), file };
      }
      for (const m of Object.values(state.media)) URL.revokeObjectURL(m.url);
      state.media = media;
      state.clips = rec.clips.filter((c) => media[c.media]); fxHist.length = 0; $("fxUndo").disabled = true;
      state.settings = mergeSettings(rec.settings || {});
      save();
      bsBuf = null; state.backsound = null; state.bsFile = null;
      musicBuf = null; state.music = null; state.musicFile = null;
      if (rec.backsound) { try { bsBuf = await decodeFile(rec.backsound.blob); state.backsound = rec.backsound.name; state.bsFile = rec.backsound.blob; } catch (_) {} }
      if (rec.music) { try { musicBuf = await decodeFile(rec.music.blob); state.music = rec.music.name; state.musicFile = rec.music.blob; } catch (_) {} }
      draftId = rec.id; draftName = rec.name;
      bindSettings(); applyTemplate();
      if (!isRank() && rec.aspect) setAspect(rec.aspect);
      renderClips(); renderAudioNames(); updateClipGain();
      selectClip(state.clips.find((c) => c.id === rec.selId) ? rec.selId : (state.clips[0] && state.clips[0].id) || null);
      lastSig = draftSig();
      setDraftStatus("Draft: " + draftName);
      $("draftModal").hidden = true;
      toast(missing ? `Draft dibuka, tapi ${missing} video tidak ditemukan` : "Draft dibuka: " + draftName, missing ? "warn" : "ok");
    } catch (e) { toast("Draft gagal dibuka: " + (e && e.message ? e.message : e), "err"); }
  }

  async function deleteDraft(id) {
    try {
      const all = await listDrafts();
      const gone = all.find((d) => d.id === id);
      const keep = new Set(all.filter((d) => d.id !== id).flatMap((d) => Object.keys(d.media)));
      await tx(["drafts", "media"], "readwrite", (t) => {
        t.objectStore("drafts").delete(id);
        if (gone) for (const mid of Object.keys(gone.media)) if (!keep.has(mid)) t.objectStore("media").delete(mid);
      });
      if (id === draftId) { draftId = null; draftName = ""; setDraftStatus(""); }
      toast("Draft dihapus");
      renderDraftList();
    } catch (e) { toast("Gagal menghapus draft", "err"); }
  }

  function setDraftStatus(t) { const el = $("draftStatus"); if (el) el.textContent = t; }

  async function renderDraftList() {
    const ul = $("draftList");
    ul.innerHTML = "";
    let all = [];
    try { all = await listDrafts(); }
    catch (_) { ul.innerHTML = `<li class="muted">Penyimpanan draft tidak tersedia di jendela ini. Pakai versi file HTML di laptop (Chrome/Edge).</li>`; return; }
    $("draftEmpty").hidden = all.length > 0;
    for (const d of all) {
      const li = document.createElement("li");
      li.className = "draft-item" + (d.id === draftId ? " cur" : "");
      li.innerHTML = `<span class="dr-thumb">${d.thumb ? `<img alt="" src="${esc(d.thumb)}">` : ""}</span>
        <span class="dr-info"><b>${esc(d.name)}</b><small>${d.clips.length} klip · ${esc(draftStamp(d.updated))}${d.id === draftId ? " · sedang dibuka" : ""}</small></span>
        <button class="btn sm" data-a="open">Buka</button>
        <button class="btn sm ghost" data-a="del" title="Hapus draft">🗑</button>`;
      li.querySelector('[data-a="open"]').onclick = () => openDraft(d.id);
      const del = li.querySelector('[data-a="del"]');
      del.onclick = () => {
        if (del.dataset.sure) { deleteDraft(d.id); return; }
        del.dataset.sure = "1"; del.textContent = "Yakin hapus?"; del.classList.add("danger");
        setTimeout(() => { if (del.isConnected) { delete del.dataset.sure; del.textContent = "🗑"; del.classList.remove("danger"); } }, 3000);
      };
      ul.appendChild(li);
    }
  }

  function openDraftModal() {
    $("draftNameInput").value = draftName || (state.clips.length ? "Draft " + draftStamp(Date.now()) : "");
    $("draftCurrent").hidden = !state.clips.length;
    $("draftModal").hidden = false;
    renderDraftList();
  }
  $("btnDraft").onclick = openDraftModal;
  $("mbDraft").onclick = openDraftModal;
  $("draftClose").onclick = () => { $("draftModal").hidden = true; };
  $("draftModal").addEventListener("click", (e) => { if (e.target.id === "draftModal") $("draftModal").hidden = true; });
  $("draftSave").onclick = () => saveDraft({ name: $("draftNameInput").value.trim() || undefined });
  $("draftSaveNew").onclick = () => { draftId = null; saveDraft({ name: $("draftNameInput").value.trim() || ("Draft " + draftStamp(Date.now())) }); };
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.code === "KeyS") { e.preventDefault(); saveDraft(); }
    if (e.code === "Escape" && !$("draftModal").hidden) { $("draftModal").hidden = true; e.stopPropagation(); }
  }, true);

  // simpan otomatis setiap ada perubahan (dicek tiap 5 detik, tidak saat export / video diputar)
  setInterval(() => {
    if (draftBusy || seq || !video.paused || !state.clips.length) return; // jangan ganggu pemutaran
    const sig = draftSig();
    if (sig !== lastSig) saveDraft({ auto: true });
  }, 5000);

  // saat dibuka: tawarkan lanjut dari draft terakhir
  (async () => {
    let all = [];
    try { all = await listDrafts(); } catch (_) { return; }
    if (!all.length || state.clips.length) return;
    const d = all[0];
    const t = document.createElement("div");
    t.className = "toast ok draft-offer";
    t.innerHTML = `<span>Lanjutkan editan terakhir?<br><small>${esc(d.name)} · ${d.clips.length} klip</small></span>`;
    const b1 = document.createElement("button"); b1.className = "btn sm primary"; b1.textContent = "Lanjutkan";
    const b2 = document.createElement("button"); b2.className = "btn sm ghost"; b2.textContent = "Nanti";
    b1.onclick = () => { t.remove(); openDraft(d.id); };
    b2.onclick = () => t.remove();
    t.append(b1, b2);
    $("toasts").appendChild(t);
  })();

  // ------------------------------------------------------------ mulai
  updateClipGain();
  bindSettings(); applyTemplate(); renderClips(); renderAudioNames(); renderResults(); selectClip(null);
  Ranking.loadFonts();
  document.fonts && document.fonts.load('500 40px Montserrat').catch(() => {});
  window.__fce = { state, startExport, results };
})();
