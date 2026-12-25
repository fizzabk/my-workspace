/* Mesin gambar versi browser: semua efek digambar di <canvas>.
   Dipakai sama persis untuk pratinjau dan export (rekaman canvas). */
window.FC = (() => {
  const EMOJI = '"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji"';
  const TXT = (s, w = 500) => `${w} ${s}px Montserrat, Poppins, ${EMOJI}, sans-serif`;
  const hash = (a) => { const x = Math.sin(a) * 43758.5453; return x - Math.floor(x); };
  const mk = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; };

  // ---------------------------------------------------------- video ke canvas
  function srcSize(v) { return [v.videoWidth || 16, v.videoHeight || 9]; }
  // penuh layar. cw/ch: bagian lebar/tinggi yang berisi gambar (tanpa bar hitam bawaan), pan: 0 kiri/atas .. 1 kanan/bawah
  function fillBox(W, H, vw, vh, fx) {
    const cw = fx.cw || 1, ch = fx.ch || 1, p = fx.pan ?? 0.5, k = Math.max(W / (vw * cw), H / (vh * ch)), w = vw * k, h = vh * k;
    return { x: (W - w * cw) * p - w * (1 - cw) / 2, y: (H - h * ch) * p - h * (1 - ch) / 2, w, h };
  }
  // posisi video di bingkai (rumus yang sama dengan drawFit), untuk menampilkan video asli langsung
  function fitRect(W, H, v, mode, fx) {
    fx = fx || {};
    const [vw, vh] = srcSize(v), k = Math.min(W / vw, H / vh), z = Math.max(1, fx.z || 1);
    const { x, y, w, h } = mode === "fill" ? fillBox(W, H, vw, vh, fx) : { x: (W - vw * k) / 2, y: (H - vh * k) / 2, w: vw * k, h: vh * k };
    const fw = (fx.px ?? 0.5) * W, fh = (fx.py ?? 0.5) * H;
    return { x: fw - (fw - x) * z, y: fh - (fh - y) * z, w: w * z, h: h * z, flip: !!fx.flip };
  }
  let blurCv = null, lite = false; // lite: pratinjau di HP, tanpa filter blur yang berat. Export selalu versi penuh.
  /* fx: { z: zoom (1 = normal), px, py: titik fokus zoom (0..1 dari bingkai), flip, filter: string CSS filter } */
  function drawFit(ctx, W, H, v, mode, fx) {
    ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
    if (!v || !v.videoWidth) return;
    fx = fx || {};
    const cw = fx.cw || 1, ch = fx.ch || 1;
    const z = Math.max(1, fx.z || 1), F = [(fx.px ?? 0.5) * W, (fx.py ?? 0.5) * H];
    const put = (x, y, w, h) => { // gambar video utama dengan zoom, cermin, dan warna
      const nx = F[0] - (F[0] - x) * z, ny = F[1] - (F[1] - y) * z, nw = w * z, nh = h * z;
      ctx.save();
      if (mode === "blur" && (cw < 1 || ch < 1)) { ctx.beginPath(); ctx.rect(nx + nw * (1 - cw) / 2, ny + nh * (1 - ch) / 2, nw * cw, nh * ch); ctx.clip(); } // tanpa bar hitam bawaan
      if (fx.filter) ctx.filter = fx.filter;
      if (fx.flip) { ctx.translate(nx + nw / 2, 0); ctx.scale(-1, 1); ctx.drawImage(v, -nw / 2, ny, nw, nh); }
      else ctx.drawImage(v, nx, ny, nw, nh);
      ctx.restore();
      return { x: nx, y: ny, w: nw, h: nh, flip: !!fx.flip };
    };
    const [vw, vh] = srcSize(v);
    const contain = Math.min(W / vw, H / vh);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
    if (mode === "fill") {
      const b = fillBox(W, H, vw, vh, fx);
      return put(b.x, b.y, b.w, b.h);
    }
    if (mode === "blur") {
      const q = lite ? 32 : 10, bw = Math.round(W / q), bh = Math.round(H / q);
      if (!blurCv || blurCv.width !== bw || blurCv.height !== bh) blurCv = mk(bw, bh);
      const b = blurCv.getContext("2d");
      const s = Math.max(bw / (vw * cw), bh / (vh * ch));
      if (lite) {
        b.imageSmoothingQuality = "medium";
        b.drawImage(v, (bw - vw * s) / 2, (bh - vh * s) / 2, vw * s, vh * s);
        b.fillStyle = "rgba(0,0,0,.14)"; b.fillRect(0, 0, bw, bh);
      } else {
        b.filter = "blur(2.5px) brightness(0.86)" + (fx.filter ? " " + fx.filter : "");
        b.drawImage(v, (bw - vw * s) / 2 - 2, (bh - vh * s) / 2 - 2, vw * s + 4, vh * s + 4);
        b.filter = "none";
      }
      ctx.drawImage(blurCv, 0, 0, W, H);
    }
    const w = vw * contain, h = vh * contain;
    return put((W - w) / 2, (H - h) / 2, w, h);
  }

  // ---------------------------------------------------------- kuas blur (sensor teks)
  /* b: { mask: canvas (koordinat video, putih = area blur), strength 1..3, style 'blur'|'pixel', tint } */
  let maskKey = "", maskOf = null;
  function applyBlurMask(ctx, W, H, rect, b) {
    if (!rect || !b || !b.mask) return;
    const k = b.strength || 2;
    // 1) versi buram / pixel dari seluruh bingkai
    // blur: diperkecil lalu diperbesar halus; pixel: ~36 kotak di sisi pendek pada kekuatan 2, berapa pun resolusinya
    const sw = b.style === "pixel" ? Math.max(4, Math.round((72 / k) * (W / Math.min(W, H))))
      : Math.max(2, Math.round(W / ((6 + 3 * k) * (lite ? 2 : 1))));
    const sh = Math.max(2, Math.round(sw * H / W));
    const sm = cv("bsm", sw, sh), sx = sm.getContext("2d");
    sx.imageSmoothingEnabled = true;
    sx.imageSmoothingQuality = "medium";
    sx.filter = lite || b.style === "pixel" ? "none" : `blur(${(1.2 * k).toFixed(1)}px)`;
    sx.drawImage(ctx.canvas, 0, 0, sw, sh);
    sx.filter = "none";
    // 2) masker di posisi video
    const hw = Math.round(W / 2), hh = Math.round(H / 2);
    // masker bertepi lembut disimpan, dihitung ulang hanya kalau area blur atau posisinya berubah
    const soft = cv("bsoft", hw, hh), key = [b.ver, hw, hh, rect.x, rect.y, rect.w, rect.h, rect.flip].join();
    if (b.ver == null || key !== maskKey || maskOf !== b.mask) {
      const mx = soft.getContext("2d");
      mx.clearRect(0, 0, hw, hh);
      mx.save();
      mx.filter = `blur(${Math.max(1, hw / 300).toFixed(1)}px)`; // tepi lembut
      if (rect.flip) { mx.translate((rect.x + rect.w / 2) / 2, 0); mx.scale(-1, 1); mx.drawImage(b.mask, -rect.w / 4, rect.y / 2, rect.w / 2, rect.h / 2); }
      else mx.drawImage(b.mask, rect.x / 2, rect.y / 2, rect.w / 2, rect.h / 2);
      mx.restore();
      maskKey = key; maskOf = b.mask;
    }
    const out = cv("bout", hw, hh), ox = out.getContext("2d");
    ox.globalCompositeOperation = "copy";
    ox.drawImage(soft, 0, 0);
    ox.globalCompositeOperation = "source-in";
    ox.imageSmoothingEnabled = b.style !== "pixel";
    ox.drawImage(sm, 0, 0, hw, hh);
    ox.globalCompositeOperation = "source-over";
    ctx.save();
    ctx.imageSmoothingEnabled = b.style !== "pixel";
    ctx.drawImage(out, 0, 0, W, H);
    if (b.tint) { // tanda area saat mengecat (hanya di editor)
      ctx.globalAlpha = 0.28;
      ox.globalCompositeOperation = "source-in"; ox.fillStyle = "#ff2b3d"; ox.fillRect(0, 0, hw, hh); ox.globalCompositeOperation = "source-over";
      ctx.drawImage(out, 0, 0, W, H);
    }
    ctx.restore();
  }

  // ---------------------------------------------------------- teks
  function shadowOn(ctx, u, a = 0.5) { ctx.shadowColor = `rgba(0,0,0,${a})`; ctx.shadowBlur = 6 * u; ctx.shadowOffsetX = 1.5 * u; ctx.shadowOffsetY = 1.5 * u; }
  function shadowOff(ctx) { ctx.shadowColor = "transparent"; ctx.shadowBlur = 0; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0; }

  function caption(ctx, W, H, S, glitch, f, yPct) {
    const txt = (S.caption || "").trim();
    if (!txt) return;
    const u = Math.min(W, H) / 1080;
    const fs = Math.max(8, S.font_size * u);
    ctx.font = TXT(fs); ctx.textAlign = "center"; ctx.textBaseline = "middle";
    const x = W / 2, y = H * ((yPct ?? S.text_y) / 100);
    if (glitch > 0) {
      const k = Math.max(2, fs * 0.35 * glitch), j = k / 3 + 1;
      const r = (n) => (hash(f * 1.7 + n) * 2 - 1);
      ctx.fillStyle = "rgba(255,42,74,.85)"; ctx.fillText(txt, x + r(1) * k - k / 2, y + r(2) * j);
      ctx.fillStyle = "rgba(34,240,255,.85)"; ctx.fillText(txt, x + r(3) * k + k / 2, y + r(4) * j);
    }
    shadowOn(ctx, u, 0.45);
    ctx.fillStyle = "#fff";
    ctx.fillText(txt, x + (glitch > 0 ? (hash(f * 2.3) * 2 - 1) * (fs * 0.18 * glitch) : 0), y);
    shadowOff(ctx);
  }

  function watermark(ctx, W, H, S, vertical) {
    const txt = (S.watermark_text || "").trim();
    if (!txt) return;
    const u = Math.min(W, H) / 1080;
    const fs = Math.max(8, S.watermark_size * u);
    const op = Math.max(0.05, Math.min(1, S.watermark_opacity));
    const mx = Math.min(W, H) * 0.04;
    const top = vertical ? H * 0.09 : mx, bot = vertical ? H * 0.22 : mx;
    const pos = S.watermark_pos || "tr";
    ctx.font = TXT(fs, 600); ctx.textBaseline = pos[0] === "t" ? "top" : "bottom";
    ctx.textAlign = pos === "bc" ? "center" : pos[1] === "l" ? "left" : "right";
    const x = pos === "bc" ? W / 2 : pos[1] === "l" ? mx : W - mx;
    const y = pos[0] === "t" ? top : H - bot;
    ctx.shadowColor = `rgba(0,0,0,${op * 0.6})`; ctx.shadowBlur = 3 * u; ctx.shadowOffsetX = 2 * u; ctx.shadowOffsetY = 2 * u;
    ctx.fillStyle = `rgba(255,255,255,${op})`;
    ctx.fillText(txt, x, y);
    shadowOff(ctx);
  }

  // ---------------------------------------------------------- glitch pada gambar
  const work = {};
  function cv(name, w, h) {
    let c = work[name];
    if (!c || c.width !== w || c.height !== h) c = work[name] = mk(w, h);
    return c;
  }
  let noiseTiles = null;
  function noise() {
    if (noiseTiles) return noiseTiles;
    noiseTiles = [];
    for (let t = 0; t < 4; t++) {
      const c = mk(256, 256), x = c.getContext("2d"), d = x.createImageData(256, 256);
      for (let i = 0; i < d.data.length; i += 4) {
        const v = Math.random() * 255;
        d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255;
      }
      x.putImageData(d, 0, 0); noiseTiles.push(c);
    }
    return noiseTiles;
  }
  function addNoise(ctx, W, H, f, amt) {
    const tiles = noise(), t = tiles[f % 4];
    ctx.save();
    ctx.globalAlpha = Math.min(0.5, amt);
    ctx.globalCompositeOperation = "overlay";
    const sc = Math.max(1, Math.round(Math.min(W, H) / 540));
    const pat = ctx.createPattern(t, "repeat");
    ctx.translate(-(hash(f) * 256) | 0, -(hash(f + 9) * 256) | 0);
    ctx.scale(sc, sc);
    ctx.fillStyle = pat; ctx.fillRect(0, 0, W / sc + 512, H / sc + 512);
    ctx.restore();
  }

  // Efek glitch (RGB split + pita bergeser + noise) pada isi canvas saat ini.
  function glitchFrame(ctx, W, H, f, s) {
    if (s <= 0) return;
    const g = Math.floor(f / 2);
    const hw = Math.round(W / 2), hh = Math.round(H / 2);
    const src = cv("gsrc", hw, hh), sx = src.getContext("2d");
    sx.drawImage(ctx.canvas, 0, 0, hw, hh);
    const phase = g % 4;
    const a = W * (phase === 2 ? 0.032 : 0.018) * s * (phase === 2 ? -1 : 1);
    // pisahkan kanal: merah geser kiri, biru geser kanan
    const out = cv("gout", hw, hh), ox = out.getContext("2d");
    ox.globalCompositeOperation = "source-over"; ox.fillStyle = "#000"; ox.fillRect(0, 0, hw, hh);
    const ch = cv("gch", hw, hh), cx = ch.getContext("2d");
    for (const [col, dx, dy] of [["#f00", -a / 2, 0], ["#0f0", 0, a / 6], ["#00f", a / 2, 0]]) {
      cx.globalCompositeOperation = "source-over"; cx.drawImage(src, 0, 0);
      cx.globalCompositeOperation = "multiply"; cx.fillStyle = col; cx.fillRect(0, 0, hw, hh);
      ox.globalCompositeOperation = "lighter"; ox.drawImage(ch, dx, dy);
    }
    ox.globalCompositeOperation = "source-over";
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(out, 0, 0, W, H);
    // pita horizontal bergeser
    if (phase !== 3) {
      const band = Math.max(24, H / 22), disp = W * 0.06 * s;
      for (let y = 0; y < H; y += band) {
        const b = Math.floor(y / band);
        if ((b * 7 + g * 3) % 11 > 6) {
          const dx = (((b * 13 + g * 5) % 9) - 4) * (disp / 4 + 1);
          ctx.drawImage(out, 0, y / 2, hw, band / 2, dx, y, W, band);
        }
      }
    }
    if (g % 5 === 1) { ctx.save(); ctx.globalCompositeOperation = "overlay"; ctx.globalAlpha = 0.35; ctx.fillStyle = "#808080"; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    addNoise(ctx, W, H, f, 0.18 * s);
  }

  // ---------------------------------------------------------- layar bar warna TV
  const BARS = [[235, 235, 235], [235, 235, 12], [12, 235, 235], [12, 235, 12], [235, 12, 235], [235, 12, 12], [12, 12, 235]];
  function colorbar(ctx, W, H, S, f, vertical) {
    const inten = Math.max(0.3, S.glitch_intensity);
    const w = Math.round(W / 3), h = Math.round(H / 3);
    const c = cv("cb", w, h), x = c.getContext("2d");
    const fr = Math.floor(f / 3);
    const nb = 14, bh = h / nb;
    const d = Math.max(1, w * 0.012 * inten);
    x.globalCompositeOperation = "source-over";
    x.fillStyle = "#000"; x.fillRect(0, 0, w, h);
    const yb = h * (0.33 + 0.12 * Math.sin(fr * 1.3)), dbh = h * 0.17;
    for (let b = 0; b < nb; b++) {
      const h1 = hash(b * 12.9898 + fr * 78.233);
      const shift = (h1 > 0.68 ? (h1 - 0.68) * w * 1.6 * inten : 0) + (h1 - 0.5) * w * 0.03 + hash(fr * 3.71) * w * 0.06;
      const y0 = b * bh;
      // kanal R, G, B digambar terpisah dengan sedikit pergeseran (efek pecah warna)
      for (let ci = 0; ci < 3; ci++) {
        const off = ci === 0 ? d : ci === 2 ? -d : 0;
        x.globalCompositeOperation = ci === 0 ? "source-over" : "lighter";
        for (let k = 0; k < 7; k++) {
          const v = BARS[k][ci];
          x.fillStyle = ci === 0 ? `rgb(${v},0,0)` : ci === 1 ? `rgb(0,${v},0)` : `rgb(0,0,${v})`;
          const px = ((((k * w) / 7 - shift - off) % w) + w) % w;
          x.fillRect(Math.floor(px), y0, Math.ceil(w / 7) + 1, Math.ceil(bh));
          x.fillRect(Math.floor(px - w), y0, Math.ceil(w / 7) + 1, Math.ceil(bh));
        }
      }
      x.globalCompositeOperation = "source-over";
      if (h1 > 0.62) { // garis miring
        x.save(); x.beginPath(); x.rect(0, y0, w, bh); x.clip();
        x.strokeStyle = "rgba(100,100,100,.45)"; x.lineWidth = 0.9;
        for (let s = -h; s < w + h; s += 9) { x.beginPath(); x.moveTo(s, y0); x.lineTo(s - bh, y0 + bh); x.stroke(); }
        x.restore();
      }
    }
    // pita gelap
    x.fillStyle = "rgba(0,0,0,.9)"; x.fillRect(0, yb, w, dbh);
    // kotak-kotak acak
    const bw = w / 18, bkh = h / 36, th = 0.975 - 0.02 * inten;
    for (let by = 0; by < 36; by++) for (let bx = 0; bx < 18; bx++) {
      if (hash(bx * 7.13 + by * 3.7 + fr * 1.91) > th) {
        const inDark = by * bkh >= yb && by * bkh <= yb + dbh;
        x.fillStyle = inDark ? "rgb(60,240,255)" : "rgb(250,250,250)";
        x.fillRect(bx * bw, by * bkh, bw, bkh);
      }
    }
    // garis scan
    x.fillStyle = "rgba(0,0,0,.22)";
    for (let y = 0; y < h; y += 3) x.fillRect(0, y, w, 1);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(c, 0, 0, W, H);
    ctx.imageSmoothingEnabled = true;
    addNoise(ctx, W, H, f, Math.min(0.45, 0.2 * inten));

    const txt = (S.glitch_center_text || "").trim();
    if (txt) {
      const u = Math.min(W, H) / 1080;
      let fs = Math.max(10, S.glitch_center_size * u);
      ctx.font = TXT(fs, 800);
      const tw = ctx.measureText(txt).width;
      if (tw > W * 0.92) { fs *= W * 0.92 / tw; ctx.font = TXT(fs, 800); }
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      const k = Math.max(3, fs * 0.06 * inten), r = (n) => hash(f * 1.31 + n) * 2 - 1;
      const cx = W / 2, cy = H / 2;
      ctx.fillStyle = "#ff1744"; ctx.fillText(txt, cx - k + r(1) * k, cy + r(2) * k / 2);
      ctx.fillStyle = "#00e5ff"; ctx.fillText(txt, cx + k + r(3) * k, cy + r(4) * k / 2);
      ctx.lineJoin = "round"; ctx.lineWidth = Math.max(2, fs / 9); ctx.strokeStyle = "rgba(0,0,0,.85)";
      const jx = cx + r(5) * (k / 2 + 1);
      ctx.strokeText(txt, jx, cy);
      ctx.fillStyle = "#fff"; ctx.fillText(txt, jx, cy);
    }
    if (S.glitch_show_caption) caption(ctx, W, H, S, 0, f, 62);
  }

  // teks (judul, ranking, watermark) disimpan sebagai gambar dan hanya digambar ulang kalau isinya berubah
  let fontGen = 0, textKey = "";
  if (document.fonts) document.fonts.addEventListener("loadingdone", () => { fontGen++; });
  function cachedText(ctx, W, H, o) {
    const key = textKeyOf(W, H, o);
    const c = cv("text", W, H);
    if (key !== textKey) { const x = c.getContext("2d"); x.clearRect(0, 0, W, H); x.save(); paintText(W, H, o)(x); x.restore(); textKey = key; }
    ctx.drawImage(c, 0, 0);
  }
  const paintText = (W, H, o) => (x) => {
    if (o.tpl === "ranking") Ranking.draw(x, W, H, { clips: o.rank.clips, index: o.rank.index, mode: o.mode, settings: o.S, clear: false });
    else if (o.mode === "gap" || o.textOnClips) caption(x, W, H, o.S, 0, 0);
    watermark(x, W, H, o.S, o.vertical);
  };
  const textKeyOf = (W, H, o) => JSON.stringify([W, H, o.tpl, o.mode, o.gapStyle, o.textOnClips, o.vertical, fontGen,
    o.tpl === "ranking" ? [o.rank.index, o.rank.clips.map((c) => [c.label, c.note])] : 0, o.S]);
  // kanvas tembus pandang berisi teks saja; digambar ulang hanya kalau teksnya berubah
  function overlay(ctx, W, H, o) {
    const key = textKeyOf(W, H, o);
    if (ctx.canvas._overlay === key) return;
    ctx.clearRect(0, 0, W, H);
    ctx.save(); paintText(W, H, o)(ctx); ctx.restore();
    ctx.canvas._overlay = key;
  }

  /* o: { tpl, mode:'clip'|'gap'|'none', video, fit, S, vertical, gapStyle, edge (0..1), f, rank:{clips,index} } */
  function compose(ctx, W, H, o) {
    const S = o.S, f = o.f | 0;
    lite = !!o.lite;
    ctx.canvas._overlay = "";
    ctx.save();
    if (o.mode === "clip") {
      const rect = drawFit(ctx, W, H, o.video, o.fit, o.fx);
      if (o.onRect) o.onRect(rect);
      if (o.blur) applyBlurMask(ctx, W, H, rect, o.blur);
    }
    else if (o.mode === "gap" && o.gapStyle === "colorbar") colorbar(ctx, W, H, S, f, o.vertical);
    else { ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H); }

    if ((lite || (o.still && o.mode === "clip")) && o.mode !== "none" && (o.tpl === "ranking" || (!o.edge && (o.mode === "clip" || o.gapStyle === "plain")))) {
      cachedText(ctx, W, H, o);
      ctx.restore();
      return;
    }
    if (o.tpl === "ranking") {
      if (o.mode !== "none") Ranking.draw(ctx, W, H, { clips: o.rank.clips, index: o.rank.index, mode: o.mode === "gap" ? "gap" : "clip", settings: S, clear: false });
    } else if (o.mode !== "none") {
      const gl = o.mode === "gap" ? (o.gapStyle === "glitch" ? 1 : 0) : (o.edge || 0);
      if (o.mode === "clip" && gl > 0) glitchFrame(ctx, W, H, f, S.glitch_intensity * gl);
      if (o.mode === "gap" && o.gapStyle === "glitch") addNoise(ctx, W, H, f, 0.12 * S.glitch_intensity);
      if (o.mode === "gap" ? o.gapStyle !== "colorbar" : o.textOnClips)
        caption(ctx, W, H, S, gl > 0 ? S.glitch_intensity : 0, f);
    }
    if (o.mode !== "none") watermark(ctx, W, H, S, o.vertical);
    ctx.restore();
  }

  return { compose, overlay, fitRect, drawFit, hash };
})();
