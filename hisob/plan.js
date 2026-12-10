/* 📐 Uy chizmasi → 3D (2026-12-10). Leica DISTO Plan / magicplan usuli: avval barmoq bilan qo'lda chizasiz
   (devorlar, eshik, deraza), keyin ilova devorlarni birma-bir ko'rsatadi — oddiy metr bilan o'lchab yozasiz,
   chizma o'lchovlarga qarab o'zi to'g'rilanadi (yo'nalishlar saqlanadi, uzunliklar — eng kichik kvadratlar),
   xonalar (pol/shift) yopiq konturlardan o'zi topiladi → 3D uy: devorlar, eshik/deraza teshiklari, pol, shift.
   Ma'lumot: o.mt.pl = [{id,n,H,T,P:[[x,y]...] (sm), E:[{a,b,L?,op:[{k:'d'|'w'|'o',x,w,h,s}]}]}] */
(function () {
  const PL = {}; window.PLAN = PL;
  const e$ = (id) => document.getElementById(id);
  const OPN = { d: '🚪 Eshik', w: '🪟 Deraza', o: '⬜ Ochiq joy (arka)' };
  const ODEF = { d: { w: 90, h: 210, s: 0 }, w: { w: 150, h: 150, s: 85 }, o: { w: 100, h: 220, s: 0 } };
  let O = null, P = null, onEnd = null, md = 'chiz', cv = null, g = null, vw = { x: 0, y: 0, z: 0.35 }, hist = [], sel = null, mi = -1, r3 = null, okind = 'd';
  const pts = new Map(); let drag = null, pinch = null;
  const SN = 24; // ekranda yopishish masofasi (px)

  /* ---------- yordamchi ---------- */
  const len = (p, e) => { const A = p.P[e.a], B = p.P[e.b]; return Math.hypot(B[0] - A[0], B[1] - A[1]); };
  const fmt = (v) => String(Math.round(v));
  function make(n) { return { id: uid(), n: n, H: 270, T: 12, P: [], E: [] }; }
  function sum(p) {
    const f = faces(p), a = f.reduce((s, x) => s + x.area, 0), m = p.E.filter((e) => e.L > 0).length;
    return p.E.length + ' devor · ' + (f.length ? f.length + ' xona · ' + a.toFixed(1).replace('.', ',') + ' m²' : 'xona yopilmagan') + (p.E.length ? ' · o\'lchangan ' + m + '/' + p.E.length : '');
  }
  PL.sum = sum; PL.make = make;
  function snap() { hist.push(JSON.stringify(P)); if (hist.length > 60) hist.shift(); }
  function keep() { try { save(); } catch (x) { /* */ } }
  function tidy(p) { // ishlatilmagan nuqtalarni olib tashlash
    const used = new Set(); p.E.forEach((e) => { used.add(e.a); used.add(e.b); });
    const map = {}, NP = []; p.P.forEach((q, i) => { if (used.has(i)) { map[i] = NP.length; NP.push(q); } });
    p.P = NP; p.E.forEach((e) => { e.a = map[e.a]; e.b = map[e.b]; });
  }

  /* ---------- xonalar (yopiq konturlar) ---------- */
  function faces(p) {
    const n = p.P.length, adj = Array.from({ length: n }, () => []);
    p.E.forEach((e) => { if (e.a === e.b) return; if (adj[e.a].indexOf(e.b) < 0) adj[e.a].push(e.b); if (adj[e.b].indexOf(e.a) < 0) adj[e.b].push(e.a); });
    const ang = (v, u) => Math.atan2(-(p.P[u][1] - p.P[v][1]), p.P[u][0] - p.P[v][0]);
    adj.forEach((l, v) => l.sort((a, b) => ang(v, a) - ang(v, b)));
    const seen = new Set(), F = [];
    for (let u = 0; u < n; u++) for (const v0 of adj[u]) {
      if (seen.has(u + ',' + v0)) continue;
      const cyc = []; let a = u, b = v0, k = 0;
      while (k++ < 2000) {
        seen.add(a + ',' + b); cyc.push(a);
        const l = adj[b], i = l.indexOf(a), c = l[(i - 1 + l.length) % l.length];
        a = b; b = c; if (a === u && b === v0) break;
      }
      let A = 0, cx = 0, cy = 0;
      for (let i = 0; i < cyc.length; i++) { const q = p.P[cyc[i]], r = p.P[cyc[(i + 1) % cyc.length]], x0 = q[0], y0 = -q[1], x1 = r[0], y1 = -r[1], c = x0 * y1 - x1 * y0; A += c; cx += (x0 + x1) * c; cy += (y0 + y1) * c; }
      A /= 2; if (A < 2000) continue; // 0,2 m² dan kichik — xona emas
      F.push({ pts: cyc, area: A / 10000, c: [cx / (6 * A), -cy / (6 * A)] });
    }
    return F;
  }

  /* ---------- o'lchovlarga moslash ---------- */
  function solve(p) {
    const n = p.P.length; if (!n || !p.E.length) return [];
    const M = Array.from({ length: n }, () => new Float64Array(n + 2)), eps = 1e-6;
    for (let i = 0; i < n; i++) { M[i][i] += eps; M[i][n] += eps * p.P[i][0]; M[i][n + 1] += eps * p.P[i][1]; }
    p.E.forEach((e) => {
      const A = p.P[e.a], B = p.P[e.b], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1; let ux = dx / l, uy = dy / l; if (Math.abs(ux) > 0.995) { ux = Math.sign(ux); uy = 0; } else if (Math.abs(uy) > 0.995) { uy = Math.sign(uy); ux = 0; } const L = e.L > 0 ? e.L : l, w = e.L > 0 ? 1 : 0.02;
      const a = e.a, b = e.b; if (a === b) return;
      M[a][a] += w; M[b][b] += w; M[a][b] -= w; M[b][a] -= w;
      M[b][n] += w * L * ux; M[a][n] -= w * L * ux; M[b][n + 1] += w * L * uy; M[a][n + 1] -= w * L * uy;
    });
    for (let c = 0; c < n; c++) { // Gauss
      let piv = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[piv][c])) piv = r;
      const t = M[c]; M[c] = M[piv]; M[piv] = t; const d = M[c][c] || 1e-12;
      for (let r = 0; r < n; r++) { if (r === c) continue; const f = M[r][c] / d; if (!f) continue; for (let k = c; k < n + 2; k++) M[r][k] -= f * M[c][k]; }
    }
    const X = M.map((r, i) => [r[n] / r[i], r[n + 1] / r[i]]), sx = p.P[0][0] - X[0][0], sy = p.P[0][1] - X[0][1];
    p.P = X.map((q) => [q[0] + sx, q[1] + sy]);
    const bad = []; p.E.forEach((e, i) => { if (e.L > 0) { const d = Math.abs(len(p, e) - e.L); if (d > 2) bad.push({ i, d }); } });
    return bad;
  }

  /* ---------- oyna ---------- */
  function shell() {
    let d = e$('plv'); if (d) return d;
    d = document.createElement('div'); d.id = 'plv'; d.hidden = true; document.body.appendChild(d);
    const st = document.createElement('style');
    st.textContent = '#plv{position:fixed;inset:0;z-index:70;background:var(--bg);display:flex;flex-direction:column}#plv[hidden]{display:none}' +
      '#plv .plh{display:flex;align-items:center;gap:6px;padding:8px 100px 8px 10px;border-bottom:1px solid var(--line,#e2e8f0)}#plv .plh h2{flex:1;margin:0;font-size:16px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#plv .plh .b{padding:8px 11px}' +
      '#plv .plt{display:flex;gap:5px;flex-wrap:wrap;padding:6px 8px}#plv .plt button{flex:1 1 30%;padding:8px 4px;border-radius:11px;border:2px solid var(--line,#cbd5e1);background:var(--card);color:var(--text);font-size:13px;font-weight:700}#plv .plt button.on{border-color:var(--acc,#2563eb);background:var(--acc,#2563eb);color:#fff}' +
      '#plv .plc{position:relative;flex:1;min-height:200px;overflow:hidden;background:#f8fafc}#plv canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}#plv .pl3{position:absolute;inset:0;background:#dfe7f1}#plv .pl3 canvas{touch-action:none}' +
      '#plv .plb{max-height:42vh;overflow:auto;padding:8px 74px calc(10px + env(safe-area-inset-bottom)) 10px;border-top:1px solid var(--line,#e2e8f0);background:var(--card);font-size:14px}#plv .plb .hint{font-size:13px;opacity:.8}' +
      '#plv .plr{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:6px}#plv .plr label{font-size:13px;opacity:.85}#plv .plr input{width:90px;padding:9px;border-radius:10px;border:2px solid var(--line,#cbd5e1);background:var(--bg);color:var(--text);font-size:17px;font-weight:700}#plv .plr .b{padding:9px 12px}' +
      '#plv .plk button{flex:1 1 auto}#plv .plk button.on{border-color:var(--acc,#2563eb);background:var(--acc,#2563eb);color:#fff}#plv .plwarn{color:#dc2626;font-size:13px;margin-top:6px}';
    document.head.appendChild(st);
    d.innerHTML = '<div class="plh"><button class="b" data-p="back">←</button><h2 id="pln" data-p="ren"></h2><button class="b" data-p="undo" title="Orqaga qaytarish">↶</button><button class="b" data-p="fit" title="Hammasini ko\'rsatish">⤢</button><button class="b d" data-p="del">🗑</button></div>' +
      '<div class="plt" id="plt"></div><div class="plc" id="plc"><canvas id="plcv"></canvas><div class="pl3" id="pl3" hidden></div></div><div class="plb" id="plb"></div>';
    cv = e$('plcv'); g = cv.getContext('2d');
    d.addEventListener('click', onClick); d.addEventListener('change', onChange);
    d.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'plL') { e.preventDefault(); applyL(); } });
    cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', (e) => { e.preventDefault(); zoomAt(e.offsetX, e.offsetY, e.deltaY < 0 ? 1.15 : 1 / 1.15); }, { passive: false });
    new ResizeObserver(() => { if (!d.hidden) { size(); paint(); } }).observe(e$('plc'));
    return d;
  }
  PL.open = function (o, i, cb) {
    O = o; o.mt = o.mt || {}; if (!Array.isArray(o.mt.pl)) o.mt.pl = [];
    if (i == null || i < 0 || !o.mt.pl[i]) { o.mt.pl.push(make((o.mt.pl.length + 1) + '-chizma')); i = o.mt.pl.length - 1; keep(); }
    P = o.mt.pl[i]; onEnd = cb; hist = []; sel = null; mi = -1; md = P.E.length ? 'tanla' : 'chiz';
    const d = shell(); d.hidden = false; document.documentElement.style.overflow = 'hidden';
    size(); fit(); ui();
  };
  PL.close = function () {
    const d = e$('plv'); if (!d || d.hidden) return false;
    if (md === '3d') { setMd('tanla'); return true; }
    d.hidden = true; stop3(); O = null; P = null; if (onEnd) onEnd(); return true;
  };
  { const ob = window.__back; window.__back = function () { const dl = e$('dlg'); if (dl && dl.open) { dl.close(); return true; } if (PL.close()) return true; return ob ? ob() : false; }; }

  /* ---------- ko'rinish ---------- */
  let CW = 300, CH = 300;
  function size() { const r = e$('plc').getBoundingClientRect(), k = Math.min(2, window.devicePixelRatio || 1); CW = r.width || 300; CH = r.height || 300; cv.width = Math.round(CW * k); cv.height = Math.round(CH * k); g.setTransform(k, 0, 0, k, 0, 0); }
  const S2 = (q) => [(q[0] - vw.x) * vw.z + CW / 2, (q[1] - vw.y) * vw.z + CH / 2];
  const W2 = (x, y) => [(x - CW / 2) / vw.z + vw.x, (y - CH / 2) / vw.z + vw.y];
  function fit() {
    if (!P.P.length) { vw = { x: 0, y: 0, z: Math.min(CW, CH) / 900 }; return paint(); }
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9; P.P.forEach((q) => { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); });
    vw = { x: (a + c) / 2, y: (b + d) / 2, z: Math.max(0.05, Math.min(3, Math.min((CW - 70) / Math.max(100, c - a), (CH - 70) / Math.max(100, d - b)))) }; paint();
  }
  function zoomAt(x, y, k) { const w = W2(x, y); vw.z = Math.max(0.04, Math.min(4, vw.z * k)); const w2 = W2(x, y); vw.x += w[0] - w2[0]; vw.y += w[1] - w2[1]; paint(); }
  function oPos(e, o) { const A = P.P[e.a], B = P.P[e.b], l = len(P, e) || 1; return [A[0] + (B[0] - A[0]) * o.x / l, A[1] + (B[1] - A[1]) * o.x / l]; }
  function paint() {
    if (!g || !P) return; g.clearRect(0, 0, CW, CH);
    const step = vw.z > 0.6 ? 50 : 100; // to'r: 1 m (yaqinda 50 sm)
    const w0 = W2(0, 0), w1 = W2(CW, CH); g.lineWidth = 1;
    for (let x = Math.floor(w0[0] / step) * step; x <= w1[0]; x += step) { const s = S2([x, 0])[0]; g.strokeStyle = x % 100 ? '#eef2f7' : '#e2e8f0'; g.beginPath(); g.moveTo(s, 0); g.lineTo(s, CH); g.stroke(); }
    for (let y = Math.floor(w0[1] / step) * step; y <= w1[1]; y += step) { const s = S2([0, y])[1]; g.strokeStyle = y % 100 ? '#eef2f7' : '#e2e8f0'; g.beginPath(); g.moveTo(0, s); g.lineTo(CW, s); g.stroke(); }
    const F = faces(P);
    F.forEach((f, i) => { g.beginPath(); f.pts.forEach((k, j) => { const s = S2(P.P[k]); j ? g.lineTo(s[0], s[1]) : g.moveTo(s[0], s[1]); }); g.closePath(); g.fillStyle = 'hsla(' + (30 + i * 47) % 360 + ',70%,85%,.45)'; g.fill(); });
    const tw = Math.max(4, P.T * vw.z);
    P.E.forEach((e, i) => {
      const a = S2(P.P[e.a]), b = S2(P.P[e.b]), on = (sel && sel.t === 'e' && sel.i === i) || (md === 'olcha' && mi === i);
      g.lineCap = 'round'; g.strokeStyle = on ? '#f97316' : '#334155'; g.lineWidth = tw + (on ? 3 : 0); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
      (e.op || []).forEach((o, j) => {
        const l = len(P, e) || 1, ux = (b[0] - a[0]) / (l * vw.z), uy = (b[1] - a[1]) / (l * vw.z), c = S2(oPos(e, o)), hw = o.w / 2 * vw.z, so = sel && sel.t === 'o' && sel.i === i && sel.j === j;
        g.lineCap = 'butt'; g.strokeStyle = '#fff'; g.lineWidth = tw + 2; g.beginPath(); g.moveTo(c[0] - ux * hw, c[1] - uy * hw); g.lineTo(c[0] + ux * hw, c[1] + uy * hw); g.stroke();
        g.lineWidth = 2; g.strokeStyle = so ? '#f97316' : (o.k === 'w' ? '#0284c7' : '#92400e');
        if (o.k === 'w') { [-1, 1].forEach((s) => { g.beginPath(); g.moveTo(c[0] - ux * hw - uy * s * tw / 3, c[1] - uy * hw + ux * s * tw / 3); g.lineTo(c[0] + ux * hw - uy * s * tw / 3, c[1] + uy * hw + ux * s * tw / 3); g.stroke(); }); }
        else if (o.k === 'd') { const hx = c[0] - ux * hw, hy = c[1] - uy * hw, r = hw * 2, a0 = Math.atan2(uy, ux); g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx - uy * r, hy + ux * r); g.stroke(); g.beginPath(); g.arc(hx, hy, r, a0, a0 + Math.PI / 2); g.stroke(); }
        else { g.setLineDash([4, 4]); g.beginPath(); g.moveTo(c[0] - ux * hw, c[1] - uy * hw); g.lineTo(c[0] + ux * hw, c[1] + uy * hw); g.stroke(); g.setLineDash([]); }
        if (so) { g.fillStyle = '#f97316'; g.beginPath(); g.arc(c[0], c[1], 6, 0, 7); g.fill(); }
      });
    });
    // uzunliklar
    g.font = '700 12px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle';
    P.E.forEach((e, i) => {
      const a = S2(P.P[e.a]), b = S2(P.P[e.b]), l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 26) return;
      const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, ox = mx + nx * (tw / 2 + 11), oy = my + ny * (tw / 2 + 11);
      const t = (md === 'olcha' ? (i + 1) + ') ' : '') + (e.L > 0 ? fmt(e.L) : '~' + fmt(len(P, e)));
      const w = g.measureText(t).width + 8; g.fillStyle = e.L > 0 ? '#16a34a' : 'rgba(100,116,139,.9)'; g.beginPath(); g.roundRect ? g.roundRect(ox - w / 2, oy - 9, w, 18, 6) : g.rect(ox - w / 2, oy - 9, w, 18); g.fill();
      g.fillStyle = '#fff'; g.fillText(t, ox, oy);
    });
    F.forEach((f, i) => { const s = S2(f.c); g.fillStyle = '#0f172a'; g.font = '800 13px system-ui'; g.fillText((i + 1) + '-xona', s[0], s[1] - 8); g.font = '600 12px system-ui'; g.fillText(f.area.toFixed(1).replace('.', ',') + ' m²', s[0], s[1] + 8); });
    P.P.forEach((q, i) => { const s = S2(q); g.fillStyle = sel && sel.t === 'p' && sel.i === i ? '#f97316' : '#fff'; g.strokeStyle = '#334155'; g.lineWidth = 2; g.beginPath(); g.arc(s[0], s[1], 5, 0, 7); g.fill(); g.stroke(); });
    if (drag && drag.k === 'line' && drag.b) {
      const a = S2(drag.a.q), b = S2(drag.b.q); g.strokeStyle = '#2563eb'; g.lineWidth = tw; g.lineCap = 'round'; g.globalAlpha = .7; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.globalAlpha = 1;
      [drag.a, drag.b].forEach((s) => { if (s.i != null || s.e != null) { const z = S2(s.q); g.strokeStyle = '#16a34a'; g.lineWidth = 3; g.beginPath(); g.arc(z[0], z[1], 10, 0, 7); g.stroke(); } });
      const L = Math.hypot(drag.b.q[0] - drag.a.q[0], drag.b.q[1] - drag.a.q[1]); g.fillStyle = '#1d4ed8'; g.font = '800 14px system-ui'; g.fillText(fmt(L) + ' sm', b[0], b[1] - 22);
    }
    if (!P.E.length && md === 'chiz') { g.fillStyle = '#64748b'; g.font = '600 15px system-ui'; g.fillText('Barmoq bilan devor chizing ✏️', CW / 2, CH / 2); }
  }

  /* ---------- tegish (yopishish) ---------- */
  function nearP(sx, sy, skip) { let best = -1, bd = SN; P.P.forEach((q, i) => { if (i === skip) return; const s = S2(q), d = Math.hypot(s[0] - sx, s[1] - sy); if (d < bd) { bd = d; best = i; } }); return best; }
  function nearE(sx, sy, lim, skipP) {
    let best = null, bd = lim || 18;
    P.E.forEach((e, i) => {
      if (skipP != null && (e.a === skipP || e.b === skipP)) return;
      const a = S2(P.P[e.a]), b = S2(P.P[e.b]), dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1;
      const t = Math.max(0, Math.min(1, ((sx - a[0]) * dx + (sy - a[1]) * dy) / l2)), d = Math.hypot(a[0] + dx * t - sx, a[1] + dy * t - sy);
      if (d < bd) { bd = d; best = { i, t }; }
    });
    return best;
  }
  function nearO(sx, sy) { let best = null, bd = 22; P.E.forEach((e, i) => (e.op || []).forEach((o, j) => { const s = S2(oPos(e, o)), d = Math.hypot(s[0] - sx, s[1] - sy); if (d < bd) { bd = d; best = { t: 'o', i, j }; } })); return best; }
  function snapStart(sx, sy) {
    const i = nearP(sx, sy); if (i >= 0) return { i, q: P.P[i].slice() };
    const e = nearE(sx, sy, 16); if (e && e.t > 0.02 && e.t < 0.98) { const E = P.E[e.i], A = P.P[E.a], B = P.P[E.b]; return { e: e.i, t: e.t, q: [A[0] + (B[0] - A[0]) * e.t, A[1] + (B[1] - A[1]) * e.t] }; }
    const w = W2(sx, sy); return { q: [Math.round(w[0] / 5) * 5, Math.round(w[1] / 5) * 5] };
  }
  function snapEnd(a, sx, sy) {
    const i = nearP(sx, sy, a.i); if (i >= 0) return { i, q: P.P[i].slice() };
    const w = W2(sx, sy); let dx = w[0] - a.q[0], dy = w[1] - a.q[1], L = Math.hypot(dx, dy), an = Math.atan2(dy, dx);
    const D = Math.PI / 180; let ax = null;
    const k90 = Math.round(an / (90 * D)) * 90 * D, k45 = Math.round(an / (45 * D)) * 45 * D;
    if (Math.abs(an - k90) < 10 * D) { an = k90; ax = Math.abs(Math.cos(an)) > 0.5 ? 'h' : 'v'; } else if (Math.abs(an - k45) < 7 * D) an = k45;
    L = Math.round(L / 5) * 5; let q = [a.q[0] + Math.cos(an) * L, a.q[1] + Math.sin(an) * L];
    if (ax) { // boshqa nuqtalar bilan bir chiziqqa tekislash (xonani yopish oson bo'lsin)
      let bd = 12; P.P.forEach((p, j) => { if (j === a.i) return; const s = S2(p), z = S2(q); if (ax === 'h' && Math.abs(s[0] - z[0]) < bd) { bd = Math.abs(s[0] - z[0]); q = [p[0], a.q[1]]; } if (ax === 'v' && Math.abs(s[1] - z[1]) < bd) { bd = Math.abs(s[1] - z[1]); q = [a.q[0], p[1]]; } });
    }
    const z = S2(q), e = nearE(z[0], z[1], 14, a.i);
    if (e && e.t > 0.02 && e.t < 0.98) { const E = P.E[e.i], A = P.P[E.a], B = P.P[E.b]; return { e: e.i, t: e.t, q: [A[0] + (B[0] - A[0]) * e.t, A[1] + (B[1] - A[1]) * e.t] }; }
    return { q };
  }
  function splitE(ei, t, q) {
    const e = P.E[ei], l = len(P, e), n = P.P.length; P.P.push(q);
    const x = l * t, ops = e.op || [], e2 = { a: n, b: e.b, op: ops.filter((o) => o.x > x).map((o) => Object.assign({}, o, { x: o.x - x })) };
    if (e.L > 0) { e2.L = Math.round(e.L * (1 - t)); e.L = Math.round(e.L * t); }
    e.b = n; e.op = ops.filter((o) => o.x <= x); P.E.splice(ei + 1, 0, e2); return n;
  }
  function ptOf(s) { if (s.i != null) return s.i; if (s.e != null) return splitE(s.e, s.t, s.q); P.P.push(s.q); return P.P.length - 1; }
  function addWall(A, B) {
    if (Math.hypot(B.q[0] - A.q[0], B.q[1] - A.q[1]) < 20) return;
    snap(); const a = ptOf(A); if (B.e != null && A.e != null) { if (B.e === A.e) { B.e = null; P.P.push(B.q); B.i = P.P.length - 1; } else if (B.e > A.e) B.e++; } // A bo'linganda indeks suriladi
    const b = ptOf(B); if (a === b) return;
    if (P.E.some((e) => (e.a === a && e.b === b) || (e.a === b && e.b === a))) return;
    P.E.push({ a, b, op: [] }); keep();
  }

  /* ---------- barmoq ---------- */
  function rel(e) { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  function down(e) {
    cv.setPointerCapture(e.pointerId); const p = rel(e); pts.set(e.pointerId, p);
    if (pts.size === 2) { const a = [...pts.values()]; pinch = { d: Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]), m: [(a[0][0] + a[1][0]) / 2, (a[0][1] + a[1][1]) / 2], v: Object.assign({}, vw) }; drag = null; paint(); return; }
    if (pts.size > 2) return;
    if (md === 'chiz') { drag = { k: 'line', a: snapStart(p[0], p[1]), s: p }; return; }
    if (md === 'tanla') { const i = nearP(p[0], p[1]); if (i >= 0) { drag = { k: 'pt', i, s: p, m: 0 }; return; } }
    drag = { k: 'pan', s: p, v: Object.assign({}, vw), m: 0 };
  }
  function move(e) {
    if (!pts.has(e.pointerId)) return; const p = rel(e); pts.set(e.pointerId, p);
    if (pinch && pts.size === 2) { const a = [...pts.values()], d = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]), m = [(a[0][0] + a[1][0]) / 2, (a[0][1] + a[1][1]) / 2];
      vw = Object.assign({}, pinch.v); const w = W2(pinch.m[0], pinch.m[1]); vw.z = Math.max(0.04, Math.min(4, pinch.v.z * d / pinch.d)); const w2 = W2(m[0], m[1]); vw.x += w[0] - w2[0]; vw.y += w[1] - w2[1]; return paint(); }
    if (!drag) return; const dm = Math.hypot(p[0] - drag.s[0], p[1] - drag.s[1]); if (dm > 6) drag.m = 1;
    if (drag.k === 'line') { drag.b = snapEnd(drag.a, p[0], p[1]); return paint(); }
    if (drag.k === 'pt' && drag.m) { if (!drag.u) { snap(); drag.u = 1; } const w = W2(p[0], p[1]), j = nearP(p[0], p[1], drag.i); P.P[drag.i] = j >= 0 ? P.P[j].slice() : [Math.round(w[0] / 5) * 5, Math.round(w[1] / 5) * 5]; drag.j = j; return paint(); }
    if (drag.k === 'pan' && drag.m) { vw.x = drag.v.x - (p[0] - drag.s[0]) / vw.z; vw.y = drag.v.y - (p[1] - drag.s[1]) / vw.z; paint(); }
  }
  function up(e) {
    const p = pts.get(e.pointerId) || rel(e); pts.delete(e.pointerId);
    if (pinch) { if (pts.size < 2) pinch = null; drag = null; return; }
    const d = drag; drag = null; if (!d) return;
    if (d.k === 'line') { if (d.b && Math.hypot(p[0] - d.s[0], p[1] - d.s[1]) > 14) { addWall(d.a, d.b); ui(); } return paint(); }
    if (d.k === 'pt') { if (d.m) { if (d.j >= 0) merge(d.i, d.j); keep(); sel = null; ui(); return paint(); } sel = { t: 'p', i: d.i }; ui(); return paint(); }
    if (d.m) return; tap(p[0], p[1]);
  }
  function merge(i, j) { P.E.forEach((e) => { if (e.a === i) e.a = j; if (e.b === i) e.b = j; }); P.E = P.E.filter((e) => e.a !== e.b); tidy(P); }
  function tap(x, y) {
    const o = nearO(x, y);
    if (md === 'olcha') { const w = nearE(x, y, 24); if (w) { mi = w.i; ui(); paint(); } return; }
    if (md === 'd' || md === 'w') {
      if (o) { sel = o; ui(); return paint(); }
      const w = nearE(x, y, 24); if (!w) return toast('Devor ustiga bosing');
      const E = P.E[w.i], l = len(P, E), D = ODEF[md], ww = Math.min(D.w, Math.max(30, l - 10)); snap();
      E.op = E.op || []; E.op.push({ k: md, x: Math.max(ww / 2, Math.min(l - ww / 2, l * w.t)), w: ww, h: D.h, s: D.s }); keep();
      sel = { t: 'o', i: w.i, j: E.op.length - 1 }; ui(); return paint();
    }
    if (o) { sel = o; ui(); return paint(); }
    const w = nearE(x, y, 22); sel = w ? { t: 'e', i: w.i } : null; ui(); paint();
  }

  /* ---------- panel ---------- */
  const B = (p, t, cls, x) => '<button class="b ' + (cls || '') + '" data-p="' + p + '"' + (x || '') + '>' + t + '</button>';
  const TABS = [['chiz', '✏️ Chizish'], ['tanla', '✋ Tanlash'], ['d', '🚪 Eshik'], ['w', '🪟 Deraza'], ['olcha', '📏 O\'lchash'], ['3d', '🧊 3D']];
  function setMd(m) { if (md === '3d' && m !== '3d') stop3(); md = m; sel = null; if (m === 'olcha') mi = nextM(-1); ui(); if (m === '3d') start3(); else paint(); }
  function nextM(from) { const n = P.E.length; for (let k = 1; k <= n; k++) { const i = (from + k + n) % n; if (!(P.E[i].L > 0)) return i; } return n ? -2 : -1; }
  function ui() {
    if (!P) return;
    e$('pln').textContent = '📐 ' + P.n;
    e$('plt').innerHTML = TABS.map((t) => '<button data-p="md" data-v="' + t[0] + '" class="' + (md === t[0] ? 'on' : '') + '">' + t[1] + '</button>').join('');
    e$('pl3').hidden = md !== '3d'; cv.style.visibility = md === '3d' ? 'hidden' : '';
    let h = '';
    if (md === 'chiz') h = '<div class="hint">✏️ Barmoqni bosib, surib, qo\'yib yuboring — bitta devor. Keyingi devorni oldingisining uchidan boshlang: burchaklar o\'zi ulanadi, to\'g\'ri burchak (90°) o\'zi tekislanadi. Ichki devor mavjud devorning o\'rtasidan ham boshlanadi. Ikki barmoq — surish va kattalashtirish. Uzunlik taxminiy bo\'lsa ham bo\'ladi — keyin «📏 O\'lchash» da aniq yozasiz.</div>';
    else if (md === 'tanla') {
      if (sel && sel.t === 'e') { const e = P.E[sel.i]; h = '<b>' + (sel.i + 1) + '-devor</b><div class="plr"><label>Uzunligi (sm):</label><input id="plL" type="number" inputmode="numeric" value="' + (e.L > 0 ? e.L : '') + '" placeholder="~' + fmt(len(P, e)) + '">' + B('lok', '✓', 'p') + '</div><div class="plr">' + B('addd', '🚪 Eshik qo\'shish') + B('addw', '🪟 Deraza qo\'shish') + B('edel', '🗑 Devorni o\'chirish', 'd') + '</div>'; }
      else if (sel && sel.t === 'o') h = opPanel();
      else if (sel && sel.t === 'p') h = '<b>Burchak nuqtasi</b><div class="hint">Nuqtani surib joyini o\'zgartirasiz. Boshqa nuqta ustiga olib borsangiz — ikkalasi qo\'shiladi.</div><div class="plr">' + B('pdel', '🗑 Nuqta va unga ulangan devorlarni o\'chirish', 'd') + '</div>';
      else h = '<div class="hint">✋ Devorni bosing — uzunligini yozasiz, eshik/deraza qo\'shasiz yoki o\'chirasiz. Burchak nuqtasini surib joyini o\'zgartirasiz. Eshik/derazani bosing — o\'lchamini o\'zgartirasiz. Bo\'sh joyni surib chizmani siljitasiz.</div>' + (P.E.length ? '<div class="hint" style="margin-top:6px">' + sum(P) + '</div>' : '');
    } else if (md === 'd' || md === 'w') h = sel && sel.t === 'o' ? opPanel() : '<div class="hint">' + (md === 'd' ? '🚪 Eshik' : '🪟 Deraza') + ' qo\'yiladigan joyda devorni bosing. Keyin eni, bo\'yi' + (md === 'w' ? ', poldan balandligi' : '') + 'ni yozasiz.</div>';
    else if (md === 'olcha') h = mPanel();
    else if (md === '3d') h = '<div class="plr">' + B('ceil', (r3 && r3.ceil ? '⬛ Shiftni yashirish' : '⬜ Shiftni ko\'rsatish')) + B('ins', (r3 && r3.ins ? '🦅 Tepadan ko\'rish' : '🚶 Ichidan ko\'rish')) + '</div>' +
      '<div class="plr"><label>Shift balandligi (sm):</label><input id="plH" type="number" inputmode="numeric" value="' + P.H + '"><label>Devor qalinligi (sm):</label><input id="plT" type="number" inputmode="numeric" value="' + P.T + '"></div>' +
      '<div class="hint" style="margin-top:6px">Bir barmoq — aylantirish, ikki barmoq — yaqinlashtirish/uzoqlashtirish. ' + (faces(P).length ? sum(P) : '⚠️ Xona yopilmagan — pol va shift chiqishi uchun devorlar bir-biriga ulanib yopiq bo\'lsin.') + '</div>';
    e$('plb').innerHTML = h;
    if (md === 'olcha' && mi >= 0) setTimeout(() => { const i = e$('plL'); if (i) i.focus(); }, 60);
  }
  function opPanel() {
    const e = P.E[sel.i], o = e && (e.op || [])[sel.j]; if (!o) { sel = null; return ''; }
    return '<div class="plr plk">' + Object.keys(OPN).map((k) => B('ok', OPN[k], o.k === k ? 'on' : '', ' data-v="' + k + '"')).join('') + '</div>' +
      '<div class="plr"><label>Eni:</label><input id="ow" type="number" inputmode="numeric" value="' + o.w + '"><label>Bo\'yi:</label><input id="oh" type="number" inputmode="numeric" value="' + o.h + '"></div>' +
      '<div class="plr">' + (o.k === 'w' ? '<label>Poldan:</label><input id="os" type="number" inputmode="numeric" value="' + o.s + '">' : '') + '<label>Devor chetidan:</label><input id="ox" type="number" inputmode="numeric" value="' + Math.round(o.x - o.w / 2) + '">' + B('odel', '🗑', 'd') + '</div><div class="hint">Hammasi sm da. «Devor chetidan» — devor boshidan ' + (o.k === 'w' ? 'deraza' : 'eshik') + 'gacha.</div>';
  }
  let warn = [];
  function mPanel() {
    if (!P.E.length) return '<div class="hint">Avval «✏️ Chizish» da devorlarni chizing.</div>';
    const n = P.E.length, m = P.E.filter((e) => e.L > 0).length, W = warn.length ? '<div class="plwarn">⚠️ ' + warn.map((w) => (w.i + 1) + '-devor: chizmaga ' + Math.round(w.d) + ' sm sig\'madi').join('; ') + '. Burchaklar 90° emasdir yoki o\'lchov xato — tekshiring.</div>' : '';
    if (mi === -2 || mi < 0) return '<b>✅ Hamma devor o\'lchandi (' + m + '/' + n + ')</b>' + W + '<div class="plr"><label>Shift balandligi (poldan shiftgacha, sm):</label><input id="plH" type="number" inputmode="numeric" value="' + P.H + '"></div><div class="plr">' + B('md3', '🧊 3D uyni ko\'rish', 'p') + '</div><div class="hint">Biror devorni qayta o\'lchash uchun chizmada o\'sha devorni bosing.</div>';
    const e = P.E[mi];
    return '<b>📏 ' + (mi + 1) + '-devorni o\'lchang</b> <span class="hint">(o\'lchangan ' + m + '/' + n + ')</span><div class="hint">Chizmada to\'q sariq bo\'lib turgan devor. Metr bilan burchakdan burchakkacha o\'lchab, sm da yozing.</div>' +
      '<div class="plr"><input id="plL" type="number" inputmode="numeric" value="' + (e.L > 0 ? e.L : '') + '" placeholder="~' + fmt(len(P, e)) + '"><span>sm</span>' + B('mok', '✓ Keyingisi', 'p') + B('mskip', '⏭ O\'tkazish') + '</div>' + W;
  }
  function applyL() {
    const i = e$('plL'), ix = md === 'olcha' ? mi : sel && sel.i; if (!i || ix == null || ix < 0) return;
    const v = Math.round(+String(i.value).replace(',', '.')); snap();
    if (v >= 10) P.E[ix].L = v; else delete P.E[ix].L;
    warn = solve(P); keep(); fit();
    if (md === 'olcha') mi = nextM(ix); ui(); paint();
  }

  /* ---------- bosishlar ---------- */
  function onClick(e) {
    const b = e.target.closest('[data-p]'); if (!b || !P) return; const a = b.dataset.p;
    if (a === 'back') return PL.close();
    if (a === 'md') return setMd(b.dataset.v);
    if (a === 'md3') return setMd('3d');
    if (a === 'fit') return md === '3d' ? (r3 && r3.reset()) : fit();
    if (a === 'undo') { if (!hist.length) return toast('Qaytaradigan narsa yo\'q'); const p = JSON.parse(hist.pop()); Object.keys(p).forEach((k) => { P[k] = p[k]; }); sel = null; warn = []; keep(); ui(); if (md === '3d') start3(); return paint(); }
    if (a === 'ren') return ask('Chizma nomi', [{ k: 'n', l: 'Nomi (masalan: 3 xonali kvartira)', v: P.n, req: 1 }], (v) => { P.n = v.n; keep(); ui(); }, 'Saqlash');
    if (a === 'del') { const d = e$('dlg'); d.innerHTML = '<h3 style="margin:0 0 8px">🗑 Nima qilamiz?</h3><div class="acts" style="flex-direction:column;gap:8px"><button class="b" id="plclr">🧹 Chizmani tozalash (boshidan chizish)</button><button class="b d" id="plrm">🗑 Chizmani butunlay o\'chirish</button><button class="b p" id="plno">Yo\'q, qolsin</button></div>'; d.showModal();
      e$('plno').onclick = () => d.close();
      e$('plclr').onclick = () => { d.close(); snap(); P.P = []; P.E = []; sel = null; keep(); setMd('chiz'); fit(); };
      e$('plrm').onclick = () => { d.close(); const L = O.mt.pl, i = L.indexOf(P); if (i >= 0) L.splice(i, 1); keep(); md = 'tanla'; PL.close(); };
      return; }
    if (a === 'lok') return applyL();
    if (a === 'mok') return applyL();
    if (a === 'mskip') { mi = nextM(mi); if (mi === -2 && P.E.some((x) => !(x.L > 0))) mi = -2; ui(); return paint(); }
    if (a === 'addd' || a === 'addw') { const E = P.E[sel.i], l = len(P, E), k = a === 'addd' ? 'd' : 'w', D = ODEF[k], w = Math.min(D.w, Math.max(30, l - 10)); snap(); E.op = E.op || []; E.op.push({ k, x: l / 2, w, h: D.h, s: D.s }); sel = { t: 'o', i: sel.i, j: E.op.length - 1 }; keep(); ui(); return paint(); }
    if (a === 'edel') { snap(); P.E.splice(sel.i, 1); tidy(P); sel = null; keep(); ui(); return paint(); }
    if (a === 'pdel') { snap(); const i = sel.i; P.E = P.E.filter((x) => x.a !== i && x.b !== i); tidy(P); sel = null; keep(); ui(); return paint(); }
    if (a === 'odel') { snap(); P.E[sel.i].op.splice(sel.j, 1); sel = null; keep(); ui(); return paint(); }
    if (a === 'ok') { const o = P.E[sel.i].op[sel.j], k = b.dataset.v; snap(); if (o.k !== k) { o.k = k; Object.assign(o, { h: ODEF[k].h, s: ODEF[k].s }); } okind = k; keep(); ui(); return paint(); }
    if (a === 'ceil' && r3) { r3.ceil = !r3.ceil; r3.upd(); return ui(); }
    if (a === 'ins' && r3) { r3.ins = !r3.ins; if (r3.ins) r3.ceil = true; r3.reset(); return ui(); }
  }
  function onChange(e) {
    const t = e.target; if (!P) return;
    if (t.id === 'plL' && md === 'tanla') return applyL();
    if (t.id === 'plH' || t.id === 'plT') { const v = +t.value; if (t.id === 'plH' && v >= 150 && v <= 1000) P.H = Math.round(v); if (t.id === 'plT' && v >= 3 && v <= 80) P.T = Math.round(v); keep(); if (md === '3d') start3(); else paint(); return; }
    if (sel && sel.t === 'o' && ['ow', 'oh', 'os', 'ox'].indexOf(t.id) >= 0) {
      const E = P.E[sel.i], o = E.op[sel.j], l = len(P, E), v = Math.max(0, +t.value || 0); snap();
      if (t.id === 'ow') o.w = Math.max(20, Math.min(l, v)); if (t.id === 'oh') o.h = Math.max(20, Math.min(P.H, v)); if (t.id === 'os') o.s = Math.min(P.H - 20, v);
      if (t.id === 'ox') o.x = v + o.w / 2;
      o.x = Math.max(o.w / 2, Math.min(l - o.w / 2, o.x)); keep(); ui(); paint();
    }
  }

  /* ---------- 3D ---------- */
  function three() {
    if (window.THREE) return Promise.resolve();
    return new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'three.min.js'; s.onload = ok; s.onerror = () => no(new Error('3D kutubxona yuklanmadi')); document.head.appendChild(s); });
  }
  function stop3() { if (r3) { r3.dispose(); r3 = null; } const el = e$('pl3'); if (el) el.innerHTML = ''; }
  function parquet(T) {
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
    for (let r = 0; r < 8; r++) { const off = (r % 2) * 64; for (let k = -1; k < 3; k++) { x.fillStyle = 'hsl(' + (28 + (r * 7 + k * 13) % 9) + ',' + (45 + (r * 3 + k) % 10) + '%,' + (52 + (r * 5 + k * 3) % 9) + '%)'; x.fillRect(k * 128 + off, r * 32, 128, 32); x.strokeStyle = 'rgba(60,30,10,.35)'; x.strokeRect(k * 128 + off + .5, r * 32 + .5, 127, 31); } }
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(0.8, 0.8); return t;
  }
  async function start3() {
    stop3(); const el = e$('pl3');
    try { await three(); } catch (x) { el.innerHTML = '<div style="padding:20px">⚠️ ' + x.message + '</div>'; return; }
    if (md !== '3d') return;
    const T = THREE, H = P.H / 100, TH = P.T / 100, R = new T.WebGLRenderer({ antialias: true });
    R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); el.appendChild(R.domElement);
    const sc = new T.Scene(); sc.background = new T.Color(0xdfe7f1);
    sc.add(new T.HemisphereLight(0xffffff, 0x8a7a66, 0.9)); const dl = new T.DirectionalLight(0xffffff, 0.55); dl.position.set(4, 9, 6); sc.add(dl);
    const G = new T.Group(); sc.add(G);
    const mW = new T.MeshLambertMaterial({ color: 0xf3efe6 }), mD = new T.MeshLambertMaterial({ color: 0x8b5a2b }), mG = new T.MeshLambertMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.45 }), mF = new T.MeshLambertMaterial({ color: 0xffffff, side: T.DoubleSide }), mC = new T.MeshBasicMaterial({ color: 0xf1f5f9, side: T.DoubleSide }), lm = new T.LineBasicMaterial({ color: 0x94a3b8 });
    let bx0 = 1e9, bz0 = 1e9, bx1 = -1e9, bz1 = -1e9;
    P.P.forEach((q) => { bx0 = Math.min(bx0, q[0] / 100); bz0 = Math.min(bz0, q[1] / 100); bx1 = Math.max(bx1, q[0] / 100); bz1 = Math.max(bz1, q[1] / 100); });
    if (bx0 > bx1) { bx0 = bz0 = -2; bx1 = bz1 = 2; }
    const cx = (bx0 + bx1) / 2, cz = (bz0 + bz1) / 2, span = Math.max(3, bx1 - bx0, bz1 - bz0);
    function box(w, h, d, x, y, z, ry, m, edge) { if (w <= 0.001 || h <= 0.001) return; const ge = new T.BoxGeometry(w, h, d), me = new T.Mesh(ge, m); me.position.set(x, y, z); me.rotation.y = ry; G.add(me); if (edge) { const l = new T.LineSegments(new T.EdgesGeometry(ge), lm); l.position.copy(me.position); l.rotation.y = ry; G.add(l); } }
    P.E.forEach((e) => {
      const A = P.P[e.a], Bq = P.P[e.b], l = len(P, e) / 100; if (l < 0.05) return;
      const ux = (Bq[0] - A[0]) / 100 / l, uz = (Bq[1] - A[1]) / 100 / l, ry = -Math.atan2(uz, ux);
      const at = (s, y, w, h, m, d, edge) => box(w, h, d || TH, A[0] / 100 + ux * s - cx, y, A[1] / 100 + uz * s - cz, ry, m, edge);
      const ops = (e.op || []).slice().sort((p, q) => p.x - q.x); let c = -TH / 2;
      ops.forEach((o) => {
        const x0 = Math.max(0, (o.x - o.w / 2) / 100), x1 = Math.min(l, (o.x + o.w / 2) / 100), s = (o.k === 'w' ? o.s : 0) / 100, h = Math.min(H, o.h / 100);
        if (x0 > c) at((c + x0) / 2, H / 2, x0 - c, H, mW, 0, 1);
        const mid = (x0 + x1) / 2, w = x1 - x0;
        if (s > 0) at(mid, s / 2, w, s, mW, 0, 1);
        if (s + h < H) at(mid, (s + h + H) / 2, w, H - s - h, mW, 0, 1);
        if (o.k === 'd') at(mid, h / 2, w - 0.02, h - 0.01, mD, 0.04, 1);
        if (o.k === 'w') { at(mid, s + h / 2, w, h, mG, 0.02, 1); at(mid, s - 0.02, w + 0.06, 0.04, mF, TH + 0.06); }
        c = Math.max(c, x1);
      });
      if (l + TH / 2 > c) at((c + l + TH / 2) / 2, H / 2, l + TH / 2 - c, H, mW, 0, 1);
    });
    const F = faces(P), fl = [], ce = [], pq = parquet(T), mP = new T.MeshLambertMaterial({ map: pq, side: T.DoubleSide });
    F.forEach((f) => {
      const sh = new T.Shape(f.pts.map((k) => new T.Vector2(P.P[k][0] / 100 - cx, P.P[k][1] / 100 - cz)));
      const g1 = new T.ShapeGeometry(sh); g1.rotateX(Math.PI / 2); const m1 = new T.Mesh(g1, mP); m1.position.y = 0.002; G.add(m1); fl.push(m1);
      const m2 = new T.Mesh(g1.clone(), mC); m2.position.y = H; G.add(m2); ce.push(m2);
    });
    if (!F.length) { const gp = new T.Mesh(new T.PlaneGeometry(span + 2, span + 2), new T.MeshLambertMaterial({ color: 0xcbd5e1 })); gp.rotation.x = -Math.PI / 2; G.add(gp); }
    const cam = new T.PerspectiveCamera(55, 1, 0.05, 300);
    const st = { th: 0.8, ph: 0.75, d: span * 1.6, tx: 0, tz: 0, yaw: 0, pit: 0, ex: 0, ez: 0 };
    const big = F.slice().sort((a, b) => b.area - a.area)[0];
    const o = { ceil: false, ins: false };
    function place() {
      if (o.ins) { cam.fov = 75; cam.position.set(st.ex, 1.6, st.ez); cam.lookAt(st.ex + Math.sin(st.yaw) * Math.cos(st.pit), 1.6 + Math.sin(st.pit), st.ez - Math.cos(st.yaw) * Math.cos(st.pit)); }
      else { cam.fov = 55; cam.position.set(st.tx + st.d * Math.sin(st.ph) * Math.sin(st.th), st.d * Math.cos(st.ph) + H / 3, st.tz + st.d * Math.sin(st.ph) * Math.cos(st.th)); cam.lookAt(st.tx, H / 3, st.tz); }
      cam.updateProjectionMatrix(); ce.forEach((m) => { m.visible = o.ceil; }); R.render(sc, cam);
    }
    o.upd = place;
    o.reset = function () { Object.assign(st, { th: 0.8, ph: 0.75, d: span * 1.6, tx: 0, tz: 0, yaw: 0, pit: 0 }); if (big) { st.ex = big.c[0] / 100 - cx; st.ez = big.c[1] / 100 - cz; } else { st.ex = 0; st.ez = 0; } place(); };
    function rs() { const w = el.clientWidth || 300, h = el.clientHeight || 300; R.setSize(w, h); cam.aspect = w / h; place(); }
    const ro = new ResizeObserver(rs); ro.observe(el);
    const pp = new Map(); let pd = 0, last = null;
    const cvs = R.domElement;
    cvs.addEventListener('pointerdown', (e) => { cvs.setPointerCapture(e.pointerId); pp.set(e.pointerId, [e.clientX, e.clientY]); last = [e.clientX, e.clientY]; if (pp.size === 2) { const a = [...pp.values()]; pd = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); } });
    cvs.addEventListener('pointermove', (e) => {
      if (!pp.has(e.pointerId)) return; pp.set(e.pointerId, [e.clientX, e.clientY]);
      if (pp.size === 2) { const a = [...pp.values()], d = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); if (pd) { if (o.ins) { const k = (d - pd) / 120; st.ex += Math.sin(st.yaw) * k; st.ez -= Math.cos(st.yaw) * k; } else st.d = Math.max(1.5, Math.min(80, st.d * pd / d)); } pd = d; return place(); }
      const dx = e.clientX - last[0], dy = e.clientY - last[1]; last = [e.clientX, e.clientY];
      if (o.ins) { st.yaw += dx * 0.005; st.pit = Math.max(-1.2, Math.min(1.2, st.pit - dy * 0.005)); } else { st.th -= dx * 0.008; st.ph = Math.max(0.08, Math.min(1.5, st.ph - dy * 0.006)); }
      place();
    });
    const pu = (e) => { pp.delete(e.pointerId); pd = 0; const v = [...pp.values()]; if (v.length) last = v[0]; };
    cvs.addEventListener('pointerup', pu); cvs.addEventListener('pointercancel', pu);
    cvs.addEventListener('wheel', (e) => { e.preventDefault(); if (o.ins) { const k = e.deltaY < 0 ? 0.3 : -0.3; st.ex += Math.sin(st.yaw) * k; st.ez -= Math.cos(st.yaw) * k; } else st.d = Math.max(1.5, Math.min(80, st.d * (e.deltaY < 0 ? 0.88 : 1.14))); place(); }, { passive: false });
    o.dispose = function () { ro.disconnect(); sc.traverse((x) => { if (x.geometry) x.geometry.dispose(); }); pq.dispose(); R.dispose(); try { R.forceContextLoss(); } catch (x) { /* */ } };
    r3 = o; o.reset(); rs(); ui();
  }
})();
