/* Penghubung editor (versi browser) dengan aplikasi Android. Dimuat sebelum app.js; app.js sendiri tidak diubah. */
(() => {
  const $ = (id) => document.getElementById(id);

  // ---------- simpan ke Galeri: app.js sudah memakai claude.use("downloads"), di sini diarahkan ke HP
  const toB64 = (blob) => new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result.slice(r.result.indexOf(",") + 1));
    r.onerror = () => rej(r.error);
    r.readAsDataURL(blob);
  });
  let queue = Promise.resolve();
  const check = (e) => { if (e) throw new Error(e); };
  async function toGallery({ filename, data }) {
    const F = window.FCSaver, STEP = 1.5 * 1024 * 1024; // kelipatan 3 byte
    check(F.begin(filename, data.type || "video/mp4"));
    try {
      for (let i = 0; i < data.size; i += STEP) check(F.write(await toB64(data.slice(i, i + STEP))));
      check(F.finish());
    } catch (e) { F.abort(); throw e; }
  }
  if (window.FCSaver) {
    const downloads = { save: (o) => { const p = queue.then(() => toGallery(o)); queue = p.catch(() => {}); return p; } };
    window.FCAndroid = { save: (filename, data) => downloads.save({ filename, data }), share: (name) => check(FCSaver.share(name)) };
    window.claude = { use: async (n) => (n === "downloads" ? downloads : null) };
  }

  // ---------- encoder AAC cadangan (WASM) untuk WebView yang tidak punya AAC bawaan
  const Native = window.AudioEncoder;
  const isAac = (c) => /^mp4a\.40\.2$/.test(c.codec);
  if (Native && window.Worker && window.WebAssembly) {
    const nativeOk = (c) => Native.isConfigSupported(c).then((r) => r.supported, () => false);
    let useWasm = false;
    class WasmAac extends EventTarget {
      constructor(init) { super(); this.cb = init; this.state = "unconfigured"; this.encodeQueueSize = 0; this.chain = Promise.resolve(); this.id = 0; this.wait = new Map(); }
      configure(cfg) {
        this.cfg = cfg; this.state = "configured"; this.pend = []; this.have = 0; this.pos = null; this.first = true;
        this.run(async () => {
          const src = await (await fetch("aac-encoder.worker.js")).text();
          const url = URL.createObjectURL(new Blob([src], { type: "text/javascript" }));
          this.w = new Worker(url); URL.revokeObjectURL(url);
          this.w.onmessage = ({ data: d }) => { const p = this.wait.get(d.id); this.wait.delete(d.id); d.success ? p[0](d.data) : p[1](d.error); };
          this.w.onerror = (e) => { for (const p of this.wait.values()) p[1](new Error(e.message || "Encoder AAC gagal")); this.wait.clear(); };
          const r = await this.cmd("init", { numberOfChannels: cfg.numberOfChannels, sampleRate: cfg.sampleRate, bitrate: cfg.bitrate });
          this.ctx = r.ctx; this.size = r.frameSize; this.desc = new Uint8Array(r.extradata);
        });
      }
      run(fn) {
        this.chain = this.chain.then(async () => { if (this.state === "configured") await fn(); })
          .catch((e) => { if (this.state === "closed") return; this.close(); this.cb.error(e instanceof Error ? e : new Error(String(e))); });
        return this.chain;
      }
      cmd(type, data, tr = []) { return new Promise((a, b) => { const id = ++this.id; this.wait.set(id, [a, b]); this.w.postMessage({ id, command: { type, data } }, tr); }); }
      encode(ad) {
        const ch = this.cfg.numberOfChannels, n = ad.numberOfFrames, f = new Float32Array(n * ch), p = new Float32Array(n), ts = ad.timestamp;
        for (let c = 0; c < ch; c++) { ad.copyTo(p, { planeIndex: c, format: "f32-planar" }); for (let i = 0; i < n; i++) f[i * ch + c] = p[i]; }
        this.encodeQueueSize++;
        this.run(async () => {
          if (this.pos === null) this.pos = Math.round(ts * this.cfg.sampleRate / 1e6);
          const all = new Float32Array(this.have + f.length);
          all.set(this.rest || [], 0); all.set(f, this.have);
          const len = this.size * ch, jobs = [];
          let at = 0;
          for (; all.length - at >= len; at += len) jobs.push(this.frame(all.slice(at, at + len)));
          this.rest = all.slice(at); this.have = this.rest.length;
          for (const r of await Promise.all(jobs)) this.emit(r.packets);
        }).then(() => { this.encodeQueueSize--; this.dispatchEvent(new Event("dequeue")); });
      }
      frame(a) { const timestamp = this.pos; this.pos += this.size; return this.cmd("encode", { ctx: this.ctx, audioData: a.buffer, timestamp }, [a.buffer]); }
      emit(packets) {
        for (const p of packets) {
          if (p.pts < 0) continue; // paket pemanasan encoder: dibuang supaya suara tepat dengan gambar
          const sr = this.cfg.sampleRate;
          const chunk = new EncodedAudioChunk({ type: "key", timestamp: Math.round(p.pts * 1e6 / sr), duration: Math.round(p.duration * 1e6 / sr), data: p.encodedData });
          const meta = this.first ? { decoderConfig: { codec: "mp4a.40.2", numberOfChannels: this.cfg.numberOfChannels, sampleRate: sr, description: this.desc } } : {};
          this.first = false;
          this.cb.output(chunk, meta);
        }
      }
      async flush() {
        await this.run(async () => {
          if (this.have) { const a = new Float32Array(this.size * this.cfg.numberOfChannels); a.set(this.rest); this.have = 0; this.rest = null; this.emit((await this.frame(a)).packets); }
          this.emit((await this.cmd("flush", { ctx: this.ctx })).packets);
        });
        if (this.state === "closed") throw new Error("Encoder AAC berhenti");
      }
      close() { this.state = "closed"; if (this.w) this.w.terminate(); for (const p of this.wait.values()) p[1](new Error("ditutup")); this.wait.clear(); }
    }
    window.AudioEncoder = function (init) { return useWasm ? new WasmAac(init) : new Native(init); };
    window.AudioEncoder.isConfigSupported = async (cfg) => {
      if (!isAac(cfg)) { const r = await Native.isConfigSupported(cfg); if (r.supported) useWasm = false; return r; }
      useWasm = !(await nativeOk(cfg));
      return { supported: true, config: cfg };
    };
  }

  // ---------- tombol kembali HP: tutup jendela yang terbuka dulu
  window.__fcBack = () => {
    const open = (id) => { const e = $(id); return e && !e.hidden; };
    if (open("fsView")) { $("fsClose").click(); return true; }
    if (open("expModal")) { if ($("emCancel").textContent === "Tutup") $("emCancel").click(); return true; } // export berjalan: jangan batal tak sengaja
    for (const [m, b] of [["splitModal", "spCancel"], ["exportModal", "exClose"], ["draftModal", "draftClose"], ["fitModal", "fmClose"]]) if (open(m)) { $(b).click(); return true; }
    if (open("paintBadge")) { $("paintDone").click(); return true; }
    if (open("pickBadge")) { $("pickCancel").click(); return true; }
    if ($("btnSeq").classList.contains("live")) { $("btnSeq").click(); return true; }
    if (window.__fcSheetBack && window.__fcSheetBack()) return true;
    return false;
  };

  if (typeof VideoEncoder === "undefined" || !window.indexedDB) addEventListener("DOMContentLoaded", () => {
    $("browserWarn").hidden = false;
    $("browserWarn").textContent = "Android System WebView di HP ini versi lama. Perbarui “Android System WebView” dan “Chrome” di Play Store, lalu buka lagi aplikasi ini.";
  });
})();
