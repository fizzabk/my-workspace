/* Penggambar teks template "Ranking Top N".
   Dipakai untuk pratinjau DAN untuk export (PNG transparan yang ditempel ffmpeg),
   jadi hasil export sama persis dengan yang terlihat di editor. */
window.Ranking = (() => {
  const EMOJI = '"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji"';
  const FONTS = [
    ["RkBarlow", "/assets/fonts/BarlowCondensed-BlackItalic.ttf", {}],
    ["RkAnton", "/assets/fonts/Anton-Regular.ttf", {}],
    ["RkBebas", "/assets/fonts/BebasNeue-Regular.ttf", {}],
    ["Poppins", "/assets/fonts/Poppins-Medium.ttf", { weight: "500" }],
    ["Poppins", "/assets/fonts/Poppins-SemiBold.ttf", { weight: "600" }],
    ["Poppins", "/assets/fonts/Poppins-Bold.ttf", { weight: "700" }],
    ["Poppins", "/assets/fonts/Poppins-ExtraBold.ttf", { weight: "800" }],
  ];
  let ready = null;
  function loadFonts() {
    if (!ready) {
      ready = Promise.all(FONTS.map(([fam, url, desc]) => {
        const f = new FontFace(fam, `url(${url})`, desc);
        return f.load().then((ff) => document.fonts.add(ff)).catch(() => null);
      }));
    }
    return ready;
  }

  const TITLE = {
    barlow: { fam: "RkBarlow", skew: 0, k: 1 },
    anton: { fam: "RkAnton", skew: -0.16, k: 0.82 },
    bebas: { fam: "RkBebas", skew: -0.16, k: 1.0 },
  };

  function shadow(ctx, u, strong) {
    ctx.shadowColor = strong ? "rgba(0,0,0,.65)" : "rgba(0,0,0,.5)";
    ctx.shadowBlur = (strong ? 14 : 8) * u;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = (strong ? 4 : 2) * u;
  }
  function noShadow(ctx) { ctx.shadowColor = "transparent"; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; }

  function fitFont(ctx, build, size, text, maxW) {
    let s = size;
    ctx.font = build(s);
    let w = ctx.measureText(text).width;
    if (w > maxW) { s = s * maxW / w; ctx.font = build(s); w = ctx.measureText(text).width; }
    return { s, w };
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  /* opts: { clips:[{label,note}], index, mode:'clip'|'gap', settings } */
  function draw(ctx, W, H, opts) {
    const S = opts.settings, clips = opts.clips || [];
    const u = W / 1080;
    ctx.clearRect(0, 0, W, H);
    ctx.textBaseline = "middle";

    // ---- judul
    const tf = TITLE[S.rk_title_font] || TITLE.barlow;
    const t1 = (S.rk_title1 || "").trim(), t2 = (S.rk_title2 || "").trim();
    const ty = H * (S.rk_title_y / 100);
    const tsize = S.rk_title_size * u * tf.k;
    const both = t1 && t2 ? t1 + " " + t2 : t1 + t2;
    if (both) {
      const build = (s) => `${s}px ${tf.fam}, Impact, sans-serif`;
      const { s } = fitFont(ctx, build, tsize, both, W * 0.92);
      ctx.font = build(s);
      const w1 = t1 ? ctx.measureText(t1 + (t2 ? " " : "")).width : 0;
      const w2 = t2 ? ctx.measureText(t2).width : 0;
      const x0 = (W - (w1 + w2)) / 2;
      ctx.save();
      ctx.translate(W / 2, ty);
      if (tf.skew) ctx.transform(1, 0, tf.skew, 1, 0, 0);
      ctx.translate(-W / 2, -ty);
      ctx.lineJoin = "round";
      const part = (txt, x, col) => {
        shadow(ctx, u, true);
        ctx.lineWidth = 5 * u; ctx.strokeStyle = "rgba(0,0,0,.55)";
        ctx.strokeText(txt, x, ty);
        noShadow(ctx);
        ctx.fillStyle = col; ctx.fillText(txt, x, ty);
      };
      ctx.textAlign = "left";
      if (t1) part(t1, x0, S.rk_color1);
      if (t2) part(t2, x0 + w1, S.rk_color2);
      ctx.restore();
    }

    // ---- sub-judul
    const sub = (S.rk_subtitle || "").trim();
    if (sub) {
      const build = (s) => `600 ${s}px Poppins, ${EMOJI}, sans-serif`;
      const { s } = fitFont(ctx, build, 44 * u, sub, W * 0.9);
      ctx.font = build(s);
      ctx.textAlign = "center";
      shadow(ctx, u, false);
      ctx.fillStyle = "#fff";
      ctx.fillText(sub, W / 2, ty + tsize * 0.86);
      noShadow(ctx);
    }

    // ---- daftar nomor
    const N = Math.max(1, Math.min(10, clips.length || 5));
    const top = H * 0.41, bottom = H * 0.72;
    const step = N > 1 ? Math.min(H * 0.068, (bottom - top) / (N - 1)) : 0;
    const k = Math.min(1, step / (H * 0.068) || 1);
    const rank = (i) => (S.rk_countdown ? clips.length - i : i + 1);
    const cur = opts.index;
    const shown = {};
    clips.forEach((c, i) => {
      if (i > 9) return;
      if (i === cur || (S.rk_accumulate && i < cur)) shown[rank(i)] = c.label || "";
    });
    const numFont = `800 ${72 * u * k}px Poppins, sans-serif`;
    const labFont = `600 ${42 * u * k}px Poppins, ${EMOJI}, sans-serif`;
    const x = 46 * u;
    for (let r = 1; r <= N; r++) {
      const y = top + (r - 1) * step;
      ctx.font = numFont; ctx.textAlign = "left";
      shadow(ctx, u, false);
      ctx.fillStyle = "#fff";
      const num = r + ".";
      ctx.fillText(num, x, y);
      const lab = shown[r];
      if (lab) {
        const nx = x + ctx.measureText(num).width + 10 * u;
        const build = (s) => `600 ${s}px Poppins, ${EMOJI}, sans-serif`;
        const { s } = fitFont(ctx, build, 42 * u * k, lab, W - nx - 30 * u);
        ctx.font = build(s);
        ctx.lineJoin = "round"; ctx.lineWidth = 5 * u; ctx.strokeStyle = "rgba(0,0,0,.55)";
        ctx.strokeText(lab, nx, y + 2 * u);
        noShadow(ctx);
        ctx.fillStyle = S.rk_label_color;
        ctx.fillText(lab, nx, y + 2 * u);
      }
      noShadow(ctx);
    }
    void labFont;

    // ---- teks tengah
    const center = (S.rk_center || "").trim();
    if (center) {
      ctx.font = `500 ${46 * u}px Poppins, ${EMOJI}, sans-serif`;
      ctx.textAlign = "center";
      shadow(ctx, u, false);
      ctx.fillStyle = "#fff";
      ctx.fillText(center, W / 2, H * 0.5);
      noShadow(ctx);
    }

    // ---- caption kotak kuning (hanya saat klip tampil)
    const c = clips[cur];
    const note = opts.mode === "clip" && c && (c.note || "").trim();
    if (note) {
      const build = (s) => `800 ${s}px Poppins, ${EMOJI}, sans-serif`;
      const { s, w } = fitFont(ctx, build, 44 * u, note, W * 0.88);
      ctx.font = build(s);
      const padX = 20 * u, h = s * 1.5, y = H * 0.795;
      ctx.fillStyle = "#ffee00";
      shadow(ctx, u, false);
      roundRect(ctx, W / 2 - w / 2 - padX, y - h / 2, w + padX * 2, h, 6 * u);
      ctx.fill();
      noShadow(ctx);
      ctx.fillStyle = "#111";
      ctx.textAlign = "center";
      ctx.fillText(note, W / 2, y + 2 * u);
    }
  }

  function toBlob(W, H, opts) {
    const cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    draw(cv.getContext("2d"), W, H, opts);
    return new Promise((res) => cv.toBlob(res, "image/png"));
  }

  return { loadFonts, draw, toBlob };
})();
