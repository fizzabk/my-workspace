// Animasi interaktif dan kalkulator teknik
window.FITUR = (function () {
  const log10 = Math.log10, sq = Math.sqrt;
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const f1 = (x) => (Math.round(x * 10) / 10).toLocaleString('id-ID');
  const f2 = (x) => (Math.round(x * 100) / 100).toLocaleString('id-ID');
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let running = [];

  function stopAll() { running.forEach((r) => r.stop()); running = []; }

  // ---------- kerangka animasi ----------
  function frame(el, title, desc, controls, svg) {
    el.innerHTML = `<div class="anim-box">
      <div class="anim-head"><b>▶ Animasi: ${title}</b><button class="btn sm anim-play" type="button">${reduce ? 'Putar' : 'Jeda'}</button></div>
      <p class="muted anim-desc">${desc}</p>
      <div class="anim-stage">${svg}</div>
      <div class="anim-ctrl">${controls}</div>
      <div class="anim-read" aria-live="polite"></div></div>`;
  }
  function loop(el, step) {
    let on = !reduce, t0 = performance.now(), t = 0, id;
    const btn = el.querySelector('.anim-play');
    const tick = (now) => { if (on) { t += Math.min(50, now - t0) / 1000; } t0 = now; step(t); id = requestAnimationFrame(tick); };
    id = requestAnimationFrame(tick);
    btn.onclick = () => { on = !on; btn.textContent = on ? 'Jeda' : 'Putar'; };
    const r = { stop: () => cancelAnimationFrame(id) };
    running.push(r);
  }
  const $ = (el, s) => el.querySelector(s);
  const val = (el, id) => Number($(el, '#' + id).value);
  const slider = (id, label, min, max, step, v, unit) =>
    `<label class="ctl">${label}: <output id="${id}o">${v}</output> ${unit}<input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${v}"></label>`;
  const bindOut = (el, ids) => ids.forEach((id) => { const i = $(el, '#' + id); i.oninput = () => { $(el, '#' + id + 'o').textContent = i.value; }; });

  // 1) Tambang terbuka: truk di pit + repeater
  function animPit(el) {
    frame(el, 'Truk hauling keluar-masuk bayangan dinding pit',
      'Truk bergerak dari jalan hauling turun ke dasar pit. Perhatikan level sinyal dari repeater di bukit saat truk berada di balik dinding pit, lalu aktifkan repeater kedua di bibir pit.',
      `<label class="ctl chk"><input type="checkbox" id="rep2"> Tambah repeater kedua di bibir pit (IP Multi-site)</label>${slider('spd', 'Kecepatan', 1, 5, 1, 2, '×')}`,
      `<svg viewBox="0 0 720 300" class="diagram anim-svg">
        <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dbe8ff"/><stop offset="1" stop-color="#f6f9ff"/></linearGradient></defs>
        <rect width="720" height="300" fill="url(#sky)"/>
        <path d="M0 110 L100 70 L190 85 L330 120 L400 125 L440 175 L470 180 L500 230 L640 240 L680 140 L720 130 V300 H0 Z" fill="#b98f5e"/>
        <path d="M440 175 L470 180 M500 230 L640 240" stroke="#8a6a44" stroke-width="2"/>
        <g id="w1"></g><g id="w2"></g>
        <path d="M100 70 V25" stroke="#7b4dff" stroke-width="4"/><circle cx="100" cy="25" r="6" fill="#ff7a1a"/>
        <text x="40" y="18" font-size="12" fill="#172033">Repeater A (bukit)</text>
        <g id="r2g" style="display:none"><path d="M680 140 V100" stroke="#7b4dff" stroke-width="4"/><circle cx="680" cy="100" r="6" fill="#12a8a0"/><text x="600" y="92" font-size="12" fill="#172033">Repeater B</text></g>
        <path id="ray" stroke="#1f5eff" stroke-width="2" stroke-dasharray="5 4" fill="none"/>
        <g id="truck"><rect x="-16" y="-14" width="32" height="12" rx="2" fill="#ffd400" stroke="#6b5200"/><rect x="6" y="-20" width="10" height="7" fill="#ffd400" stroke="#6b5200"/><circle cx="-9" cy="0" r="4" fill="#222"/><circle cx="9" cy="0" r="4" fill="#222"/></g>
        <rect x="12" y="240" width="200" height="48" rx="8" fill="#0f1a2e" opacity=".9"/>
        <text x="22" y="258" font-size="12" fill="#c7d0e3">Level sinyal di truk</text>
        <rect x="22" y="266" width="150" height="10" rx="5" fill="#33425f"/><rect id="bar" x="22" y="266" width="10" height="10" rx="5" fill="#19a463"/>
        <text id="dbm" x="178" y="276" font-size="12" fill="#fff">–</text>
      </svg>`);
    bindOut(el, ['spd']);
    const path = [[300, 115], [400, 123], [440, 173], [470, 178], [500, 228], [560, 233], [630, 237]];
    const segLen = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1]));
    const total = segLen.reduce((a, b) => a + b, 0);
    const pos = (s) => { let d = s * total; for (let i = 0; i < segLen.length; i++) { if (d <= segLen[i]) { const k = d / segLen[i]; return [path[i][0] + (path[i + 1][0] - path[i][0]) * k, path[i][1] + (path[i + 1][1] - path[i][1]) * k]; } d -= segLen[i]; } return path[path.length - 1]; };
    const tr = $(el, '#truck'), ray = $(el, '#ray'), bar = $(el, '#bar'), dbm = $(el, '#dbm'), read = $(el, '.anim-read');
    const w1 = $(el, '#w1'), w2 = $(el, '#w2'), r2g = $(el, '#r2g');
    let tt = 0, last = 0;
    loop(el, (t) => {
      const dt = t - last; last = t; tt += dt * val(el, 'spd') * 0.06;
      const s = 1 - Math.abs((tt % 2) - 1);
      const [x, y] = pos(s);
      tr.setAttribute('transform', `translate(${x},${y})`);
      // sinyal dari repeater A: makin dalam & makin jauh di balik tepi, makin besar redaman difraksi
      const shadow = Math.max(0, Math.min(1, (x - 430) / 200)) * Math.max(0, Math.min(1, (y - 160) / 70));
      const rA = -62 - (x - 300) / 40 - 48 * shadow;
      const two = $(el, '#rep2').checked;
      r2g.style.display = two ? '' : 'none';
      const rB = two ? -58 - Math.hypot(680 - x, 100 - y) / 25 : -200;
      const r = Math.max(rA, rB);
      const fromB = rB > rA;
      ray.setAttribute('d', fromB ? `M680 100 L${x} ${y - 10}` : `M100 25 L${x} ${y - 10}`);
      ray.setAttribute('stroke', r > -95 ? '#1f5eff' : '#e0344b');
      const pct = Math.max(0, Math.min(1, (r + 120) / 60));
      bar.setAttribute('width', 10 + 140 * pct);
      bar.setAttribute('fill', r > -90 ? '#19a463' : r > -105 ? '#ffb020' : '#e0344b');
      dbm.textContent = Math.round(r) + ' dBm';
      const wave = (g, cx, cy, on) => { g.innerHTML = on ? [0, 1, 2].map((i) => { const k = ((t * 0.6 + i / 3) % 1); return `<circle cx="${cx}" cy="${cy}" r="${10 + k * 120}" fill="none" stroke="#1f5eff" stroke-opacity="${(1 - k) * 0.5}"/>`; }).join('') : ''; };
      wave(w1, 100, 25, true); wave(w2, 680, 100, two);
      read.textContent = r > -90 ? `Sinyal baik (${Math.round(r)} dBm) dari ${fromB ? 'repeater B' : 'repeater A'}. Suara jernih.`
        : r > -105 ? `Sinyal lemah (${Math.round(r)} dBm): truk mulai berada di bayangan dinding pit, suara digital bisa terputus.`
          : `Di bawah ambang (${Math.round(r)} dBm): komunikasi putus. Solusi: repeater kedua / naikkan antena.`;
    });
  }

  // 2) Microwave + hujan + Fresnel
  function animMw(el) {
    frame(el, 'Link microwave, Fresnel zone dan hujan lebat',
      'Atur intensitas hujan dan tinggi pohon di tengah jalur. Lihat level terima (RSL) dan modulasi ACM yang dipilih otomatis. Contoh: 15 GHz, 12 km, antena 0,6 m.',
      `${slider('rain', 'Hujan', 0, 150, 5, 0, 'mm/jam')}${slider('treeh', 'Tinggi pohon', 0, 40, 1, 10, 'm')}`,
      `<svg viewBox="0 0 720 340" class="diagram anim-svg">
        <rect width="720" height="300" fill="#e9f1ff"/>
        <g id="drops"></g>
        <path d="M0 260 Q360 235 720 260 V300 H0 Z" fill="#7aa66a"/>
        <path d="M70 260 L90 60 L110 260 M600 260 L620 60 L640 260" stroke="#7b4dff" stroke-width="3" fill="none"/>
        <circle cx="100" cy="75" r="11" fill="#8a94a6"/><circle cx="610" cy="75" r="11" fill="#8a94a6"/>
        <ellipse cx="355" cy="75" rx="255" ry="48" fill="#12a8a0" opacity=".12" stroke="#12a8a0" stroke-dasharray="6 4"/>
        <ellipse cx="355" cy="75" rx="255" ry="29" fill="none" stroke="#12a8a0" stroke-opacity=".6"/>
        <text x="300" y="40" font-size="11" fill="#0d6f69">zona Fresnel 1 (garis luar) dan 60% (garis dalam)</text>
        <line x1="111" y1="75" x2="599" y2="75" stroke="#1f5eff" stroke-width="2"/>
        <g id="pk"></g>
        <g id="tree"><rect x="350" width="10" fill="#6b4a2b"/><circle cx="355" r="26" fill="#2f7d32"/></g>
        <rect x="0" y="300" width="720" height="40" fill="#0f1a2e"/>
        <text id="rsl" x="14" y="325" font-size="13" fill="#fff">RSL</text>
        <text id="mod" x="440" y="325" font-size="13" fill="#9fe3c4">Modulasi</text>
      </svg>`);
    bindOut(el, ['rain', 'treeh']);
    const drops = $(el, '#drops'), pk = $(el, '#pk'), tree = $(el, '#tree'), rsl = $(el, '#rsl'), mod = $(el, '#mod'), read = $(el, '.anim-read');
    const N = 70, seeds = [...Array(N)].map((_, i) => [(i * 97) % 720, (i * 53) % 260]);
    const modTab = [['256QAM', -64, 1], ['64QAM', -70, 0.75], ['16QAM', -76, 0.5], ['QPSK', -82, 0.25]];
    loop(el, (t) => {
      const R = val(el, 'rain'), h = val(el, 'treeh');
      // pohon: tinggi 0..40 m → y dari 258 ke 75+... (skala 1 m ≈ 4,5 px)
      const top = 258 - h * 4.6;
      tree.querySelector('rect').setAttribute('y', top); tree.querySelector('rect').setAttribute('height', 258 - top);
      tree.querySelector('circle').setAttribute('cy', top);
      const crown = top - 26; // puncak tajuk
      const clear60 = 75 + 29, clear100 = 75 + 48;
      let obs = 0;
      if (crown < clear100) obs = Math.min(25, (clear100 - crown) / (clear100 - 75) * 12 + (crown < clear60 ? 6 : 0));
      const deff = 12 / (1 + 12 / (35 * Math.exp(-0.015 * Math.min(R, 100))));
      const A = R > 0 ? 0.05 * Math.pow(R, 1.044) * deff : 0;
      const r = -44.8 - A - obs;
      const m = modTab.find((x) => r >= x[1]);
      rsl.textContent = `RSL ${f1(r)} dBm  (hujan −${f1(A)} dB, halangan −${f1(obs)} dB)`;
      mod.textContent = m ? `ACM: ${m[0]} · kapasitas ±${Math.round(m[2] * 100)}%` : 'LINK PUTUS (di bawah threshold QPSK)';
      mod.setAttribute('fill', m ? (m[0] === '256QAM' ? '#9fe3c4' : '#ffd27a') : '#ff8a8a');
      drops.innerHTML = R > 0 ? seeds.slice(0, Math.round(N * Math.min(1, R / 120))).map(([x, y]) => { const yy = (y + t * 260) % 260; return `<line x1="${x}" y1="${yy}" x2="${x - 3}" y2="${yy + 10}" stroke="#5b7fbf" stroke-opacity=".6"/>`; }).join('') : '';
      const spd = m ? m[2] : 0;
      pk.innerHTML = m ? [0, 1, 2, 3, 4].map((i) => { const k = ((t * (0.25 + spd * 0.5) + i / 5) % 1); return `<circle cx="${111 + k * 488}" cy="75" r="5" fill="#1f5eff"/>`; }).join('') : '';
      read.textContent = !m ? 'Link putus: redaman hujan dan/atau halangan melebihi fade margin bahkan pada QPSK.'
        : obs > 0 ? `Pohon masuk zona Fresnel (+${f1(obs)} dB). ${crown < clear60 ? 'Masuk area 60%: wajib dipangkas atau antena dinaikkan.' : 'Masih di luar 60%, tapi perlu dipantau.'}`
          : R > 0 ? `Hujan ${R} mm/jam menambah redaman ${f1(A)} dB. ACM menurunkan modulasi agar link tetap hidup.` : 'Cuaca cerah, jalur bersih: link berjalan di modulasi tertinggi.';
    });
  }

  // 3) PON: cahaya OLT → splitter → ONT
  function animPon(el) {
    frame(el, 'Perjalanan cahaya di jaringan GPON',
      'Pulsa cahaya dari OLT melewati ODC (splitter 1:4) dan ODP (splitter 1:8) ke rumah. Ubah jarak dan tambahkan loss konektor kotor, lalu lihat daya di ONT.',
      `${slider('km', 'Jarak OLT–ODP', 1, 20, 1, 7, 'km')}${slider('dirty', 'Loss tambahan (konektor kotor/tekukan)', 0, 12, 0.5, 0, 'dB')}${slider('tx', 'Daya TX OLT', 1, 7, 0.5, 5, 'dBm')}`,
      `<svg viewBox="0 0 720 260" class="diagram anim-svg">
        <rect width="720" height="260" fill="#f4f8f7"/>
        <g font-size="12" text-anchor="middle">
        <rect x="20" y="105" width="80" height="50" rx="8" fill="#12a8a0"/><text x="60" y="135" fill="#fff">OLT</text>
        <rect x="250" y="105" width="80" height="50" rx="8" fill="#0f1a2e"/><text x="290" y="128" fill="#fff">ODC</text><text x="290" y="144" fill="#fff" font-size="10">1:4</text>
        <rect x="460" y="105" width="80" height="50" rx="8" fill="#0f1a2e"/><text x="500" y="128" fill="#fff">ODP</text><text x="500" y="144" fill="#fff" font-size="10">1:8</text>
        <g id="onts"></g>
        </g>
        <path d="M100 130 H250 M330 130 H460" stroke="#f2c14e" stroke-width="4"/>
        <path d="M330 130 L400 60 M330 130 L400 100 M330 130 L400 200" stroke="#f2c14e" stroke-width="2" stroke-opacity=".5"/>
        <g id="pul"></g>
        <g font-size="11" fill="#172033"><text id="p0" x="60" y="95" text-anchor="middle"></text><text id="p1" x="290" y="95" text-anchor="middle"></text><text id="p2" x="500" y="95" text-anchor="middle"></text></g>
      </svg>`);
    bindOut(el, ['km', 'dirty', 'tx']);
    const onts = $(el, '#onts'), pul = $(el, '#pul'), read = $(el, '.anim-read');
    const ys = [40, 90, 140, 190, 240];
    loop(el, (t) => {
      const km = val(el, 'km'), dirty = val(el, 'dirty'), tx = val(el, 'tx');
      const pOdc = tx - km * 0.6 * 0.25 - 0.5 - 0.2;
      const pOdp = pOdc - 7.3 - km * 0.4 * 0.25 - 0.5 - 0.2;
      const pOnt = pOdp - 10.5 - 0.2 - 0.5 - 0.5 - dirty;
      $(el, '#p0').textContent = `${f1(tx)} dBm`; $(el, '#p1').textContent = `${f1(pOdc)} dBm`; $(el, '#p2').textContent = `${f1(pOdp)} dBm`;
      const st = pOnt >= -24 ? ['#19a463', 'Baik'] : pOnt >= -27 ? ['#ffb020', 'Marginal'] : ['#e0344b', 'LOS'];
      onts.innerHTML = ys.map((y, i) => `<path d="M540 130 L620 ${y}" stroke="#f2c14e" stroke-width="2"/><rect x="620" y="${y - 14}" width="70" height="28" rx="6" fill="${i === 0 ? st[0] : '#8a94a6'}"/><text x="655" y="${y + 4}" fill="#fff">${i === 0 ? f1(pOnt) : 'ONT'}</text>`).join('');
      const seg = [[100, 130, 250, 130], [330, 130, 460, 130], [540, 130, 620, 40]];
      const dim = Math.max(0.15, Math.min(1, (pOnt + 30) / 20));
      pul.innerHTML = [0, 1, 2, 3].map((i) => { const k = (t * 0.5 + i / 4) % 1; const s = Math.min(2, Math.floor(k * 3)); const kk = k * 3 - s; const [x1, y1, x2, y2] = seg[s]; const op = s === 0 ? 1 : s === 1 ? 0.75 : dim; return `<circle cx="${x1 + (x2 - x1) * kk}" cy="${y1 + (y2 - y1) * kk}" r="${6 - s * 1.5}" fill="#ff7a1a" opacity="${op}"/>`; }).join('');
      read.textContent = `Daya di ONT pelanggan: ${f1(pOnt)} dBm → ${st[1]}. ${st[1] === 'LOS' ? 'Di bawah sensitivitas ±−27 dBm: lampu LOS merah. Cari loss tambahan (bersihkan konektor, cek tekukan drop).' : st[1] === 'Marginal' ? 'Mendekati batas; layanan rawan putus saat ada perubahan kecil.' : 'Dalam rentang aman.'}`;
    });
  }

  // 4) Seluler: handover antar dua site
  function animCell(el) {
    frame(el, 'HP bergerak dan handover antar dua site 4G',
      'HP berjalan dari Site 1 ke Site 2. Level sinyal (RSRP) dihitung dengan model COST-231 Hata. Handover terjadi saat sinyal tetangga lebih kuat dari sel aktif ditambah histeresis (event A3).',
      `${slider('isd', 'Jarak antar site', 0.6, 3, 0.1, 1.5, 'km')}${slider('hys', 'Histeresis A3', 0, 6, 1, 3, 'dB')}${slider('cspd', 'Kecepatan', 1, 5, 1, 2, '×')}`,
      `<svg viewBox="0 0 720 260" class="diagram anim-svg">
        <rect width="720" height="260" fill="#f6f4ff"/>
        <path d="M0 200 H720" stroke="#8a94a6" stroke-width="18"/><path d="M0 200 H720" stroke="#fff" stroke-dasharray="20 16" stroke-width="2"/>
        <g id="cov"></g>
        <path d="M80 190 L95 60 L110 190 M610 190 L625 60 L640 190" stroke="#7b4dff" stroke-width="3" fill="none"/>
        <text x="60" y="50" font-size="12" fill="#172033">Site 1</text><text x="595" y="50" font-size="12" fill="#172033">Site 2</text>
        <line id="link" stroke-width="3"/>
        <g id="ue"><rect x="-8" y="-14" width="16" height="26" rx="3" fill="#172033"/><rect x="-6" y="-11" width="12" height="18" fill="#9fd0ff"/></g>
        <g font-size="12"><text x="20" y="245" fill="#172033">RSRP Site 1</text><rect x="110" y="236" width="150" height="10" rx="5" fill="#ddd"/><rect id="b1" x="110" y="236" height="10" rx="5" fill="#ff7a1a"/><text id="t1" x="266" y="245" fill="#172033"></text>
        <text x="380" y="245" fill="#172033">RSRP Site 2</text><rect x="470" y="236" width="150" height="10" rx="5" fill="#ddd"/><rect id="b2" x="470" y="236" height="10" rx="5" fill="#12a8a0"/><text id="t2" x="626" y="245" fill="#172033"></text></g>
      </svg>`);
    bindOut(el, ['isd', 'hys', 'cspd']);
    const ue = $(el, '#ue'), link = $(el, '#link'), read = $(el, '.anim-read');
    const L = (d) => 136.2 + 35.23 * log10(Math.max(0.03, d));
    let serving = 1, last = 0, tt = 0, hoCount = 0, lastHo = '';
    loop(el, (t) => {
      const dt = t - last; last = t; tt += dt * val(el, 'cspd') * 0.05;
      const isd = val(el, 'isd'), hys = val(el, 'hys');
      const s = 1 - Math.abs((tt % 2) - 1);
      const x = 95 + s * 530;
      const d1 = s * isd, d2 = (1 - s) * isd;
      const rs1 = 15 + 18 - L(d1), rs2 = 15 + 18 - L(d2); // daya per RE ±15 dBm + gain antena 18 dBi
      if (serving === 1 && rs2 > rs1 + hys) { serving = 2; hoCount++; lastHo = `Handover ke Site 2 di ${f2(d1)} km`; }
      if (serving === 2 && rs1 > rs2 + hys) { serving = 1; hoCount++; lastHo = `Handover ke Site 1 di ${f2(d1)} km`; }
      ue.setAttribute('transform', `translate(${x},200)`);
      const sx = serving === 1 ? 95 : 625;
      link.setAttribute('x1', sx); link.setAttribute('y1', 65); link.setAttribute('x2', x); link.setAttribute('y2', 188);
      link.setAttribute('stroke', serving === 1 ? '#ff7a1a' : '#12a8a0');
      const w = (r) => Math.max(4, Math.min(150, (r + 130) * 2.5));
      $(el, '#b1').setAttribute('width', w(rs1)); $(el, '#b2').setAttribute('width', w(rs2));
      $(el, '#t1').textContent = Math.round(rs1) + ' dBm'; $(el, '#t2').textContent = Math.round(rs2) + ' dBm';
      const best = Math.max(rs1, rs2);
      read.textContent = `Sel aktif: Site ${serving}. ${lastHo ? lastHo + '. ' : ''}${best < -110 ? 'Di tengah, sinyal lemah (< −110 dBm): jarak antar site terlalu jauh untuk coverage indoor.' : 'Sinyal cukup.'} Histeresis besar = handover terlambat; terlalu kecil = ping-pong.`;
    });
  }

  const ANIM = { pit: animPit, mw: animMw, pon: animPon, cell: animCell };
  function mount(root) { stopAll(); root.querySelectorAll('.anim[data-anim]').forEach((el) => ANIM[el.dataset.anim] && ANIM[el.dataset.anim](el)); }

  // ---------- kalkulator ----------
  const CALC = [
    { id: 'fspl', judul: 'Free space path loss & link radio', grup: 'Radio',
      in: [['f', 'Frekuensi (MHz)', 450], ['d', 'Jarak (km)', 5], ['ptx', 'Daya TX (dBm)', 44], ['gtx', 'Gain antena TX (dBi)', 6], ['ltx', 'Loss kabel TX (dB)', 3], ['grx', 'Gain antena RX (dBi)', 0], ['extra', 'Loss tambahan (dB)', 20], ['sens', 'Sensitivitas RX (dBm)', -117]],
      run: (v) => { const L = 32.44 + 20 * log10(v.d) + 20 * log10(v.f); const pr = v.ptx + v.gtx - v.ltx - L - v.extra + v.grx; return [['FSPL', f1(L) + ' dB'], ['Daya terima', f1(pr) + ' dBm'], ['Margin', f1(pr - v.sens) + ' dB', pr - v.sens >= 10]]; } },
    { id: 'ke', judul: 'Difraksi knife-edge (tepi pit/bukit)', grup: 'Radio',
      in: [['f', 'Frekuensi (MHz)', 450], ['d1', 'Jarak pemancar ke penghalang (m)', 1500], ['d2', 'Jarak penghalang ke penerima (m)', 300], ['h', 'Tinggi penghalang di atas garis lurus (m)', 15]],
      run: (v) => { const lam = 300 / v.f; const nu = v.h * sq(2 * (v.d1 + v.d2) / (lam * v.d1 * v.d2)); const J = nu > -0.78 ? 6.9 + 20 * log10(sq((nu - 0.1) ** 2 + 1) + nu - 0.1) : 0; return [['λ', f2(lam) + ' m'], ['Parameter v', f2(nu)], ['Redaman difraksi', f1(J) + ' dB']]; } },
    { id: 'erl', judul: 'Erlang B: jumlah kanal/slot', grup: 'Radio',
      in: [['u', 'Jumlah pengguna', 150], ['e', 'Trafik per pengguna (Erlang)', 0.02], ['g', 'Target blocking (%)', 2]],
      run: (v) => { const A = v.u * v.e; let B = 1, n = 0; while (n < 200) { n++; B = A * B / (n + A * B); if (B * 100 <= v.g) break; } return [['Trafik total', f2(A) + ' Erlang'], ['Kanal/slot dibutuhkan', n + ' (blocking ' + f2(B * 100) + '%)'], ['Frekuensi DMR (2 slot)', Math.ceil(n / 2)]]; } },
    { id: 'lte', judul: 'Link budget seluler → radius sel (COST-231 Hata)', grup: 'Seluler',
      in: [['ue', 'Daya HP (dBm)', 23], ['prb', 'Jumlah PRB tepi sel', 2], ['nf', 'Noise figure BTS (dB)', 2], ['sinr', 'SINR dibutuhkan (dB)', -5], ['g', 'Gain antena BTS (dBi)', 18], ['lc', 'Loss kabel (dB)', 0.5], ['im', 'Margin interferensi (dB)', 2], ['sf', 'Margin fading (dB)', 8], ['pen', 'Penetrasi gedung (dB)', 15], ['f', 'Frekuensi (MHz, 1500–2000)', 1800], ['hb', 'Tinggi antena BTS (m)', 30], ['cm', 'Cm (0 kota sedang, 3 padat)', 3]],
      run: (v) => { const sens = -174 + 10 * log10(v.prb * 180000) + v.nf + v.sinr; const mapl = v.ue - sens + v.g - v.lc - v.im - v.sf - v.pen; const lf = log10(v.f), lh = log10(v.hb); const ahm = (1.1 * lf - 0.7) * 1.5 - (1.56 * lf - 0.8); const A = 46.3 + 33.9 * lf - 13.82 * lh - ahm + v.cm, Bc = 44.9 - 6.55 * lh; const d = Math.pow(10, (mapl - A) / Bc); return [['Sensitivitas', f1(sens) + ' dBm'], ['MAPL', f1(mapl) + ' dB'], ['Radius sel', f2(d) + ' km'], ['Luas per site 3 sektor', f2(1.95 * d * d) + ' km²']]; } },
    { id: 'mw', judul: 'Link budget microwave + redaman hujan', grup: 'Transport',
      in: [['f', 'Frekuensi (GHz)', 15], ['d', 'Jarak (km)', 12], ['dia', 'Diameter antena (m)', 0.6], ['ptx', 'Daya TX (dBm)', 20], ['ll', 'Loss lain total (dB)', 1], ['th', 'Threshold RX (dBm)', -64], ['k', 'Koefisien hujan k', 0.05], ['a', 'Koefisien hujan α', 1.044], ['R', 'Intensitas hujan 0,01% (mm/jam)', 145]],
      run: (v) => { const lam = 0.3 / v.f; const G = 10 * log10(0.55 * (Math.PI * v.dia / lam) ** 2); const L = 92.45 + 20 * log10(v.f) + 20 * log10(v.d); const rsl = v.ptx + 2 * G - L - v.ll; const fm = rsl - v.th; const d0 = 35 * Math.exp(-0.015 * Math.min(v.R, 100)); const A = v.k * Math.pow(v.R, v.a) * v.d / (1 + v.d / d0); return [['Gain antena (per sisi)', f1(G) + ' dBi'], ['FSL', f1(L) + ' dB'], ['RSL', f1(rsl) + ' dBm'], ['Fade margin', f1(fm) + ' dB'], ['Redaman hujan 0,01%', f1(A) + ' dB'], ['Status', fm >= A ? 'Memenuhi' : 'Kurang ' + f1(A - fm) + ' dB', fm >= A]]; } },
    { id: 'fres', judul: 'Fresnel zone + earth bulge', grup: 'Transport',
      in: [['f', 'Frekuensi (GHz)', 7], ['d1', 'Jarak ke titik penghalang d1 (km)', 9], ['D', 'Panjang link D (km)', 22], ['k', 'Faktor k', 1.333], ['los', 'Tinggi garis lurus di titik itu (m dpl)', 144.5], ['obs', 'Tinggi penghalang + pohon (m dpl)', 115]],
      run: (v) => { const d2 = v.D - v.d1; const r = 17.32 * sq(v.d1 * d2 / (v.f * v.D)); const eb = v.d1 * d2 / (12.74 * v.k); const need = 0.6 * r; const clear = v.los - (v.obs + eb); return [['Fresnel 1 (r₁)', f1(r) + ' m'], ['60% r₁', f1(need) + ' m'], ['Earth bulge', f1(eb) + ' m'], ['Ruang bebas', f1(clear) + ' m'], ['Status', clear >= need ? 'LOS memenuhi' : 'Kurang ' + f1(need - clear) + ' m', clear >= need]]; } },
    { id: 'fo', judul: 'Loss budget fiber optic', grup: 'Fiber',
      in: [['km', 'Panjang (km)', 12], ['att', 'Redaman serat (dB/km)', 0.35], ['sp', 'Jumlah sambungan', 6], ['spl', 'Loss per sambungan (dB)', 0.1], ['con', 'Jumlah konektor', 4], ['conl', 'Loss per konektor (dB)', 0.5], ['split', 'Loss splitter total (dB)', 17.8], ['mg', 'Margin (dB)', 3], ['tx', 'Daya TX (dBm)', 5], ['bud', 'Power budget perangkat (dB)', 28]],
      run: (v) => { const tot = v.km * v.att + v.sp * v.spl + v.con * v.conl + v.split; return [['Total loss', f2(tot) + ' dB'], ['Loss + margin', f2(tot + v.mg) + ' dB'], ['Daya diterima', f2(v.tx - tot) + ' dBm'], ['Status', tot + v.mg <= v.bud ? 'Layak' : 'Melebihi budget', tot + v.mg <= v.bud]]; } },
    { id: 'gnd', judul: 'Resistansi elektroda grounding', grup: 'Tower',
      in: [['rho', 'Resistivitas tanah (Ω·m)', 100], ['L', 'Panjang rod (m)', 3], ['dmm', 'Diameter rod (mm)', 16], ['n', 'Jumlah rod paralel (berjarak ≥ 2L)', 4]],
      run: (v) => { const d = v.dmm / 1000; const R = v.rho / (2 * Math.PI * v.L) * (Math.log(4 * v.L / d) - 1); const Rn = R / v.n * 1.2; return [['R satu rod', f1(R) + ' Ω'], ['R paralel (perkiraan, faktor 1,2)', f1(Rn) + ' Ω'], ['Target ≤ 1 Ω?', Rn <= 1 ? 'Ya' : 'Belum', Rn <= 1]]; } },
    { id: 'wind', judul: 'Beban angin antena', grup: 'Tower',
      in: [['V', 'Kecepatan angin (m/s)', 40], ['epa', 'Total EPA (m²)', 3.9], ['h', 'Tinggi rata-rata (m)', 40]],
      run: (v) => { const q = 0.613 * v.V * v.V; const F = q * v.epa; return [['Tekanan q', Math.round(q) + ' N/m²'], ['Gaya F', f2(F / 1000) + ' kN'], ['Momen di dasar (perangkat saja)', f1(F * v.h / 1000) + ' kN·m']]; } },
    { id: 'bat', judul: 'Kapasitas baterai site −48 V', grup: 'Seluler',
      in: [['w', 'Beban (W)', 2400], ['jam', 'Waktu backup (jam)', 4], ['v', 'Tegangan (V)', 48], ['eff', 'Efisiensi', 0.9], ['dod', 'Depth of discharge', 0.8]],
      run: (v) => { const ah = v.w * v.jam / (v.v * v.eff * v.dod); return [['Kapasitas dibutuhkan', Math.round(ah) + ' Ah'], ['Arus beban', f1(v.w / v.v) + ' A']]; } },
  ];
  const LSK = 'tw-kalk-v1';
  const getSaved = () => { try { return JSON.parse(localStorage.getItem(LSK) || '{}'); } catch { return {}; } };
  function viewKalkulator() {
    const sv = getSaved();
    const grups = [...new Set(CALC.map((c) => c.grup))];
    return `<p class="muted">Isi angka sesuai kasusmu. Hasil dihitung langsung. Nilai default mengikuti contoh di materi.</p>
      <div class="calc-nav scroll">${grups.map((g) => `<a class="chip" href="#kalkulator" data-go="${g}">${g}</a>`).join('')}</div>
      ${grups.map((g) => `<h2 class="section-title" id="g-${g}">${g}</h2><div class="calc-grid">${CALC.filter((c) => c.grup === g).map((c) => `
        <form class="calc panel pad" data-calc="${c.id}"><h3>${esc(c.judul)}</h3>
          <div class="calc-in">${c.in.map(([k, lab, d]) => `<label>${esc(lab)}<input type="number" step="any" name="${k}" value="${esc(sv[c.id]?.[k] ?? d)}"></label>`).join('')}</div>
          <div class="calc-out"></div>
          <button type="button" class="btn sm calc-reset">Kembalikan contoh</button></form>`).join('')}</div>`).join('')}`;
  }
  function bindKalkulator(root) {
    root.querySelectorAll('[data-go]').forEach((a) => (a.onclick = (e) => { e.preventDefault(); document.getElementById('g-' + a.dataset.go).scrollIntoView({ block: 'start' }); }));
    root.querySelectorAll('form[data-calc]').forEach((fm) => {
      const c = CALC.find((x) => x.id === fm.dataset.calc);
      const calc = () => {
        const v = {}; let ok = true;
        c.in.forEach(([k]) => { const n = Number(fm.elements[k].value); if (fm.elements[k].value === '' || !isFinite(n)) ok = false; v[k] = n; });
        const out = fm.querySelector('.calc-out');
        if (!ok) { out.innerHTML = '<p class="error">Isi semua angka.</p>'; return; }
        let res; try { res = c.run(v); } catch { res = [['Error', 'Periksa input']]; }
        out.innerHTML = res.map(([k, x, good]) => `<div class="res ${good === true ? 'good' : good === false ? 'bad' : ''}"><span>${esc(k)}</span><b>${esc(x)}</b></div>`).join('');
        const sv = getSaved(); sv[c.id] = Object.fromEntries(c.in.map(([k]) => [k, fm.elements[k].value]));
        try { localStorage.setItem(LSK, JSON.stringify(sv)); } catch {}
      };
      fm.addEventListener('input', calc);
      fm.addEventListener('submit', (e) => e.preventDefault());
      fm.querySelector('.calc-reset').onclick = () => { c.in.forEach(([k, , d]) => { fm.elements[k].value = d; }); calc(); };
      calc();
    });
  }
  return { mount, stopAll, viewKalkulator, bindKalkulator };
})();
