/* 📐 Uy chizmasi → 3D (2026-12-10). Leica DISTO Plan / magicplan usuli: avval barmoq bilan qo'lda chizasiz
   (devorlar, eshik, deraza, rigel/ustun), keyin ilova devorlarni birma-bir ko'rsatadi — oddiy metr bilan o'lchab
   yozasiz (uzunlik — xona ichidan burchakdan burchakkacha, qalinlik), chizma o'lchovlarga qarab o'zi to'g'rilanadi
   (yo'nalishlar saqlanadi, uzunliklar — eng kichik kvadratlar; devor qalinligi burchaklarda hisobga olinadi),
   xonalar yopiq konturlardan o'zi topiladi → 3D uy: devorlar (har birining o'z qalinligi), teshiklar, pol, shift,
   rigel/ustunlar; har devorga rasm (kamera/galereya → 4 burchak → to'g'rilanadi) — 3D da devorda haqiqiy rasm.
   Ma'lumot: o.mt.pl = [{id,n,H,T,P:[[x,y]] sm,E:[{a,b,L?,T?,sd?,ph?:{i,r,c},op:[{k:'d'|'w'|'o',x,w,h,s}]}],R:[{x,y,a,w,d,h,s}]}] */
(function () {
  const PL = {}; window.PLAN = PL;
  const e$ = (id) => document.getElementById(id);
  const OPN = { d: '🚪 Eshik', w: '🪟 Deraza', o: '⬜ Ochiq joy (arka)' };
  const ODEF = { d: { w: 90, h: 210, s: 0 }, w: { w: 150, h: 150, s: 85 }, o: { w: 100, h: 220, s: 0 } };
  let O = null, P = null, onEnd = null, md = 'chiz', cv = null, g = null, vw = { x: 0, y: 0, z: 0.35 }, hist = [], sel = null, mi = -1, r3 = null, warn = [];
  const pts = new Map(); let drag = null, pinch = null;
  const SN = 24; // ekranda yopishish masofasi (px)

  /* ---------- yordamchi ---------- */
  const len = (p, e) => { const A = p.P[e.a], B = p.P[e.b]; return Math.hypot(B[0] - A[0], B[1] - A[1]); };
  const tk = (p, e) => (e.T > 0 ? e.T : p.T);
  const fmt = (v) => String(Math.round(v));
  const m2 = (v) => v.toFixed(1).replace('.', ',') + ' m²';
  function make(n) { return { id: uid(), n: n, H: 270, T: 12, P: [], E: [], R: [], C: [], cc: [], cp: [] }; }
  function fix(p) { if (!Array.isArray(p.R)) p.R = []; if (!Array.isArray(p.C)) p.C = []; if (!Array.isArray(p.cc)) p.cc = []; if (!Array.isArray(p.cp)) p.cp = []; if (!Array.isArray(p.sk)) p.sk = []; if (!Array.isArray(p.pn)) p.pn = []; if (!Array.isArray(p.ar)) p.ar = []; p.E.forEach((e) => { if (e.ph) { e.pp = e.pp || []; if (e.ph.i) e.pp.push({ i: e.ph.i, c: e.ph.c, r: e.ph.r, a0: 0, a1: 0 }); delete e.ph; } }); if (!(p.T > 0)) p.T = 12; if (!(p.H > 0)) p.H = 270; return p; }
  function sum(p) {
    fix(p); const f = faces(p), a = f.reduce((s, x) => s + x.ai, 0), m = p.E.filter((e) => e.L > 0).length;
    return p.E.length + ' devor · ' + (f.length ? f.length + ' xona · ' + m2(a) : 'xona yopilmagan') + (p.E.length ? ' · o\'lchangan ' + m + '/' + p.E.length : '');
  }
  PL.sum = sum; PL.make = make; PL._t = { faces: (p) => faces(p), corr: (p, e) => corr(p, e, faces(p)), side: (p, e) => side(p, e, faces(p)), solve: (p) => solve(p), s2: (q) => { const r = cv.getBoundingClientRect(), s = S2(q); return [r.left + s[0], r.top + s[1]]; } };
  function snap() { hist.push(JSON.stringify(P)); if (hist.length > 60) hist.shift(); }
  function keep() { try { save(); } catch (x) { /* */ } }
  function tidy(p) { // ishlatilmagan nuqtalarni olib tashlash
    const used = new Set(); p.E.forEach((e) => { used.add(e.a); used.add(e.b); });
    const map = {}, NP = []; p.P.forEach((q, i) => { if (used.has(i)) { map[i] = NP.length; NP.push(q); } });
    p.P = NP; p.E.forEach((e) => { e.a = map[e.a]; e.b = map[e.b]; });
  }
  function pip(p, cyc, x, y) { let c = false; for (let i = 0, j = cyc.length - 1; i < cyc.length; j = i++) { const a = p.P[cyc[i]], b = p.P[cyc[j]]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }

  /* ---------- xonalar (yopiq konturlar) ---------- */
  function faces(p) {
    const n = p.P.length, adj = Array.from({ length: n }, () => []), em = {};
    p.E.forEach((e) => { if (e.a === e.b) return; em[Math.min(e.a, e.b) + ',' + Math.max(e.a, e.b)] = e; if (adj[e.a].indexOf(e.b) < 0) adj[e.a].push(e.b); if (adj[e.b].indexOf(e.a) < 0) adj[e.b].push(e.a); });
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
      // ichki maydon: devor qalinligining yarmi ayriladi (burchaklarda qaytariladi)
      let ai = A; const m = cyc.length;
      for (let i = 0; i < m; i++) {
        const e = em[Math.min(cyc[i], cyc[(i + 1) % m]) + ',' + Math.max(cyc[i], cyc[(i + 1) % m])], e0 = em[Math.min(cyc[(i - 1 + m) % m], cyc[i]) + ',' + Math.max(cyc[(i - 1 + m) % m], cyc[i])];
        if (!e) continue; ai -= len(p, e) * tk(p, e) / 2;
        if (e0 && e0 !== e) { const q0 = p.P[cyc[(i - 1 + m) % m]], q1 = p.P[cyc[i]], q2 = p.P[cyc[(i + 1) % m]], cr = (q1[0] - q0[0]) * (-(q2[1] - q1[1])) - (-(q1[1] - q0[1])) * (q2[0] - q1[0]);
          if (Math.abs(cr) > 1e-6) ai += (cr > 0 ? 1 : -1) * tk(p, e) * tk(p, e0) / 4; }
      }
      F.push({ pts: cyc, area: A / 10000, ai: Math.max(0, ai) / 10000, c: [cx / (6 * A), -cy / (6 * A)] });
    }
    return F;
  }
  // xona devorning qaysi tomonida (+1: n=(-uy,ux) tomoni). e.sd — qo'lda tanlangan
  function side(p, e, F) {
    if (e.sd) return e.sd;
    const A = p.P[e.a], B = p.P[e.b], l = len(p, e) || 1, ux = (B[0] - A[0]) / l, uy = (B[1] - A[1]) / l, mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, k = tk(p, e) / 2 + 8;
    for (const f of F) if (pip(p, f.pts, mx - uy * k, my + ux * k)) return 1;
    for (const f of F) if (pip(p, f.pts, mx + uy * k, my - ux * k)) return -1;
    return 1;
  }
  // o'q chizig'i uzunligi = ichki (o'lchangan) uzunlik + ca + cb (ichki burchakda qo'shni devor qalinligining yarmi qo'shiladi, tashqi burchakda ayriladi)
  function corr(p, e, F) {
    const A = p.P[e.a], B = p.P[e.b], l = len(p, e) || 1, sd = side(p, e, F), nx = -(B[1] - A[1]) / l * sd, ny = (B[0] - A[0]) / l * sd;
    return [e.a, e.b].map((v) => {
      let hi = null, hd = 0.3, lo = null, ld = -0.3;
      p.E.forEach((o) => { if (o === e) return; const w = o.a === v ? o.b : o.b === v ? o.a : -1; if (w < 0) return;
        const dx = p.P[w][0] - p.P[v][0], dy = p.P[w][1] - p.P[v][1], d = (dx * nx + dy * ny) / (Math.hypot(dx, dy) || 1);
        if (d > hd) { hd = d; hi = o; } if (d < ld) { ld = d; lo = o; } });
      return hi ? tk(p, hi) / 2 : lo ? -tk(p, lo) / 2 : 0;
    });
  }
  const faceLen = (p, e, F) => { const c = corr(p, e, F); return len(p, e) - c[0] - c[1]; };

  /* ---------- o'lchovlarga moslash ---------- */
  function solve(p) {
    const n = p.P.length; if (!n || !p.E.length) return [];
    const F = faces(p), C = p.E.map((e) => corr(p, e, F));
    // 2n noma'lum (x,y). Devor bo'yicha: o'lchangan — qattiq, o'lchanmagan — yumshoq; devorga tik yo'nalishda doim qattiq (yo'nalish saqlanadi)
    const N = 2 * n, M = Array.from({ length: N }, () => new Float64Array(N + 1)), eps = 1e-6;
    for (let i = 0; i < n; i++) { M[2 * i][2 * i] += eps; M[2 * i + 1][2 * i + 1] += eps; M[2 * i][N] += eps * p.P[i][0]; M[2 * i + 1][N] += eps * p.P[i][1]; }
    p.E.forEach((e, j) => {
      const A = p.P[e.a], B = p.P[e.b], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1; let ux = dx / l, uy = dy / l;
      if (Math.abs(ux) > 0.995) { ux = Math.sign(ux); uy = 0; } else if (Math.abs(uy) > 0.995) { uy = Math.sign(uy); ux = 0; }
      const L = e.L > 0 ? Math.max(0.5, e.L + C[j][0] + C[j][1]) : l, wl = e.L > 0 ? 1 : 0.01, wn = 1;
      const a = e.a, b = e.b; if (a === b) return;
      const K = [[wl * ux * ux + wn * uy * uy, (wl - wn) * ux * uy], [(wl - wn) * ux * uy, wl * uy * uy + wn * ux * ux]], R = [wl * L * ux, wl * L * uy];
      for (let r = 0; r < 2; r++) { for (let c = 0; c < 2; c++) { M[2 * a + r][2 * a + c] += K[r][c]; M[2 * b + r][2 * b + c] += K[r][c]; M[2 * a + r][2 * b + c] -= K[r][c]; M[2 * b + r][2 * a + c] -= K[r][c]; }
        M[2 * b + r][N] += R[r]; M[2 * a + r][N] -= R[r]; }
    });
    for (let c = 0; c < N; c++) { // Gauss
      let piv = c; for (let r = c + 1; r < N; r++) if (Math.abs(M[r][c]) > Math.abs(M[piv][c])) piv = r;
      const t = M[c]; M[c] = M[piv]; M[piv] = t; const d = M[c][c] || 1e-12;
      for (let r = 0; r < N; r++) { if (r === c) continue; const f = M[r][c] / d; if (!f) continue; for (let k = c; k <= N; k++) M[r][k] -= f * M[c][k]; }
    }
    const Xs = M.map((r, i) => r[N] / r[i]), X = p.P.map((q, i) => [Xs[2 * i], Xs[2 * i + 1]]);
    const old = p.P.map((q) => q.slice());
    const sx = p.P[0][0] - X[0][0], sy = p.P[0][1] - X[0][1];
    p.P = X.map((q) => [q[0] + sx, q[1] + sy]);
    resnapR(p, old);
    const F2 = faces(p), bad = []; p.E.forEach((e, i) => { if (e.L > 0) { const d = Math.abs(faceLen(p, e, F2) - e.L); if (d > 1.5) bad.push({ i, d }); } });
    return bad;
  }
  // rigellar devor bilan birga suriladi
  function nearWallW(p, Pts, x, y, lim) {
    let best = null, bd = lim;
    p.E.forEach((e, i) => { const A = Pts[e.a], B = Pts[e.b]; if (!A || !B) return; const dx = B[0] - A[0], dy = B[1] - A[1], l2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((x - A[0]) * dx + (y - A[1]) * dy) / l2)), d = Math.hypot(A[0] + dx * t - x, A[1] + dy * t - y);
      if (d < bd) { bd = d; best = { i, t, s: Math.sign((x - A[0]) * -dy + (y - A[1]) * dx) || 1, d }; } });
    return best;
  }
  function placeR(p, r, i, t, s) {
    const e = p.E[i], A = p.P[e.a], B = p.P[e.b], l = len(p, e) || 1, ux = (B[0] - A[0]) / l, uy = (B[1] - A[1]) / l, nx = -uy * s, ny = ux * s, off = tk(p, e) / 2 + r.d / 2;
    const tt = Math.max(Math.min(0.5, r.w / 2 / l), Math.min(1 - r.w / 2 / l, t)); // devordan chiqib ketmasin
    r.x = A[0] + (B[0] - A[0]) * tt + nx * off; r.y = A[1] + (B[1] - A[1]) * tt + ny * off; r.a = Math.atan2(uy, ux);
  }
  function setBeam(r) { const a = r.p[0], b = r.p[1]; r.x = (a[0] + b[0]) / 2; r.y = (a[1] + b[1]) / 2; r.a = Math.atan2(b[1] - a[1], b[0] - a[0]); r.w = Math.max(1, Math.hypot(b[0] - a[0], b[1] - a[1])); }
  function resnapR(p, old) {
    (p.R || []).forEach((r) => {
      if (r.t === 'b') { // to'sin uchlari devor bilan birga suriladi
        r.p = r.p.map((q) => { const w = nearWallW(p, old, q[0], q[1], 80); if (!w) return q; const e = p.E[w.i], A = p.P[e.a], B = p.P[e.b], l = len(p, e) || 1, nx = -(B[1] - A[1]) / l * w.s, ny = (B[0] - A[0]) / l * w.s; return [A[0] + (B[0] - A[0]) * w.t + nx * w.d, A[1] + (B[1] - A[1]) * w.t + ny * w.d]; });
        return setBeam(r);
      }
      const w = nearWallW(p, old, r.x, r.y, 200); if (w) placeR(p, r, w.i, w.t, w.s);
    });
  }

  /* ---------- oyna ---------- */
  function shell() {
    let d = e$('plv'); if (d) return d;
    d = document.createElement('div'); d.id = 'plv'; d.hidden = true; document.body.appendChild(d);
    const st = document.createElement('style');
    st.textContent = '#plv{position:fixed;inset:0;z-index:70;background:var(--bg);display:flex;flex-direction:column}#plv[hidden]{display:none}' +
      '#plv .plh{display:flex;align-items:center;gap:6px;padding:8px 100px 8px 10px;border-bottom:1px solid var(--line,#e2e8f0)}#plv .plh h2{flex:1;margin:0;font-size:16px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#plv .plh .b{padding:8px 11px}' +
      '#plv .plt{display:flex;gap:5px;flex-wrap:wrap;padding:6px 8px}#plv .plt button{flex:1 1 22%;padding:7px 3px;border-radius:11px;border:2px solid var(--line,#cbd5e1);background:var(--card);color:var(--text);font-size:12.5px;font-weight:700}#plv .plt button.on{border-color:var(--acc,#2563eb);background:var(--acc,#2563eb);color:#fff}' +
      '#plv .plc{position:relative;flex:1;min-height:200px;overflow:hidden;background:#f8fafc}#plv #plcv{position:absolute;inset:0;width:100%;height:100%;touch-action:none}#plv .pl3{position:absolute;inset:0;background:#dfe7f1}#plv .pl3 canvas{touch-action:none}' +
      '#plv .v3o{position:absolute;inset:0;pointer-events:none;font-family:system-ui,sans-serif}#plv .v3o[hidden]{display:none}#plv .v3o>*{pointer-events:auto}#plv.v3fs .plt,#plv.v3fs .plb{display:none}' +
      '#plv .v3lab{position:absolute;top:14px;left:50%;transform:translateX(-50%);text-align:center;color:#fff;text-shadow:0 0 8px rgba(34,211,238,.95),0 2px 4px rgba(0,0,0,.7);pointer-events:none!important;transition:opacity .6s;white-space:nowrap}#plv .v3lab small{display:block;font-size:10px;letter-spacing:2px;opacity:.85}#plv .v3lab b{font-size:22px;letter-spacing:1px}' +
      '#plv .v3bar{position:absolute;left:8px;top:8px;display:flex;flex-direction:column;gap:4px;background:rgba(255,255,255,.9);border-radius:22px;padding:5px;box-shadow:0 4px 14px rgba(0,0,0,.2)}#plv .v3bar button{width:40px;height:40px;border-radius:50%;border:0;background:transparent;font-size:19px;padding:0;color:#0f172a}#plv .v3bar button.on{background:#0f172a;color:#fff}' +
      '#plv .v3pop{position:absolute;left:62px;top:8px;background:rgba(255,255,255,.96);color:#0f172a;border-radius:16px;padding:8px;min-width:200px;max-height:86%;overflow:auto;box-shadow:0 6px 20px rgba(0,0,0,.25)}#plv .v3pop[hidden]{display:none}#plv .v3pop h4{margin:2px 4px 6px;font-size:13px;display:flex;justify-content:space-between;align-items:center;gap:8px}#plv .v3pop h4 button{border:0;background:#e5e7eb;border-radius:10px;font-size:11px;padding:4px 8px}' +
      '#plv .v3pop .it{display:flex;align-items:center;gap:8px;width:100%;border:0;background:#f1f5f9;color:#0f172a;border-radius:10px;padding:9px 10px;margin-top:4px;font-size:13px;text-align:left}#plv .v3pop .it.on{background:#0f172a;color:#fff}#plv .v3pop .it i{width:18px;height:8px;border-radius:4px;flex:none}' +
      '#plv .v3x{position:absolute;left:50%;top:50%;width:26px;height:26px;margin:-13px 0 0 -13px;pointer-events:none!important;border:2px solid #22d3ee;border-radius:50%;box-shadow:0 0 8px #22d3ee}#plv .v3x[hidden]{display:none}' +
      '#plv .v3inf{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);background:rgba(15,23,42,.82);color:#fff;font-size:12px;border-radius:12px;padding:5px 10px;white-space:nowrap;pointer-events:none!important;max-width:56%;overflow:hidden;text-overflow:ellipsis}#plv .v3inf:empty{display:none}' +
      '#plv .v3ok{position:absolute;bottom:44px;left:50%;transform:translateX(-50%);border:0;border-radius:14px;background:#f97316;color:#fff;font-weight:700;font-size:14px;padding:10px 16px;box-shadow:0 4px 12px rgba(0,0,0,.3)}#plv .v3ok[hidden]{display:none}' +
      '#plv .v3joy{position:absolute;right:16px;bottom:16px;width:104px;height:104px;border-radius:50%;background:rgba(255,255,255,.22);border:2px solid rgba(255,255,255,.7);touch-action:none;box-shadow:0 0 0 1px rgba(15,23,42,.15)}#plv .v3joy i{position:absolute;left:50%;top:50%;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;background:rgba(255,255,255,.92);box-shadow:0 2px 6px rgba(0,0,0,.35);pointer-events:none}' +
      '#plv .plb{max-height:42vh;overflow:auto;padding:8px 74px calc(10px + env(safe-area-inset-bottom)) 10px;border-top:1px solid var(--line,#e2e8f0);background:var(--card);font-size:14px}#plv .plb .hint{font-size:13px;opacity:.8}' +
      '#plv .plr{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:6px}#plv .plr label{font-size:13px;opacity:.85}#plv .plr input{width:84px;padding:9px;border-radius:10px;border:2px solid var(--line,#cbd5e1);background:var(--bg);color:var(--text);font-size:17px;font-weight:700}#plv .plr .b{padding:9px 12px}' +
      '#plv .plk button{flex:1 1 auto}#plv .plk button.on{border-color:var(--acc,#2563eb);background:var(--acc,#2563eb);color:#fff}#plv .plwarn{color:#dc2626;font-size:13px;margin-top:6px}#plv .plth{max-width:100%;max-height:120px;border-radius:8px;display:block;margin-top:6px}' +
      '#plph{position:absolute;inset:0;z-index:8;background:var(--bg);overflow:auto;padding:10px 10px 90px}#plph>.plr:first-child{padding-right:96px;min-height:44px}#plph[hidden]{display:none}#plph .plw{position:relative;margin-top:8px;user-select:none;-webkit-user-select:none;touch-action:none;background:#0f172a;border-radius:10px;overflow:hidden}#plph .plw img{display:block;width:100%;pointer-events:none}#plph svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}' +
      '#plph .plk2{position:absolute;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;background:#2563eb;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.5);color:#fff;font:700 13px system-ui;display:flex;align-items:center;justify-content:center;touch-action:none}';
    document.head.appendChild(st);
    d.innerHTML = '<div class="plh"><button class="b" data-p="back">←</button><h2 id="pln" data-p="ren"></h2><button class="b" data-p="undo" title="Orqaga qaytarish">↶</button><button class="b" data-p="fit" title="Hammasini ko\'rsatish">⤢</button><button class="b d" data-p="del">🗑</button></div>' +
      '<div class="plt" id="plt"></div><div class="plc" id="plc"><canvas id="plcv"></canvas><div class="pl3" id="pl3" hidden></div></div><div class="plb" id="plb"></div><div id="plph" hidden></div>';
    cv = e$('plcv'); g = cv.getContext('2d');
    d.addEventListener('click', onClick); d.addEventListener('change', onChange);
    d.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.target.id === 'plL' || e.target.id === 'plT2')) { e.preventDefault(); applyL(); } });
    cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', (e) => { e.preventDefault(); zoomAt(e.offsetX, e.offsetY, e.deltaY < 0 ? 1.15 : 1 / 1.15); }, { passive: false });
    new ResizeObserver(() => { if (!d.hidden) { size(); paint(); } }).observe(e$('plc'));
    return d;
  }
  PL.open = function (o, i, cb, m0) {
    O = o; o.mt = o.mt || {}; if (!Array.isArray(o.mt.pl)) o.mt.pl = [];
    if (i == null || i < 0 || !o.mt.pl[i]) { o.mt.pl.push(make((o.mt.pl.length + 1) + '-chizma')); i = o.mt.pl.length - 1; keep(); }
    P = fix(o.mt.pl[i]); onEnd = cb; hist = []; sel = null; mi = -1; warn = []; md = P.E.length ? 'tanla' : 'chiz';
    const d = shell(); d.hidden = false; e$('plph').hidden = true; document.documentElement.style.overflow = 'hidden';
    size(); fit(); ui();
    if (m0 === 'skan') { setMd('skan'); pnRec(); } // montajdagi «🎥 3D skan» — kamera darhol ochiladi
  };
  PL.close = function () {
    const d = e$('plv'); if (!d || d.hidden) return false;
    if (!e$('plph').hidden) { if (CE && CE.cur && CE.cur.p.length >= 2) { snap(); cAdd('cb', CE.cur); keep(); } CE = null; e$('plph').hidden = true; ui(); paint(); return true; }
    if (window.SKAN && SKAN.close()) return true;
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
  function focusE(i) { // kichik devor (masalan 5 sm) ko'rinsin — yaqinlashtiriladi
    const e = P.E[i]; if (!e) return; const A = P.P[e.a], B = P.P[e.b], l = len(P, e);
    if (l * vw.z < 50) { vw.x = (A[0] + B[0]) / 2; vw.y = (A[1] + B[1]) / 2; vw.z = Math.max(0.05, Math.min(6, 110 / Math.max(5, l))); }
    else { const a = S2(A), b = S2(B); if (Math.min(a[0], b[0]) < 0 || Math.max(a[0], b[0]) > CW || Math.min(a[1], b[1]) < 0 || Math.max(a[1], b[1]) > CH) fit(); }
  }
  function zoomAt(x, y, k) { const w = W2(x, y); vw.z = Math.max(0.04, Math.min(6, vw.z * k)); const w2 = W2(x, y); vw.x += w[0] - w2[0]; vw.y += w[1] - w2[1]; paint(); }
  function oPos(e, o) { const A = P.P[e.a], B = P.P[e.b], l = len(P, e) || 1; return [A[0] + (B[0] - A[0]) * o.x / l, A[1] + (B[1] - A[1]) * o.x / l]; }
  function rCorners(r) { const c = Math.cos(r.a), s = Math.sin(r.a), hw = r.w / 2, hd = r.d / 2; return [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]].map((q) => [r.x + q[0] * c - q[1] * s, r.y + q[0] * s + q[1] * c]); }
  function paint() {
    if (!g || !P) return; g.clearRect(0, 0, CW, CH);
    const step = vw.z > 1.5 ? 10 : vw.z > 0.6 ? 50 : 100; // to'r: 1 m (yaqinda 50 / 10 sm)
    const w0 = W2(0, 0), w1 = W2(CW, CH); g.lineWidth = 1;
    for (let x = Math.floor(w0[0] / step) * step; x <= w1[0]; x += step) { const s = S2([x, 0])[0]; g.strokeStyle = x % 100 ? '#eef2f7' : '#e2e8f0'; g.beginPath(); g.moveTo(s, 0); g.lineTo(s, CH); g.stroke(); }
    for (let y = Math.floor(w0[1] / step) * step; y <= w1[1]; y += step) { const s = S2([0, y])[1]; g.strokeStyle = y % 100 ? '#eef2f7' : '#e2e8f0'; g.beginPath(); g.moveTo(0, s); g.lineTo(CW, s); g.stroke(); }
    const F = faces(P);
    F.forEach((f, i) => { g.beginPath(); f.pts.forEach((k, j) => { const s = S2(P.P[k]); j ? g.lineTo(s[0], s[1]) : g.moveTo(s[0], s[1]); }); g.closePath(); g.fillStyle = 'hsla(' + (30 + i * 47) % 360 + ',70%,85%,.45)'; g.fill(); });
    P.E.forEach((e, i) => {
      const a = S2(P.P[e.a]), b = S2(P.P[e.b]), on = (sel && sel.t === 'e' && sel.i === i) || (md === 'olcha' && mi === i), tw = Math.max(3, tk(P, e) * vw.z);
      g.lineCap = 'square'; g.strokeStyle = on ? '#f97316' : ((e.pp || []).length ? '#1e3a5f' : '#334155'); g.lineWidth = tw + (on ? 3 : 0); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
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
    (P.R || []).forEach((r, i) => { const c = rCorners(r).map(S2); g.beginPath(); c.forEach((q, j) => (j ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.fillStyle = r.t === 'b' ? 'rgba(120,113,108,.28)' : r.s > 0 ? 'rgba(120,113,108,.45)' : '#78716c'; g.fill(); g.lineWidth = sel && sel.t === 'r' && sel.i === i ? 3 : 1.5; g.strokeStyle = sel && sel.t === 'r' && sel.i === i ? '#f97316' : '#44403c'; if (r.t === 'b') g.setLineDash([6, 4]); g.stroke(); g.setLineDash([]);
      if (r.t === 'b' && r.w * vw.z > 40) { const q = S2([r.x, r.y]); g.fillStyle = '#44403c'; g.font = '700 11px system-ui'; g.textAlign = 'center'; g.fillText('to\'sin ↓' + fmt(r.h), q[0], q[1]); } });
    // uzunliklar
    g.font = '700 12px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle';
    P.E.forEach((e, i) => {
      const a = S2(P.P[e.a]), b = S2(P.P[e.b]), l = Math.hypot(b[0] - a[0], b[1] - a[1]), cur = md === 'olcha' && mi === i; if (l < 26 && !cur) return;
      const sd = side(P, e, F), tw = Math.max(3, tk(P, e) * vw.z), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, nx = -(b[1] - a[1]) / (l || 1) * sd, ny = (b[0] - a[0]) / (l || 1) * sd, ox = mx + nx * (tw / 2 + 11), oy = my + ny * (tw / 2 + 11);
      const t = (md === 'olcha' ? (i + 1) + ') ' : '') + (e.L > 0 ? fmt(e.L) : '~' + fmt(faceLen(P, e, F))) + ((e.pp || []).length ? ' 📷' + (e.pp.length > 1 ? e.pp.length : '') : '');
      const w = g.measureText(t).width + 8; g.fillStyle = cur ? '#f97316' : e.L > 0 ? '#16a34a' : 'rgba(100,116,139,.9)'; g.beginPath(); g.roundRect ? g.roundRect(ox - w / 2, oy - 9, w, 18, 6) : g.rect(ox - w / 2, oy - 9, w, 18); g.fill();
      g.fillStyle = '#fff'; g.fillText(t, ox, oy);
    });
    F.forEach((f, i) => { const s = S2(f.c); g.fillStyle = '#0f172a'; g.font = '800 13px system-ui'; g.fillText((i + 1) + '-xona', s[0], s[1] - 8); g.font = '600 12px system-ui'; g.fillText(m2(f.ai) + (P.C.some((c) => pip(P, f.pts, (c.x0 + c.x1) / 2, (c.y0 + c.y1) / 2)) ? ' 📷' : ''), s[0], s[1] + 8); });
    P.P.forEach((q, i) => { const s = S2(q); g.fillStyle = sel && sel.t === 'p' && sel.i === i ? '#f97316' : '#fff'; g.strokeStyle = '#334155'; g.lineWidth = 2; g.beginPath(); g.arc(s[0], s[1], 4.5, 0, 7); g.fill(); g.stroke(); });
    if (drag && drag.k === 'beam' && drag.b) { const a = S2(drag.a.q), b = S2(drag.b.q); g.strokeStyle = '#78716c'; g.lineWidth = Math.max(4, 30 * vw.z); g.setLineDash([8, 5]); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.setLineDash([]); }
    if (drag && drag.k === 'line' && drag.b) {
      const a = S2(drag.a.q), b = S2(drag.b.q); g.strokeStyle = '#2563eb'; g.lineWidth = Math.max(3, P.T * vw.z); g.lineCap = 'round'; g.globalAlpha = .7; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.globalAlpha = 1;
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
  function nearR(sx, sy) { let best = null, bd = 24; (P.R || []).forEach((r, i) => { const s = S2([r.x, r.y]), d = Math.hypot(s[0] - sx, s[1] - sy) - Math.max(r.w, r.d) * vw.z / 2; if (d < bd) { bd = d; best = { t: 'r', i }; } }); return best; }
  function snapStart(sx, sy) {
    const i = nearP(sx, sy); if (i >= 0) return { i, q: P.P[i].slice() };
    const e = nearE(sx, sy, 16); if (e && e.t > 0.02 && e.t < 0.98) { const E = P.E[e.i], A = P.P[E.a], B = P.P[E.b]; return { e: e.i, t: e.t, q: [A[0] + (B[0] - A[0]) * e.t, A[1] + (B[1] - A[1]) * e.t] }; }
    const w = W2(sx, sy), r = vw.z > 1.5 ? 1 : 5; return { q: [Math.round(w[0] / r) * r, Math.round(w[1] / r) * r] };
  }
  function snapEnd(a, sx, sy) {
    const i = nearP(sx, sy, a.i); if (i >= 0) return { i, q: P.P[i].slice() };
    const w = W2(sx, sy); let dx = w[0] - a.q[0], dy = w[1] - a.q[1], L = Math.hypot(dx, dy), an = Math.atan2(dy, dx);
    const D = Math.PI / 180; let ax = null;
    const k90 = Math.round(an / (90 * D)) * 90 * D, k45 = Math.round(an / (45 * D)) * 45 * D;
    if (Math.abs(an - k90) < 10 * D) { an = k90; ax = Math.abs(Math.cos(an)) > 0.5 ? 'h' : 'v'; } else if (Math.abs(an - k45) < 7 * D) an = k45;
    const r = vw.z > 1.5 ? 1 : 5; L = Math.max(r, Math.round(L / r) * r); let q = [a.q[0] + Math.cos(an) * L, a.q[1] + Math.sin(an) * L];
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
    if (e.T > 0) e2.T = e.T; if (e.sd) e2.sd = e.sd;
    if (e.L > 0) { e2.L = Math.round(e.L * (1 - t)); e.L = Math.round(e.L * t); }
    if (e.pp) delete e.pp; // devor bo'lindi — rasmni qayta olish kerak
    e.b = n; e.op = ops.filter((o) => o.x <= x); P.E.splice(ei + 1, 0, e2); return n;
  }
  function ptOf(s) { if (s.i != null) return s.i; if (s.e != null) return splitE(s.e, s.t, s.q); P.P.push(s.q); return P.P.length - 1; }
  function addWall(A, B) {
    if (Math.hypot(B.q[0] - A.q[0], B.q[1] - A.q[1]) < 1) return;
    snap(); const a = ptOf(A);
    if (B.e != null && A.e != null) { if (B.e === A.e) { B.e = null; P.P.push(B.q); B.i = P.P.length - 1; } else if (B.e > A.e) B.e++; } // A bo'linganda indeks suriladi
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
    if (md === 'tanla' || md === 'r') { const r = nearR(p[0], p[1]); if (r) { drag = { k: 'rg', i: r.i, s: p, m: 0, w0: W2(p[0], p[1]), o: JSON.parse(JSON.stringify(P.R[r.i])) }; return; } }
    if (md === 'r') { drag = { k: 'beam', a: snapStart(p[0], p[1]), s: p, m: 0 }; return; }
    if (md === 'tanla') { const i = nearP(p[0], p[1]); if (i >= 0) { drag = { k: 'pt', i, s: p, m: 0 }; return; } }
    drag = { k: 'pan', s: p, v: Object.assign({}, vw), m: 0 };
  }
  function move(e) {
    if (!pts.has(e.pointerId)) return; const p = rel(e); pts.set(e.pointerId, p);
    if (pinch && pts.size === 2) { const a = [...pts.values()], d = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]), m = [(a[0][0] + a[1][0]) / 2, (a[0][1] + a[1][1]) / 2];
      vw = Object.assign({}, pinch.v); const w = W2(pinch.m[0], pinch.m[1]); vw.z = Math.max(0.04, Math.min(6, pinch.v.z * d / pinch.d)); const w2 = W2(m[0], m[1]); vw.x += w[0] - w2[0]; vw.y += w[1] - w2[1]; return paint(); }
    if (!drag) return; const dm = Math.hypot(p[0] - drag.s[0], p[1] - drag.s[1]); if (dm > 6) drag.m = 1;
    if (drag.k === 'line') { drag.b = snapEnd(drag.a, p[0], p[1]); return paint(); }
    if (drag.k === 'pt' && drag.m) { if (!drag.u) { snap(); drag.u = 1; } const w = W2(p[0], p[1]), j = nearP(p[0], p[1], drag.i); P.P[drag.i] = j >= 0 ? P.P[j].slice() : [Math.round(w[0] / 5) * 5, Math.round(w[1] / 5) * 5]; drag.j = j; return paint(); }
    if (drag.k === 'rg' && drag.m) { if (!drag.u) { snap(); drag.u = 1; } const w = W2(p[0], p[1]), r = P.R[drag.i];
      if (r.t === 'b') { const dx = w[0] - drag.w0[0], dy = w[1] - drag.w0[1]; r.p = drag.o.p.map((q) => [q[0] + dx, q[1] + dy]); setBeam(r); return paint(); }
      const n = nearWallW(P, P.P, w[0], w[1], 60 / vw.z); if (n) placeR(P, r, n.i, n.t, n.s); else { r.x = w[0]; r.y = w[1]; } return paint(); }
    if (drag.k === 'beam') { if (drag.m) drag.b = snapEnd(drag.a, p[0], p[1]); return paint(); }
    if (drag.k === 'pan' && drag.m) { vw.x = drag.v.x - (p[0] - drag.s[0]) / vw.z; vw.y = drag.v.y - (p[1] - drag.s[1]) / vw.z; paint(); }
  }
  function up(e) {
    const p = pts.get(e.pointerId) || rel(e); pts.delete(e.pointerId);
    if (pinch) { if (pts.size < 2) pinch = null; drag = null; return; }
    const d = drag; drag = null; if (!d) return;
    if (d.k === 'line') { if (d.b && Math.hypot(p[0] - d.s[0], p[1] - d.s[1]) > 10) { addWall(d.a, d.b); ui(); } return paint(); }
    if (d.k === 'pt') { if (d.m) { if (d.j >= 0) merge(d.i, d.j); keep(); sel = null; ui(); return paint(); } sel = { t: 'p', i: d.i }; ui(); return paint(); }
    if (d.k === 'rg') { if (d.m) keep(); sel = { t: 'r', i: d.i }; ui(); return paint(); }
    if (d.k === 'beam' && d.m && d.b && Math.hypot(d.b.q[0] - d.a.q[0], d.b.q[1] - d.a.q[1]) >= 10) { snap(); const r = { t: 'b', p: [d.a.q.slice(), d.b.q.slice()], d: 30, h: 30, s: 0 }; setBeam(r); P.R.push(r); keep(); sel = { t: 'r', i: P.R.length - 1 }; ui(); return paint(); }
    if (d.m) return; tap(p[0], p[1]);
  }
  function merge(i, j) { P.E.forEach((e) => { if (e.a === i) e.a = j; if (e.b === i) e.b = j; }); P.E = P.E.filter((e) => e.a !== e.b); tidy(P); }
  function tap(x, y) {
    const o = nearO(x, y);
    if (md === 'olcha') { const w = nearE(x, y, 24); if (w) { mi = w.i; ui(); paint(); } return; }
    if (md === 'kab') { const w = nearE(x, y, 24); if (w) return cEd({ t: 'e', i: w.i }); const q = W2(x, y); if (faceAt(q)) return cEd({ t: 'f', q }); return toast('Devorni yoki xona o\'rtasini (shift) bosing'); }
    if (md === 'foto') { const w = nearE(x, y, 24); if (w) sel = { t: 'e', i: w.i }; else { const q = W2(x, y); sel = faceAt(q) ? { t: 'f', q } : null; } ui(); return paint(); }
    if (md === 'r') {
      if (nearR(x, y)) { sel = nearR(x, y); ui(); return paint(); }
      const w = W2(x, y), n = nearWallW(P, P.P, w[0], w[1], 80 / vw.z); snap();
      const r = { x: w[0], y: w[1], a: 0, w: 30, d: 10, h: P.H, s: 0 }; if (n) placeR(P, r, n.i, n.t, n.s);
      P.R.push(r); keep(); sel = { t: 'r', i: P.R.length - 1 }; ui(); return paint();
    }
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
  const TABS = [['chiz', '✏️ Chizish'], ['tanla', '✋ Tanlash'], ['d', '🚪 Eshik'], ['w', '🪟 Deraza'], ['r', '🧱 Rigel'], ['olcha', '📏 O\'lchash'], ['foto', '📷 Rasm'], ['kab', '〰 Kabel'], ['3d', '🧊 3D'], ['skan', '📡 Skan'], ['his', '📋 Hisobot']];
  function setMd(m) { if (md === '3d' && m !== '3d') stop3(); md = m; sel = null; if (m === 'his') setTimeout(report, 0); if (m === 'skan') skLib().then(() => { if (md === 'skan') ui(); }).catch(() => {}); if (m === 'olcha') { mi = nextM(-1); if (mi >= 0) focusE(mi); } ui(); if (m === '3d') start3(); else paint(); }
  function nextM(from) { const n = P.E.length; for (let k = 1; k <= n; k++) { const i = (from + k + n) % n; if (!(P.E[i].L > 0)) return i; } return n ? -2 : -1; }
  const NUM = (id, v, ph) => '<input id="' + id + '" type="number" inputmode="decimal" step="any" value="' + (v == null ? '' : v) + '"' + (ph ? ' placeholder="' + ph + '"' : '') + '>';
  function wallFields(e) {
    return '<div class="plr"><label>Uzunligi (ichidan, sm):</label>' + NUM('plL', e.L > 0 ? e.L : '', '~' + fmt(faceLen(P, e, faces(P)))) + '<label>Qalinligi (sm):</label>' + NUM('plT2', e.T > 0 ? e.T : '', String(P.T)) + '</div>';
  }
  // rasm olinadigan yuza: devor (U — ichidan qaraganda chapdan, sm; y — poldan) yoki xona shifti (rejadagi x,y)
  function faceAt(q) { const F = faces(P); for (let k = 0; k < F.length; k++) if (pip(P, F[k].pts, q[0], q[1])) return { f: F[k], k }; return null; }
  function surf(ref) {
    const F = faces(P);
    if (ref.t === 'e') { const e = P.E[ref.i]; if (!e) return null; e.pp = e.pp || []; const W = faceLen(P, e, F); return { t: 'e', e, W, H: P.H, L: W, parts: e.pp, name: (ref.i + 1) + '-devor', ax: 'U' }; }
    const fa = faceAt(ref.q); if (!fa) return null;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; fa.f.pts.forEach((k) => { const q = P.P[k]; x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); });
    const t = P.T / 2; x0 += t; y0 += t; x1 -= t; y1 -= t; const ax = x1 - x0 >= y1 - y0 ? 'x' : 'y';
    return { t: 'f', f: fa.f, k: fa.k, x0, y0, x1, y1, ax, L: ax === 'x' ? x1 - x0 : y1 - y0, parts: P.C.filter((c) => pip(P, fa.f.pts, (c.x0 + c.x1) / 2, (c.y0 + c.y1) / 2)), name: (fa.k + 1) + '-xona shifti' };
  }
  const rng = (S, c) => (S.t === 'e' ? [c.a0 || 0, c.a1 > 0 ? c.a1 : S.W] : S.ax === 'x' ? [c.x0 - S.x0, c.x1 - S.x0] : [c.y0 - S.y0, c.y1 - S.y0]);
  function photoBlock(ref) {
    const S = surf(ref); if (!S) return '';
    const next = S.parts.reduce((m, c) => Math.max(m, rng(S, c)[1]), 0), a0 = next >= S.L - 5 ? 0 : Math.round(next);
    return '<div class="plr" style="margin-top:8px"><b>📷 ' + S.name + '</b>' + (S.t === 'e' ? '<span class="hint">· ' + fmt(S.W) + '×' + P.H + ' sm</span>' : '<span class="hint">· ' + fmt(S.x1 - S.x0) + '×' + fmt(S.y1 - S.y0) + ' sm</span>') + '</div>' +
      (S.parts.length ? S.parts.map((c, j) => { const r = rng(S, c); return '<div class="plr">' + (c.r ? '<img class="plth" style="max-height:56px;margin:0" data-pimg="' + c.r + '" alt="">' : '⚠️') + '<span>' + (j + 1) + '-qism: ' + fmt(r[0]) + '–' + fmt(r[1]) + ' sm</span>' + B('pcor', '📐', '', ' data-j="' + j + '"') + B('pdelp', '🗑', 'd', ' data-j="' + j + '"') + '</div>'; }).join('') :
        '<div class="hint">' + (S.t === 'e' ? 'Devorni xona ichidan rasmga oling: shift va pol chizig\'i ko\'rinsin.' : 'Shiftni pastdan, to\'g\'ri tepaga qaratib rasmga oling.') + ' Keyin rasmda 4 burchakni belgilaysiz — rasm to\'g\'rilanib 3D ga yopishtiriladi.</div>') +
      '<div class="plr"><label>Yangi rasm: chetidan</label>' + NUM('pa0', a0) + '<label>gacha</label>' + NUM('pa1', Math.round(S.L)) + '<label>sm</label></div>' +
      '<div class="hint">' + fmt(S.L) + ' sm bitta rasmga sig\'masa (masalan 6 m), 2–3 bo\'lib oling: chegarada devorga/shiftga qalam yoki skotch bilan belgi qo\'ying, «chetidan … gacha» ni yozib rasmga oling, keyin keyingi qism.' + (S.t === 'f' ? ' «Chetidan» — chizmadagi ' + (S.ax === 'x' ? 'chap' : 'yuqori') + ' devordan.' : '') + '</div>' +
      '<div class="plr">' + B('cam', '📷 Kamera', 'p') + B('gal', '🖼 Galereya') + (S.t === 'e' && S.parts.length ? B('pside', '↔ Boshqa tomoni') : '') + '</div>';
  }
  function ui() {
    if (!P) return;
    e$('pln').textContent = '📐 ' + P.n;
    e$('plt').innerHTML = TABS.map((t) => '<button data-p="md" data-v="' + t[0] + '" class="' + (md === t[0] ? 'on' : '') + '">' + t[1] + '</button>').join('');
    e$('pl3').hidden = md !== '3d'; cv.style.visibility = md === '3d' ? 'hidden' : '';
    let h = '';
    if (md === 'chiz') h = '<div class="plr">' + B('arop', '📱 AR: devorga qaratib o\'lchash', 'p') + B('arin', '📥 AR natijasini qo\'yish') + '</div><div class="hint">✏️ Barmoqni bosib, surib, qo\'yib yuboring — bitta devor. Keyingi devorni oldingisining uchidan boshlang: burchaklar o\'zi ulanadi, to\'g\'ri burchak (90°) o\'zi tekislanadi. Ichki devor mavjud devorning o\'rtasidan ham boshlanadi. Kichik do\'nglik/chuqurcha (masalan 5 sm) — kattaroq chizavering, «📏 O\'lchash» da aniq yozasiz, yoki yaqinlashtirib (ikki barmoq) chizing — yaqinda 1 sm aniqlik. Ikki barmoq — surish va kattalashtirish.</div>';
    else if (md === 'tanla') {
      if (sel && sel.t === 'e') { const e = P.E[sel.i]; h = '<b>' + (sel.i + 1) + '-devor</b>' + wallFields(e) + '<div class="plr">' + B('lok', '✓ Saqlash', 'p') + B('addd', '🚪 Eshik') + B('addw', '🪟 Deraza') + B('edel', '🗑 Devorni o\'chirish', 'd') + '</div>' + photoBlock(sel); }
      else if (sel && sel.t === 'o') h = opPanel();
      else if (sel && sel.t === 'r') h = rPanel();
      else if (sel && sel.t === 'p') h = '<b>Burchak nuqtasi</b><div class="hint">Nuqtani surib joyini o\'zgartirasiz. Boshqa nuqta ustiga olib borsangiz — ikkalasi qo\'shiladi.</div><div class="plr">' + B('pdel', '🗑 Nuqta va unga ulangan devorlarni o\'chirish', 'd') + '</div>';
      else h = '<div class="hint">✋ Devorni bosing — uzunligi, qalinligi, rasmi, eshik/deraza. Burchak nuqtasini yoki rigelni surib joyini o\'zgartirasiz. Bo\'sh joyni surib chizmani siljitasiz.</div>' + (P.E.length ? '<div class="hint" style="margin-top:6px">' + sum(P) + '</div>' : '');
    } else if (md === 'd' || md === 'w') h = sel && sel.t === 'o' ? opPanel() : '<div class="hint">' + (md === 'd' ? '🚪 Eshik' : '🪟 Deraza') + ' qo\'yiladigan joyda devorni bosing. Keyin eni, bo\'yi' + (md === 'w' ? ', poldan balandligi' : '') + 'ni yozasiz.</div>';
    else if (md === 'r') h = sel && sel.t === 'r' ? rPanel() : '<div class="hint">🧱 <b>Ustun / devordagi rigel</b> (masalan burchakda 5 sm chiqib turgan joy) — o\'sha joyda devor yonini bosing: devorga yopishadi, keyin eni, devordan chiqishi, bo\'yi, poldan balandligini yozasiz.<br>➖ <b>Shiftdan o\'tgan to\'sin (rigel)</b> — barmoq bilan bir devordan ikkinchisigacha chizing, keyin eni va shiftdan qancha pastga tushganini yozasiz.</div>';
    else if (md === 'olcha') h = mPanel();
    else if (md === 'foto') h = sel && (sel.t === 'e' || sel.t === 'f') ? photoBlock(sel) : '<div class="hint">📷 <b>Devor</b> rasmi — devorni bosing. <b>Shift (patalok)</b> rasmi — xonaning o\'rtasini bosing. ' + P.E.filter((e) => (e.pp || []).length).length + '/' + P.E.length + ' devorda, ' + faces(P).filter((f) => P.C.some((c) => pip(P, f.pts, (c.x0 + c.x1) / 2, (c.y0 + c.y1) / 2))).length + '/' + faces(P).length + ' shiftda rasm bor.</div>';
    else if (md === 'kab') h = kabPanel();
    else if (md === 'skan') h = skPanel();
    else if (md === 'his') h = '<div class="plr">' + B('hopen', '📋 Hisobotni ochish', 'p') + '</div><div class="hint">Har xona: maydoni, devorlari o\'lchamlari, eshik/derazalar, rasmlar, kabellar uzunligi.</div>';
    else if (md === '3d') h = '<div class="plr">' + B('ceil', (r3 && r3.ceil ? '⬛ Shiftni yashirish' : '⬜ Shiftni ko\'rsatish')) + B('ins', (r3 && r3.ins ? '🦅 Tepadan ko\'rish' : '🚶 Ichiga kirish · kabel chizish'), r3 && r3.ins ? '' : 'p') + '</div>' +
      ((P.pn || []).length ? '<div class="plr">' + B('pnv', r3 && r3.v === 3 ? '🏠 Oddiy ko\'rinish' : '🎥 Haqiqiy rasm (video skan)', r3 && r3.v === 3 ? '' : 'p') + '</div>' + P.pn.map((q, i) => '<div class="plr"><label>🎥' + (P.pn.length > 1 ? (i + 1) : '') + ' ↻ Burish:</label><input type="range" min="0" max="359" value="' + (q.a || 0) + '" data-pn="a" data-i="' + i + '" style="flex:1;width:auto"><label>Kamera balandligi:</label><input type="range" min="80" max="200" value="' + (q.h || 150) + '" data-pn="h" data-i="' + i + '" style="flex:1;width:auto"></div>').join('') + '<div class="hint">Rasm devorga to\'g\'ri tushmasa — «↻ Burish» ni surib eshik/derazani o\'z joyiga keltiring.</div>' : '') +
      '<div class="plr"><label>Shift balandligi (sm):</label>' + NUM('plH', P.H) + '<label>Devor qalinligi, umumiy (sm):</label>' + NUM('plT', P.T) + '</div>' +
      '<div class="hint" style="margin-top:6px">' + (r3 && r3.ins ? '🚶 O\'ngdagi doira — yurish (kompyuterda W A S D), ekranni surish — qarash. Chapdagi panel: 👁 ko\'rish rejimi (oddiy / qora suvoq / golografik), 〰 kabel turini tanlab devor yoki shiftni bosing — nuqtalar ulanib boradi (burchakdan keyingi devorga o\'zi o\'tadi), 🔌 rozetka/viklyuchatel/chiroq, ↶ bekor qilish, ⤢ butun ekran. ' : 'Bir barmoq — aylantirish, ikki barmoq — yaqinlashtirish/uzoqlashtirish. ') + (faces(P).length ? sum(P) : '⚠️ Xona yopilmagan — pol va shift chiqishi uchun devorlar bir-biriga ulanib yopiq bo\'lsin.') + '</div>';
    e$('plb').innerHTML = h;
    e$('plb').querySelectorAll('[data-pn]').forEach((x) => { x.oninput = () => { const q = P.pn[+x.dataset.i]; if (!q) return; q[x.dataset.pn] = +x.value; if (r3 && r3.pnU) r3.pnU(); }; x.onchange = () => keep(); });
    e$('plb').querySelectorAll('[data-pimg]').forEach(async (im) => { try { im.src = await MT.img(im.dataset.pimg); } catch (x) { /* */ } });
    if (md === 'olcha' && mi >= 0) setTimeout(() => { const i = e$('plL'); if (i) i.focus(); }, 60);
  }
  function opPanel() {
    const e = P.E[sel.i], o = e && (e.op || [])[sel.j]; if (!o) { sel = null; return ''; }
    return '<div class="plr plk">' + Object.keys(OPN).map((k) => B('ok', OPN[k], o.k === k ? 'on' : '', ' data-v="' + k + '"')).join('') + '</div>' +
      '<div class="plr"><label>Eni:</label>' + NUM('ow', o.w) + '<label>Bo\'yi:</label>' + NUM('oh', o.h) + '</div>' +
      '<div class="plr">' + (o.k === 'w' ? '<label>Poldan:</label>' + NUM('os', o.s) : '') + '<label>Devor chetidan:</label>' + NUM('ox', Math.round(o.x - o.w / 2)) + B('odel', '🗑', 'd') + '</div><div class="hint">Hammasi sm da. «Devor chetidan» — devor boshidan ' + (o.k === 'w' ? 'deraza' : 'eshik') + 'gacha.</div>';
  }
  function rPanel() {
    const r = P.R[sel.i]; if (!r) { sel = null; return ''; }
    if (r.t === 'b') return '<b>➖ Shiftdagi to\'sin (rigel)</b><div class="plr"><label>Uzunligi:</label>' + NUM('rw', Math.round(r.w)) + '<label>Eni:</label>' + NUM('rd', r.d) + '</div><div class="plr"><label>Shiftdan pastga tushishi:</label>' + NUM('rh', r.h) + B('rdel', '🗑', 'd') + '</div><div class="hint">Hammasi sm da. Joyini o\'zgartirish — to\'sinni barmoq bilan suring.</div>';
    return '<b>🧱 Rigel / ustun</b><div class="plr plk">' + B('rpre', 'Ustun (poldan shiftgacha)', r.s === 0 && r.h >= P.H ? 'on' : '', ' data-v="u"') + B('rpre', 'Shiftdagi to\'sin', r.s > 0 ? 'on' : '', ' data-v="t"') + '</div>' +
      '<div class="plr"><label>Eni:</label>' + NUM('rw', r.w) + '<label>Devordan chiqishi:</label>' + NUM('rd', r.d) + '</div>' +
      '<div class="plr"><label>Bo\'yi:</label>' + NUM('rh', r.h) + '<label>Poldan:</label>' + NUM('rs', r.s) + B('rdel', '🗑', 'd') + '</div><div class="hint">Hammasi sm da. Joyini o\'zgartirish — rigelni barmoq bilan suring.</div>';
  }
  function mPanel() {
    if (!P.E.length) return '<div class="hint">Avval «✏️ Chizish» da devorlarni chizing.</div>';
    const n = P.E.length, m = P.E.filter((e) => e.L > 0).length, W = warn.length ? '<div class="plwarn">⚠️ ' + warn.map((w) => (w.i + 1) + '-devor: chizmaga ' + Math.round(w.d) + ' sm sig\'madi').join('; ') + '. Burchaklar 90° emasdir yoki o\'lchov xato — tekshiring.</div>' : '';
    if (mi === -2 || mi < 0) return '<b>✅ Hamma devor o\'lchandi (' + m + '/' + n + ')</b>' + W + '<div class="plr"><label>Shift balandligi (poldan shiftgacha, sm):</label>' + NUM('plH', P.H) + '</div><div class="plr">' + B('md3', '🧊 3D uyni ko\'rish', 'p') + B('mdf', '📷 Devorlarni rasmga olish') + '</div><div class="hint">Biror devorni qayta o\'lchash uchun chizmada o\'sha devorni bosing.</div>';
    const e = P.E[mi];
    return '<b>📏 ' + (mi + 1) + '-devorni o\'lchang</b> <span class="hint">(o\'lchangan ' + m + '/' + n + ')</span><div class="hint">To\'q sariq devor. Xona ichidan burchakdan burchakkacha o\'lchang (sm, masalan 5 yoki 412,5). Qalinligini eshik/deraza tirqishidan o\'lchang — bo\'sh qolsa umumiy ' + P.T + ' sm olinadi.</div>' +
      wallFields(e) + '<div class="plr">' + B('mok', '✓ Keyingisi', 'p') + B('mskip', '⏭ O\'tkazish') + '</div>' + W;
  }
  function applyL() {
    const i = e$('plL'), t = e$('plT2'), ix = md === 'olcha' ? mi : sel && sel.i; if (!i || ix == null || ix < 0) return;
    const num = (x) => +String(x.value).replace(',', '.'); const v = Math.round(num(i) * 10) / 10; snap();
    if (v > 0) P.E[ix].L = v; else delete P.E[ix].L;
    if (t) { const tv = Math.round(num(t) * 10) / 10; if (tv > 0 && tv <= 150) P.E[ix].T = tv; else delete P.E[ix].T; }
    warn = solve(P); keep();
    if (md === 'olcha') { mi = nextM(ix); if (mi >= 0) focusE(mi); else fit(); } else if (!warn.length) toast('✓ Saqlandi');
    ui(); paint();
  }

  /* ---------- devor rasmi ---------- */
  function pickF(cam) { return new Promise((ok) => { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; if (cam) i.setAttribute('capture', 'environment'); i.style.display = 'none'; document.body.appendChild(i); i.onchange = () => { const f = (i.files || [])[0]; i.remove(); ok(f || null); }; i.click(); }); }
  function shrink(file, max) { return new Promise((ok, no) => { const u = URL.createObjectURL(file), im = new Image(); im.onload = () => { const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', 0.85)); }; im.onerror = () => { URL.revokeObjectURL(u); no(new Error('Rasmni ochib bo\'lmadi')); }; im.src = u; }); }
  function homog(src, dst) { // dst (x,y) → src (u,v)
    const A = [], Bv = [];
    for (let i = 0; i < 4; i++) { const [x, y] = dst[i], [u, v] = src[i]; A.push([x, y, 1, 0, 0, 0, -x * u, -y * u]); Bv.push(u); A.push([0, 0, 0, x, y, 1, -x * v, -y * v]); Bv.push(v); }
    for (let c = 0; c < 8; c++) { let p = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; [A[c], A[p]] = [A[p], A[c]]; [Bv[c], Bv[p]] = [Bv[p], Bv[c]];
      for (let r = 0; r < 8; r++) { if (r === c) continue; const f = A[r][c] / A[c][c]; for (let k = c; k < 8; k++) A[r][k] -= f * A[c][k]; Bv[r] -= f * Bv[c]; } }
    return Bv.map((b, i) => b / A[i][i]);
  }
  async function rectify(u, c, Wc, Hc) {
    const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('Rasm ochilmadi')); i.src = u; });
    const sc = document.createElement('canvas'); sc.width = im.width; sc.height = im.height; const sg = sc.getContext('2d'); sg.drawImage(im, 0, 0); const sd = sg.getImageData(0, 0, sc.width, sc.height).data;
    let ow = 1024, oh = Math.round(ow * Hc / Math.max(1, Wc)); if (oh > 1600) { ow = Math.round(ow * 1600 / oh); oh = 1600; }
    const dc = document.createElement('canvas'); dc.width = ow; dc.height = oh; const dg = dc.getContext('2d'), od = dg.createImageData(ow, oh), o = od.data;
    const h = homog(c.map((p) => [p[0] * im.width, p[1] * im.height]), [[0, 0], [ow, 0], [ow, oh], [0, oh]]), iw = im.width, ih = im.height;
    for (let y = 0; y < oh; y++) for (let x = 0; x < ow; x++) {
      const z = h[6] * x + h[7] * y + 1, sx = (h[0] * x + h[1] * y + h[2]) / z, sy = (h[3] * x + h[4] * y + h[5]) / z;
      const x0 = Math.floor(sx), y0 = Math.floor(sy), j = (y * ow + x) * 4; o[j + 3] = 255; if (x0 < 0 || y0 < 0 || x0 >= iw - 1 || y0 >= ih - 1) continue;
      const fx = sx - x0, fy = sy - y0, i00 = (y0 * iw + x0) * 4, i10 = i00 + 4, i01 = i00 + iw * 4, i11 = i01 + 4;
      for (let k = 0; k < 3; k++) o[j + k] = (sd[i00 + k] * (1 - fx) + sd[i10 + k] * fx) * (1 - fy) + (sd[i01 + k] * (1 - fx) + sd[i11 + k] * fx) * fy;
    }
    dg.putImageData(od, 0, 0); return dc.toDataURL('image/jpeg', 0.82);
  }
  const KC = ['#ef4444', '#f59e0b', '#16a34a', '#2563eb'];
  function diag(S, j) { // kichik sxema: qaysi qism va 1-4 burchaklar qayerda
    const c = S.parts[j], r = rng(S, c); let w = 300, h, body = '', pt = [];
    if (S.t === 'e') {
      h = Math.max(50, Math.min(170, w * S.H / S.W)); const k = Math.min(w / S.W, h / S.H); w = S.W * k; h = S.H * k;
      body = '<rect x="0" y="0" width="' + w + '" height="' + h + '" fill="#f3efe6" stroke="#334155" stroke-width="2"/>';
      const e = S.e, F = faces(P), sd = side(P, e, F), cr = corr(P, e, F), l = len(P, e);
      (e.op || []).forEach((o) => { const u0 = sd > 0 ? o.x - o.w / 2 - cr[0] : l - cr[1] - (o.x + o.w / 2), s0 = o.k === 'w' ? o.s : 0; body += '<rect x="' + u0 * k + '" y="' + (S.H - s0 - o.h) * k + '" width="' + o.w * k + '" height="' + o.h * k + '" fill="' + (o.k === 'w' ? '#bae6fd' : o.k === 'd' ? '#a16207' : '#fff') + '" stroke="#475569"/>'; });
      body += '<rect x="' + r[0] * k + '" y="0" width="' + (r[1] - r[0]) * k + '" height="' + h + '" fill="rgba(37,99,235,.18)" stroke="#2563eb" stroke-width="2" stroke-dasharray="5 3"/>';
      pt = [[r[0] * k, 0], [r[1] * k, 0], [r[1] * k, h], [r[0] * k, h]];
      body += '<text x="' + w / 2 + '" y="' + (h + 14) + '" font-size="11" text-anchor="middle" fill="#64748b">pol · ' + S.name + ' xona ichidan</text>';
      h += 18;
    } else {
      let a = 1e9, b = 1e9, cc = -1e9, d = -1e9; P.P.forEach((q) => { a = Math.min(a, q[0]); b = Math.min(b, q[1]); cc = Math.max(cc, q[0]); d = Math.max(d, q[1]); });
      const k = Math.min(w / Math.max(1, cc - a), 200 / Math.max(1, d - b)), X = (x) => (x - a) * k, Y = (y) => (y - b) * k; w = (cc - a) * k; h = (d - b) * k;
      body = '<polygon points="' + S.f.pts.map((i) => X(P.P[i][0]) + ',' + Y(P.P[i][1])).join(' ') + '" fill="#fde68a"/>';
      P.E.forEach((e) => { const A = P.P[e.a], Bq = P.P[e.b]; body += '<line x1="' + X(A[0]) + '" y1="' + Y(A[1]) + '" x2="' + X(Bq[0]) + '" y2="' + Y(Bq[1]) + '" stroke="#334155" stroke-width="' + Math.max(2, tk(P, e) * k) + '"/>';
        const l = len(P, e) || 1; (e.op || []).forEach((o) => { const t0 = (o.x - o.w / 2) / l, t1 = (o.x + o.w / 2) / l; body += '<line x1="' + X(A[0] + (Bq[0] - A[0]) * t0) + '" y1="' + Y(A[1] + (Bq[1] - A[1]) * t0) + '" x2="' + X(A[0] + (Bq[0] - A[0]) * t1) + '" y2="' + Y(A[1] + (Bq[1] - A[1]) * t1) + '" stroke="' + (o.k === 'w' ? '#0ea5e9' : '#a16207') + '" stroke-width="' + Math.max(3, tk(P, e) * k + 1) + '"/>'; }); });
      body += '<rect x="' + X(c.x0) + '" y="' + Y(c.y0) + '" width="' + (c.x1 - c.x0) * k + '" height="' + (c.y1 - c.y0) * k + '" fill="rgba(37,99,235,.2)" stroke="#2563eb" stroke-width="2" stroke-dasharray="5 3"/>';
      pt = [[X(c.x0), Y(c.y0)], [X(c.x1), Y(c.y0)], [X(c.x1), Y(c.y1)], [X(c.x0), Y(c.y1)]];
    }
    body += pt.map((q, i) => '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="10" fill="' + KC[i] + '" stroke="#fff" stroke-width="2"/><text x="' + q[0] + '" y="' + (q[1] + 4) + '" font-size="12" font-weight="800" text-anchor="middle" fill="#fff">' + (i + 1) + '</text>').join('');
    return '<svg viewBox="-14 -14 ' + (w + 28) + ' ' + (h + 28) + '" style="width:100%;max-height:230px;background:#f8fafc;border-radius:10px;margin-top:6px">' + body + '</svg>';
  }
  let PH = null; // {ref, j}
  async function corners(ref, j) { // 4 burchakni belgilash oynasi
    const S = surf(ref); if (!S) return; const c0 = S.parts[j]; if (!c0) return; const u = await MT.img(c0.i); if (!u) return toast('Rasm topilmadi');
    const c = c0.c || [[0.1, 0.1], [0.9, 0.1], [0.9, 0.9], [0.1, 0.9]], el = e$('plph'), r = rng(S, c0);
    el.innerHTML = '<b>📐 ' + S.name + ' · ' + (j + 1) + '-qism (' + fmt(r[0]) + '–' + fmt(r[1]) + ' sm) — 4 burchak</b><div class="hint">Pastdagi sxemada 1–4 raqamli burchaklar qayerdaligini ko\'ring va rasmdagi xuddi shu rangli doirachalarni o\'sha joylarga suring.' + (S.t === 'e' ? ' 1–2 — shift chizig\'ida, 3–4 — pol chizig\'ida.' : ' Eshik va derazalarga qarab yo\'nalishni toping.') + '</div>' + diag(S, j) +
      '<div class="plw" id="plw"><img src="' + u + '" alt=""><svg viewBox="0 0 1 1" preserveAspectRatio="none"><polygon id="plpg" fill="rgba(37,99,235,.18)" stroke="#60a5fa" stroke-width=".006"/></svg>' + c.map((p, k) => '<div class="plk2" data-k="' + k + '" style="background:' + KC[k] + '">' + (k + 1) + '</div>').join('') + '</div>' +
      '<div class="plr">' + B('pok', '✓ Tayyor', 'p') + B('pno', '✕ Bekor') + '</div><div class="hint" id="plpst"></div>';
    el.hidden = false; el.scrollTop = 0; const wr = e$('plw'), cc = c.map((p) => p.slice());
    const put = () => { wr.querySelectorAll('.plk2').forEach((h) => { const p = cc[+h.dataset.k]; h.style.left = p[0] * 100 + '%'; h.style.top = p[1] * 100 + '%'; }); e$('plpg').setAttribute('points', cc.map((p) => p.join(',')).join(' ')); };
    put(); let k = -1;
    wr.onpointerdown = (ev) => { const h = ev.target.closest('.plk2'); if (!h) return; k = +h.dataset.k; wr.setPointerCapture(ev.pointerId); ev.preventDefault(); };
    wr.onpointermove = (ev) => { if (k < 0) return; const b = wr.getBoundingClientRect(); cc[k] = [Math.max(0, Math.min(1, (ev.clientX - b.left) / b.width)), Math.max(0, Math.min(1, (ev.clientY - b.top) / b.height))]; put(); };
    wr.onpointerup = wr.onpointercancel = () => { k = -1; };
    PH = { ref, j, cc };
  }
  async function photoTake(cam, ref) {
    const S = surf(ref); if (!S) return; const num = (id) => +String((e$(id) || {}).value || '').replace(',', '.');
    let a0 = Math.max(0, num('pa0') || 0), a1 = Math.min(S.L, num('pa1') || S.L); if (a1 - a0 < 10) { a0 = 0; a1 = S.L; }
    const f = await pickF(cam); if (!f) return;
    try {
      const u = await shrink(f, 1600), id = await MT.put(u); snap(); let part;
      if (S.t === 'e') { part = { i: id, a0: Math.round(a0), a1: a1 >= S.W - 1 ? 0 : Math.round(a1) }; S.e.pp.push(part); }
      else { part = S.ax === 'x' ? { i: id, x0: S.x0 + a0, x1: S.x0 + a1, y0: S.y0, y1: S.y1 } : { i: id, x0: S.x0, x1: S.x1, y0: S.y0 + a0, y1: S.y0 + a1 }; P.C.push(part); }
      keep(); const S2_ = surf(ref); corners(ref, S2_.parts.indexOf(part));
    } catch (x) { toast(x.message); }
  }
  async function photoOk() {
    if (!PH) return; const S = surf(PH.ref), c = S && S.parts[PH.j]; if (!c) return; const st = e$('plpst'); if (st) st.textContent = '⏳ Rasm to\'g\'rilanmoqda…';
    await new Promise((ok) => setTimeout(ok, 30));
    try { const r = rng(S, c); c.c = PH.cc; // shift: tasvir eni = reja x, bo'yi = reja y
      c.r = await MT.put(await rectify(await MT.img(c.i), c.c, S.t === 'e' ? r[1] - r[0] : c.x1 - c.x0, S.t === 'e' ? S.H : c.y1 - c.y0));
      keep(); e$('plph').hidden = true; PH = null; ui(); paint(); toast('✓ Rasm qo\'yildi'); }
    catch (x) { if (st) st.textContent = '⚠️ ' + x.message; }
  }

  /* ---------- kabellar: devor / shift ustida chiziladi (sm), 3D da ko'rinadi ---------- */
  const KN = [['3x2.5', 'Rozetka 3×2.5'], ['3x1.5', 'Chiroq 3×1.5'], ['2x1.5', '2×1.5'], ['3x4', 'Kuchli 3×4'], ['3x6', 'Kuchli 3×6'], ['UTP', 'Internet'], ['TV', 'TV'], ['boshqa', 'Boshqa']];
  const KCOL = { '3x2.5': '#e11d48', '3x1.5': '#f97316', '2x1.5': '#eab308', '3x4': '#7c3aed', '3x6': '#9333ea', 'UTP': '#2563eb', 'TV': '#0891b2', 'boshqa': '#475569' };
  const PKD = { r: ['🔌', 'Rozetka', '#16a34a'], v: ['💡', 'Viklyuchatel', '#0284c7'], l: ['🔆', 'Chiroq', '#facc15'], q: ['📦', 'Quti', '#78716c'] };
  let CE = null, CK = '3x2.5';
  const plen = (pp) => { let t = 0; for (let i = 1; i < pp.length; i++) t += Math.hypot(pp[i][0] - pp[i - 1][0], pp[i][1] - pp[i - 1][1]); return t; };
  const mtr = (cm) => (cm / 100).toFixed(2).replace('.', ',') + ' m';
  function cStore(S) {
    if (S.t === 'e') { S.e.cb = S.e.cb || []; S.e.pt = S.e.pt || []; return { cb: S.e.cb, pt: S.e.pt }; }
    return { cb: P.cc.filter((c) => c.p.length && pip(P, S.f.pts, c.p[0][0], c.p[0][1])), pt: P.cp.filter((q) => pip(P, S.f.pts, q.q[0], q.q[1])) };
  }
  function cAdd(w, x) { const S = surf(CE.ref); if (!S) return; if (S.t === 'e') (w === 'cb' ? S.e.cb : S.e.pt).push(x); else (w === 'cb' ? P.cc : P.cp).push(x); }
  function cEd(ref) { CE = { ref, cur: null, md: ref.t === 'f' ? 'l' : 'cb' }; if (ref.t === 'f') CE.md = 'cb'; e$('plph').hidden = false; e$('plph').scrollTop = 0; drawCE(); }
  function cDims(S) { return S.t === 'e' ? [S.W, S.H] : [S.x1 - S.x0, S.y1 - S.y0]; }
  function drawCE() {
    const el = e$('plph'), S = CE && surf(CE.ref); if (!S) { el.hidden = true; CE = null; return; }
    const st = cStore(S), D = cDims(S), Wd = D[0], Hd = D[1], sw = Math.max(Wd, Hd) / 170;
    const sv = (q) => (S.t === 'e' ? [q[0], S.H - q[1]] : [q[0] - S.x0, q[1] - S.y0]);
    let g2 = '<rect x="0" y="0" width="' + Wd + '" height="' + Hd + '" fill="' + (S.t === 'e' ? '#f3efe6' : '#f8fafc') + '"/>';
    S.parts.forEach((c) => { if (!c.r) return; const r = rng(S, c); const x = S.t === 'e' ? r[0] : c.x0 - S.x0, y = S.t === 'e' ? 0 : c.y0 - S.y0, w = S.t === 'e' ? r[1] - r[0] : c.x1 - c.x0, h = S.t === 'e' ? S.H : c.y1 - c.y0;
      g2 += '<image data-pimg="' + c.r + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" preserveAspectRatio="none"/>'; });
    if (S.t === 'e') { const e = S.e, F = faces(P), sd = side(P, e, F), cr = corr(P, e, F), l = len(P, e);
      (e.op || []).forEach((o) => { const u0 = sd > 0 ? o.x - o.w / 2 - cr[0] : l - cr[1] - (o.x + o.w / 2), s0 = o.k === 'w' ? o.s : 0; g2 += '<rect x="' + u0 + '" y="' + (S.H - s0 - o.h) + '" width="' + o.w + '" height="' + o.h + '" fill="' + (o.k === 'w' ? 'rgba(186,230,253,.55)' : o.k === 'd' ? 'rgba(161,98,7,.35)' : 'rgba(255,255,255,.4)') + '" stroke="#475569" stroke-width="' + sw / 2 + '"/>'; });
      for (let y = 50; y < S.H; y += 50) g2 += '<line x1="0" x2="' + Wd + '" y1="' + (S.H - y) + '" y2="' + (S.H - y) + '" stroke="rgba(100,116,139,.18)" stroke-width="' + sw / 3 + '"/>';
    } else {
      g2 += '<polygon points="' + S.f.pts.map((i) => sv(P.P[i]).join(',')).join(' ') + '" fill="none" stroke="#334155" stroke-width="' + sw * 2 + '"/>';
      P.R.filter((r) => r.t === 'b').forEach((r) => { g2 += '<polygon points="' + rCorners(r).map((q) => sv(q).join(',')).join(' ') + '" fill="rgba(120,113,108,.3)" stroke="#44403c" stroke-dasharray="' + sw * 3 + ' ' + sw * 2 + '" stroke-width="' + sw / 2 + '"/>'; });
    }
    const all = st.cb.concat(CE.cur ? [CE.cur] : []);
    all.forEach((c, j) => { const pp = c.p.map(sv), cur = c === CE.cur; if (!pp.length) return;
      g2 += '<polyline points="' + pp.map((q) => q.join(',')).join(' ') + '" fill="none" stroke="' + (KCOL[c.k] || '#475569') + '" stroke-width="' + sw * 1.4 + '" stroke-linejoin="round" stroke-linecap="round"' + (cur ? ' stroke-dasharray="' + sw * 3 + ' ' + sw * 2 + '"' : '') + '/>';
      pp.forEach((q) => { g2 += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + sw * 1.6 + '" fill="#fff" stroke="' + (KCOL[c.k] || '#475569') + '" stroke-width="' + sw * 0.7 + '"/>'; });
      for (let i = 1; i < pp.length; i++) { const L = Math.hypot(c.p[i][0] - c.p[i - 1][0], c.p[i][1] - c.p[i - 1][1]); if (L < 15) continue; const mx = (pp[i][0] + pp[i - 1][0]) / 2, my = (pp[i][1] + pp[i - 1][1]) / 2;
        g2 += '<text x="' + mx + '" y="' + (my - sw * 2) + '" font-size="' + sw * 6 + '" font-weight="800" text-anchor="middle" fill="#0f172a" stroke="#fff" stroke-width="' + sw * 1.2 + '" paint-order="stroke">' + Math.round(L) + '</text>'; } });
    st.pt.forEach((q) => { const v = sv(q.q), d = PKD[q.k] || PKD.q; g2 += '<rect x="' + (v[0] - sw * 4) + '" y="' + (v[1] - sw * 4) + '" width="' + sw * 8 + '" height="' + sw * 8 + '" rx="' + sw * 1.5 + '" fill="' + d[2] + '" stroke="#fff" stroke-width="' + sw * 0.8 + '"/><text x="' + v[0] + '" y="' + (v[1] + sw * 2.2) + '" font-size="' + sw * 6 + '" text-anchor="middle">' + d[0] + '</text>'; });
    const tot = {}; st.cb.forEach((c) => { tot[c.k] = (tot[c.k] || 0) + plen(c.p); });
    el.innerHTML = '<div class="plr" style="margin-top:0">' + B('cclose', '← Tayyor', 'p') + '<b>〰 ' + S.name + ' · ' + fmt(Wd) + '×' + fmt(Hd) + ' sm</b></div>' +
      '<div class="plr plk">' + KN.map((k) => B('ck', k[0], CE.md === 'cb' && CK === k[0] ? 'on' : '', ' data-v="' + k[0] + '" style="border-left:6px solid ' + KCOL[k[0]] + '"')).join('') + '</div>' +
      '<div class="plr plk">' + Object.keys(PKD).map((k) => B('cm', PKD[k][0] + ' ' + PKD[k][1], CE.md === k ? 'on' : '', ' data-v="' + k + '"')).join('') + '</div>' +
      '<div class="hint" id="ceh">' + (CE.md === 'cb' ? (CE.cur ? 'Keyingi burilish nuqtasini bosing (to\'g\'ri chiziqqa o\'zi tekislanadi). Tugagach «✓ Kabel tugadi».' : 'Kabel boshlanadigan joyni bosing (' + (S.t === 'e' ? 'shift chizig\'i, quti, shit…' : 'devor cheti, chiroq…') + '). Chetga yaqin bosilsa chetga yopishadi — kabel ' + (S.t === 'e' ? 'shiftga/qo\'shni devorga' : 'devorga') + ' o\'tadigan joy.') : PKD[CE.md][1] + ' o\'rnatiladigan joyni bosing.') + '</div>' +
      '<div class="plw" style="touch-action:manipulation"><svg id="cesv" viewBox="0 0 ' + Wd + ' ' + Hd + '" style="position:static;display:block;width:100%;height:auto;max-height:62vh;pointer-events:auto">' + g2 + '</svg></div>' +
      '<div class="plr">' + (CE.cur ? B('cbok', '✓ Kabel tugadi', 'p') + B('cund', '↩ Oxirgi nuqta') + B('cbx', '✕ Bekor') : '') + '</div>' +
      '<div style="margin-top:8px">' + st.cb.map((c, j) => '<div class="plr"><span style="display:inline-block;width:14px;height:14px;border-radius:4px;background:' + (KCOL[c.k] || '#475569') + '"></span><b>' + c.k + '</b> — ' + mtr(plen(c.p)) + B('cdel', '🗑', 'd', ' data-w="c" data-j="' + j + '"') + '</div>').join('') +
      st.pt.map((q, j) => '<div class="plr">' + (PKD[q.k] || PKD.q)[0] + ' ' + (PKD[q.k] || PKD.q)[1] + ' — poldan ' + (S.t === 'e' ? fmt(q.q[1]) + ' sm, chetidan ' + fmt(q.q[0]) + ' sm' : 'shiftda') + B('cdel', '🗑', 'd', ' data-w="p" data-j="' + j + '"') + '</div>').join('') +
      (Object.keys(tot).length ? '<div class="hint" style="margin-top:6px">Shu ' + (S.t === 'e' ? 'devorda' : 'shiftda') + ': ' + Object.keys(tot).map((k) => k + ' ' + mtr(tot[k])).join(' · ') + '</div>' : '') + '</div>';
    el.querySelectorAll('[data-pimg]').forEach(async (im) => { try { const u = await MT.img(im.dataset.pimg); if (u) im.setAttribute('href', u); } catch (x) { /* */ } });
    const svg = e$('cesv');
    svg.onclick = (ev) => {
      const pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY; const mm = pt.matrixTransform(svg.getScreenCTM().inverse()); let X = Math.max(0, Math.min(Wd, mm.x)), Y = Math.max(0, Math.min(Hd, mm.y)); const ed = Math.max(Wd, Hd) * 0.035;
      if (X < ed) X = 0; if (X > Wd - ed) X = Wd; if (Y < ed) Y = 0; if (Y > Hd - ed) Y = Hd;
      let q = S.t === 'e' ? [X, S.H - Y] : [X + S.x0, Y + S.y0];
      if (CE.md === 'cb') {
        if (CE.cur && CE.cur.p.length) { const pr = CE.cur.p[CE.cur.p.length - 1], dx = q[0] - pr[0], dy = q[1] - pr[1]; if (Math.abs(dx) < Math.abs(dy) * 0.18) q[0] = pr[0]; else if (Math.abs(dy) < Math.abs(dx) * 0.18) q[1] = pr[1]; }
        q = q.map((v) => Math.round(v)); if (!CE.cur) CE.cur = { k: CK, p: [] }; CE.cur.p.push(q);
      } else { snap(); cAdd('pt', { k: CE.md, q: q.map((v) => Math.round(v)) }); keep(); }
      drawCE();
    };
  }
  function cabTot() { const t = {}; const add = (c) => { t[c.k] = (t[c.k] || 0) + plen(c.p); }; P.E.forEach((e) => (e.cb || []).forEach(add)); P.cc.forEach(add); P.ar.forEach((r) => r.cb.forEach((c) => { t[c.k] = (t[c.k] || 0) + arLen(c.p); })); if (window.SKAN && SKAN.tot) { const k = SKAN.tot(P); Object.keys(k).forEach((x) => { t[x] = (t[x] || 0) + k[x]; }); } return t; }
  const arLen = (p) => { let t = 0; for (let i = 1; i < p.length; i++) t += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1], p[i][2] - p[i - 1][2]); return t; };
  function devTot() { const t = {}; P.E.forEach((e) => (e.pt || []).forEach((q) => { t[q.k] = (t[q.k] || 0) + 1; })); P.cp.forEach((q) => { t[q.k] = (t[q.k] || 0) + 1; }); P.ar.forEach((r) => r.dv.forEach((q) => { t[q.k] = (t[q.k] || 0) + 1; })); if (window.SKAN && SKAN.dev) { const k = SKAN.dev(P); Object.keys(k).forEach((x) => { t[x] = (t[x] || 0) + k[x]; }); } return t; }
  /* ---------- 📡 obyekt skani (skan.js): haqiqiy 3D, ustida montaj ---------- */
  function skLib() { return window.SKAN ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'skan.js'; s.onload = ok; s.onerror = () => no(new Error('skan.js yuklanmadi')); document.head.appendChild(s); }); }
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let PNW = null; // video skan qaysi xonaga qo'yilishini kutyapti
  function pnLib() { return window.PANO ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'pano.js'; s.onload = ok; s.onerror = () => no(new Error('pano.js yuklanmadi')); document.head.appendChild(s); }); }
  function pnPut(fi) { const f = faces(P)[fi]; if (!f || !PNW) return; snap(); P.pn.push({ i: PNW.i, x: Math.round(f.c[0]), y: Math.round(f.c[1]), h: 150, a: 0, f: PNW.f }); PNW = null; keep(); toast('✓ Skan xonaga qo\'yildi'); setMd('3d'); }
  function pnRec() { pnLib().then(() => PANO.capture()).then(async (r) => { if (!r) return; const id = await MT.put(r.u); PNW = { i: id, f: r.fov };
        if (!faces(P).length) return ask('Xona o\'lchami (taxminan bo\'lsa ham)', [{ k: 'w', l: 'Eni, sm', v: 400, req: 1 }, { k: 'l', l: 'Bo\'yi, sm', v: 500, req: 1 }, { k: 'h', l: 'Balandligi, sm', v: P.H || 270, req: 1 }], (v) => { const W = +String(v.w).replace(',', '.') || 400, L = +String(v.l).replace(',', '.') || 500, Hh = +String(v.h).replace(',', '.') || 270; snap(); const b0 = P.P.length; P.P.push([0, 0], [W, 0], [W, L], [0, L]); for (let k = 0; k < 4; k++) P.E.push({ a: b0 + k, b: b0 + (k + 1) % 4, op: [], L: k % 2 ? L : W }); P.H = Math.round(Hh); keep(); pnPut(0); }, 'Saqlash');
        if (faces(P).length === 1) return pnPut(0); ui(); }).catch((x) => toast('⚠️ ' + x.message)); }
  function arBase() { let k = 0; for (const p of (O.mt.pl || [])) { if (p === P) break; k += (p.ar || []).length; } return k; }
  async function arQR(i) {
    if (!O.pub) { if (!MT.publish) return toast('Havola yo\'q'); toast('⏳ Havola tayyorlanmoqda…'); try { await MT.publish(O); } catch (x) { return toast('⚠️ ' + x.message); } }
    else if (MT.publish) MT.publish(O).catch(() => {});
    if (!window.qrcode) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'qrcode.js'; s.onload = ok; s.onerror = () => no(new Error('qrcode.js')); document.head.appendChild(s); }).catch(() => {});
    if (!window.qrcode) return toast('⚠️ QR yasalmadi');
    const url = (typeof SITE_HISOB === 'string' ? SITE_HISOB : 'https://muhtorxonaxrolxanov-alt.github.io/ilovalar/hisob/') + 'arx.html#v=' + O.pub + '&r=' + i;
    const q = qrcode(0, 'M'); q.addData(url); q.make(); const n = q.getModuleCount(), z = 10, c = document.createElement('canvas'); c.width = c.height = (n + 8) * z; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#000';
    for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) x.fillRect((k + 4) * z, (r + 4) * z, z, z);
    const u = c.toDataURL('image/png'), d = document.createElement('div'); d.id = 'arqrv';
    d.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,.92);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:18px;gap:10px;color:#fff;text-align:center';
    d.innerHTML = '<b style="font-size:18px">🔳 ' + esc(O.name || '') + ' · ' + (i + 1) + '-xona</b><img src="' + u + '" alt="QR" style="width:min(80vw,360px);border-radius:12px;background:#fff"><div style="font-size:14px;max-width:420px">Chop etib, AR da 📌 belgilagan joyga yopishtiring. Mijoz telefon kamerasi bilan skanerlaydi → «▶ Boshlash» → QR ga qaratadi → kabellar devorda ko\'rinadi.</div><div class="plr"><a class="b p" download="QR-' + (i + 1) + '-xona.png" href="' + u + '">⬇️ Yuklab olish</a><button class="b" id="arqrs">📤 Ulashish</button><a class="b" href="' + url + '" target="_blank" rel="noopener">👁 Ochib ko\'rish</a><button class="b d" id="arqrx">✕ Yopish</button></div>';
    document.body.appendChild(d); d.querySelector('#arqrx').onclick = () => d.remove();
    d.querySelector('#arqrs').onclick = async () => { try { const f = new File([await (await fetch(u)).blob()], 'QR.png', { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f], text: url }); else if (navigator.share) await navigator.share({ url }); else { await navigator.clipboard.writeText(url); toast('Havola nusxalandi'); } } catch (x) { /* */ } };
  }
  function skPanel() {
    const L = P.sk || [], mb = (b) => b < 1048576 ? Math.max(1, Math.round(b / 1024)) + ' KB' : (b / 1048576).toFixed(1).replace('.', ',') + ' MB';
    if (PNW) return '<b>🎥 Qaysi xonada turib skanerladingiz?</b><div class="plr">' + faces(P).map((f, i) => B('pnroom', (i + 1) + '-xona · ' + (f.area / 1e4).toFixed(1).replace('.', ',') + ' m²', 'p', ' data-i="' + i + '"')).join('') + B('pnno', 'Bekor', 'd') + '</div>';
    const pv = (P.pn || []).map((q, i) => '<div class="plr" style="border:1px solid var(--line,#e2e8f0);border-radius:12px;padding:8px"><img data-pimg="' + q.i + '" alt="" style="width:120px;height:60px;object-fit:cover;border-radius:8px"><b style="flex:1">🎥 ' + (i + 1) + '-skan</b>' + B('pn3d', '🧊 3D da ko\'rish', 'p') + B('pndel', '🗑', 'd', ' data-i="' + i + '"') + '</div>').join('');
    const AR0 = arBase(), arL = P.ar.map((r, i) => { const km = r.cb.reduce((a, c) => a + arLen(c.p), 0), n = r.P.length, Ls = r.P.map((a, j) => Math.round(Math.hypot(r.P[(j + 1) % n][0] - a[0], r.P[(j + 1) % n][1] - a[1])));
      return '<div class="plr" style="border:1px solid var(--line,#e2e8f0);border-radius:12px;padding:8px"><b style="flex:1">📱 ' + (i + 1) + '-xona · ' + Ls.join('×') + ' sm · 〰 ' + mtr(km) + ' · 🔌 ' + r.dv.length + '</b>' + (r.an ? B('arqr', '🔳 Mijoz uchun QR', 'p', ' data-i="' + (AR0 + i) + '"') : '<span class="hint">QR joyi belgilanmagan</span>') + B('ardel', '🗑', 'd', ' data-i="' + i + '"') + '</div>'; }).join('');
    return '<div class="plr">' + B('arop', '📱 AR: devorga qaratib xona + kabel', 'p') + B('arin', '📥 AR natijasini qo\'yish') + '</div><div class="hint">Chrome\'da kamera ochiladi: polga, keyin har devorga qaratasiz — xona aniq o\'lchami bilan chiqadi. Kabel yo\'li, rozetka va QR yopishtiriladigan joyni belgilaysiz. Natija shu yerga 3D bo\'lib tushadi. «🔳 Mijoz uchun QR» — mijoz QR ni telefoni bilan skanerlasa, kabellar devorda haqiqiy joyida ko\'rinadi.</div>' + arL +
      '<div class="plr" style="margin-top:10px">' + B('pnrec', '🎥 Xonani video bilan skanerlash', 'p') + '</div><div class="hint">Tugmani bosing — kamera video rejimida ochiladi. Xona o\'rtasida turib telefonni sekin atrofga, keyin shift va polga burasiz; ilova videodan kadrlarni o\'zi oladi va xonaning 3D siga haqiqiy rasmini o\'tqazadi (devorlar, rigellar, pol, shift). Xona chizilmagan bo\'lsa, o\'lchamini so\'raydi.</div>' + pv +
      '<details style="margin-top:10px"' + (L.length ? ' open' : '') + '><summary class="hint">📥 Tayyor 3D fayl (.glb) qo\'yish</summary><div class="plr">' + B('skadd', '📥 Skan faylini qo\'yish (.glb)') + '</div>' +
      (L.length ? L.map((s, i) => { const t = window.SKAN ? SKAN.len : null, km = (s.cb || []).reduce((a, c) => a + (t ? t(c.p) : 0), 0); return '<div class="plr" style="border:1px solid var(--line,#e2e8f0);border-radius:12px;padding:8px"><b style="flex:1">📡 ' + esc(s.n) + '</b><span class="hint">' + mb(s.sz || 0) + ((s.cb || []).length ? ' · 〰 ' + (s.cb || []).length + ' kabel' + (km ? ' ' + mtr(km * 100) : '') : '') + ((s.pt || []).length ? ' · 🔌 ' + s.pt.length : '') + '</span>' + B('skopen', '🧊 Ochish · montaj', 'p', ' data-i="' + i + '"') + B('skdel', '🗑', 'd', ' data-i="' + i + '"') + '</div>'; }).join('') : '') +
      '<div class="hint" style="margin-top:8px"><b>Obyektni skanerlash (haqiqiy rasmi bilan 3D):</b><br>1) Telefonga bepul <b>Scaniverse</b> ilovasini o\'rnating (Play Market / App Store\'da «Scaniverse» deb qidiring).<br>2) Ilovada «+» → <b>Mesh</b> rejimi, o\'lcham <b>Area/Large</b> (xona uchun).<br>3) Xona bo\'ylab sekin aylanib, telefonni pol, devorlar, rigellar va shiftga qaratib chiqing — qizil/qoplanmagan joy qolmasin. «Stop» → «Process» (telefonning o\'zida, internetsiz).<br>4) Tayyor skan → <b>Share / Export → GLB</b> → telefonga saqlang.<br>5) Shu yerda «📥 Skan faylini qo\'yish» → faylni tanlang → «🧊 Ochish · montaj»: ichida yuring, kabel yo\'lini, rozetka/viklyuchatelni, o\'lchovlarni chizing. Kabel uzunligi hisobotdagi jami kabelga qo\'shiladi.</div></details>';
  }
  function kabPanel() {
    const t = cabTot(), d = devTot(), ks = Object.keys(t);
    return '<div class="hint">〰 Devorni bosing — o\'sha devor ustida kabel yo\'lini chizasiz; xona o\'rtasini bosing — shift (patalok) bo\'ylab. Har nuqtagacha uzunlik sm da o\'zi chiqadi, 3D da ko\'rinadi.</div>' +
      (ks.length ? '<div style="margin-top:6px"><b>Jami kabel:</b> ' + ks.map((k) => '<span style="border-left:5px solid ' + KCOL[k] + ';padding-left:4px;margin-right:8px">' + k + ' — <b>' + mtr(t[k]) + '</b> (+10% zaxira: ' + mtr(t[k] * 1.1) + ')</span>').join(' ') + '</div>' : '') +
      (Object.keys(d).length ? '<div class="hint" style="margin-top:4px">' + Object.keys(d).map((k) => (PKD[k] || PKD.q)[0] + ' ' + (PKD[k] || PKD.q)[1] + ': ' + d[k]).join(' · ') + '</div>' : '');
  }
  function report() { // har xona bo'yicha to'liq hisobot
    const F = faces(P), el = e$('plph'), em = {}; P.E.forEach((e, i) => { em[Math.min(e.a, e.b) + ',' + Math.max(e.a, e.b)] = i; });
    const kt = (L) => { const t = {}; L.forEach((c) => { t[c.k] = (t[c.k] || 0) + plen(c.p); }); return Object.keys(t).map((k) => '<span style="border-left:5px solid ' + KCOL[k] + ';padding-left:4px;margin-right:6px">' + k + ' ' + mtr(t[k]) + '</span>').join(''); };
    const im = (L) => L.filter((c) => c.r).map((c) => '<img class="plth" style="display:inline-block;max-height:70px;margin:4px 4px 0 0" data-pimg="' + c.r + '" alt="">').join('');
    let h = '<div class="plr" style="margin-top:0">' + B('cclose', '← Yopish', 'p') + '<b>📋 ' + esc(P.n) + '</b></div>';
    F.forEach((f, k) => {
      const m = f.pts.length; let per = 0; const walls = [];
      for (let i = 0; i < m; i++) { const j = em[Math.min(f.pts[i], f.pts[(i + 1) % m]) + ',' + Math.max(f.pts[i], f.pts[(i + 1) % m])]; if (j != null && walls.indexOf(j) < 0) walls.push(j); }
      const cc = P.cc.filter((c) => c.p.length && pip(P, f.pts, c.p[0][0], c.p[0][1])), cps = P.cp.filter((q) => pip(P, f.pts, q.q[0], q.q[1])), bm = P.R.filter((r) => r.t === 'b' && pip(P, f.pts, r.x, r.y)), cl = P.R.filter((r) => r.t !== 'b' && pip(P, f.pts, r.x, r.y));
      h += '<div class="card" style="margin-top:10px;padding:10px"><h3 style="margin:0 0 4px">🏠 ' + (k + 1) + '-xona</h3><div class="hint">Ichki maydon <b>' + m2(f.ai) + '</b> · shift balandligi ' + P.H + ' sm · devorlar ' + walls.length + ' ta</div>';
      walls.forEach((j) => { const e = P.E[j], fl = faceLen(P, e, F); per += fl;
        h += '<div style="border-top:1px solid var(--line,#e2e8f0);margin-top:6px;padding-top:6px"><b>' + (j + 1) + '-devor</b>: ' + fmt(fl) + ' × ' + P.H + ' sm' + (e.L > 0 ? '' : ' <span class="hint">(o\'lchanmagan, taxminiy)</span>') + ' · qalinligi ' + tk(P, e) + ' sm · ' + ((fl * P.H - (e.op || []).reduce((s, o) => s + o.w * o.h, 0)) / 10000).toFixed(2).replace('.', ',') + ' m²' +
          ((e.op || []).length ? '<div class="hint">' + e.op.map((o) => OPN[o.k] + ' ' + o.w + '×' + o.h + (o.k === 'w' ? ', poldan ' + o.s : '')).join(' · ') + '</div>' : '') +
          ((e.cb || []).length ? '<div class="hint">〰 ' + kt(e.cb) + '</div>' : '') + ((e.pt || []).length ? '<div class="hint">' + e.pt.map((q) => (PKD[q.k] || PKD.q)[0] + ' ' + fmt(q.q[1]) + ' sm').join(' · ') + '</div>' : '') + im(e.pp || []) + '</div>'; });
      h += '<div style="border-top:1px solid var(--line,#e2e8f0);margin-top:6px;padding-top:6px"><b>⬜ Shift</b>' + (bm.length ? '<div class="hint">➖ To\'sin: ' + bm.map((r) => fmt(r.w) + ' sm, eni ' + r.d + ', pastga ' + r.h + ' sm').join(' · ') + '</div>' : '') + (cl.length ? '<div class="hint">🧱 Ustun/rigel: ' + cl.map((r) => r.w + '×' + r.d + ' sm').join(' · ') + '</div>' : '') +
        (cc.length ? '<div class="hint">〰 ' + kt(cc) + '</div>' : '') + (cps.length ? '<div class="hint">' + cps.map((q) => (PKD[q.k] || PKD.q)[0]).join(' ') + '</div>' : '') + im(P.C.filter((c) => pip(P, f.pts, (c.x0 + c.x1) / 2, (c.y0 + c.y1) / 2))) + '</div>' +
        '<div class="hint" style="margin-top:4px">Perimetr ' + mtr(per) + '</div></div>';
    });
    if (!F.length) h += '<div class="hint" style="margin-top:10px">Hali yopiq xona yo\'q — devorlarni chizing.</div>';
    const t = cabTot(), d = devTot();
    h += '<div class="card" style="margin-top:10px;padding:10px"><h3 style="margin:0 0 4px">〰 Jami kabel</h3>' + (Object.keys(t).length ? Object.keys(t).map((k) => '<div style="border-left:6px solid ' + KCOL[k] + ';padding-left:6px;margin-top:4px"><b>' + k + '</b> — ' + mtr(t[k]) + ' <span class="hint">(+10% zaxira: ' + mtr(t[k] * 1.1) + ')</span></div>').join('') : '<div class="hint">Kabel chizilmagan.</div>') +
      (Object.keys(d).length ? '<div class="hint" style="margin-top:6px">' + Object.keys(d).map((k) => (PKD[k] || PKD.q)[0] + ' ' + (PKD[k] || PKD.q)[1] + ': ' + d[k] + ' ta').join(' · ') + '</div>' : '') + '</div>';
    el.innerHTML = h; el.hidden = false; el.scrollTop = 0; CE = null;
    el.querySelectorAll('[data-pimg]').forEach(async (x) => { try { x.src = await MT.img(x.dataset.pimg); } catch (y) { /* */ } });
  }

  /* ---------- kamera (AR) bilan o'lchangan xona: ar.html → localStorage hk_ar yoki «ARPLAN1:…» nusxa ---------- */
  function arParse(t) { try { t = String(t || '').trim(); if (t.indexOf('ARPLAN1:') === 0) t = decodeURIComponent(escape(atob(t.slice(8)))); const d = JSON.parse(t); return d && Array.isArray(d.P) && d.P.length >= 3 && d.H > 0 ? d : null; } catch (x) { return null; } }
  async function arIn() {
    let d = null; try { d = arParse(localStorage.getItem('hk_ar')); if (d && Date.now() - (d.t || 0) > 3 * 3600e3) d = null; } catch (x) { /* */ }
    if (!d) { try { d = arParse(await navigator.clipboard.readText()); } catch (x) { /* */ } }
    if (!d) { const t = prompt('Kamera sahifasidan nusxalangan matnni shu yerga qo\'ying (bosib turing → Вставить):', ''); if (t == null) return; d = arParse(t); }
    if (!d) return toast('Natija topilmadi — avval «📱 Kamera bilan o\'lchash»');
    arAdd(d); try { localStorage.removeItem('hk_ar'); } catch (x) { /* */ }
  }
  function arOff(Q, t) { // ichki yuzadan devor o'qiga: har devor t sm tashqariga
    const n = Q.length, L = []; let A = 0; for (let i = 0; i < n; i++) { const a = Q[i], b = Q[(i + 1) % n]; A += a[0] * b[1] - b[0] * a[1]; } const sg = A > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) { const a = Q[i], b = Q[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ox = (b[1] - a[1]) / l * sg * t, oy = -(b[0] - a[0]) / l * sg * t; L.push([[a[0] + ox, a[1] + oy], [b[0] - a[0], b[1] - a[1]]]); }
    return Q.map((q, i) => { const p = L[(i + n - 1) % n], c = L[i], det = p[1][0] * c[1][1] - p[1][1] * c[1][0]; if (Math.abs(det) < 1e-6) return [c[0][0], c[0][1]]; const k = ((c[0][0] - p[0][0]) * c[1][1] - (c[0][1] - p[0][1]) * c[1][0]) / det; return [Math.round(p[0][0] + p[1][0] * k), Math.round(p[0][1] + p[1][1] * k)]; });
  }
  function arAdd(d) {
    if (d.v === 2) { const T0 = P.T || 12, Q = arOff(d.P, T0 / 2); d = Object.assign({}, d, { P: Q, P0: d.P }); }
    snap(); let ox = 0; if (P.P.length) ox = Math.max.apply(null, P.P.map((q) => q[0])) + 150;
    const oy = P.P.length ? Math.min.apply(null, P.P.map((q) => q[1])) : 0, b = P.P.length, n = d.P.length;
    if (!P.E.length) P.H = Math.round(d.H);
    d.P.forEach((q) => P.P.push([Math.round(q[0] + ox), Math.round(q[1] + oy)]));
    for (let i = 0; i < n; i++) { const a = d.P[i], c = d.P[(i + 1) % n]; P.E.push({ a: b + i, b: b + (i + 1) % n, L: Math.round(Math.hypot(c[0] - a[0], c[1] - a[1])) }); }
    if (d.v === 2) { P.ar.push({ id: uid(), H: d.H, P: d.P0, cb: d.cb || [], dv: d.dv || [], an: d.an || null, o: [ox, oy], t: d.t || Date.now() }); toast('✓ AR xona: ' + (d.cb || []).length + ' ta kabel, ' + (d.dv || []).length + ' ta nuqta'); }
    warn = solve(P); keep(); fit(); ui(); paint();
    toast('✓ Kamera o\'lchagan xona qo\'shildi (' + n + ' devor, H ' + Math.round(d.H) + ' sm)' + (P.H !== Math.round(d.H) ? ' — shift balandligi o\'zgarmadi: ' + P.H : ''));
  }
  PL._t.arAdd = (d) => arAdd(d);

  /* ---------- bosishlar ---------- */
  function onClick(e) {
    const b = e.target.closest('[data-p]'); if (!b || !P) return; const a = b.dataset.p;
    if (a === 'back') return PL.close();
    if (a === 'md') return setMd(b.dataset.v);
    if (a === 'md3') return setMd('3d');
    if (a === 'pnrec') return pnRec();
    if (a === 'pnroom') return pnPut(+b.dataset.i);
    if (a === 'arqr') return arQR(+b.dataset.i);
    if (a === 'ardel') { if (!confirm('AR kabellari o\'chirilsinmi? (Devorlar qoladi)')) return; snap(); P.ar.splice(+b.dataset.i, 1); keep(); return ui(); }
    if (a === 'pnno') { PNW = null; return ui(); }
    if (a === 'pn3d') return setMd('3d');
    if (a === 'pndel') { if (!confirm('Shu video skan o\'chirilsinmi?')) return; snap(); P.pn.splice(+b.dataset.i, 1); keep(); return ui(); }
    if (a === 'pnv' && r3 && r3.setV) { r3.setV(r3.v === 3 ? 0 : 3); return ui(); }
    if (a === 'skadd') { skLib().then(() => SKAN.pick()).then(async (f) => { if (!f) return; toast('⏳ Skan tekshirilyapti…'); try { snap(); const s = await SKAN.add(P, f); keep(); ui(); toast('✓ Skan qo\'yildi: ' + s.n); } catch (x) { hist.pop(); toast('⚠️ ' + x.message); } }).catch((x) => toast('⚠️ ' + x.message)); return; }
    if (a === 'skopen') { const sk = P.sk[+b.dataset.i]; if (!sk) return; skLib().then(() => SKAN.open(P, sk, keep, () => { if (md === 'skan') ui(); })).catch((x) => toast('⚠️ ' + x.message)); return; }
    if (a === 'skdel') { const i = +b.dataset.i, sk = P.sk[i]; if (!sk || !confirm('«' + sk.n + '» skani va undagi montaj o\'chirilsinmi?')) return; snap(); P.sk.splice(i, 1); keep(); ui(); skLib().then(() => SKAN.del(sk.id)).catch(() => {}); return; }
    if (a === 'mdf') return setMd('foto');
    if (a === 'fit') return md === '3d' ? (r3 && r3.reset()) : fit();
    if (a === 'undo') { if (!hist.length) return toast('Qaytaradigan narsa yo\'q'); const p = JSON.parse(hist.pop()); Object.keys(p).forEach((k) => { P[k] = p[k]; }); fix(P); sel = null; warn = []; keep(); ui(); if (md === '3d') start3(); return paint(); }
    if (a === 'ren') return ask('Chizma nomi', [{ k: 'n', l: 'Nomi (masalan: 3 xonali kvartira)', v: P.n, req: 1 }], (v) => { P.n = v.n; keep(); ui(); }, 'Saqlash');
    if (a === 'del') { const d = e$('dlg'); d.innerHTML = '<h3 style="margin:0 0 8px">🗑 Nima qilamiz?</h3><div class="acts" style="flex-direction:column;gap:8px"><button class="b" id="plclr">🧹 Chizmani tozalash (boshidan chizish)</button><button class="b d" id="plrm">🗑 Chizmani butunlay o\'chirish</button><button class="b p" id="plno">Yo\'q, qolsin</button></div>'; d.showModal();
      e$('plno').onclick = () => d.close();
      e$('plclr').onclick = () => { d.close(); snap(); P.P = []; P.E = []; P.R = []; P.C = []; sel = null; keep(); setMd('chiz'); fit(); };
      e$('plrm').onclick = () => { d.close(); const L = O.mt.pl, i = L.indexOf(P); if (i >= 0) L.splice(i, 1); keep(); md = 'tanla'; PL.close(); };
      return; }
    if (a === 'lok' || a === 'mok') return applyL();
    if (a === 'mskip') { mi = nextM(mi); if (mi >= 0) focusE(mi); ui(); return paint(); }
    if (a === 'addd' || a === 'addw') { const E = P.E[sel.i], l = len(P, E), k = a === 'addd' ? 'd' : 'w', D = ODEF[k], w = Math.min(D.w, Math.max(30, l - 10)); snap(); E.op = E.op || []; E.op.push({ k, x: l / 2, w, h: D.h, s: D.s }); sel = { t: 'o', i: sel.i, j: E.op.length - 1 }; keep(); ui(); return paint(); }
    if (a === 'edel') { snap(); P.E.splice(sel.i, 1); tidy(P); sel = null; keep(); ui(); return paint(); }
    if (a === 'pdel') { snap(); const i = sel.i; P.E = P.E.filter((x) => x.a !== i && x.b !== i); tidy(P); sel = null; keep(); ui(); return paint(); }
    if (a === 'odel') { snap(); P.E[sel.i].op.splice(sel.j, 1); sel = null; keep(); ui(); return paint(); }
    if (a === 'rdel') { snap(); P.R.splice(sel.i, 1); sel = null; keep(); ui(); return paint(); }
    if (a === 'rpre') { const r = P.R[sel.i]; snap(); if (b.dataset.v === 'u') { r.h = P.H; r.s = 0; } else { r.h = Math.min(r.h, 40); r.s = P.H - r.h; } keep(); ui(); return paint(); }
    if (a === 'ok') { const o = P.E[sel.i].op[sel.j], k = b.dataset.v; snap(); if (o.k !== k) { o.k = k; Object.assign(o, { h: ODEF[k].h, s: ODEF[k].s }); } keep(); ui(); return paint(); }
    if (a === 'cam' || a === 'gal') return photoTake(a === 'cam', sel);
    if (a === 'pcor') return corners(sel, +b.dataset.j);
    if (a === 'pdelp') { const S = surf(sel), c = S && S.parts[+b.dataset.j]; if (!c) return; snap(); if (S.t === 'e') S.e.pp.splice(S.e.pp.indexOf(c), 1); else P.C.splice(P.C.indexOf(c), 1); keep(); ui(); return paint(); }
    if (a === 'pok') return photoOk();
    if (a === 'pno') { const S = PH && surf(PH.ref), c = S && S.parts[PH.j]; if (c && !c.r) { if (S.t === 'e') S.e.pp.splice(S.e.pp.indexOf(c), 1); else P.C.splice(P.C.indexOf(c), 1); keep(); ui(); } PH = null; e$('plph').hidden = true; return; }
    if (a === 'pside') { const E = P.E[sel.i]; snap(); E.sd = -side(P, E, faces(P)); keep(); toast('Rasm devorning boshqa tomoniga o\'tdi'); return ui(); }
    if (a === 'arop') { const u = new URL('arx.html', location.href).href; if (window.Android || window.AndroidBridge) location.href = 'googlechrome://navigate?url=' + encodeURIComponent(u); else location.href = u; return; }
    if (a === 'arin') return arIn();
    if (a === 'hopen') return report();
    if (a === 'ck') { CK = b.dataset.v; CE.md = 'cb'; return drawCE(); }
    if (a === 'cm') { CE.md = b.dataset.v; CE.cur = null; return drawCE(); }
    if (a === 'cbok') { if (CE.cur && CE.cur.p.length >= 2) { snap(); cAdd('cb', CE.cur); keep(); } CE.cur = null; return drawCE(); }
    if (a === 'cbx') { CE.cur = null; return drawCE(); }
    if (a === 'cund') { if (CE.cur) { CE.cur.p.pop(); if (!CE.cur.p.length) CE.cur = null; return drawCE(); } return; }
    if (a === 'cdel') { const S = surf(CE.ref), st = cStore(S), x = (b.dataset.w === 'c' ? st.cb : st.pt)[+b.dataset.j]; if (!x) return; snap(); const L = S.t === 'e' ? (b.dataset.w === 'c' ? S.e.cb : S.e.pt) : (b.dataset.w === 'c' ? P.cc : P.cp); L.splice(L.indexOf(x), 1); keep(); return drawCE(); }
    if (a === 'cclose') { if (CE && CE.cur && CE.cur.p.length >= 2) { snap(); cAdd('cb', CE.cur); keep(); } CE = null; e$('plph').hidden = true; ui(); return paint(); }
    if (a === 'ceil' && r3) { r3.ceil = !r3.ceil; r3.upd(); return ui(); }
    if (a === 'ins' && r3) { if (r3.ins && r3.fin) r3.fin(); r3.ins = !r3.ins; if (r3.ins) r3.ceil = true; r3.reset(); return ui(); }
  }
  function onChange(e) {
    const t = e.target; if (!P) return; const v = +String(t.value).replace(',', '.');
    if ((t.id === 'plL' || t.id === 'plT2') && md === 'tanla') return applyL();
    if (t.id === 'plH' || t.id === 'plT') { if (t.id === 'plH' && v >= 150 && v <= 1000) P.H = Math.round(v); if (t.id === 'plT' && v >= 3 && v <= 150) P.T = Math.round(v * 10) / 10; warn = solve(P); keep(); if (md === '3d') start3(); else paint(); return; }
    if (sel && sel.t === 'o' && ['ow', 'oh', 'os', 'ox'].indexOf(t.id) >= 0) {
      const E = P.E[sel.i], o = E.op[sel.j], l = len(P, E), x = Math.max(0, v || 0); snap();
      if (t.id === 'ow') o.w = Math.max(5, Math.min(l, x)); if (t.id === 'oh') o.h = Math.max(5, Math.min(P.H, x)); if (t.id === 'os') o.s = Math.min(P.H - 5, x);
      if (t.id === 'ox') o.x = x + o.w / 2;
      o.x = Math.max(o.w / 2, Math.min(l - o.w / 2, o.x)); keep(); ui(); paint();
    }
    if (sel && sel.t === 'r' && ['rw', 'rd', 'rh', 'rs'].indexOf(t.id) >= 0) {
      const r = P.R[sel.i], x = Math.max(0, v || 0); snap();
      if (r.t === 'b') { if (t.id === 'rw' && x >= 1) { const a = r.p[0]; r.p[1] = [a[0] + Math.cos(r.a) * x, a[1] + Math.sin(r.a) * x]; setBeam(r); } if (t.id === 'rd') r.d = Math.max(1, x); if (t.id === 'rh') r.h = Math.max(1, Math.min(P.H, x)); keep(); ui(); return paint(); }
      if (t.id === 'rw') r.w = Math.max(1, x); if (t.id === 'rd') r.d = Math.max(1, x); if (t.id === 'rh') r.h = Math.max(1, Math.min(P.H, x)); if (t.id === 'rs') r.s = Math.min(P.H - 1, x);
      const n = nearWallW(P, P.P, r.x, r.y, 200); if (n) placeR(P, r, n.i, n.t, n.s); keep(); ui(); paint();
    }
  }

  /* ---------- 3D ---------- */
  function three() {
    if (window.THREE) return Promise.resolve();
    return new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'three.min.js'; s.onload = ok; s.onerror = () => no(new Error('3D kutubxona yuklanmadi')); document.head.appendChild(s); });
  }
  function stop3() { if (r3) { r3.dispose(); r3 = null; } const el = e$('pl3'); if (el) el.innerHTML = ''; }
  function rnd(n) { let z = n * 9301 + 49297; return () => { z = (z * 9301 + 49297) % 233280; return z / 233280; }; }
  function parquet(T) { // laminat: taxtachalar, yog'och tolalari, choklar
    const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'), r = rnd(7), PH = 512 / 8;
    for (let row = 0; row < 8; row++) { const off = r() * 512; for (let k = -1; k < 3; k++) {
      const x0 = k * 256 + off % 256, y0 = row * PH, L = 30 + r() * 8; x.fillStyle = 'hsl(' + (27 + r() * 6) + ',' + (38 + r() * 12) + '%,' + L + '%)'; x.fillRect(x0, y0, 256, PH);
      for (let g = 0; g < 14; g++) { x.strokeStyle = 'rgba(' + (r() < .5 ? '60,32,12' : '255,225,180') + ',' + (0.05 + r() * 0.09) + ')'; x.lineWidth = 0.6 + r() * 1.6; x.beginPath(); const yy = y0 + r() * PH; x.moveTo(x0, yy); x.bezierCurveTo(x0 + 80, yy + (r() - .5) * 8, x0 + 170, yy + (r() - .5) * 8, x0 + 256, yy + (r() - .5) * 6); x.stroke(); }
      x.strokeStyle = 'rgba(35,18,6,.55)'; x.lineWidth = 1.4; x.strokeRect(x0 + .7, y0 + .7, 254.6, PH - 1.4); } }
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(0.55, 0.55); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t;
  }
  function plaster(T, base) { // bo'yalgan devor: juda mayda notekislik
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), r = rnd(3);
    x.fillStyle = base; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2600; i++) { const v = r(); x.fillStyle = v < .5 ? 'rgba(0,0,0,' + (0.012 + r() * 0.02) + ')' : 'rgba(255,255,255,' + (0.02 + r() * 0.03) + ')'; const sz = 1 + r() * 3; x.fillRect(r() * 256, r() * 256, sz, sz); }
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.encoding = T.sRGBEncoding; return t;
  }
  function brick(T) { // qora suvoq: g'isht devor (512 px = 1 m)
    const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'), r = rnd(5), bw = 128, bh = 512 / 12; x.fillStyle = '#b8b0a4'; x.fillRect(0, 0, 512, 512);
    for (let row = 0; row < 12; row++) { const off = row % 2 ? bw / 2 : 0; for (let k = -1; k < 5; k++) { const x0 = k * bw + off, y0 = row * bh; x.fillStyle = 'hsl(' + (8 + r() * 12) + ',' + (38 + r() * 20) + '%,' + (30 + r() * 14) + '%)'; x.fillRect(x0 + 2, y0 + 2, bw - 4, bh - 4);
      for (let g2 = 0; g2 < 40; g2++) { x.fillStyle = 'rgba(' + (r() < .5 ? '0,0,0' : '255,220,200') + ',' + (0.05 + r() * 0.1) + ')'; x.fillRect(x0 + 3 + r() * (bw - 10), y0 + 3 + r() * (bh - 10), 1 + r() * 4, 1 + r() * 3); } } }
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t;
  }
  function concrete(T) { // qora suvoq: beton pol/shift
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), r = rnd(9); x.fillStyle = '#a3a7aa'; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 4000; i++) { x.fillStyle = 'rgba(' + (r() < .5 ? '40,40,40' : '235,235,235') + ',' + (0.03 + r() * 0.07) + ')'; const z = 1 + r() * 3; x.fillRect(r() * 256, r() * 256, z, z); }
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(0.7, 0.7); t.encoding = T.sRGBEncoding; return t;
  }
  function wood(T) { const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d'), r = rnd(11); x.fillStyle = '#7a4a26'; x.fillRect(0, 0, 64, 256);
    for (let g = 0; g < 26; g++) { x.strokeStyle = 'rgba(' + (r() < .5 ? '40,20,6' : '200,150,100') + ',' + (0.08 + r() * 0.12) + ')'; x.lineWidth = 0.5 + r() * 2; x.beginPath(); const xx = r() * 64; x.moveTo(xx, 0); x.bezierCurveTo(xx + (r() - .5) * 10, 90, xx + (r() - .5) * 10, 170, xx + (r() - .5) * 6, 256); x.stroke(); }
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t; }
  async function start3() {
    stop3(); const el = e$('pl3');
    try { await three(); } catch (x) { el.innerHTML = '<div style="padding:20px">⚠️ ' + x.message + '</div>'; return; }
    if (md !== '3d') return;
    const T = THREE, H = P.H / 100, F = faces(P);
    // devor rasmlari
    const TX = {}, ids = []; P.E.forEach((e) => (e.pp || []).forEach((c) => { if (c.r) ids.push(c.r); })); P.C.forEach((c) => { if (c.r) ids.push(c.r); });
    await Promise.all(ids.map(async (id) => { try { const u = await MT.img(id); if (!u) return; const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; }); const t = new T.Texture(im); t.needsUpdate = true; TX[id] = t; } catch (x) { /* */ } }));
    const PNT = []; await Promise.all((P.pn || []).slice(0, 4).map(async (q, k) => { try { const u = await MT.img(q.i); if (!u) return; const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; }); const t = new T.Texture(im); t.minFilter = T.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; PNT[k] = t; } catch (x) { /* */ } }));
    if (md !== '3d') return;
    const R = new T.WebGLRenderer({ antialias: true });
    R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); el.appendChild(R.domElement);
    R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.05; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
    const sc = new T.Scene(); sc.background = new T.Color(0xe9eef4);
    sc.add(new T.HemisphereLight(0xf4f7ff, 0x9c8770, 0.62)); sc.add(new T.AmbientLight(0xffffff, 0.16));
    const dl = new T.DirectionalLight(0xfff4e2, 0.95); dl.castShadow = true; dl.shadow.mapSize.set(2048, 2048); dl.shadow.bias = -0.0004; dl.shadow.normalBias = 0.02; dl.shadow.radius = 4; sc.add(dl); sc.add(dl.target);
    const G = new T.Group(); sc.add(G);
    const tW = plaster(T, '#f1ede6'), tWd = wood(T);
    const mW = new T.MeshStandardMaterial({ color: 0xffffff, map: tW, roughness: 0.92, metalness: 0 }), mD = new T.MeshStandardMaterial({ map: tWd, roughness: 0.55 }), mG = new T.MeshStandardMaterial({ color: 0xbfe3f7, transparent: true, opacity: 0.32, roughness: 0.05, metalness: 0.1 }), mF = new T.MeshStandardMaterial({ color: 0xfafafa, roughness: 0.45 }), mC = new T.MeshStandardMaterial({ color: 0xfbfbfa, roughness: 0.95, side: T.DoubleSide }), mR = new T.MeshStandardMaterial({ color: 0xe9e4da, map: tW, roughness: 0.9 }), mPl = new T.MeshStandardMaterial({ color: 0xf7f7f5, roughness: 0.5 }), mH = new T.MeshStandardMaterial({ color: 0xb8bcc2, roughness: 0.25, metalness: 0.85 }), lm = new T.LineBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.18 });
    const mats = [], WM = [], PQ = [];
    let bx0 = 1e9, bz0 = 1e9, bx1 = -1e9, bz1 = -1e9;
    P.P.forEach((q) => { bx0 = Math.min(bx0, q[0] / 100); bz0 = Math.min(bz0, q[1] / 100); bx1 = Math.max(bx1, q[0] / 100); bz1 = Math.max(bz1, q[1] / 100); });
    if (bx0 > bx1) { bx0 = bz0 = -2; bx1 = bz1 = 2; }
    const cx = (bx0 + bx1) / 2, cz = (bz0 + bz1) / 2, span = Math.max(3, bx1 - bx0, bz1 - bz0);
    function wuv(ge, w, h, d) { const uv = ge.attributes.uv, S = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let i = 0; i < uv.count; i++) { const k = S[Math.floor(i / 4)] || [1, 1]; uv.setXY(i, uv.getX(i) * k[0], uv.getY(i) * k[1]); } uv.needsUpdate = true; }
    function box(w, h, d, x, y, z, ry, m, edge) { if (w <= 0.0005 || h <= 0.0005) return; const ge = new T.BoxGeometry(w, h, d), me = new T.Mesh(ge, m); if (m === mW || m === mR) wuv(ge, w, h, d); me.position.set(x, y, z); me.rotation.y = ry; me.castShadow = me.receiveShadow = m !== mG; G.add(me); if (edge) { const l = new T.LineSegments(new T.EdgesGeometry(ge), lm); l.position.copy(me.position); l.rotation.y = ry; G.add(l); } return me; }
    const MC = {}; function mat(id) { if (TX[id]) TX[id].encoding = T.sRGBEncoding; return MC[id] || (MC[id] = new T.MeshStandardMaterial({ map: TX[id], roughness: 0.9, side: T.DoubleSide })); }
    function quad(P4, UV, m) { const ge = new T.BufferGeometry(), o = [0, 1, 2, 0, 2, 3]; ge.setAttribute('position', new T.BufferAttribute(new Float32Array(o.flatMap((i) => P4[i])), 3)); ge.setAttribute('uv', new T.BufferAttribute(new Float32Array(o.flatMap((i) => UV[i])), 2)); ge.computeVertexNormals(); const me = new T.Mesh(ge, m); me.receiveShadow = true; G.add(me); return me; }
    P.E.forEach((e, ei) => {
      const A = P.P[e.a], Bq = P.P[e.b], l = len(P, e) / 100, TH = tk(P, e) / 100; if (l < 0.005) return;
      const ux = (Bq[0] - A[0]) / 100 / l, uz = (Bq[1] - A[1]) / 100 / l, ry = -Math.atan2(uz, ux);
      const at = (s, y, w, h, m, d, edge) => box(w, h, d || TH, A[0] / 100 + ux * s - cx, y, A[1] / 100 + uz * s - cz, ry, m, edge);
      // rasmlar: xona tomonidagi yuzaga, ichki uzunlik bo'yicha; har qism o'z oralig'iga (U — ichidan qaraganda chapdan)
      const parts = (e.pp || []).filter((c) => c.r && TX[c.r]); let photo = null;
      if (parts.length) {
        const sd = side(P, e, F), cr = corr(P, e, F), f0 = cr[0] / 100, f1 = l - cr[1] / 100, fl = Math.max(0.01, f1 - f0), nx = -uz * sd, nz = ux * sd, off = TH / 2 + 0.003;
        const Wp = (s, y) => [A[0] / 100 + ux * s - cx + nx * off, y, A[1] / 100 + uz * s - cz + nz * off], sOf = (U) => (sd > 0 ? f0 + U : f1 - U);
        photo = (s0, s1, y0, y1) => parts.forEach((c) => {
          const pa0 = (c.a0 || 0) / 100, pa1 = c.a1 > 0 ? c.a1 / 100 : fl; let U0 = sd > 0 ? s0 - f0 : f1 - s1, U1 = sd > 0 ? s1 - f0 : f1 - s0; U0 = Math.max(U0, pa0, 0); U1 = Math.min(U1, pa1, fl); if (U1 - U0 < 0.001) return;
          const uv = (U, y) => [(U - pa0) / (pa1 - pa0), y / H], m = mat(c.r);
          const qm = quad([Wp(sOf(U0), y1), Wp(sOf(U1), y1), Wp(sOf(U1), y0), Wp(sOf(U0), y0)], [uv(U0, y1), uv(U1, y1), uv(U1, y0), uv(U0, y0)], m); qm.userData.ei = ei; qm.userData.ph = 1; WM.push(qm); PQ.push(qm);
        });
      }
      const piece = (s0, s1, y0, y1) => { if (s1 - s0 <= 0.0005 || y1 - y0 <= 0.0005) return; { const wm = at((s0 + s1) / 2, (y0 + y1) / 2, s1 - s0, y1 - y0, mW, 0, 1); if (wm) { wm.userData.ei = ei; WM.push(wm); } } if (photo) photo(s0, s1, y0, y1); if (y0 === 0 && y1 > 0.08) at((s0 + s1) / 2, 0.035, s1 - s0, 0.07, mPl, TH + 0.024); };
      const ops = (e.op || []).slice().sort((p, q) => p.x - q.x); let c = -TH / 2;
      ops.forEach((o) => {
        const x0 = Math.max(0, (o.x - o.w / 2) / 100), x1 = Math.min(l, (o.x + o.w / 2) / 100), s = (o.k === 'w' ? o.s : 0) / 100, h = Math.min(H, o.h / 100);
        if (x0 > c) piece(c, x0, 0, H);
        const mid = (x0 + x1) / 2, w = x1 - x0;
        if (s > 0) piece(x0, x1, 0, s);
        if (s + h < H) piece(x0, x1, s + h, H);
        if (o.k === 'd') { at(mid, h / 2, w - 0.02, h - 0.01, mD, 0.04); at(mid, h + 0.035, w + 0.1, 0.07, mPl, TH + 0.03); at(x0 - 0.035, h / 2, 0.07, h, mPl, TH + 0.03); at(x1 + 0.035, h / 2, 0.07, h, mPl, TH + 0.03); at(x1 - 0.09, 1.0, 0.12, 0.025, mH, 0.12); }
        if (o.k === 'w') { at(mid, s + h / 2, w, h, mG, 0.02); at(mid, s - 0.02, w + 0.06, 0.04, mF, TH + 0.08); const fd = 0.07, fw = 0.06; at(mid, s + h - fw / 2, w, fw, mF, fd); at(mid, s + fw / 2, w, fw, mF, fd); at(x0 + fw / 2, s + h / 2, fw, h, mF, fd); at(x1 - fw / 2, s + h / 2, fw, h, mF, fd); at(mid, s + h / 2, 0.05, h - fw, mF, fd); }
        c = Math.max(c, x1);
      });
      if (l + TH / 2 > c) piece(c, l + TH / 2, 0, H);
    });
    (P.R || []).forEach((r) => box(r.w / 100, Math.min(r.h, P.H) / 100, r.d / 100, r.x / 100 - cx, r.t === 'b' ? H - Math.min(r.h, P.H) / 200 : (r.s + r.h / 2) / 100, r.y / 100 - cz, -r.a, mR, 1));
    const CM = {}, cmat = (c) => CM[c] || (CM[c] = new T.MeshStandardMaterial({ color: new T.Color(c), roughness: 0.45, emissive: new T.Color(c), emissiveIntensity: o.v ? 0.9 : 0 })), up = new T.Vector3(0, 1, 0);
    function seg(a, b, col) { const d = new T.Vector3().subVectors(b, a), L = d.length(); if (L < 0.002) return; const me = new T.Mesh(new T.CylinderGeometry(0.014, 0.014, L + 0.028, 10), cmat(col)); me.position.copy(a).addScaledVector(d, 0.5); me.quaternion.setFromUnitVectors(up, d.normalize()); me.castShadow = true; CG.add(me);
      const j = new T.Mesh(new T.SphereGeometry(0.014, 10, 8), cmat(col)); j.position.copy(b); CG.add(j); return me; }
    function dev(v, k, n) { // n — yuzaning normal yo'nalishi (xona tomonga)
      n = n || new T.Vector3(0, -1, 0); const g = new T.Group(), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), n);
      if (k === 'l') { const d = new T.Mesh(new T.CylinderGeometry(0.16, 0.16, 0.04, 28), new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff3d6, emissiveIntensity: 0.9, roughness: 0.4 })); d.rotation.x = Math.PI / 2; g.add(d); }
      else if (k === 'q') { const b = new T.Mesh(new T.CylinderGeometry(0.045, 0.045, 0.02, 20), mPl); b.rotation.x = Math.PI / 2; g.add(b); }
      else { const pl = new T.Mesh(new T.BoxGeometry(0.086, 0.086, 0.012), mPl); pl.castShadow = true; g.add(pl);
        if (k === 'r') { const so = new T.Mesh(new T.CylinderGeometry(0.026, 0.026, 0.008, 22), new T.MeshStandardMaterial({ color: 0xe5e5e5, roughness: 0.6 })); so.rotation.x = Math.PI / 2; so.position.z = 0.008; g.add(so);
          [-0.011, 0.011].forEach((x) => { const h = new T.Mesh(new T.CylinderGeometry(0.0035, 0.0035, 0.01, 8), new T.MeshBasicMaterial({ color: 0x222222 })); h.rotation.x = Math.PI / 2; h.position.set(x, 0, 0.011); g.add(h); }); }
        else { const kb = new T.Mesh(new T.BoxGeometry(0.06, 0.062, 0.01), new T.MeshStandardMaterial({ color: 0xfdfdfd, roughness: 0.35 })); kb.position.z = 0.009; g.add(kb); } }
      g.quaternion.copy(q); g.position.copy(v); CG.add(g); return g; }
    const fl = [], ce = [];
    const Cq = (x, z) => new T.Vector3(x / 100 - cx, H - 0.014, z / 100 - cz);
    const pq = parquet(T), mP = new T.MeshStandardMaterial({ map: pq, roughness: 0.55, metalness: 0, side: T.DoubleSide });
    F.forEach((f) => {
      const sh = new T.Shape(f.pts.map((k) => new T.Vector2(P.P[k][0] / 100 - cx, P.P[k][1] / 100 - cz)));
      const g1 = new T.ShapeGeometry(sh); g1.rotateX(Math.PI / 2); const m1 = new T.Mesh(g1, mP); m1.position.y = 0.002; m1.receiveShadow = true; G.add(m1); fl.push(m1); m1.userData.fl = 1; WM.push(m1);
      const m2 = new T.Mesh(g1.clone(), mC); m2.position.y = H; G.add(m2); ce.push(m2); m2.userData.cl = 1; WM.push(m2);
    });
    P.C.forEach((c) => { if (!c.r || !TX[c.r]) return; const y = H - 0.004, Q = (x, z) => [x / 100 - cx, y, z / 100 - cz];
      const qm = quad([Q(c.x0, c.y0), Q(c.x1, c.y0), Q(c.x1, c.y1), Q(c.x0, c.y1)], [[0, 1], [1, 1], [1, 0], [0, 0]], mat(c.r)); qm.userData.cl = 1; WM.push(qm); PQ.push(qm); ce.push(qm); });
    { const gp = new T.Mesh(new T.PlaneGeometry(span * 6, span * 6), new T.MeshStandardMaterial({ color: 0xd9dee5, roughness: 1 })); gp.rotation.x = -Math.PI / 2; gp.position.y = -0.003; gp.receiveShadow = true; G.add(gp); }
    dl.position.set(span * 0.55, H + span * 1.3, span * 0.8); dl.target.position.set(0, 0, 0); { const sc2 = dl.shadow.camera, k = span * 0.85 + 1; sc2.left = -k; sc2.right = k; sc2.top = k; sc2.bottom = -k; sc2.near = 0.5; sc2.far = span * 4 + 10; sc2.updateProjectionMatrix(); }
    const rl = []; F.slice(0, 4).forEach((f) => { const pl = new T.PointLight(0xfff1dc, 0.0, Math.max(4, Math.sqrt(f.area) / 60), 2); pl.position.set(f.c[0] / 100 - cx, H - 0.25, f.c[1] / 100 - cz); sc.add(pl); rl.push(pl); });
    const cam = new T.PerspectiveCamera(55, 1, 0.03, 300);
    const st = { th: 0.8, ph: 0.75, d: span * 1.6, tx: 0, tz: 0, yaw: 0, pit: 0, ex: 0, ez: 0 };
    const big = F.slice().sort((a, b) => b.area - a.area)[0];
    const o = { ceil: false, ins: false };
    function place() {
      if (o.ins) { cam.fov = 75; cam.position.set(st.ex, 1.6, st.ez); cam.lookAt(st.ex + Math.sin(st.yaw) * Math.cos(st.pit), 1.6 + Math.sin(st.pit), st.ez - Math.cos(st.yaw) * Math.cos(st.pit)); }
      else { cam.fov = 55; cam.position.set(st.tx + st.d * Math.sin(st.ph) * Math.sin(st.th), st.d * Math.cos(st.ph) + H / 3, st.tz + st.d * Math.sin(st.ph) * Math.cos(st.th)); cam.lookAt(st.tx, H / 3, st.tz); }
      cam.updateProjectionMatrix(); ce.concat(ceD).forEach((m) => { m.visible = o.ceil; }); if (o.v) PQ.forEach((m) => { m.visible = false; }); tool.visible = !!o.ins; if (o.ins && ov.hidden) { ov.hidden = false; showLab(); bar(); } if (!o.ins && !ov.hidden) { ov.hidden = true; menu(); } if (o.ins) o.go(); rl.forEach((l) => { l.intensity = o.ceil || o.ins ? 0.55 : 0; }); dl.intensity = o.ceil ? 0.35 : 0.95; R.render(sc, cam);
    }
    o.upd = place;
    o.reset = function () { Object.assign(st, { th: 0.8, ph: 0.75, d: span * 1.6, tx: 0, tz: 0, yaw: 0, pit: 0 }); if (big) { st.ex = big.c[0] / 100 - cx; st.ez = big.c[1] / 100 - cz; } else { st.ex = 0; st.ez = 0; } place(); };
    function rs() { const w = el.clientWidth || 300, h = el.clientHeight || 300; R.setSize(w, h); cam.aspect = w / h; place(); }
    const ro = new ResizeObserver(rs); ro.observe(el);
    const pp = new Map(); let pd = 0, last = null;
    const cvs = R.domElement;
    let mvd = 0, multi = false;
    cvs.addEventListener('pointerdown', (e) => { cvs.setPointerCapture(e.pointerId); pp.set(e.pointerId, [e.clientX, e.clientY]); last = [e.clientX, e.clientY]; if (pp.size === 1) { mvd = 0; multi = false; } else multi = true; if (pp.size === 2) { const a = [...pp.values()]; pd = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); } });
    cvs.addEventListener('pointermove', (e) => {
      if (!pp.has(e.pointerId)) return; pp.set(e.pointerId, [e.clientX, e.clientY]);
      if (pp.size === 2) { const a = [...pp.values()], d = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); if (pd) { if (o.ins) { const k = (d - pd) / 120; st.ex += Math.sin(st.yaw) * k; st.ez -= Math.cos(st.yaw) * k; } else st.d = Math.max(1, Math.min(80, st.d * pd / d)); } pd = d; return place(); }
      const dx = e.clientX - last[0], dy = e.clientY - last[1]; last = [e.clientX, e.clientY]; mvd += Math.abs(dx) + Math.abs(dy);
      if (o.ins) { st.yaw += dx * 0.005; st.pit = Math.max(-1.2, Math.min(1.2, st.pit - dy * 0.005)); } else { st.th -= dx * 0.008; st.ph = Math.max(0.08, Math.min(1.5, st.ph - dy * 0.006)); }
      place();
    });
    const pu = (e) => { const was = pp.has(e.pointerId); pp.delete(e.pointerId); pd = 0; if (was && !pp.size && !multi && mvd < 10 && o.ins && e.type === 'pointerup') { if (!pop.hidden) menu(); else if (o.dm) o.tap(e.clientX, e.clientY); } const v = [...pp.values()]; if (v.length) last = v[0]; };
    cvs.addEventListener('pointerup', pu); cvs.addEventListener('pointercancel', pu);
    cvs.addEventListener('wheel', (e) => { e.preventDefault(); if (o.ins) { const k = e.deltaY < 0 ? 0.3 : -0.3; st.ex += Math.sin(st.yaw) * k; st.ez -= Math.cos(st.yaw) * k; } else st.d = Math.max(1, Math.min(80, st.d * (e.deltaY < 0 ? 0.88 : 1.14))); place(); }, { passive: false });
    o.dispose = function () { ro.disconnect(); sc.traverse((x) => { if (x.geometry) x.geometry.dispose(); }); pq.dispose(); tW.dispose(); tWd.dispose(); Object.values(TX).forEach((t) => t.dispose()); Object.values(MC).forEach((m) => m.dispose()); Object.values(CM).forEach((m) => m.dispose()); R.dispose(); try { R.forceContextLoss(); } catch (x) { /* */ } };
    /* ---------- 🚶 ICHIDA YURISH (egasi reel'i, 2026-12-18): ko'rish rejimlari, kabel/qurilma chizish, asbob, joystik ---------- */
    const WG = P.E.map((e) => { const A = P.P[e.a], Bq = P.P[e.b], l = len(P, e) / 100, TH = tk(P, e) / 100; if (l < 0.005) return null;
      const ux = (Bq[0] - A[0]) / 100 / l, uz = (Bq[1] - A[1]) / 100 / l, sd = side(P, e, F), cr = corr(P, e, F), g0 = cr[0] / 100, g1 = l - cr[1] / 100;
      return { A, l, ux, uz, sd, g0, g1, nx: -uz * sd, nz: ux * sd, off: TH / 2 + 0.014, in: Math.max(0, (g1 - g0) * 100) }; });
    const Wq = (ei, U, y, o1) => { const w = WG[ei], sd = o1 ? -w.sd : w.sd, k = o1 ? -1 : 1, s = sd > 0 ? w.g0 + U / 100 : w.g1 - U / 100; return new T.Vector3(w.A[0] / 100 + w.ux * s - cx + k * w.nx * w.off, Math.min(H - 0.014, Math.max(0.014, y / 100)), w.A[1] / 100 + w.uz * s - cz + k * w.nz * w.off); }; // o1 — devorning narigi yuzi
    const Uof = (ei, X, Z, o1) => { const w = WG[ei], sd = o1 ? -w.sd : w.sd, s = (X - w.A[0] / 100) * w.ux + (Z - w.A[1] / 100) * w.uz; return Math.max(0, Math.min(w.in, (sd > 0 ? s - w.g0 : w.g1 - s) * 100)); };
    const cU = (ei, vi, o1) => { const w = WG[ei], sd = o1 ? -w.sd : w.sd, s = P.E[ei].a === vi ? 0 : w.l; return Math.max(0, Math.min(w.in, (sd > 0 ? s - w.g0 : w.g1 - s) * 100)); };
    const nm = (k) => (KN.find((z) => z[0] === k) || [0, k])[1];
    let CG = G, CGg = null; const ceD = [];
    o.v = 0; o.dm = null; o.cur = null; o.lb = true;
    // 🎥 video skan: 360° rasm devor/pol/shiftga turgan nuqtadan proyeksiya qilinadi
    const PNU = { n: { value: 0 } }; for (let k = 0; k < 4; k++) { PNU['t' + k] = { value: PNT[k] || null }; PNU['p' + k] = { value: new T.Vector3() }; PNU['a' + k] = { value: 0 }; }
    const mPN = new T.ShaderMaterial({ uniforms: PNU, side: T.DoubleSide, toneMapped: false,
      vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: 'uniform sampler2D t0; uniform sampler2D t1; uniform sampler2D t2; uniform sampler2D t3; uniform vec3 p0; uniform vec3 p1; uniform vec3 p2; uniform vec3 p3; uniform float a0; uniform float a1; uniform float a2; uniform float a3; uniform int n; varying vec3 vW;' +
        'vec2 eq(vec3 d, float a){ float c = cos(a), s = sin(a); vec3 r = vec3(c * d.x + s * d.z, d.y, -s * d.x + c * d.z); return vec2((atan(r.x, -r.z) + 3.14159265) / 6.2831853, (asin(clamp(r.y, -1.0, 1.0)) + 1.5707963) / 3.14159265); }' +
        'void main(){ float b = 1e9; int k = 0; float d0 = distance(vW.xz, p0.xz); if (n > 0) { b = d0; } if (n > 1) { float d = distance(vW.xz, p1.xz); if (d < b) { b = d; k = 1; } } if (n > 2) { float d = distance(vW.xz, p2.xz); if (d < b) { b = d; k = 2; } } if (n > 3) { float d = distance(vW.xz, p3.xz); if (d < b) { b = d; k = 3; } }' +
        'vec4 c; if (k == 0) c = texture2D(t0, eq(normalize(vW - p0), a0)); else if (k == 1) c = texture2D(t1, eq(normalize(vW - p1), a1)); else if (k == 2) c = texture2D(t2, eq(normalize(vW - p2), a2)); else c = texture2D(t3, eq(normalize(vW - p3), a3)); gl_FragColor = vec4(c.rgb, 1.0); }' });
    o.pnU = () => { let n = 0; (P.pn || []).slice(0, 4).forEach((q, k) => { if (!PNT[k]) return; PNU['p' + n].value.set(q.x / 100 - cx, (q.h || 150) / 100, q.y / 100 - cz); PNU['a' + n].value = (q.a || 0) * Math.PI / 180; PNU['t' + n].value = PNT[k]; n++; }); PNU.n.value = n; place(); };
    function lab(t, v, col) { const c = document.createElement('canvas'); c.width = 512; c.height = 96; const x = c.getContext('2d'); x.font = 'bold 40px system-ui,sans-serif'; const w = Math.min(504, x.measureText(t).width + 44);
      x.fillStyle = 'rgba(15,23,42,.84)'; x.beginPath(); if (x.roundRect) x.roundRect(256 - w / 2, 12, w, 72, 18); else x.rect(256 - w / 2, 12, w, 72); x.fill(); x.fillStyle = col || '#fff'; x.fillRect(256 - w / 2 + 14, 40, 12, 16); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, 256 + 8, 50);
      const tx = new T.CanvasTexture(c); tx.encoding = T.sRGBEncoding; const sp = new T.Sprite(new T.SpriteMaterial({ map: tx, transparent: true })); sp.scale.set(0.56, 0.105, 1); sp.position.copy(v); sp.renderOrder = 9; CG.add(sp); return sp; }
    function drawCab() {
      if (CGg) { G.remove(CGg); CGg.traverse((x) => { if (x.geometry) x.geometry.dispose(); if (x.isSprite) { x.material.map.dispose(); x.material.dispose(); } }); }
      CGg = new T.Group(); G.add(CGg); CG = CGg; ceD.length = 0;
      const one = (c, pts) => { const col = KCOL[c.k] || '#475569'; for (let i = 1; i < pts.length; i++) seg(pts[i - 1], pts[i], col);
        if (pts.length === 1 || (o.cur && o.cur.c === c)) { const j = new T.Mesh(new T.SphereGeometry(0.022, 14, 10), cmat(col)); j.position.copy(pts[pts.length - 1]); CG.add(j); }
        if (o.lb && pts.length >= 2) { const a = pts[pts.length - 1]; lab(nm(c.k) + ' · ' + mtr(plen(c.p)), new T.Vector3(a.x, a.y + 0.09, a.z), col); }
        if (o.cur && o.cur.c === c && pts.length >= 2) { const p0 = pts[pts.length - 2], p1 = pts[pts.length - 1], q0 = c.p[c.p.length - 2], q1 = c.p[c.p.length - 1]; lab(mtr(Math.hypot(q1[0] - q0[0], q1[1] - q0[1])), new T.Vector3().addVectors(p0, p1).multiplyScalar(0.5).add(new T.Vector3(0, -0.07, 0)), '#22d3ee'); } };
      P.E.forEach((e, ei) => { if (!WG[ei]) return; const w = WG[ei];
        (e.cb || []).forEach((c) => one(c, c.p.map((q) => Wq(ei, q[0], q[1], c.o))));
        (e.pt || []).forEach((q) => { const k = q.o ? -1 : 1, v = Wq(ei, q.q[0], q.q[1], q.o); v.x -= k * w.nx * 0.008; v.z -= k * w.nz * 0.008; dev(v, q.k, new T.Vector3(k * w.nx, 0, k * w.nz)); }); });
      P.cc.forEach((c) => one(c, c.p.map((q) => Cq(q[0], q[1]))));
      P.ar.forEach((r) => { const V = (q) => new T.Vector3((q[0] + r.o[0]) / 100 - cx, Math.min(H - 0.014, Math.max(0.014, q[1] / 100)), (q[2] + r.o[1]) / 100 - cz);
        r.cb.forEach((c) => { const pts = c.p.map(V), col = KCOL[c.k] || '#475569'; for (let i = 1; i < pts.length; i++) seg(pts[i - 1], pts[i], col); if (o.lb && pts.length >= 2) { const a = pts[pts.length - 1]; lab(nm(c.k) + ' · ' + mtr(arLen(c.p)), new T.Vector3(a.x, a.y + 0.09, a.z), col); } });
        r.dv.forEach((q) => dev(V(q.q), q.k, Math.abs(q.n[1]) > 0.5 ? undefined : new T.Vector3(q.n[0], 0, q.n[2]))); });
      P.cp.forEach((q) => { const v = Cq(q.q[0], q.q[1]); v.y = H - 0.02; ceD.push(dev(v, q.k)); });
    }
    sc.add(cam);
    const tool = new T.Group(); { // qo'ldagi asbob — passatij
      const red = new T.MeshStandardMaterial({ color: 0xd61f26, roughness: 0.5 }), stl = new T.MeshStandardMaterial({ color: 0xa3acb6, roughness: 0.3, metalness: 0.9 }), blk = new T.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.6 });
      [-1, 1].forEach((sg) => { const h = new T.Mesh(new T.BoxGeometry(0.022, 0.15, 0.024), red); h.position.set(sg * 0.017, -0.075, 0); h.rotation.z = sg * 0.13; tool.add(h);
        const g2 = new T.Mesh(new T.BoxGeometry(0.026, 0.022, 0.028), blk); g2.position.set(sg * 0.008, 0.004, 0); tool.add(g2);
        const j = new T.Mesh(new T.BoxGeometry(0.012, 0.065, 0.02), stl); j.position.set(sg * 0.007, 0.045, 0); j.rotation.z = -sg * 0.07; tool.add(j); });
      const pv = new T.Mesh(new T.CylinderGeometry(0.009, 0.009, 0.032, 12), stl); pv.rotation.x = Math.PI / 2; pv.position.y = 0.012; tool.add(pv); }
    tool.scale.setScalar(0.62); tool.position.set(0.15, -0.05, -0.36); tool.rotation.set(0.35, -0.6, -0.35); tool.visible = false; cam.add(tool);
    const grd = new T.GridHelper(span * 3, Math.max(6, Math.round(span * 6)), 0x22d3ee, 0x0e7490); grd.material.transparent = true; grd.material.opacity = 0.45; grd.position.y = 0.006; grd.visible = false; sc.add(grd);
    const tB = brick(T), tCn = concrete(T), VN = ['ODDIY KO\'RINISH', 'QORA SUVOQ', 'GOLOGRAFIK', 'HAQIQIY RASM'], VL = ['🏠 Oddiy ko\'rinish', '🧱 Qora suvoq (g\'isht, beton)', '✨ Golografik (kabellar yorqin)'].concat(PNT.some(Boolean) ? ['🎥 Haqiqiy rasm (video skan)'] : []);
    const SW = []; G.traverse((x) => { if (x.isMesh && [mW, mR, mP, mC].indexOf(x.material) >= 0) SW.push([x, x.material]); });
    function setV(v) { if (v === 3 && !PNT.some(Boolean)) v = 0; SW.forEach((z) => { z[0].material = v === 3 ? mPN : z[1]; }); if (v === 3) { o.pnU(); setV0(0); o.v = 3; PQ.forEach((m) => { m.visible = false; }); showLab(); return place(); } setV0(v); }
    o.setV = (v) => setV(v);
    function setV0(v) { o.v = v;
      mW.map = v === 1 ? tB : tW; mW.color.set(v === 2 ? 0x0b3b4f : 0xffffff); mW.transparent = v === 2; mW.opacity = v === 2 ? 0.3 : 1; mW.depthWrite = v !== 2; mW.needsUpdate = true;
      mR.map = v === 1 ? tB : tW; mR.needsUpdate = true;
      mP.map = v === 0 ? pq : v === 1 ? tCn : null; mP.color.set(v === 2 ? 0x06202c : 0xffffff); mP.needsUpdate = true;
      mC.map = v === 1 ? tCn : null; mC.color.set(v === 2 ? 0x0b3b4f : 0xfbfbfa); mC.transparent = v === 2; mC.opacity = v === 2 ? 0.18 : 1; mC.depthWrite = v !== 2; mC.needsUpdate = true;
      PQ.forEach((m) => { m.visible = v === 0; });
      lm.color.set(v ? 0x22d3ee : 0x64748b); lm.opacity = v ? 0.95 : 0.18;
      sc.background.set(v === 2 ? 0x04121c : v === 1 ? 0xd5dbe2 : 0xe9eef4); grd.visible = v === 2;
      Object.values(CM).forEach((m) => { m.emissiveIntensity = v ? 0.9 : 0; });
      showLab(); place(); }
    const ov = document.createElement('div'); ov.className = 'v3o'; ov.hidden = true;
    ov.innerHTML = '<div class="v3lab"><small>KO\'RISH REJIMI</small><b></b></div><div class="v3bar">' +
      [['vw', '👁', 'Ko\'rish rejimi'], ['cab', '〰', 'Kabel chizish'], ['dev', '🔌', 'Rozetka, viklyuchatel, chiroq'], ['lb', '🏷', 'Uzunlik yozuvlari'], ['und', '↶', 'Oxirgisini bekor qilish'], ['fs', '⤢', 'Butun ekran'], ['out', '🦅', 'Tepadan ko\'rish']].map((b) => '<button data-v3="' + b[0] + '" title="' + b[2] + '" aria-label="' + b[2] + '">' + b[1] + '</button>').join('') +
      '</div><div class="v3pop" hidden></div><div class="v3x" hidden></div><div class="v3inf"></div><button class="v3ok" data-v3="fin" hidden>✓ Kabelni tugatish</button><div class="v3joy" title="Yurish"><i></i></div>';
    el.appendChild(ov);
    const lab3 = ov.querySelector('.v3lab'), pop = ov.querySelector('.v3pop'), xh = ov.querySelector('.v3x'), inf = ov.querySelector('.v3inf'), okb = ov.querySelector('.v3ok'), joy = ov.querySelector('.v3joy'), knob = joy.firstChild;
    let labT = 0;
    function showLab() { lab3.querySelector('b').textContent = VN[o.v]; lab3.style.opacity = 1; clearTimeout(labT); labT = setTimeout(() => { lab3.style.opacity = 0; }, 2600); }
    function info() {
      if (o.cur) { const c = o.cur.c; inf.textContent = '〰 ' + nm(c.k) + ' · ' + mtr(plen(c.p)) + ' · ' + c.p.length + ' nuqta'; }
      else if (o.dm === 'cb') inf.textContent = '〰 ' + nm(CK) + ': devor yoki shiftni bosing';
      else if (o.dm) inf.textContent = PKD[o.dm][0] + ' ' + PKD[o.dm][1] + ': joyini bosing';
      else { const t = cabTot(), k = Object.keys(t); inf.textContent = k.length ? 'Jami: ' + k.map((x) => x + ' ' + mtr(t[x])).join(' · ') : '🚶 Yurish — o\'ngdagi doira, qarash — ekranni suring'; }
    }
    function bar() { const fs = e$('plv') && e$('plv').classList.contains('v3fs');
      ov.querySelectorAll('.v3bar button').forEach((b) => { const k = b.dataset.v3; b.classList.toggle('on', (k === 'cab' && o.dm === 'cb') || (k === 'dev' && !!o.dm && o.dm !== 'cb') || (k === 'lb' && o.lb) || (k === 'fs' && fs)); });
      xh.hidden = !o.dm; okb.hidden = !(o.cur && o.cur.c.p.length); info(); }
    function menu(k) { if (!k || (!pop.hidden && pop.dataset.k === k)) { pop.hidden = true; return; } pop.dataset.k = k; const bk = '<button data-v3="x">‹ Orqaga</button>', stp = o.dm ? '<button class="it" data-v3="stop">✋ Chizishni to\'xtatish</button>' : ''; let h = '';
      if (k === 'vw') h = '<h4>Ko\'rish rejimi' + bk + '</h4>' + VL.map((n, i) => '<button class="it' + (o.v === i ? ' on' : '') + '" data-v3="sv" data-i="' + i + '">' + n + '</button>').join('');
      if (k === 'cab') h = '<h4>Kabel turi' + bk + '</h4>' + KN.map((z) => '<button class="it' + (o.dm === 'cb' && CK === z[0] ? ' on' : '') + '" data-v3="sk" data-k="' + z[0] + '"><i style="background:' + KCOL[z[0]] + '"></i>' + z[1] + '</button>').join('') + stp;
      if (k === 'dev') h = '<h4>Qurilma qo\'yish' + bk + '</h4>' + Object.keys(PKD).map((z) => '<button class="it' + (o.dm === z ? ' on' : '') + '" data-v3="sd" data-k="' + z + '">' + PKD[z][0] + ' ' + PKD[z][1] + '</button>').join('') + '<div style="font-size:11px;opacity:.7;margin:6px 4px 0">Rozetka ~30 sm, viklyuchatel ~90 sm balandlikka o\'zi tekislanadi</div>' + stp;
      pop.innerHTML = h; pop.hidden = false; }
    function fin() { if (!o.cur) return; const c = o.cur.c, L = o.cur.ref.t === 'e' ? (P.E[o.cur.ref.i] || {}).cb || [] : P.cc; if (c.p.length < 2) { const j = L.indexOf(c); if (j >= 0) L.splice(j, 1); } o.cur = null; keep(); }
    o.fin = () => { fin(); o.dm = null; menu(); if (e$('plv')) e$('plv').classList.remove('v3fs'); };
    const vib = () => { try { if (navigator.vibrate) navigator.vibrate(12); } catch (x) { /* */ } };
    const rf = () => { drawCab(); bar(); place(); };
    o.undo = () => { if (!hist.length) return toast('Qaytaradigan narsa yo\'q'); const p = JSON.parse(hist.pop()); Object.keys(p).forEach((k) => { P[k] = p[k]; }); fix(P); o.cur = null; keep(); rf(); };
    const rc = new T.Raycaster(), v2 = new T.Vector2();
    function hitAt(x, y) { const r = cvs.getBoundingClientRect(); v2.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1); rc.setFromCamera(v2, cam); const hs = rc.intersectObject(G, true).filter((x) => x.object.isMesh && x.object.visible && !(CGg && isIn(x.object, CGg))); return hs[0] || null; }
    const isIn = (ob, gp) => { for (let x = ob; x; x = x.parent) { if (x === gp) return true; if (!x.visible) return false; } return false; };
    o.tap = (x, y) => {
      const h = hitAt(x, y); if (!h) return toast('Devor yoki shiftni bosing'); const u = h.object.userData, X = h.point.x + cx, Z = h.point.z + cz;
      if (u.fl) return toast('Polga emas — devor yoki shiftni bosing');
      if (u.ei == null && !u.cl) return toast('Bu yer eshik/deraza — devor yoki shiftni bosing');
      let ref, q;
      if (u.ei != null && WG[u.ei]) { const w = WG[u.ei], fn = h.face && !u.ph ? h.face.normal.clone().transformDirection(h.object.matrixWorld) : null, o1 = fn && fn.x * w.nx + fn.z * w.nz < -0.5 ? 1 : 0; ref = { t: 'e', i: u.ei, o: o1 }; q = [Uof(u.ei, X, Z, o1), Math.max(0, Math.min(P.H, h.point.y * 100))]; const ed = 6; if (q[1] < ed) q[1] = 0; if (q[1] > P.H - ed) q[1] = P.H; if (q[0] < ed) q[0] = 0; if (q[0] > WG[u.ei].in - ed) q[0] = WG[u.ei].in; }
      else if (u.cl) { ref = { t: 'c' }; q = [X * 100, Z * 100]; } else return;
      snap();
      if (o.dm !== 'cb') { const k = o.dm;
        if (ref.t === 'e') { if (k === 'r' && Math.abs(q[1] - 30) < 15) q[1] = 30; if (k === 'v' && Math.abs(q[1] - 90) < 15) q[1] = 90; const e = P.E[ref.i]; e.pt = e.pt || []; const d1 = { k, q: q.map(Math.round) }; if (ref.o) d1.o = 1; e.pt.push(d1); } else P.cp.push({ k, q: q.map(Math.round) });
        keep(); vib(); rf(); return toast(PKD[k][0] + ' ' + PKD[k][1] + ' qo\'yildi'); }
      const RN = (p) => p.map(Math.round), al = (pr, p) => { const dx = p[0] - pr[0], dy = p[1] - pr[1]; if (Math.abs(dx) < Math.abs(dy) * 0.3) p[0] = pr[0]; else if (Math.abs(dy) < Math.abs(dx) * 0.3) p[1] = pr[1]; return RN(p); };
      const nw = (r, pts) => { const c = { k: CK, p: pts }; if (r.o) c.o = 1; if (r.t === 'e') { const e = P.E[r.i]; e.cb = e.cb || []; e.cb.push(c); } else P.cc.push(c); o.cur = { ref: r, c }; };
      const C = o.cur;
      if (!C) nw(ref, [RN(q)]);
      else if (C.ref.t === ref.t && (ref.t === 'c' || (C.ref.i === ref.i && C.ref.o === ref.o))) C.c.p.push(al(C.c.p[C.c.p.length - 1], q));
      else { const pr = C.c.p[C.c.p.length - 1]; // boshqa yuzaga o'tdi — burchak/shift orqali ulanib davom etadi
        if (C.ref.t === 'e' && ref.t === 'e') { const e0 = P.E[C.ref.i], e1 = P.E[ref.i], sh = [e0.a, e0.b].find((v) => v === e1.a || v === e1.b);
          if (sh != null) { const u0 = cU(C.ref.i, sh, C.ref.o), u1 = cU(ref.i, sh, ref.o); if (Math.round(u0) !== pr[0]) C.c.p.push([Math.round(u0), pr[1]]); fin(); nw(ref, [[Math.round(u1), pr[1]]]); o.cur.c.p.push(al([u1, pr[1]], q)); }
          else { fin(); nw(ref, [RN(q)]); } }
        else if (C.ref.t === 'e') { const tp = Wq(C.ref.i, pr[0], P.H, C.ref.o); if (pr[1] !== P.H) C.c.p.push([pr[0], P.H]); fin(); nw(ref, [[Math.round((tp.x + cx) * 100), Math.round((tp.z + cz) * 100)]]); o.cur.c.p.push(al(o.cur.c.p[0], q)); }
        else { const U = Uof(ref.i, pr[0] / 100, pr[1] / 100, ref.o), tp = Wq(ref.i, U, P.H, ref.o), t2 = [Math.round((tp.x + cx) * 100), Math.round((tp.z + cz) * 100)]; if (t2[0] !== pr[0] || t2[1] !== pr[1]) C.c.p.push(t2); fin(); nw(ref, [[Math.round(U), P.H]]); o.cur.c.p.push(al([U, P.H], q)); } }
      keep(); vib(); rf();
    };
    ov.addEventListener('click', (ev) => { const b = ev.target.closest('[data-v3]'); if (!b) return; const a = b.dataset.v3;
      if (a === 'vw' || a === 'cab' || a === 'dev') return menu(a);
      if (a === 'x') return menu();
      if (a === 'sv') { menu(); return setV(+b.dataset.i); }
      if (a === 'sk') { fin(); CK = b.dataset.k; o.dm = 'cb'; menu(); return rf(); }
      if (a === 'sd') { fin(); o.dm = b.dataset.k; menu(); return rf(); }
      if (a === 'stop') { fin(); o.dm = null; menu(); return rf(); }
      if (a === 'fin') { fin(); return rf(); }
      if (a === 'lb') { o.lb = !o.lb; return rf(); }
      if (a === 'und') return o.undo();
      if (a === 'fs') { e$('plv').classList.toggle('v3fs'); return bar(); }
      if (a === 'out') { o.fin(); o.ins = false; o.reset(); return ui(); } });
    // yurish: joystik + klaviatura (W A S D / strelkalar), devordan o'tmaydi (eshikdan o'tadi)
    const K = {}; let jx = 0, jy = 0, raf = 0, tl = 0, bob = 0, jid = null;
    const onK = (ev) => { const tg = (ev.target && ev.target.tagName) || ''; if (/INPUT|TEXTAREA|SELECT/.test(tg)) return; const k = String(ev.key || '').toLowerCase(); if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].indexOf(k) < 0) return; K[k] = ev.type === 'keydown'; if (o.ins) ev.preventDefault(); };
    window.addEventListener('keydown', onK); window.addEventListener('keyup', onK);
    const free = (x, z, dx, dz) => { const L = Math.hypot(dx, dz); if (L < 1e-7) return true; rc.set(new T.Vector3(x, 1.0, z), new T.Vector3(dx / L, 0, dz / L)); rc.far = L + 0.28; const n = rc.intersectObjects(WM.filter((m) => m.userData.ei != null), false).length; rc.far = Infinity; return !n; };
    function loop(t) { raf = 0; if (!o.ins || r3 !== o) return; const dt = Math.min(0.05, tl ? (t - tl) / 1000 : 0); tl = t;
      let f = Math.hypot(jx, jy) > 0.15 ? -jy : 0, s = Math.hypot(jx, jy) > 0.15 ? jx : 0; if (K.w || K.arrowup) f += 1; if (K.s || K.arrowdown) f -= 1; if (K.a) s -= 1; if (K.d) s += 1; if (K.arrowleft) st.yaw -= 1.8 * dt; if (K.arrowright) st.yaw += 1.8 * dt;
      const sp = 1.5 * dt, sy = Math.sin(st.yaw), cy = Math.cos(st.yaw), dx = (sy * f + cy * s) * sp, dz = (-cy * f + sy * s) * sp;
      if (dx || dz) { if (free(st.ex, st.ez, dx, 0)) st.ex += dx; if (free(st.ex, st.ez, 0, dz)) st.ez += dz; bob += dt * 9; }
      tool.position.y = -0.05 + Math.sin(bob) * 0.005; place(); }
    o.go = () => { if (!raf) raf = requestAnimationFrame(loop); };
    o.pos = () => [st.ex, st.ez, st.yaw]; window.__r3pos = o.pos; window.__r3hit = (x, y) => { const h = hitAt(x, y), u = h && h.object.userData; return !u ? null : u.ei != null ? 'e' : u.cl ? 'c' : u.fl ? 'f' : '?'; };
    const jmv = (e) => { if (e.pointerId !== jid) return; const r = joy.getBoundingClientRect(), R0 = r.width / 2; let x = e.clientX - r.left - R0, y = e.clientY - r.top - R0; const L = Math.hypot(x, y); if (L > R0) { x *= R0 / L; y *= R0 / L; } jx = x / R0; jy = y / R0; knob.style.transform = 'translate(' + x + 'px,' + y + 'px)'; };
    joy.addEventListener('pointerdown', (e) => { jid = e.pointerId; try { joy.setPointerCapture(e.pointerId); } catch (x) { /* */ } jmv(e); e.preventDefault(); });
    joy.addEventListener('pointermove', jmv);
    const jup = (e) => { if (e.pointerId !== jid) return; jid = null; jx = jy = 0; knob.style.transform = ''; };
    joy.addEventListener('pointerup', jup); joy.addEventListener('pointercancel', jup);
    const d0 = o.dispose; o.dispose = function () { PNT.forEach((t) => t && t.dispose()); mPN.dispose(); if (raf) cancelAnimationFrame(raf); raf = 0; window.removeEventListener('keydown', onK); window.removeEventListener('keyup', onK); clearTimeout(labT); if (e$('plv')) e$('plv').classList.remove('v3fs'); if (CGg) CGg.traverse((x) => { if (x.isSprite) { x.material.map.dispose(); x.material.dispose(); } }); tB.dispose(); tCn.dispose(); d0(); };
    drawCab(); if (PNT.some(Boolean)) setV(3);
    r3 = o; o.reset(); rs(); ui();
  }
})();
