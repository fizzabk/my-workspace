/* Football Core Editor: logika antarmuka */
(() => {
  const $ = (id) => document.getElementById(id);
  const FPS = 30;
  const FRAME = 1 / FPS;
  const RES = { "1080": 1, "1440": 4 / 3, "2160": 2 };

  let state = { media: {}, clips: [], settings: {}, backsound: null, music: null, exports: [] };
  let selId = null;
  let aspect = "9x16";
  let seq = null;
  let saveTimer = null;

  const video = $("video"), bgVideo = $("bgVideo"), stage = $("stage"), caption = $("caption");
  const bsAudio = $("bsAudio"), musicAudio = $("musicAudio"), ov = $("ovCanvas");

  // ------------------------------------------------------------ util
  const fmt = (t) => {
    t = Math.max(0, t || 0);
    const m = Math.floor(t / 60), s = t - m * 60;
    return String(m).padStart(2, "0") + ":" + s.toFixed(2).padStart(5, "0");
  };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const snap = (t) => Math.round(t * FPS) / FPS;
  const uid = () => Math.random().toString(16).slice(2, 12);
  const sel = () => state.clips.find((c) => c.id === selId) || null;
  const mediaOf = (c) => (c ? state.media[c.media] : null);
  const S = () => state.settings;
  const isRank = () => S().template === "ranking";
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function toast(msg, kind = "") {
    const t = document.createElement("div");
    t.className = "toast " + kind;
    t.textContent = msg;
    $("toasts").appendChild(t);
    setTimeout(() => t.classList.add("out"), 3200);
    setTimeout(() => t.remove(), 3700);
  }

  async function api(path, body) {
    const r = await fetch(path, body === undefined ? {} : {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error || r.statusText);
    return j;
  }
  const payload = () => ({ clips: state.clips, settings: state.settings, backsound: state.backsound, music: state.music });
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => api("/api/project", payload()).catch((e) => console.error(e)), 300);
  }

  // ------------------------------------------------------------ load
  async function load() {
    state = await api("/api/project");
    $("ffmpegWarn").hidden = !!state.ffmpeg;
    if (!selId && state.clips.length) selId = state.clips[0].id;
    bindSettings();
    applyTemplate();
    renderClips();
    renderExports(state.exports || []);
    renderAudioNames();
    selectClip(selId, true);
    Ranking.loadFonts().then(drawOverlay);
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
    document.querySelectorAll("[data-tpl]").forEach((el) => {
      if (el.closest("#tplSwitch")) return;
      el.hidden = el.dataset.tpl !== t;
    });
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
        state.settings[k] = nv;
        showVal(k);
        applyStageLook();
        if (/gap|caption|rk_/.test(k)) renderClips();
        save();
      });
    });
  }
  function showVal(k) {
    const el = $("v_" + k);
    if (el && VAL_FMT[k]) el.textContent = VAL_FMT[k](Number(state.settings[k]));
  }

  // tab
  $("tabs").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-tab]");
    if (!b) return;
    for (const x of $("tabs").children) x.classList.toggle("on", x === b);
    document.querySelectorAll(".tab").forEach((t) => (t.hidden = t.dataset.tab !== b.dataset.tab));
  });

  function setAspect(a) {
    aspect = a;
    for (const x of $("aspectSeg").children) x.classList.toggle("on", x.dataset.aspect === a);
    applyStageLook();
  }
  $("aspectSeg").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-aspect]");
    if (b) setAspect(b.dataset.aspect);
  });

  // ------------------------------------------------------------ tampilan stage
  function fitMode() { return isRank() ? S().rk_fit : (S()["fit_" + aspect] || "fit"); }

  function applyStageLook() {
    stage.className = "stage a" + aspect + " fit-" + fitMode() + (stage.classList.contains("glitch") ? " glitch" : "");
    const rect = stage.getBoundingClientRect();
    const short = Math.min(rect.width, rect.height) || 1;
    const has = !!(sel() || seq);
    const inGap = !$("gapLayer").hidden, inCb = !$("cbLayer").hidden;

    // keterangan jeda (template jeda saja)
    caption.textContent = S().caption || "";
    caption.style.fontSize = (S().font_size * short / 1080) + "px";
    caption.style.top = (inCb && S().glitch_show_caption ? 62 : S().text_y) + "%";
    caption.classList.toggle("hide", isRank() || !has || !(inGap || (aspect === "9x16" ? S().text_on_clips_9x16 : S().text_on_clips)) || (inCb && !S().glitch_show_caption));
    $("cbText").textContent = S().glitch_center_text || "";
    $("cbText").style.fontSize = (S().glitch_center_size * short / 1080) + "px";

    // watermark (posisi sama seperti export)
    const wm = $("wmark");
    wm.textContent = S().watermark_text || "";
    wm.style.fontSize = (S().watermark_size * short / 1080) + "px";
    wm.style.opacity = S().watermark_opacity;
    const vert = aspect === "9x16", pos = S().watermark_pos || "tr";
    const mx = short * 0.04 + "px";
    wm.style.left = wm.style.right = wm.style.top = wm.style.bottom = wm.style.transform = "";
    if (pos === "bc") { wm.style.left = "50%"; wm.style.transform = "translateX(-50%)"; }
    else if (pos[1] === "l") wm.style.left = mx; else wm.style.right = mx;
    if (pos[0] === "t") wm.style.top = vert ? "9%" : mx; else wm.style.bottom = vert ? "22%" : mx;
    wm.style.display = has && S().watermark_text ? "" : "none";

    if (!seq) { video.muted = !S().clip_audio; video.volume = clamp(S().clip_volume, 0, 1); }
    drawOverlay();
  }
  window.addEventListener("resize", applyStageLook);

  let ovState = null; // {index, mode} saat pratinjau urutan
  function drawOverlay() {
    const ctx = ov.getContext("2d");
    if (!isRank() || (!sel() && !seq)) { ov.width = ov.width; ov.hidden = true; return; }
    ov.hidden = false;
    const r = stage.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const W = Math.round(r.width * dpr), H = Math.round(r.height * dpr);
    if (ov.width !== W || ov.height !== H) { ov.width = W; ov.height = H; }
    const idx = ovState ? ovState.index : Math.max(0, state.clips.indexOf(sel()));
    Ranking.draw(ctx, W, H, { clips: state.clips, index: idx, mode: ovState ? ovState.mode : "clip", settings: S() });
  }

  // ------------------------------------------------------------ daftar klip
  const rankOf = (i) => (S().rk_countdown ? state.clips.length - i : i + 1);
  function totalDuration() {
    const n = state.clips.length;
    if (!n) return 0;
    const sum = state.clips.reduce((a, c) => a + Math.max(0, c.out - c.in), 0);
    if (isRank()) return sum + (n - 1 + (S().rk_gap_at_end ? 1 : 0)) * S().rk_gap_duration;
    return sum + (n - 1 + (S().gap_at_start ? 1 : 0) + (S().gap_at_end ? 1 : 0)) * S().gap_duration;
  }

  function renderClips() {
    const list = $("clipList");
    list.innerHTML = "";
    const n = state.clips.length;
    $("addCard").classList.toggle("big-empty", n === 0);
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
      el.draggable = true;
      el.dataset.id = c.id;
      const badge = isRank() ? `<span class="rank-badge">#${rankOf(i)}</span>` : `<span class="num">${i + 1}</span>`;
      const sub = isRank()
        ? `<div class="lab ${c.label ? "" : "empty"}">${esc(c.label || "belum ada label")}</div>`
        : "";
      el.innerHTML = `
        <div class="thumb"><img src="/thumb/${c.media}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">${badge}</div>
        <div class="meta">
          <div class="name" title="${esc(m.name)}">${esc(m.name)}</div>
          ${sub}
          <div class="range">${fmt(c.in)} → ${fmt(c.out)} · <b>${(c.out - c.in).toFixed(1)}s</b></div>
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
      el.addEventListener("dragover", (e) => {
        if (![...e.dataTransfer.types].includes("text/clip")) return;
        e.preventDefault(); el.classList.add("drop-before");
      });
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
    list.ondrop = (e) => {
      const from = e.dataTransfer.getData("text/clip");
      if (from) { e.preventDefault(); moveClipBefore(from, null); }
    };
    $("totalDur").textContent = n ? `${n} klip · ${fmt(totalDuration())}` : "";
    updateClipText();
    drawOverlay();
  }

  function moveClipBefore(fromId, beforeId) {
    if (fromId === beforeId) return;
    const i = state.clips.findIndex((c) => c.id === fromId);
    const [c] = state.clips.splice(i, 1);
    const j = beforeId ? state.clips.findIndex((x) => x.id === beforeId) : state.clips.length;
    state.clips.splice(j, 0, c);
    renderClips(); save();
  }

  let lastDeleted = null;
  function clipAction(id, act) {
    const i = state.clips.findIndex((c) => c.id === id);
    if (i < 0) return;
    const c = state.clips[i];
    if (act === "up" && i > 0) [state.clips[i - 1], state.clips[i]] = [state.clips[i], state.clips[i - 1]];
    if (act === "down" && i < state.clips.length - 1) [state.clips[i + 1], state.clips[i]] = [state.clips[i], state.clips[i + 1]];
    if (act === "dup") {
      const n = { ...c, id: uid() };
      state.clips.splice(i + 1, 0, n);
      selId = n.id;
    }
    if (act === "del") {
      state.clips.splice(i, 1);
      lastDeleted = { clip: c, index: i };
      if (selId === id) selId = (state.clips[i] || state.clips[i - 1] || {}).id || null;
      undoToast();
    }
    renderClips(); save();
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
      renderClips(); save(); selectClip(selId); t.remove();
    };
    $("toasts").appendChild(t);
    setTimeout(() => t.classList.add("out"), 5000);
    setTimeout(() => t.remove(), 5500);
  }

  // ------------------------------------------------------------ teks per klip (ranking)
  function updateClipText() {
    const c = sel();
    const i = state.clips.indexOf(c);
    $("clipText").classList.toggle("disabled", !c);
    $("ctRank").textContent = c ? "#" + rankOf(i) : "#";
    if (document.activeElement !== $("clipLabel")) $("clipLabel").value = c ? c.label || "" : "";
    if (document.activeElement !== $("clipNote")) $("clipNote").value = c ? c.note || "" : "";
  }
  for (const [id, key] of [["clipLabel", "label"], ["clipNote", "note"]]) {
    $(id).addEventListener("input", (e) => {
      const c = sel(); if (!c) return;
      c[key] = e.target.value;
      drawOverlay(); save();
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
    updateClipText();
    if (!c) {
      video.removeAttribute("src"); video.load();
      bgVideo.removeAttribute("src"); bgVideo.load();
      $("editorTitle").textContent = "Editor";
      applyStageLook();
      return;
    }
    const idx = state.clips.indexOf(c);
    $("editorTitle").textContent = isRank() ? `Klip #${rankOf(idx)} · ${mediaOf(c)?.name || ""}` : `Klip ${idx + 1} · ${mediaOf(c)?.name || ""}`;
    const src = "/media/" + c.media;
    const setT = () => { if (!keepTime || video.currentTime < c.in || video.currentTime > c.out) video.currentTime = c.in; };
    if (video.getAttribute("src") !== src) {
      video.src = src; bgVideo.src = src;
      video.addEventListener("loadedmetadata", () => { setT(); updateTrim(); }, { once: true });
    } else setT();
    video.pause();
    applyStageLook();
    updateTrim();
  }

  function mediaDur() {
    const m = mediaOf(sel());
    return (isFinite(video.duration) && video.duration) || (m && m.duration) || 1;
  }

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
    $("clipLen").textContent = (c.out - c.in).toFixed(2) + "s";
    $("btnPlay").textContent = video.paused ? "▶" : "❚❚";
  }

  function refreshCard() {
    const c = sel(); if (!c) return;
    const r = document.querySelector(`.clip[data-id="${c.id}"] .range`);
    if (r) r.innerHTML = `${fmt(c.in)} → ${fmt(c.out)} · <b>${(c.out - c.in).toFixed(1)}s</b>`;
    $("totalDur").textContent = `${state.clips.length} klip · ${fmt(totalDuration())}`;
  }
  function setIn(t) {
    const c = sel(); if (!c) return;
    c.in = snap(clamp(t, 0, Math.max(0, c.out - FRAME * 3)));
    updateTrim(); refreshCard(); save();
  }
  function setOut(t) {
    const c = sel(); if (!c) return;
    c.out = snap(clamp(t, c.in + FRAME * 3, mediaDur()));
    updateTrim(); refreshCard(); save();
  }
  function seek(t) { video.currentTime = clamp(t, 0, mediaDur()); updateTrim(); }

  function syncBg() {
    if (!stage.classList.contains("fit-blur")) return;
    if (Math.abs(bgVideo.currentTime - video.currentTime) > 0.25) bgVideo.currentTime = video.currentTime;
    if (video.paused !== bgVideo.paused) video.paused ? bgVideo.pause() : bgVideo.play().catch(() => {});
  }
  video.addEventListener("seeked", syncBg);
  video.addEventListener("play", syncBg);
  video.addEventListener("pause", syncBg);
  video.addEventListener("timeupdate", () => { if (!seq) updateTrim(); });

  let playRangeStop = false;
  (function loop() {
    requestAnimationFrame(loop);
    if (seq) return seqTick();
    const c = sel();
    if (!c || video.paused) return;
    if ($("chkLoop").checked && video.currentTime >= c.out) video.currentTime = c.in;
    if (playRangeStop && video.currentTime >= c.out) { video.pause(); playRangeStop = false; }
    updateTrim();
  })();

  function togglePlay() {
    if (seq) { stopSequence(); return; }
    const c = sel();
    if (!c) return;
    if (video.paused) {
      if ($("chkLoop").checked && (video.currentTime < c.in || video.currentTime >= c.out)) video.currentTime = c.in;
      video.play();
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
  $("btnPlayRange").onclick = () => { const c = sel(); if (!c) return; video.currentTime = c.in; playRangeStop = true; video.play(); };
  $("btnFull").onclick = () => { const c = sel(); if (!c) return; c.in = 0; c.out = snap(mediaDur()); updateTrim(); refreshCard(); save(); };
  $("btnSplitMoment").onclick = () => {
    const c = sel(); if (!c) return;
    const t = snap(video.currentTime);
    const n = { id: uid(), media: c.media, in: t, out: snap(Math.min(mediaDur(), t + 3)), label: "", note: "" };
    state.clips.splice(state.clips.indexOf(c) + 1, 0, n);
    selId = n.id; renderClips(); save(); selectClip(n.id, true);
    toast("Klip baru dibuat dari video yang sama. Atur awal & akhirnya.");
  };

  (function trackDrag() {
    const track = $("track");
    let mode = null;
    const tAt = (e) => clamp((e.clientX - track.getBoundingClientRect().left) / track.clientWidth, 0, 1) * mediaDur();
    track.addEventListener("pointerdown", (e) => {
      if (!sel()) return;
      mode = e.target.id === "handleIn" ? "in" : e.target.id === "handleOut" ? "out" : "seek";
      track.setPointerCapture(e.pointerId);
      if (mode === "seek") { video.pause(); seek(tAt(e)); }
    });
    track.addEventListener("pointermove", (e) => {
      if (!mode) return;
      const t = tAt(e);
      if (mode === "in") { setIn(t); seek(sel().in); }
      else if (mode === "out") { setOut(t); seek(sel().out - FRAME); }
      else seek(t);
    });
    const end = () => { mode = null; };
    track.addEventListener("pointerup", end);
    track.addEventListener("pointercancel", end);
  })();

  document.addEventListener("keydown", (e) => {
    if (e.target.matches("input[type=text], input[type=number], select, textarea")) return;
    if (e.code === "Space") { e.preventDefault(); togglePlay(); }
    else if (e.code === "KeyI") setIn(video.currentTime);
    else if (e.code === "KeyO") setOut(video.currentTime);
    else if (e.code === "ArrowLeft") { e.preventDefault(); video.pause(); seek(video.currentTime - (e.shiftKey ? 1 : FRAME)); }
    else if (e.code === "ArrowRight") { e.preventDefault(); video.pause(); seek(video.currentTime + (e.shiftKey ? 1 : FRAME)); }
    else if (e.code === "Escape" && seq) stopSequence();
  });

  // ------------------------------------------------------------ pratinjau urutan
  function buildSeq() {
    const items = [];
    if (isRank()) {
      const gd = S().rk_gap_duration;
      state.clips.forEach((c, i) => {
        items.push({ clip: c, i });
        if (gd > 0 && (i < state.clips.length - 1 || S().rk_gap_at_end)) items.push({ gap: true, i });
      });
      return items;
    }
    if (S().gap_at_start) items.push({ gap: true, i: 0 });
    state.clips.forEach((c, i) => { if (i > 0) items.push({ gap: true, i: i - 1 }); items.push({ clip: c, i }); });
    if (S().gap_at_end) items.push({ gap: true, i: state.clips.length - 1 });
    return items;
  }
  $("btnSeq").onclick = () => (seq ? stopSequence() : startSequence());

  function startSequence() {
    if (!state.clips.length) { toast("Tambahkan video dulu", "warn"); return; }
    video.pause();
    seq = { items: buildSeq(), i: -1, gapUntil: 0 };
    $("btnSeq").textContent = "■ Stop";
    $("btnSeq").classList.add("live");
    $("seqBadge").hidden = false;
    $("trimUI").classList.add("disabled");
    $("stageEmpty").hidden = true;
    bsAudio.src = state.backsound ? "/media/" + state.backsound : "/assets/backsound";
    if (state.music && S().music_volume > 0) {
      musicAudio.src = "/media/" + state.music;
      musicAudio.volume = clamp(S().music_volume, 0, 1);
      musicAudio.currentTime = 0;
      musicAudio.play().catch(() => {});
    }
    seqNext();
  }

  function stopSequence() {
    if (!seq) return;
    seq = null; ovState = null;
    video.pause(); bgVideo.pause(); bsAudio.pause(); musicAudio.pause();
    $("gapLayer").hidden = true; $("cbLayer").hidden = true;
    stage.classList.remove("glitch");
    $("btnSeq").textContent = "▶ Pratinjau";
    $("btnSeq").classList.remove("live");
    $("seqBadge").hidden = true;
    selectClip(selId);
  }

  function gapStyle() {
    if (isRank()) return "plain";
    const st = S()["gap_style_" + aspect] || "plain";
    return S().glitch_intensity > 0 ? st : "plain";
  }

  function loadClipInto(c) {
    const src = "/media/" + c.media;
    if (video.getAttribute("src") !== src) { video.src = src; bgVideo.src = src; }
    video.currentTime = c.in;
  }

  function seqNext() {
    if (!seq) return;
    seq.i++;
    const it = seq.items[seq.i];
    if (!it) { stopSequence(); return; }
    const clipNo = seq.items.slice(0, seq.i + 1).filter((x) => x.clip).length;
    $("seqInfo").textContent = it.gap ? "jeda" : (isRank() ? `nomor ${rankOf(it.i)}` : `klip ${clipNo}/${state.clips.length}`);
    ovState = { index: it.i, mode: it.gap ? "gap" : "clip" };
    if (it.gap) {
      video.pause(); bgVideo.pause();
      const cb = gapStyle() === "colorbar";
      $("gapLayer").hidden = cb;
      $("cbLayer").hidden = !cb;
      stage.classList.toggle("glitch", gapStyle() === "glitch");
      bsAudio.volume = clamp(S().backsound_volume, 0, 1);
      bsAudio.currentTime = 0;
      if (S().backsound_volume > 0) bsAudio.play().catch(() => {});
      const nxt = seq.items[seq.i + 1];
      if (nxt && nxt.clip) loadClipInto(nxt.clip);
      seq.gapUntil = performance.now() + (isRank() ? S().rk_gap_duration : S().gap_duration) * 1000;
    } else {
      const c = it.clip;
      selId = c.id;
      document.querySelectorAll(".clip").forEach((el) => el.classList.toggle("sel", el.dataset.id === c.id));
      if (video.getAttribute("src") !== "/media/" + c.media || Math.abs(video.currentTime - c.in) > 0.1) loadClipInto(c);
      video.muted = !S().clip_audio;
      video.volume = clamp(S().clip_volume, 0, 1);
      $("gapLayer").hidden = true; $("cbLayer").hidden = true;
      stage.classList.remove("glitch");
      video.play().catch(() => {});
    }
    applyStageLook();
  }

  function seqTick() {
    const it = seq.items[seq.i];
    if (!it) return;
    if (it.gap) { if (performance.now() >= seq.gapUntil) seqNext(); return; }
    const c = it.clip, t = video.currentTime;
    if (!isRank()) {
      const edge = S().glitch_edge;
      const prevGap = seq.items[seq.i - 1] && seq.items[seq.i - 1].gap;
      const nextGap = seq.items[seq.i + 1] && seq.items[seq.i + 1].gap;
      const g = gapStyle() !== "plain" && ((prevGap && t < c.in + edge) || (nextGap && t > c.out - edge));
      stage.classList.toggle("glitch", !!g);
    }
    if (!video.seeking && (t >= c.out || video.ended)) seqNext();
  }

  // ------------------------------------------------------------ upload
  function uploadFile(file, kind) {
    return new Promise((resolve, reject) => {
      const row = document.createElement("div");
      row.className = "upl";
      row.innerHTML = `<span>${esc(file.name)}</span><div class="bar"><i></i></div>`;
      $("uploads").appendChild(row);
      const xhr = new XMLHttpRequest();
      xhr.open("POST", `/api/upload?kind=${kind}&name=${encodeURIComponent(file.name)}`);
      xhr.upload.onprogress = (e) => { if (e.lengthComputable) row.querySelector("i").style.width = (e.loaded / e.total * 100) + "%"; };
      xhr.onload = () => {
        row.remove();
        let j = {};
        try { j = JSON.parse(xhr.responseText); } catch (_) {}
        if (xhr.status >= 200 && xhr.status < 300) resolve(j);
        else { toast("Gagal menambah " + file.name + ": " + (j.error || xhr.status), "err"); reject(j); }
      };
      xhr.onerror = () => { row.remove(); toast("Gagal menambah " + file.name, "err"); reject(); };
      xhr.send(file);
    });
  }

  async function addVideos(files) {
    const vids = [...files].filter((f) => f.type.startsWith("video/") || /\.(mp4|mov|m4v|webm|mkv|avi)$/i.test(f.name));
    if (!vids.length) { toast("File itu bukan video", "warn"); return; }
    let last = null, ok = 0;
    for (const f of vids) {
      try {
        const j = await uploadFile(f, "video");
        j.clip.label = ""; j.clip.note = "";
        state.media[j.media.id] = j.media;
        state.clips.push(j.clip);
        last = j.clip.id; ok++;
        renderClips();
      } catch (_) {}
    }
    if (last) { selectClip(last); toast(`${ok} video ditambahkan`, "ok"); }
  }
  for (const id of ["fileInput", "fileInput2"]) $(id).onchange = (e) => { addVideos(e.target.files); e.target.value = ""; };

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

  function renderAudioNames() {
    $("bsName").textContent = state.backsound && state.media[state.backsound] ? state.media[state.backsound].name : "Bawaan";
    $("musicName").textContent = state.music && state.media[state.music] ? state.media[state.music].name : "Tidak ada";
  }
  $("bsInput").onchange = async (e) => {
    const f = e.target.files[0]; e.target.value = "";
    if (!f) return;
    const j = await uploadFile(f, "backsound");
    state.media[j.media.id] = j.media; state.backsound = j.media.id; renderAudioNames(); save();
  };
  $("btnBsReset").onclick = () => { state.backsound = null; renderAudioNames(); save(); };
  $("btnBsTest").onclick = () => {
    bsAudio.src = state.backsound ? "/media/" + state.backsound : "/assets/backsound";
    bsAudio.volume = clamp(S().backsound_volume, 0, 1); bsAudio.play().catch(() => {});
  };
  $("musicInput").onchange = async (e) => {
    const f = e.target.files[0]; e.target.value = "";
    if (!f) return;
    const j = await uploadFile(f, "music");
    state.media[j.media.id] = j.media; state.music = j.media.id; renderAudioNames(); save();
  };
  $("btnMusicRemove").onclick = () => { state.music = null; renderAudioNames(); save(); };

  $("btnReset").onclick = async () => {
    if (!confirm("Mulai proyek baru? Semua klip di daftar akan dihapus. Hasil export tetap aman.")) return;
    if (seq) stopSequence();
    await api("/api/reset", {});
    selId = null;
    await load();
    toast("Proyek baru siap");
  };

  // ------------------------------------------------------------ export
  async function uploadOverlays() {
    await Ranking.loadFonts();
    const k = RES[String(S().resolution)] || 1;
    const W = Math.round(1080 * k / 2) * 2, H = Math.round(1920 * k / 2) * 2;
    const set = uid().replace(/[^a-z0-9]/g, "");
    for (let i = 0; i < state.clips.length; i++) {
      for (const mode of ["clip", "gap"]) {
        const blob = await Ranking.toBlob(W, H, { clips: state.clips, index: i, mode, settings: S() });
        const r = await fetch(`/api/overlay?set=${set}&name=${mode}_${i}.png`, { method: "POST", body: blob });
        if (!r.ok) throw new Error("Gagal menyiapkan teks overlay");
      }
    }
    return set;
  }

  document.querySelectorAll(".btn.export").forEach((b) => {
    b.onclick = async () => {
      if (!state.clips.length) { toast("Tambahkan video dulu", "warn"); return; }
      if (isRank() && state.clips.length > 10) { toast("Template Ranking maksimal 10 klip", "warn"); return; }
      clearTimeout(saveTimer);
      await api("/api/project", payload());
      b.disabled = true;
      const label = isRank() ? "Ranking 9:16" : (b.dataset.format === "9x16" ? "9:16" : "16:9");
      const row = document.createElement("div");
      row.className = "job";
      row.innerHTML = `<div class="job-top"><b>${label}</b><span class="msg">Menyiapkan…</span></div><div class="bar"><i style="width:0"></i></div>`;
      $("jobs").prepend(row);
      try {
        const body = { format: b.dataset.format };
        if (isRank()) { row.querySelector(".msg").textContent = "Menyiapkan teks…"; body.overlay_set = await uploadOverlays(); }
        const job = await api("/api/export", body);
        await pollJob(job.id, row);
      } catch (e) {
        row.classList.add("error");
        row.querySelector(".msg").textContent = e.message;
      }
      b.disabled = false;
    };
  });

  async function pollJob(id, row) {
    for (;;) {
      await new Promise((r) => setTimeout(r, 700));
      const j = await api("/api/jobs/" + id);
      row.querySelector("i").style.width = Math.round(j.progress * 100) + "%";
      row.querySelector(".msg").textContent = j.message + (j.status === "running" ? ` · ${Math.round(j.progress * 100)}%` : "");
      if (j.status === "done") {
        const u = "/exports/" + encodeURIComponent(j.file);
        row.classList.add("done");
        row.querySelector(".msg").innerHTML = `Selesai · <a href="${u}" target="_blank">Putar</a> · <a href="${u}?download=1">Download</a>`;
        toast("Export selesai: " + j.file, "ok");
        const p = await api("/api/project");
        renderExports(p.exports || []);
        return;
      }
      if (j.status === "error") {
        row.classList.add("error");
        row.querySelector(".msg").textContent = "Gagal: " + j.message;
        toast("Export gagal", "err");
        return;
      }
    }
  }

  function renderExports(list) {
    const ul = $("exportList");
    $("resCount").textContent = list.length ? `(${list.length})` : "";
    ul.innerHTML = list.length ? "" : `<li class="muted">Belum ada.</li>`;
    for (const f of list) {
      const li = document.createElement("li");
      const u = "/exports/" + encodeURIComponent(f);
      li.innerHTML = `<span title="${esc(f)}">${esc(f)}</span><a href="${u}" target="_blank">Putar</a><a href="${u}?download=1">Unduh</a>`;
      ul.appendChild(li);
    }
  }
  $("btnOpenExports").onclick = () => api("/api/open-exports", {}).catch(() => {});

  load().catch((e) => toast("Gagal memuat proyek: " + e.message, "err"));
})();
