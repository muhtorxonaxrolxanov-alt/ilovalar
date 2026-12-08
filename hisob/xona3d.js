/* 🧊 Xona 3D (2026-12-08): devor rasmlari (to'g'rilangan) + kabellar + rozetka/viklyuchatel nuqtalari.
   Ilova (montaj.js) va mijoz sahifasi (m.html) ikkalasi ishlatadi. Koordinatalar: devor ichidan qaralganda
   x — chap burchakdan (sm), y — shiftdan pastga (sm). Xona: W (1- va 3-devor uzunligi), L (2- va 4-devor), H (balandlik). */
(function () {
  const KC = { '3x2.5': '#e11d48', '3x1.5': '#f97316', '2x1.5': '#eab308', '3x4': '#7c3aed', '3x6': '#9333ea', 'UTP': '#2563eb', 'TV': '#0891b2', 'boshqa': '#475569' };
  const PC = { r: '#16a34a', v: '#0284c7', l: '#facc15', q: '#78716c' };
  window.X3K = KC; window.X3P = PC;
  let tp = null;
  function three() {
    if (window.THREE) return Promise.resolve();
    if (!tp) tp = new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'three.min.js'; s.onload = ok; s.onerror = () => { tp = null; no(new Error('3D kutubxona yuklanmadi')); }; document.head.appendChild(s); });
    return tp;
  }
  // devor i: [boshlanish x, z, burilish]; o'q u — ichidan qaralganda o'ngga
  const WP = (W, L) => [[0, 0, 0], [W, 0, -Math.PI / 2], [W, L, Math.PI], [0, L, Math.PI / 2]];
  window.X3 = async function (el, room, img) {
    await three();
    const T = THREE, W = +room.W || 300, L = +room.L || 300, H = +room.H || 270;
    const cw = () => el.clientWidth || 320, ch = () => el.clientHeight || 300;
    const R = new T.WebGLRenderer({ antialias: true, alpha: false });
    R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); R.setSize(cw(), ch());
    if ('outputColorSpace' in R && T.SRGBColorSpace) R.outputColorSpace = T.SRGBColorSpace;
    el.innerHTML = ''; el.style.position = 'relative'; el.appendChild(R.domElement); R.domElement.style.touchAction = 'none'; R.domElement.style.display = 'block';
    const sc = new T.Scene(); sc.background = new T.Color('#dfe7f1');
    const cam = new T.PerspectiveCamera(50, cw() / ch(), 1, 20000);
    // pol
    const fl = new T.Mesh(new T.PlaneGeometry(W, L), new T.MeshBasicMaterial({ color: '#c9b79c' }));
    fl.rotation.x = -Math.PI / 2; fl.position.set(W / 2, 0, L / 2); sc.add(fl);
    { const g = []; for (let x = 0; x <= W; x += 50) g.push(x, 0.3, 0, x, 0.3, L); for (let z = 0; z <= L; z += 50) g.push(0, 0.3, z, W, 0.3, z); const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.Float32BufferAttribute(g, 3)); sc.add(new T.LineSegments(bg, new T.LineBasicMaterial({ color: 0xa8957a }))); }
    const walls = [], P = WP(W, L), need = [];
    for (let i = 0; i < 4; i++) {
      const len = i % 2 ? L : W, wd = (room.w || []).find((x) => +x.s === i) || {}, g = new T.Group();
      g.position.set(P[i][0], 0, P[i][1]); g.rotation.y = P[i][2];
      const mat = new T.MeshBasicMaterial({ color: wd.rimg ? '#ffffff' : '#eef2f7', side: T.FrontSide });
      const pl = new T.Mesh(new T.PlaneGeometry(len, H), mat); pl.position.set(len / 2, H / 2, 0); g.add(pl);
      if (wd.rimg && img) need.push(img(wd.rimg).then((u) => { if (!u) return; const im = new Image(); im.onload = () => { const tx = new T.Texture(im); if ('colorSpace' in tx && T.SRGBColorSpace) tx.colorSpace = T.SRGBColorSpace; tx.needsUpdate = true; mat.map = tx; mat.needsUpdate = true; draw(); }; im.src = u; }).catch(() => {}));
      const ed = new T.LineSegments(new T.EdgesGeometry(new T.PlaneGeometry(len, H)), new T.LineBasicMaterial({ color: '#334155' })); ed.position.copy(pl.position); g.add(ed);
      (wd.cb || []).forEach((c) => {
        const col = KC[c.k] || KC.boshqa, m = new T.MeshBasicMaterial({ color: col });
        for (let k = 1; k < (c.p || []).length; k++) {
          const a = c.p[k - 1], b = c.p[k], ax = +a[0], ay = H - a[1], bx = +b[0], by = H - b[1], dl = Math.hypot(bx - ax, by - ay); if (!dl) continue;
          const bx3 = new T.Mesh(new T.BoxGeometry(dl + 2.4, 2.4, 1.6), m); bx3.position.set((ax + bx) / 2, (ay + by) / 2, 1.4); bx3.rotation.z = Math.atan2(by - ay, bx - ax); g.add(bx3);
        }
      });
      (wd.pt || []).forEach((p) => {
        const s = p.k === 'q' ? 10 : 8, m = new T.Mesh(new T.BoxGeometry(s, s, 3), new T.MeshBasicMaterial({ color: PC[p.k] || '#64748b' }));
        m.position.set(+p.x, H - p.y, 2); g.add(m);
        const e2 = new T.LineSegments(new T.EdgesGeometry(m.geometry), new T.LineBasicMaterial({ color: '#0f172a' })); e2.position.copy(m.position); g.add(e2);
      });
      sc.add(g); walls.push({ g, n: new T.Vector3(Math.sin(P[i][2]), 0, Math.cos(P[i][2])), c: new T.Vector3(P[i][0] + Math.cos(P[i][2]) * len / 2, H / 2, P[i][1] - Math.sin(P[i][2]) * len / 2) });
    }
    // boshqaruv: tashqaridan aylanish (yaqin devor ko'rinmaydi) yoki ichidan qarash
    const tg = new T.Vector3(W / 2, H * 0.4, L / 2);
    let th = 0.7, ph = 0.95, rad = Math.max(W, L, H) * 1.9, inside = false, yaw = 0, pit = 0, fov = 50;
    function place() {
      if (inside) { cam.position.set(W / 2, Math.min(160, H * 0.6), L / 2); cam.fov = fov; const d = new T.Vector3(Math.sin(yaw) * Math.cos(pit), Math.sin(pit), Math.cos(yaw) * Math.cos(pit)); cam.lookAt(cam.position.clone().add(d)); }
      else { cam.fov = 50; cam.position.set(tg.x + rad * Math.sin(ph) * Math.sin(th), tg.y + rad * Math.cos(ph), tg.z + rad * Math.sin(ph) * Math.cos(th)); cam.lookAt(tg); }
      cam.updateProjectionMatrix();
      walls.forEach((w) => { w.g.visible = inside || w.n.dot(cam.position.clone().sub(w.c)) > 0; });
    }
    let raf = 0; function draw() { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; place(); R.render(sc, cam); }); }
    const pts = new Map(); let pd = 0;
    const cv = R.domElement;
    cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { const a = [...pts.values()]; pd = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); } });
    cv.addEventListener('pointermove', (e) => {
      if (!pts.has(e.pointerId)) return; const o = pts.get(e.pointerId), dx = e.clientX - o[0], dy = e.clientY - o[1]; pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 2) { const a = [...pts.values()], d = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); if (pd) zoom(pd / d); pd = d; draw(); return; }
      if (inside) { yaw -= dx * 0.006; pit = Math.max(-1.2, Math.min(1.2, pit + dy * 0.006)); } else { th -= dx * 0.008; ph = Math.max(0.12, Math.min(1.5, ph - dy * 0.008)); }
      draw();
    });
    const up = (e) => { pts.delete(e.pointerId); pd = 0; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    function zoom(k) { if (inside) fov = Math.max(25, Math.min(90, fov * k)); else rad = Math.max(Math.max(W, L) * 0.6, Math.min(Math.max(W, L) * 5, rad * k)); }
    cv.addEventListener('wheel', (e) => { e.preventDefault(); zoom(e.deltaY > 0 ? 1.1 : 0.9); draw(); }, { passive: false });
    // tugmalar
    const bar = document.createElement('div'); bar.className = 'x3bar';
    bar.innerHTML = '<button type="button" data-x="in">👁 Ichidan</button><button type="button" data-x="0">↺</button>';
    bar.style.cssText = 'position:absolute;right:8px;top:8px;display:flex;gap:6px';
    bar.querySelectorAll('button').forEach((b) => { b.style.cssText = 'border:0;border-radius:10px;padding:7px 10px;font-size:14px;background:rgba(15,23,42,.78);color:#fff;font-weight:600'; });
    bar.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.x === 'in') { inside = !inside; b.textContent = inside ? '🏠 Tashqaridan' : '👁 Ichidan'; } else { th = 0.7; ph = 0.95; rad = Math.max(W, L, H) * 1.9; yaw = 0; pit = 0; fov = 50; } draw(); };
    el.appendChild(bar);
    const hint = document.createElement('div'); hint.textContent = '☝️ Barmoq bilan aylantiring, ikki barmoq — yaqinlashtirish';
    hint.style.cssText = 'position:absolute;left:8px;bottom:8px;font-size:12px;background:rgba(255,255,255,.85);color:#0f172a;border-radius:8px;padding:3px 7px;pointer-events:none';
    el.appendChild(hint);
    const rs = () => { R.setSize(cw(), ch()); cam.aspect = cw() / ch(); draw(); };
    window.addEventListener('resize', rs);
    draw(); await Promise.all(need);
    return { dispose() { window.removeEventListener('resize', rs); cancelAnimationFrame(raf); R.dispose(); el.innerHTML = ''; }, redraw: draw };
  };
  /* Devor rasmi ustida kabellar va o'lchamlar (SVG) — ilova ham, mijoz sahifasi ham */
  window.X3wall = function (wd, W, H, esc) {
    const fz = Math.max(W, H) / 34, sw = Math.max(W, H) / 220, o = [];
    (wd.cb || []).forEach((c, ci) => {
      const col = KC[c.k] || KC.boshqa, p = c.p || [];
      if (p.length > 1) o.push('<polyline data-cb="' + ci + '" points="' + p.map((q) => q[0] + ',' + q[1]).join(' ') + '" fill="none" stroke="' + col + '" stroke-width="' + sw * 2.2 + '" stroke-linejoin="round" stroke-linecap="round"/>');
      for (let k = 1; k < p.length; k++) {
        const a = p[k - 1], b = p[k], len = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1])), hz = Math.abs(b[1] - a[1]) < 1, mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
        let t = len + ' sm';
        if (hz) t += ' · shiftdan ' + Math.round(a[1]); else if (Math.abs(b[0] - a[0]) < 1) t += ' · ' + (a[0] <= W / 2 ? 'chapdan ' + Math.round(a[0]) : 'o‘ngdan ' + Math.round(W - a[0]));
        o.push('<text x="' + mx + '" y="' + (hz ? my - sw * 3 : my) + '" ' + (hz ? 'text-anchor="middle"' : 'text-anchor="start" dx="' + sw * 4 + '"') + ' font-size="' + fz + '" stroke-width="' + fz * 0.22 + '" class="x3t">' + esc(t) + '</text>');
      }
      p.forEach((q) => o.push('<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + sw * 2 + '" fill="' + col + '"/>'));
    });
    (wd.pt || []).forEach((p, pi) => {
      const s = Math.max(W, H) / 45;
      o.push('<rect data-pt="' + pi + '" x="' + (p.x - s / 2) + '" y="' + (p.y - s / 2) + '" width="' + s + '" height="' + s + '" rx="' + s / 5 + '" fill="' + (PC[p.k] || '#64748b') + '" stroke="#0f172a" stroke-width="' + sw + '"/>');
      o.push('<text x="' + p.x + '" y="' + (p.y + s * 1.25) + '" text-anchor="middle" font-size="' + fz * 0.9 + '" stroke-width="' + fz * 0.2 + '" class="x3t">' + esc((p.n ? p.n + ' · ' : '') + 'poldan ' + Math.round(H - p.y) + ', ' + (p.x <= W / 2 ? 'chapdan ' + Math.round(p.x) : 'o‘ngdan ' + Math.round(W - p.x))) + '</text>');
    });
    return o.join('');
  };
  window.X3CSS = '.x3t{fill:#0f172a;paint-order:stroke;stroke:#fff;stroke-linejoin:round;font-weight:700;font-family:system-ui,Roboto,Arial,sans-serif}';
})();
