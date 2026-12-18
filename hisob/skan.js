/* 📡 OBYEKT SKANI → HAQIQIY 3D → MONTAJ (2026-12-18, egasi reel'i DhEMWWaILvK)
   Telefon ilovasi (Scaniverse, «Mesh» rejimi) xonani — pol, devor, rigel, shift — haqiqiy rasmi bilan skanerlaydi → GLB fayl.
   Bu modul faylni saqlaydi (IndexedDB hk_skan), ochadi (three r128 + GLTFLoader), ichida yurish/aylantirish va ustiga
   kabel, rozetka/viklyuchatel/chiroq, o'lchov chizish. Ma'lumot chizmada: P.sk=[{id,n,sz,t,rx,cb:[{k,p:[[x,y,z]]}],pt:[{k,p,n}],ms:[{a,b}]}] (metr, model koordinatasi). */
(function () {
  const SK = window.SKAN = {};
  const e$ = (id) => document.getElementById(id);
  let dbp = null;
  const db = () => dbp || (dbp = new Promise((ok, no) => { const r = indexedDB.open('hk_skan', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }));
  const idb = (m, ...a) => db().then((d) => new Promise((ok, no) => { const t = d.transaction('f', m === 'get' ? 'readonly' : 'readwrite'), q = t.objectStore('f')[m](...a); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }));
  SK.get = (id) => idb('get', id); SK.put = (id, b) => idb('put', b, id); SK.del = (id) => idb('delete', id).catch(() => {});
  const KN = [['3x2.5', 'Rozetka 3×2.5'], ['3x1.5', 'Chiroq 3×1.5'], ['2x1.5', '2×1.5'], ['3x4', 'Kuchli 3×4'], ['3x6', 'Kuchli 3×6'], ['UTP', 'Internet'], ['TV', 'TV'], ['boshqa', 'Boshqa']];
  const KCOL = { '3x2.5': '#e11d48', '3x1.5': '#f97316', '2x1.5': '#eab308', '3x4': '#7c3aed', '3x6': '#9333ea', 'UTP': '#2563eb', 'TV': '#0891b2', 'boshqa': '#475569' };
  const PKD = { r: ['🔌', 'Rozetka'], v: ['💡', 'Viklyuchatel'], l: ['🔆', 'Chiroq'], q: ['📦', 'Quti'] };
  const nm = (k) => (KN.find((z) => z[0] === k) || [0, k])[1];
  const L3 = (p) => { let t = 0; for (let i = 1; i < p.length; i++) t += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1], p[i][2] - p[i - 1][2]); return t; };
  const mtr = (m) => m.toFixed(2).replace('.', ',') + ' m';
  SK.len = L3; // metr
  SK.tot = (P) => { const t = {}; (P.sk || []).forEach((s) => (s.cb || []).forEach((c) => { t[c.k] = (t[c.k] || 0) + L3(c.p) * 100; })); return t; }; // sm
  SK.dev = (P) => { const t = {}; (P.sk || []).forEach((s) => (s.pt || []).forEach((q) => { t[q.k] = (t[q.k] || 0) + 1; })); return t; };
  function load(src) { return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error(src + ' yuklanmadi')); document.head.appendChild(s); }); }
  async function libs() { if (!window.THREE) await load('three.min.js'); if (!THREE.GLTFLoader) await load('GLTFLoader.js'); }
  SK.pick = function () { return new Promise((ok) => { const i = document.createElement('input'); i.type = 'file'; i.accept = '.glb,.gltf,model/gltf-binary,application/octet-stream'; i.style.display = 'none'; document.body.appendChild(i); i.onchange = () => { const f = (i.files || [])[0]; i.remove(); ok(f || null); }; i.click(); }); };
  SK.add = async function (P, f) { // f — File (.glb)
    if (!f) return null; if (!/\.glb$/i.test(f.name || '')) throw new Error('GLB fayl kerak (Scaniverse → Share/Export → GLB)');
    const buf = await f.arrayBuffer(); await libs(); await parse(buf); // ochilishini tekshirish
    const id = 'sk' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); await SK.put(id, new Blob([buf], { type: 'model/gltf-binary' }));
    P.sk = P.sk || []; const s = { id, n: (f.name || 'skan').replace(/\.glb$/i, '').slice(0, 40), sz: buf.byteLength, t: Date.now(), rx: 0, cb: [], pt: [], ms: [] }; P.sk.push(s); return s;
  };
  function parse(buf) { return new Promise((ok, no) => { try { new THREE.GLTFLoader().parse(buf, '', ok, (e) => no(new Error('Fayl ochilmadi: ' + ((e && e.message) || e)))); } catch (x) { no(x); } }); }

  /* ---------- ko'ruvchi ---------- */
  let V = null;
  SK.close = function () { if (!V) return false; if (V.pop && !V.pop.hidden) { V.pop.hidden = true; return true; } V.stop(); return true; };
  SK.open = async function (P, s, keep, onClose) {
    SK.close(); const host = e$('plv') || document.body, box = document.createElement('div'); box.id = 'skv';
    box.style.cssText = 'position:absolute;inset:0;z-index:30;background:#0b1220;display:flex;flex-direction:column;color:#fff';
    box.innerHTML = '<div style="display:flex;align-items:center;gap:8px;padding:8px 100px 8px 10px;background:#0f172a"><button data-sk="back" style="border:0;border-radius:12px;padding:8px 12px;font-size:16px;background:#1e293b;color:#fff">←</button><b style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">📡 ' + s.n.replace(/</g, '&lt;') + '</b></div>' +
      '<div class="pl3" style="position:relative;flex:1;background:#0b1220"><div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:15px" id="skld">⏳ Skan ochilyapti…</div></div>';
    host.appendChild(box);
    const el = box.querySelector('.pl3'), T = window.THREE;
    let gl = null;
    try { await libs(); const b = await SK.get(s.id); if (!b) throw new Error('Fayl shu telefonda yo\'q (boshqa telefonda qo\'yilgan)'); gl = await parse(await b.arrayBuffer()); }
    catch (x) { e$('skld').textContent = '⚠️ ' + x.message; box.querySelector('[data-sk="back"]').onclick = () => { box.remove(); V = null; if (onClose) onClose(); }; V = { stop() { box.remove(); V = null; if (onClose) onClose(); } }; return; }
    e$('skld').remove();
    const THR = window.THREE, R = new THR.WebGLRenderer({ antialias: true }); R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); R.outputEncoding = THR.sRGBEncoding; el.appendChild(R.domElement); R.domElement.style.touchAction = 'none';
    const sc = new THR.Scene(); sc.background = new THR.Color(0x0b1220); sc.add(new THR.HemisphereLight(0xffffff, 0x666666, 1.0));
    const cam = new THR.PerspectiveCamera(70, 1, 0.02, 500); sc.add(cam);
    const M = new THR.Group(); sc.add(M); const root = gl.scene || gl.scenes[0]; M.add(root);
    const meshes = [];
    root.traverse((o) => { if (!o.isMesh) return; meshes.push(o); const m0 = Array.isArray(o.material) ? o.material[0] : o.material; // skan rasmi — yorug'liksiz, aynan o'zi
      const mp = m0 && m0.map; if (mp) mp.encoding = THR.sRGBEncoding;
      o.material = mp ? new THR.MeshBasicMaterial({ map: mp, side: THR.DoubleSide }) : new THR.MeshBasicMaterial({ color: m0 && m0.color ? m0.color : 0xbbbbbb, vertexColors: !!o.geometry.attributes.color, side: THR.DoubleSide }); });
    const D = new THR.Group(); M.add(D); // montaj qatlami (model koordinatasida)
    const CUT = new THR.Plane(new THR.Vector3(0, -1, 0), 99);
    const st = { th: 0.8, ph: 0.9, d: 6, yaw: 0, pit: 0, ex: 0, ez: 0, ey: 1.6, c: new THR.Vector3() }, o = { walk: false, dm: null, cur: null, lb: true, ma: null };
    let bb = null;
    function orient() { M.rotation.set((s.rx || 0) * Math.PI / 2, 0, 0); M.updateMatrixWorld(true); bb = new THR.Box3().setFromObject(root); const c = bb.getCenter(new THR.Vector3()), sz = bb.getSize(new THR.Vector3()); M.position.x -= c.x; M.position.z -= c.z; M.position.y -= bb.min.y; M.updateMatrixWorld(true); bb = new THR.Box3().setFromObject(root);
      st.d = Math.max(2.5, Math.max(sz.x, sz.y, sz.z) * 1.3); st.c.set(0, Math.min(1.2, (bb.max.y - bb.min.y) / 2), 0); st.ex = 0; st.ez = 0; st.ey = Math.min(1.6, Math.max(0.5, (bb.max.y - bb.min.y) * 0.6)); }
    M.position.set(0, 0, 0); orient();
    function place() {
      if (o.walk) { cam.position.set(st.ex, st.ey, st.ez); cam.lookAt(st.ex + Math.sin(st.yaw) * Math.cos(st.pit), st.ey + Math.sin(st.pit), st.ez - Math.cos(st.yaw) * Math.cos(st.pit)); }
      else { cam.position.set(st.c.x + st.d * Math.sin(st.ph) * Math.sin(st.th), st.c.y + st.d * Math.cos(st.ph), st.c.z + st.d * Math.sin(st.ph) * Math.cos(st.th)); cam.lookAt(st.c); }
      tool.visible = o.walk; joy.style.display = o.walk ? '' : 'none'; R.clippingPlanes = o.walk || !bb ? [] : [CUT]; CUT.constant = bb ? bb.max.y - Math.min(0.35, (bb.max.y - bb.min.y) * 0.12) : 99; // tepadan — shift kesiladi (qo'g'irchoq uydek)
    }
    // qo'ldagi passatij
    const tool = new THR.Group(); { const red = new THR.MeshStandardMaterial({ color: 0xd61f26, roughness: 0.5 }), stl = new THR.MeshStandardMaterial({ color: 0xa3acb6, roughness: 0.3, metalness: 0.9 });
      [-1, 1].forEach((sg) => { const h = new THR.Mesh(new THR.BoxGeometry(0.022, 0.15, 0.024), red); h.position.set(sg * 0.017, -0.075, 0); h.rotation.z = sg * 0.13; tool.add(h); const j = new THR.Mesh(new THR.BoxGeometry(0.012, 0.065, 0.02), stl); j.position.set(sg * 0.007, 0.045, 0); j.rotation.z = -sg * 0.07; tool.add(j); }); }
    tool.scale.setScalar(0.62); tool.position.set(0.15, -0.05, -0.36); tool.rotation.set(0.35, -0.6, -0.35); cam.add(tool); sc.add(new THR.DirectionalLight(0xffffff, 0.6));
    // montajni chizish
    const CM = {}, cm = (c) => CM[c] || (CM[c] = new THR.MeshBasicMaterial({ color: new THR.Color(c) })), up = new THR.Vector3(0, 1, 0), V3 = (p) => new THR.Vector3(p[0], p[1], p[2]);
    function seg(a, b, col, r) { const d = new THR.Vector3().subVectors(b, a), L = d.length(); if (L < 0.002) return; const me = new THR.Mesh(new THR.CylinderGeometry(r, r, L, 10), cm(col)); me.position.copy(a).addScaledVector(d, 0.5); me.quaternion.setFromUnitVectors(up, d.normalize()); D.add(me); const j = new THR.Mesh(new THR.SphereGeometry(r, 10, 8), cm(col)); j.position.copy(b); D.add(j); }
    function lab(t, v, col) { const c = document.createElement('canvas'); c.width = 512; c.height = 96; const x = c.getContext('2d'); x.font = 'bold 40px system-ui,sans-serif'; const w = Math.min(504, x.measureText(t).width + 44); x.fillStyle = 'rgba(15,23,42,.86)'; x.beginPath(); if (x.roundRect) x.roundRect(256 - w / 2, 12, w, 72, 18); else x.rect(256 - w / 2, 12, w, 72); x.fill(); x.fillStyle = col || '#fff'; x.fillRect(256 - w / 2 + 14, 40, 12, 16); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, 264, 50);
      const tx = new THR.CanvasTexture(c); const sp = new THR.Sprite(new THR.SpriteMaterial({ map: tx, depthTest: false, transparent: true })); sp.scale.set(0.5, 0.094, 1); sp.position.copy(v); sp.renderOrder = 9; D.add(sp); }
    function dev(q) { const g = new THR.Group(), n = V3(q.n || [0, 0, 1]), k = q.k; const pl = new THR.Mesh(k === 'l' ? new THR.CylinderGeometry(0.12, 0.12, 0.03, 24) : new THR.BoxGeometry(0.086, 0.086, 0.014), new THR.MeshBasicMaterial({ color: k === 'l' ? 0xfff3c4 : 0xf8fafc }));
      if (k === 'l') pl.rotation.x = Math.PI / 2; g.add(pl); const ic = new THR.Mesh(new THR.CircleGeometry(0.025, 18), new THR.MeshBasicMaterial({ color: k === 'r' ? 0x16a34a : k === 'v' ? 0x0284c7 : k === 'l' ? 0xf59e0b : 0x78716c })); ic.position.z = k === 'l' ? 0.017 : 0.008; g.add(ic);
      g.quaternion.setFromUnitVectors(new THR.Vector3(0, 0, 1), n.normalize()); g.position.copy(V3(q.p)); D.add(g); if (o.lb) lab(PKD[k][0] + ' ' + PKD[k][1] + (q.h != null ? ' · ' + Math.round(q.h * 100) + ' sm' : ''), V3(q.p).add(new THR.Vector3(0, 0.12, 0)), '#22d3ee'); }
    function draw() {
      D.children.slice().forEach((x) => { D.remove(x); x.traverse((y) => { if (y.geometry) y.geometry.dispose(); if (y.isSprite) { y.material.map.dispose(); y.material.dispose(); } }); });
      (s.cb || []).forEach((c) => { const col = KCOL[c.k] || '#475569', P3 = c.p.map(V3); for (let i = 1; i < P3.length; i++) seg(P3[i - 1], P3[i], col, 0.013); if (P3.length === 1 || (o.cur === c)) { const j = new THR.Mesh(new THR.SphereGeometry(0.024, 14, 10), cm(col)); j.position.copy(P3[P3.length - 1]); D.add(j); }
        if (o.lb && P3.length >= 2) lab(nm(c.k) + ' · ' + mtr(L3(c.p)), P3[P3.length - 1].clone().add(new THR.Vector3(0, 0.09, 0)), col); });
      (s.pt || []).forEach(dev);
      (s.ms || []).forEach((m) => { const a = V3(m.a), b = V3(m.b); seg(a, b, '#facc15', 0.006); lab('📏 ' + mtr(a.distanceTo(b)), a.clone().add(b).multiplyScalar(0.5).add(new THR.Vector3(0, 0.06, 0)), '#facc15'); });
      if (o.ma) { const j = new THR.Mesh(new THR.SphereGeometry(0.02, 12, 8), cm('#facc15')); j.position.copy(V3(o.ma)); D.add(j); }
      info();
    }
    // tepa yozuv, panel, joystik (plan.js .v3* uslubi)
    const ov = document.createElement('div'); ov.className = 'v3o';
    ov.innerHTML = '<div class="v3bar">' + [['wk', '🚶', 'Ichida yurish / tepadan'], ['cab', '〰', 'Kabel chizish'], ['dev', '🔌', 'Rozetka, viklyuchatel, chiroq'], ['ms', '📏', 'O\'lchash (2 nuqta)'], ['lb', '🏷', 'Yozuvlar'], ['und', '↶', 'Bekor qilish'], ['rx', '↻', 'Skan yotib qolsa — tik qilish']].map((b) => '<button data-v3="' + b[0] + '" title="' + b[2] + '" aria-label="' + b[2] + '">' + b[1] + '</button>').join('') +
      '</div><div class="v3pop" hidden></div><div class="v3x" hidden></div><div class="v3inf"></div><button class="v3ok" data-v3="fin" hidden>✓ Kabelni tugatish</button><div class="v3joy" title="Yurish"><i></i></div>';
    el.appendChild(ov);
    const pop = ov.querySelector('.v3pop'), inf = ov.querySelector('.v3inf'), okb = ov.querySelector('.v3ok'), xh = ov.querySelector('.v3x'), joy = ov.querySelector('.v3joy'), knob = joy.firstChild;
    let CK = '3x2.5'; const H = [];
    const save = () => { try { keep(); } catch (x) { /* */ } }, snap = () => { H.push(JSON.stringify({ cb: s.cb, pt: s.pt, ms: s.ms })); if (H.length > 80) H.shift(); };
    function info() { if (o.cur) inf.textContent = '〰 ' + nm(o.cur.k) + ' · ' + mtr(L3(o.cur.p)) + ' · ' + o.cur.p.length + ' nuqta'; else if (o.dm === 'cb') inf.textContent = '〰 ' + nm(CK) + ': kabel o\'tadigan joyni bosing'; else if (o.dm === 'ms') inf.textContent = '📏 ' + (o.ma ? '2-nuqtani bosing' : '1-nuqtani bosing'); else if (o.dm) inf.textContent = PKD[o.dm][0] + ' ' + PKD[o.dm][1] + ': joyini bosing';
      else { const t = {}; (s.cb || []).forEach((c) => { t[c.k] = (t[c.k] || 0) + L3(c.p); }); const k = Object.keys(t); inf.textContent = k.length ? 'Jami: ' + k.map((x) => x + ' ' + mtr(t[x])).join(' · ') : (o.walk ? '🚶 Yurish — doira, qarash — ekranni suring' : 'Aylantirish — suring, yaqinlashtirish — 2 barmoq'); } }
    function bar() { ov.querySelectorAll('.v3bar button').forEach((b) => { const k = b.dataset.v3; b.classList.toggle('on', (k === 'wk' && o.walk) || (k === 'cab' && o.dm === 'cb') || (k === 'dev' && !!PKD[o.dm]) || (k === 'ms' && o.dm === 'ms') || (k === 'lb' && o.lb)); }); xh.hidden = !o.dm; okb.hidden = !o.cur; info(); }
    function menu(k) { if (!k || (!pop.hidden && pop.dataset.k === k)) { pop.hidden = true; return; } pop.dataset.k = k; const bk = '<button data-v3="x">‹ Orqaga</button>', stp = o.dm ? '<button class="it" data-v3="stop">✋ Chizishni to\'xtatish</button>' : '';
      pop.innerHTML = k === 'cab' ? '<h4>Kabel turi' + bk + '</h4>' + KN.map((z) => '<button class="it' + (o.dm === 'cb' && CK === z[0] ? ' on' : '') + '" data-v3="sk" data-k="' + z[0] + '"><i style="background:' + KCOL[z[0]] + '"></i>' + z[1] + '</button>').join('') + stp
        : '<h4>Qurilma qo\'yish' + bk + '</h4>' + Object.keys(PKD).map((z) => '<button class="it' + (o.dm === z ? ' on' : '') + '" data-v3="sd" data-k="' + z + '">' + PKD[z][0] + ' ' + PKD[z][1] + '</button>').join('') + stp;
      pop.hidden = false; }
    function fin() { if (!o.cur) return; if (o.cur.p.length < 2) { const j = s.cb.indexOf(o.cur); if (j >= 0) s.cb.splice(j, 1); } o.cur = null; save(); }
    const rc = new THR.Raycaster(), v2 = new THR.Vector2(), toast = (t) => { if (window.toast) window.toast(t); else inf.textContent = t; };
    function hit(x, y) { const r = R.domElement.getBoundingClientRect(); v2.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1); rc.setFromCamera(v2, cam); return rc.intersectObjects(meshes, false)[0] || null; }
    function tap(x, y) {
      const h = hit(x, y); if (!h) return toast('Skan ustini bosing');
      const nW = h.face ? h.face.normal.clone().transformDirection(h.object.matrixWorld) : new THR.Vector3(0, 1, 0); if (nW.dot(rc.ray.direction) > 0) nW.negate();
      const pW = h.point.clone().addScaledVector(nW, 0.012), L = (v) => D.worldToLocal(v.clone()), r3 = (v) => [+v.x.toFixed(3), +v.y.toFixed(3), +v.z.toFixed(3)];
      snap();
      if (o.dm === 'ms') { const p = r3(L(h.point)); if (!o.ma) { o.ma = p; H.pop(); } else { s.ms = s.ms || []; s.ms.push({ a: o.ma, b: p }); o.ma = null; save(); } return draw(); }
      if (PKD[o.dm]) { const nl = L(pW.clone().add(nW)).sub(L(pW)), hh = pW.y - (bb ? bb.min.y : 0); s.pt = s.pt || []; s.pt.push({ k: o.dm, p: r3(L(pW)), n: r3(nl), h: +hh.toFixed(2) }); save(); vib(); toast(PKD[o.dm][0] + ' ' + PKD[o.dm][1] + ' — poldan ' + Math.round(hh * 100) + ' sm'); return draw(); }
      // kabel: tik/yotiq tekislanadi (dunyo bo'yicha)
      if (o.cur && o.cur.p.length) { const pr = D.localToWorld(V3(o.cur.p[o.cur.p.length - 1])), dy = pW.y - pr.y, dh = Math.hypot(pW.x - pr.x, pW.z - pr.z); if (dh < Math.abs(dy) * 0.3) { pW.x = pr.x; pW.z = pr.z; } else if (Math.abs(dy) < dh * 0.3) pW.y = pr.y; o.cur.p.push(r3(L(pW))); }
      else { s.cb = s.cb || []; o.cur = { k: CK, p: [r3(L(pW))] }; s.cb.push(o.cur); }
      save(); vib(); draw(); bar();
    }
    const vib = () => { try { if (navigator.vibrate) navigator.vibrate(12); } catch (x) { /* */ } };
    ov.addEventListener('click', (ev) => { const b = ev.target.closest('[data-v3]'); if (!b) return; const a = b.dataset.v3;
      if (a === 'cab' || a === 'dev') return menu(a); if (a === 'x') return menu();
      if (a === 'sk') { fin(); CK = b.dataset.k; o.dm = 'cb'; o.ma = null; menu(); draw(); return bar(); }
      if (a === 'sd') { fin(); o.dm = b.dataset.k; o.ma = null; menu(); draw(); return bar(); }
      if (a === 'ms') { fin(); o.dm = o.dm === 'ms' ? null : 'ms'; o.ma = null; draw(); return bar(); }
      if (a === 'stop') { fin(); o.dm = null; menu(); draw(); return bar(); }
      if (a === 'fin') { fin(); draw(); return bar(); }
      if (a === 'lb') { o.lb = !o.lb; draw(); return bar(); }
      if (a === 'und') { if (!H.length) return toast('Qaytaradigan narsa yo\'q'); const p = JSON.parse(H.pop()); s.cb = p.cb || []; s.pt = p.pt || []; s.ms = p.ms || []; o.cur = null; o.ma = null; save(); draw(); return bar(); }
      if (a === 'rx') { s.rx = ((s.rx || 0) + 1) % 4; save(); M.position.set(0, 0, 0); orient(); place(); return toast('Skan aylantirildi — pol pastda bo\'lguncha bosing'); }
      if (a === 'wk') { o.walk = !o.walk; if (o.walk) { st.ex = 0; st.ez = 0; st.yaw = 0; st.pit = 0; } place(); return bar(); } });
    // boshqaruv: surish, 2 barmoq, bosish
    const pp = new Map(); let pd = 0, last = null, mvd = 0, multi = false; const cv = R.domElement;
    cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); pp.set(e.pointerId, [e.clientX, e.clientY]); last = [e.clientX, e.clientY]; if (pp.size === 1) { mvd = 0; multi = false; } else { multi = true; const a = [...pp.values()]; pd = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); } });
    cv.addEventListener('pointermove', (e) => { if (!pp.has(e.pointerId)) return; pp.set(e.pointerId, [e.clientX, e.clientY]);
      if (pp.size === 2) { const a = [...pp.values()], d = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); if (pd) { if (o.walk) { const k = (d - pd) / 150; st.ex += Math.sin(st.yaw) * k; st.ez -= Math.cos(st.yaw) * k; } else st.d = Math.max(0.5, Math.min(60, st.d * pd / d)); } pd = d; return; }
      const dx = e.clientX - last[0], dy = e.clientY - last[1]; last = [e.clientX, e.clientY]; mvd += Math.abs(dx) + Math.abs(dy);
      if (o.walk) { st.yaw += dx * 0.005; st.pit = Math.max(-1.3, Math.min(1.3, st.pit - dy * 0.005)); } else { st.th -= dx * 0.008; st.ph = Math.max(0.05, Math.min(3.0, st.ph - dy * 0.006)); } });
    const pu = (e) => { const was = pp.has(e.pointerId); pp.delete(e.pointerId); pd = 0; const v = [...pp.values()]; if (v.length) last = v[0];
      if (was && !pp.size && !multi && mvd < 10 && e.type === 'pointerup') { if (!pop.hidden) menu(); else if (o.dm) tap(e.clientX, e.clientY); } };
    cv.addEventListener('pointerup', pu); cv.addEventListener('pointercancel', pu);
    cv.addEventListener('wheel', (e) => { e.preventDefault(); if (o.walk) { const k = e.deltaY < 0 ? 0.25 : -0.25; st.ex += Math.sin(st.yaw) * k; st.ez -= Math.cos(st.yaw) * k; } else st.d = Math.max(0.5, Math.min(60, st.d * (e.deltaY < 0 ? 0.88 : 1.14))); }, { passive: false });
    let jx = 0, jy = 0, jid = null; const K = {};
    const jmv = (e) => { if (e.pointerId !== jid) return; const r = joy.getBoundingClientRect(), R0 = r.width / 2; let x = e.clientX - r.left - R0, y = e.clientY - r.top - R0; const l = Math.hypot(x, y); if (l > R0) { x *= R0 / l; y *= R0 / l; } jx = x / R0; jy = y / R0; knob.style.transform = 'translate(' + x + 'px,' + y + 'px)'; };
    joy.addEventListener('pointerdown', (e) => { jid = e.pointerId; try { joy.setPointerCapture(e.pointerId); } catch (x) { /* */ } jmv(e); e.preventDefault(); });
    joy.addEventListener('pointermove', jmv); const jup = (e) => { if (e.pointerId !== jid) return; jid = null; jx = jy = 0; knob.style.transform = ''; }; joy.addEventListener('pointerup', jup); joy.addEventListener('pointercancel', jup);
    const onK = (ev) => { const tg = (ev.target && ev.target.tagName) || ''; if (/INPUT|TEXTAREA|SELECT/.test(tg)) return; const k = String(ev.key || '').toLowerCase(); if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].indexOf(k) < 0) return; K[k] = ev.type === 'keydown'; if (o.walk) ev.preventDefault(); };
    window.addEventListener('keydown', onK); window.addEventListener('keyup', onK);
    const free = (x, z, dx, dz) => { const l = Math.hypot(dx, dz); if (l < 1e-7) return true; rc.set(new THR.Vector3(x, Math.max(0.3, st.ey - 0.6), z), new THR.Vector3(dx / l, 0, dz / l)); rc.far = l + 0.25; const n = rc.intersectObjects(meshes, false).length; rc.far = Infinity; return !n; };
    function rs() { const w = el.clientWidth || 300, h = el.clientHeight || 300; R.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    const ro = new ResizeObserver(rs); ro.observe(el); rs();
    let raf = 0, tl = 0, bob = 0;
    function loop(t) { raf = requestAnimationFrame(loop); const dt = Math.min(0.05, tl ? (t - tl) / 1000 : 0); tl = t;
      if (o.walk) { let f = Math.hypot(jx, jy) > 0.15 ? -jy : 0, sd = Math.hypot(jx, jy) > 0.15 ? jx : 0; if (K.w || K.arrowup) f += 1; if (K.s || K.arrowdown) f -= 1; if (K.a) sd -= 1; if (K.d) sd += 1; if (K.arrowleft) st.yaw -= 1.8 * dt; if (K.arrowright) st.yaw += 1.8 * dt;
        const sp = 1.3 * dt, sy = Math.sin(st.yaw), cy = Math.cos(st.yaw), dx = (sy * f + cy * sd) * sp, dz = (-cy * f + sy * sd) * sp; if (dx || dz) { if (free(st.ex, st.ez, dx, 0)) st.ex += dx; if (free(st.ex, st.ez, 0, dz)) st.ez += dz; bob += dt * 9; } tool.position.y = -0.05 + Math.sin(bob) * 0.005; }
      place(); R.render(sc, cam); }
    raf = requestAnimationFrame(loop);
    V = { pop, stop() { cancelAnimationFrame(raf); fin(); ro.disconnect(); window.removeEventListener('keydown', onK); window.removeEventListener('keyup', onK); sc.traverse((x) => { if (x.geometry) x.geometry.dispose(); if (x.material) { (Array.isArray(x.material) ? x.material : [x.material]).forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); }); } }); R.dispose(); try { R.forceContextLoss(); } catch (x) { /* */ } box.remove(); V = null; if (onClose) onClose(); } };
    box.querySelector('[data-sk="back"]').onclick = () => SK.close();
    SK._t = { tap, hit: (x, y) => !!hit(x, y), o, st, cam };
    draw(); bar(); place();
  };
})();
