/* Football Core Editor: logika antarmuka */
(() => {
  const $ = (id) => document.getElementById(id);
  const FPS = 30;
  const FRAME = 1 / FPS;

  let state = { media: {}, clips: [], settings: {}, backsound: null, music: null, exports: [] };
  let selId = null;
  let aspect = "9x16";
  let seq = null;          // status pratinjau urutan
  let saveTimer = null;

  const video = $("video");
  const bgVideo = $("bgVideo");
  const stage = $("stage");
  const caption = $("caption");
  const bsAudio = $("bsAudio");
  const musicAudio = $("musicAudio");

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

  async function api(path, body) {
    const r = await fetch(path, body === undefined ? {} : {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error || r.statusText);
    return j;
  }

  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      api("/api/project", {
        clips: state.clips, settings: state.settings, backsound: state.backsound, music: state.music,
      }).catch((e) => console.error(e));
    }, 300);
  }

  // ------------------------------------------------------------ load
  async function load() {
    state = await api("/api/project");
    $("ffmpegWarn").hidden = !!state.ffmpeg;
    if (!selId && state.clips.length) selId = state.clips[0].id;
    bindSettings();
    renderClips();
    renderExports(state.exports || []);
    renderAudioNames();
    selectClip(selId, true);
  }

  // ------------------------------------------------------------ settings
  const SETTING_FIELDS = {
    caption: "text", gap_duration: "num", font_size: "num", text_y: "num", text_on_clips: "bool",
    gap_at_start: "bool", gap_at_end: "bool", glitch_intensity: "num", glitch_edge: "num",
    fit_9x16: "sel", fit_16x9: "sel", clip_audio: "bool", clip_volume: "num",
    backsound_volume: "num", music_volume: "num",
    watermark_text: "text", watermark_pos: "sel", watermark_size: "num", watermark_opacity: "num",
    quality: "sel", resolution: "sel", motion_smooth: "bool",
    gap_style_9x16: "sel", gap_style_16x9: "sel", glitch_center_text: "text",
    glitch_center_size: "num", glitch_show_caption: "bool",
  };
  const VAL_FMT = {
    gap_duration: (v) => v.toFixed(2) + " s", font_size: (v) => v + " px", text_y: (v) => v + " %",
    glitch_intensity: (v) => (v === 0 ? "mati" : v.toFixed(1) + "×"), glitch_edge: (v) => v.toFixed(2) + " s",
    clip_volume: (v) => Math.round(v * 100) + "%", backsound_volume: (v) => Math.round(v * 100) + "%",
    music_volume: (v) => Math.round(v * 100) + "%",
    watermark_size: (v) => v + " px", watermark_opacity: (v) => Math.round(v * 100) + "%",
    glitch_center_size: (v) => v + " px",
  };

  function bindSettings() {
    for (const [k, type] of Object.entries(SETTING_FIELDS)) {
      const el = $("s_" + k);
      if (!el) continue;
      const v = state.settings[k];
      if (type === "bool") el.checked = !!v; else el.value = v;
      showVal(k);
      if (el.dataset.bound) continue;
      el.dataset.bound = "1";
      el.addEventListener("input", () => {
        let nv = type === "bool" ? el.checked : type === "num" ? parseFloat(el.value) : el.value;
        if (["font_size", "text_y", "watermark_size", "glitch_center_size"].includes(k)) nv = Math.round(nv);
        state.settings[k] = nv;
        showVal(k);
        applyStageLook();
        if (k === "gap_duration" || k.startsWith("gap_at")) renderClips();
        save();
      });
    }
  }
  function showVal(k) {
    const el = $("v_" + k);
    if (el && VAL_FMT[k]) el.textContent = VAL_FMT[k](Number(state.settings[k]));
  }

  // tampilan stage sesuai pengaturan
  function applyStageLook() {
    stage.className = "stage a" + aspect + " fit-" + (S()["fit_" + aspect] || "fit") +
      (stage.classList.contains("glitch") ? " glitch" : "");
    const rect = stage.getBoundingClientRect();
    const short = Math.min(rect.width, rect.height) || 1;
    caption.textContent = S().caption || "";
    caption.style.fontSize = (S().font_size * short / 1080) + "px";
    caption.style.top = S().text_y + "%";
    const inGap = !$("gapLayer").hidden;
    const inCb = !$("cbLayer").hidden;
    caption.classList.toggle("hide", !(inGap || S().text_on_clips) || (!sel() && !seq) ||
      (inCb && !S().glitch_show_caption));
    if (inCb && S().glitch_show_caption) caption.style.top = "62%";
    $("cbText").textContent = S().glitch_center_text || "";
    $("cbText").style.fontSize = (S().glitch_center_size * short / 1080) + "px";
    // watermark (posisi sama seperti hasil export)
    const wm = $("wmark");
    wm.textContent = S().watermark_text || "";
    wm.style.fontSize = (S().watermark_size * short / 1080) + "px";
    wm.style.opacity = S().watermark_opacity;
    const vert = aspect === "9x16", pos = S().watermark_pos || "tr";
    const mx = short * 0.04 + "px";
    const top = vert ? "9%" : mx, bot = vert ? "22%" : mx;
    wm.style.left = wm.style.right = wm.style.top = wm.style.bottom = "";
    wm.style.transform = "";
    if (pos === "bc") { wm.style.left = "50%"; wm.style.transform = "translateX(-50%)"; }
    else if (pos[1] === "l") wm.style.left = mx; else wm.style.right = mx;
    if (pos[0] === "t") wm.style.top = top; else wm.style.bottom = bot;
    wm.style.display = (sel() || seq) && S().watermark_text ? "" : "none";
    if (!seq) {
      video.muted = !S().clip_audio;
      video.volume = clamp(S().clip_volume, 0, 1);
    }
  }
  window.addEventListener("resize", applyStageLook);

  $("aspectSeg").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-aspect]");
    if (!b) return;
    aspect = b.dataset.aspect;
    for (const x of $("aspectSeg").children) x.classList.toggle("on", x === b);
    applyStageLook();
  });

  // ------------------------------------------------------------ clip list
  function totalDuration() {
    const n = state.clips.length;
    if (!n) return 0;
    let gaps = n - 1 + (S().gap_at_start ? 1 : 0) + (S().gap_at_end ? 1 : 0);
    return state.clips.reduce((a, c) => a + Math.max(0, c.out - c.in), 0) + gaps * S().gap_duration;
  }

  function renderClips() {
    const list = $("clipList");
    list.innerHTML = "";
    $("emptyHint").hidden = state.clips.length > 0;
    const gapChip = () => {
      const d = document.createElement("div");
      d.className = "gap-chip";
      d.innerHTML = `<span>jeda ${S().gap_duration.toFixed(2)}s · ${escapeHtml(S().caption)}</span>`;
      return d;
    };
    if (state.clips.length && S().gap_at_start) list.appendChild(gapChip());
    state.clips.forEach((c, i) => {
      if (i > 0) list.appendChild(gapChip());
      const m = mediaOf(c) || { name: "?" };
      const el = document.createElement("div");
      el.className = "clip" + (c.id === selId ? " sel" : "");
      el.draggable = true;
      el.dataset.id = c.id;
      el.innerHTML = `
        <div class="num" title="Seret untuk mengubah urutan">${i + 1}</div>
        <img src="/thumb/${c.media}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">
        <div class="meta">
          <div class="name" title="${escapeHtml(m.name)}">${escapeHtml(m.name)}</div>
          <div class="range">${fmt(c.in)} → ${fmt(c.out)} · <b>${(c.out - c.in).toFixed(2)}s</b></div>
          <div class="acts">
            <button data-act="up" title="Naik">↑</button>
            <button data-act="down" title="Turun">↓</button>
            <button data-act="dup" title="Duplikat (ambil momen lain dari video ini)">⧉</button>
            <button data-act="del" class="del" title="Hapus dari urutan">✕</button>
          </div>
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
    if (state.clips.length && S().gap_at_end) list.appendChild(gapChip());
    // drop di bagian bawah = pindah ke paling akhir
    list.ondragover = (e) => { if ([...e.dataTransfer.types].includes("text/clip")) e.preventDefault(); };
    list.ondrop = (e) => {
      const from = e.dataTransfer.getData("text/clip");
      if (from) { e.preventDefault(); moveClipBefore(from, null); }
    };
    const t = totalDuration();
    $("totalDur").textContent = state.clips.length ? `${state.clips.length} klip · ${fmt(t)}` : "";
  }

  function moveClipBefore(fromId, beforeId) {
    if (fromId === beforeId) return;
    const i = state.clips.findIndex((c) => c.id === fromId);
    const [c] = state.clips.splice(i, 1);
    const j = beforeId ? state.clips.findIndex((x) => x.id === beforeId) : state.clips.length;
    state.clips.splice(j, 0, c);
    renderClips(); save();
  }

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
      if (selId === id) selId = (state.clips[i] || state.clips[i - 1] || {}).id || null;
    }
    renderClips(); save();
    selectClip(selId, act === "up" || act === "down");
  }

  // ------------------------------------------------------------ editor
  function selectClip(id, keepTime) {
    if (seq) stopSequence();
    selId = id;
    const c = sel();
    document.querySelectorAll(".clip").forEach((el) => el.classList.toggle("sel", el.dataset.id === id));
    $("trimUI").classList.toggle("disabled", !c);
    $("stageEmpty").hidden = !!c;
    if (!c) {
      video.removeAttribute("src"); video.load();
      bgVideo.removeAttribute("src"); bgVideo.load();
      $("editorTitle").textContent = "Editor Klip";
      applyStageLook();
      return;
    }
    const idx = state.clips.indexOf(c) + 1;
    $("editorTitle").textContent = `Editor Klip #${idx}`;
    const src = "/media/" + c.media;
    const setT = () => { if (!keepTime || video.currentTime < c.in || video.currentTime > c.out) video.currentTime = c.in; };
    if (video.getAttribute("src") !== src) {
      video.src = src;
      bgVideo.src = src;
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

  function setIn(t) {
    const c = sel(); if (!c) return;
    c.in = snap(clamp(t, 0, Math.max(0, c.out - FRAME * 3)));
    updateTrim(); renderClips(); save();
  }
  function setOut(t) {
    const c = sel(); if (!c) return;
    c.out = snap(clamp(t, c.in + FRAME * 3, mediaDur()));
    updateTrim(); renderClips(); save();
  }
  function seek(t) {
    video.currentTime = clamp(t, 0, mediaDur());
    updateTrim();
  }

  // sinkron latar blur
  function syncBg() {
    if (!stage.classList.contains("fit-blur")) return;
    if (Math.abs(bgVideo.currentTime - video.currentTime) > 0.25) bgVideo.currentTime = video.currentTime;
    if (video.paused !== bgVideo.paused) video.paused ? bgVideo.pause() : bgVideo.play().catch(() => {});
  }
  video.addEventListener("seeked", syncBg);
  video.addEventListener("play", syncBg);
  video.addEventListener("pause", syncBg);

  video.addEventListener("timeupdate", () => { if (!seq) updateTrim(); });
  (function loop() {
    requestAnimationFrame(loop);
    if (seq) return seqTick();
    const c = sel();
    if (!c || video.paused) return;
    if ($("chkLoop").checked && video.currentTime >= c.out) video.currentTime = c.in;
    if (playRangeStop && video.currentTime >= c.out) { video.pause(); playRangeStop = false; }
    updateTrim();
  })();
  let playRangeStop = false;

  $("btnPlay").onclick = () => togglePlay();
  function togglePlay() {
    if (seq) { stopSequence(); return; }
    if (!sel()) return;
    if (video.paused) {
      const c = sel();
      if ($("chkLoop").checked && (video.currentTime < c.in || video.currentTime >= c.out)) video.currentTime = c.in;
      video.play();
    } else video.pause();
    updateTrim();
  }
  $("btnPrevF").onclick = () => { video.pause(); seek(video.currentTime - FRAME); };
  $("btnNextF").onclick = () => { video.pause(); seek(video.currentTime + FRAME); };
  $("btnBack1s").onclick = () => seek(video.currentTime - 1);
  $("btnFwd1s").onclick = () => seek(video.currentTime + 1);
  $("btnSetIn").onclick = () => setIn(video.currentTime);
  $("btnSetOut").onclick = () => setOut(video.currentTime);
  $("btnGoIn").onclick = () => { const c = sel(); if (c) seek(c.in); };
  $("btnGoOut").onclick = () => { const c = sel(); if (c) seek(c.out - FRAME); };
  $("inInput").onchange = (e) => setIn(parseFloat(e.target.value) || 0);
  $("outInput").onchange = (e) => setOut(parseFloat(e.target.value) || 0);
  $("btnPlayRange").onclick = () => { const c = sel(); if (!c) return; video.currentTime = c.in; playRangeStop = true; video.play(); };
  $("btnFull").onclick = () => { const c = sel(); if (!c) return; c.in = 0; c.out = snap(mediaDur()); updateTrim(); renderClips(); save(); };
  $("btnSplitMoment").onclick = () => {
    const c = sel(); if (!c) return;
    const t = snap(video.currentTime);
    const n = { id: uid(), media: c.media, in: t, out: snap(Math.min(mediaDur(), t + 3)) };
    state.clips.splice(state.clips.indexOf(c) + 1, 0, n);
    selId = n.id; renderClips(); save(); selectClip(n.id, true);
  };

  // drag pada track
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
    if (e.target.matches("input[type=text], input[type=number], select")) return;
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
    if (S().gap_at_start) items.push({ gap: true });
    state.clips.forEach((c, i) => { if (i > 0) items.push({ gap: true }); items.push({ clip: c }); });
    if (S().gap_at_end) items.push({ gap: true });
    return items;
  }
  $("btnSeq").onclick = () => (seq ? stopSequence() : startSequence());

  function startSequence() {
    if (!state.clips.length) return;
    video.pause();
    seq = { items: buildSeq(), i: -1, gapUntil: 0 };
    $("btnSeq").textContent = "■ Stop Pratinjau";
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
    seq = null;
    video.pause(); bgVideo.pause(); bsAudio.pause(); musicAudio.pause();
    $("gapLayer").hidden = true;
    $("cbLayer").hidden = true;
    stage.classList.remove("glitch");
    $("btnSeq").textContent = "▶ Pratinjau Urutan";
    $("seqBadge").hidden = true;
    selectClip(selId);
  }

  function gapStyle() {
    const st = S()["gap_style_" + aspect] || "plain";
    return S().glitch_intensity > 0 ? st : "plain";
  }
  function glitchOn() { return gapStyle() !== "plain"; }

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
    $("seqInfo").textContent = it.gap ? "jeda" : `klip ${clipNo}/${state.clips.length}`;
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
      seq.gapUntil = performance.now() + S().gap_duration * 1000;
    } else {
      const c = it.clip;
      selId = c.id;
      document.querySelectorAll(".clip").forEach((el) => el.classList.toggle("sel", el.dataset.id === c.id));
      if (video.getAttribute("src") !== "/media/" + c.media || Math.abs(video.currentTime - c.in) > 0.1) loadClipInto(c);
      video.muted = !S().clip_audio;
      video.volume = clamp(S().clip_volume, 0, 1);
      $("gapLayer").hidden = true;
      $("cbLayer").hidden = true;
      stage.classList.remove("glitch");
      video.play().catch(() => {});
    }
    applyStageLook();
  }

  function seqTick() {
    const it = seq.items[seq.i];
    if (!it) return;
    if (it.gap) {
      if (performance.now() >= seq.gapUntil) seqNext();
      return;
    }
    const c = it.clip, t = video.currentTime;
    const edge = S().glitch_edge;
    const prevGap = seq.items[seq.i - 1] && seq.items[seq.i - 1].gap;
    const nextGap = seq.items[seq.i + 1] && seq.items[seq.i + 1].gap;
    const g = glitchOn() && ((prevGap && t < c.in + edge) || (nextGap && t > c.out - edge));
    stage.classList.toggle("glitch", !!g);
    if (!video.seeking && (t >= c.out || video.ended)) seqNext();
  }

  // ------------------------------------------------------------ upload
  function uploadFile(file, kind) {
    return new Promise((resolve, reject) => {
      const row = document.createElement("div");
      row.className = "upl";
      row.innerHTML = `<span>${escapeHtml(file.name)}</span><div class="bar"><i></i></div>`;
      $("uploads").appendChild(row);
      const xhr = new XMLHttpRequest();
      xhr.open("POST", `/api/upload?kind=${kind}&name=${encodeURIComponent(file.name)}`);
      xhr.upload.onprogress = (e) => { if (e.lengthComputable) row.querySelector("i").style.width = (e.loaded / e.total * 100) + "%"; };
      xhr.onload = () => {
        row.remove();
        let j = {};
        try { j = JSON.parse(xhr.responseText); } catch (_) {}
        if (xhr.status >= 200 && xhr.status < 300) resolve(j);
        else { alert("Gagal upload " + file.name + ": " + (j.error || xhr.status)); reject(j); }
      };
      xhr.onerror = () => { row.remove(); alert("Gagal upload " + file.name); reject(); };
      xhr.send(file);
    });
  }

  async function addVideos(files) {
    const vids = [...files].filter((f) => f.type.startsWith("video/") || /\.(mp4|mov|m4v|webm|mkv|avi)$/i.test(f.name));
    let last = null;
    for (const f of vids) {
      try {
        const j = await uploadFile(f, "video");
        state.media[j.media.id] = j.media;
        state.clips.push(j.clip);
        last = j.clip.id;
        renderClips();
      } catch (_) {}
    }
    if (last) selectClip(last);
  }

  $("fileInput").onchange = (e) => { addVideos(e.target.files); e.target.value = ""; };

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

  // backsound & musik
  function renderAudioNames() {
    $("bsName").textContent = state.backsound && state.media[state.backsound] ? state.media[state.backsound].name : "bawaan";
    $("musicName").textContent = state.music && state.media[state.music] ? state.media[state.music].name : "tidak ada";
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
    if (!confirm("Mulai proyek baru? Semua video di daftar akan dihapus (hasil export tetap aman).")) return;
    if (seq) stopSequence();
    await api("/api/reset", {});
    selId = null;
    await load();
  };

  // ------------------------------------------------------------ export
  document.querySelectorAll(".btn.export").forEach((b) => {
    b.onclick = async () => {
      if (!state.clips.length) { alert("Tambahkan video dulu."); return; }
      clearTimeout(saveTimer);
      await api("/api/project", { clips: state.clips, settings: state.settings, backsound: state.backsound, music: state.music });
      b.disabled = true;
      const fmtLabel = b.dataset.format === "9x16" ? "9:16" : "16:9";
      const row = document.createElement("div");
      row.className = "job";
      row.innerHTML = `<div><b>${fmtLabel}</b> · <span class="msg">Menyiapkan...</span></div><div class="bar"><i style="width:0"></i></div>`;
      $("jobs").prepend(row);
      try {
        const job = await api("/api/export", { format: b.dataset.format });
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
      row.querySelector(".msg").textContent = j.message + (j.status === "running" ? ` (${Math.round(j.progress * 100)}%)` : "");
      if (j.status === "done") {
        row.querySelector(".msg").innerHTML = `Selesai · <a href="/exports/${encodeURIComponent(j.file)}" target="_blank">putar</a> · <a href="/exports/${encodeURIComponent(j.file)}?download=1">download</a>`;
        const p = await api("/api/project");
        renderExports(p.exports || []);
        return;
      }
      if (j.status === "error") {
        row.classList.add("error");
        row.querySelector(".msg").textContent = "Gagal: " + j.message;
        return;
      }
    }
  }

  function renderExports(list) {
    const ul = $("exportList");
    ul.innerHTML = list.length ? "" : `<li class="muted">Belum ada.</li>`;
    for (const f of list) {
      const li = document.createElement("li");
      const u = "/exports/" + encodeURIComponent(f);
      li.innerHTML = `<span title="${escapeHtml(f)}">${escapeHtml(f)}</span><a href="${u}" target="_blank">putar</a><a href="${u}?download=1">unduh</a>`;
      ul.appendChild(li);
    }
  }
  $("btnOpenExports").onclick = () => api("/api/open-exports", {}).catch(() => {});

  function escapeHtml(s) {
    return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  load().catch((e) => alert("Gagal memuat proyek: " + e.message));
})();
