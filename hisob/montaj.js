/* 🏠 Montaj va mijoz sahifasi (2026-12-08)
   Obyekt ichida: ⚡ shit rasmi (avtomatlar qayerga ketgani, 🤖 avtomatik topish), 📐 shit sxemasi (3D), 🧱 xonalar —
   har devor rasmi (4 burchak bilan to'g'rilanadi) ustida kabellar va o'lchamlar (sm), 🧊 3D xona, 📝 kelishuv, 👷 men haqimda.
   «Ulashish» → havola: …/hisob/m.html#<id> (Firestore pub/<id>, rasmlar pub/<id>_<rasm>) + qisqa yozuv.
   Rasmlar telefonda IndexedDB (hk_img) da, S ga kirmaydi (bulut hujjati 1 MB dan oshmasin). */
(function () {
  const MT = {}; window.MT = MT;
  const PAGE = SITE_HISOB + 'm.html?o=';
  const FS = () => 'https://firestore.googleapis.com/v1/projects/' + ((C.cfg && C.cfg.projectId) || 'elektrik-hisob') + '/databases/(default)/documents/pub/';
  const KN = [['3x2.5', 'Rozetka kabeli 3×2.5'], ['3x1.5', 'Chiroq kabeli 3×1.5'], ['2x1.5', '2×1.5'], ['3x4', 'Kuchli 3×4'], ['3x6', 'Kuchli 3×6'], ['UTP', 'Internet (UTP)'], ['TV', 'TV kabeli'], ['boshqa', 'Boshqa']];
  const PK = [['r', '🔌 Rozetka'], ['v', '💡 Viklyuchatel'], ['l', '🔆 Chiroq'], ['q', '📦 Quti']];
  const SN = ['1-devor', '2-devor', '3-devor', '4-devor'];
  const e$ = (id) => document.getElementById(id);
  /* ---------- rasm ombori (IndexedDB) ---------- */
  let dbp = null;
  const db = () => dbp || (dbp = new Promise((ok, no) => { const r = indexedDB.open('hk_img', 1); r.onupgradeneeded = () => r.result.createObjectStore('i'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }));
  const idb = (m, ...a) => db().then((d) => new Promise((ok, no) => { const t = d.transaction('i', m === 'get' ? 'readonly' : 'readwrite'), q = t.objectStore('i')[m](...a); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }));
  const IC = {};
  async function imgGet(id) {
    if (!id) return null; if (IC[id]) return IC[id];
    let u = null; try { u = await idb('get', id); } catch (e) { /* */ }
    if (!u) { // boshqa telefonda olingan bo'lsa — e'lon qilingan nusxadan
      const o = (S.objects || []).find((x) => x.pub && (JSON.stringify(x.mt || {}) + JSON.stringify(x.exp || [])).indexOf(id) >= 0) || ((S.prof || {}).pub && JSON.stringify(S.prof).indexOf(id) >= 0 ? S.objects.find((x) => x.pub) : null);
      if (o && o.pub) try { const j = await jf(FS() + o.pub + '_' + id); u = ((j.fields || {}).i || {}).stringValue || null; if (u) idb('put', u, id).catch(() => {}); } catch (e) { /* */ }
    }
    if (u) IC[id] = u; return u;
  }
  async function imgPut(u) { const id = 'i' + uid(); IC[id] = u; await idb('put', u, id); return id; }
  MT.img = imgGet; MT.put = imgPut;
  function shrink(file, max, q) { return new Promise((ok, no) => { const u = URL.createObjectURL(file), im = new Image(); im.onload = () => { const k = Math.min(1, max / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); URL.revokeObjectURL(u); ok({ u: cv.toDataURL('image/jpeg', q || 0.82), w: cv.width, h: cv.height }); }; im.onerror = () => { URL.revokeObjectURL(u); no(new Error('Rasmni ochib bo\'lmadi')); }; im.src = u; }); }
  function pick(multi) { return new Promise((ok) => { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; if (multi) i.multiple = true; else i.setAttribute('capture', 'environment'); i.style.display = 'none'; document.body.appendChild(i); i.onchange = () => { const L = [...(i.files || [])]; i.remove(); ok(L); }; i.click(); }); }
  /* ---------- holat ---------- */
  const mt = (o) => { o.mt = o.mt || {}; ['sh', 'rm'].forEach((k) => { if (!Array.isArray(o.mt[k])) o.mt[k] = []; }); return o.mt; };
  let O = null, V = null, ST = []; // V: {p:'main'|'sh'|'rm'|'wall'|'me', ...}
  const pv = () => { const d = e$('mtv'); return d; };
  function shell() {
    let d = e$('mtv'); if (d) return d;
    d = document.createElement('div'); d.id = 'mtv'; d.hidden = true; document.body.appendChild(d);
    const st = document.createElement('style');
    st.textContent = '#mtv{position:fixed;inset:0;z-index:60;background:var(--bg);overflow:auto;-webkit-overflow-scrolling:touch;padding:0 12px 90px}#mtv .mth{position:sticky;top:0;z-index:3;background:var(--bg);display:flex;align-items:center;gap:8px;padding:10px 0;border-bottom:1px solid var(--line,#e2e8f0);margin-bottom:10px}#mtv .mth h2{font-size:17px;margin:0;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
      '.mtg{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px;margin-top:8px}.mtg .th{position:relative;border-radius:12px;overflow:hidden;aspect-ratio:1;background:#cbd5e1;border:0;padding:0}.mtg .th img{width:100%;height:100%;object-fit:cover;display:block}.mtg .th span{position:absolute;left:0;right:0;bottom:0;background:rgba(15,23,42,.72);color:#fff;font-size:12px;padding:3px 4px;font-weight:600}' +
      '.mtw{position:relative;width:100%;user-select:none;-webkit-user-select:none;touch-action:manipulation;border-radius:10px;overflow:hidden;background:#0f172a}.mtw img{display:block;width:100%}.mtw svg{position:absolute;left:0;top:0;width:100%;height:100%}' +
      '.mtk{position:absolute;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;background:#2563eb;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.5);touch-action:none;color:#fff;font:700 12px system-ui;display:flex;align-items:center;justify-content:center}' +
      '.mtn{position:absolute;min-width:24px;height:24px;margin:-12px 0 0 -12px;border-radius:12px;background:#f59e0b;color:#111;font:800 13px system-ui;display:flex;align-items:center;justify-content:center;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.5);padding:0 4px}.mtbx{position:absolute;border:2px solid #f59e0b;border-radius:4px;pointer-events:none}' +
      '.mtl .r{display:flex;gap:6px;align-items:center;margin-top:6px}.mtl .r b{min-width:26px;height:26px;border-radius:13px;background:#f59e0b;color:#111;display:flex;align-items:center;justify-content:center;font-size:13px}.mtl input{flex:1;min-width:0;padding:8px;border-radius:10px;border:1px solid var(--line,#cbd5e1);background:var(--card);color:var(--text);font-size:15px}.mtl input.t{flex:0 0 78px}' +
      '.mtt{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}.mtt button{flex:1 1 auto;padding:9px 8px;border-radius:12px;border:2px solid var(--line,#cbd5e1);background:var(--card);color:var(--text);font-size:14px;font-weight:600}.mtt button.on{border-color:var(--acc,#2563eb);background:var(--acc,#2563eb);color:#fff}' +
      '.mt3{height:58vh;min-height:280px;border-radius:12px;overflow:hidden;margin-top:8px;background:#dfe7f1}.mtst{font-size:14px;margin-top:8px;min-height:18px}' + (window.X3CSS || '');
    document.head.appendChild(st);
    d.addEventListener('click', onClick);
    d.addEventListener('change', onChange);
    return d;
  }
  MT.open = function (o, p) { O = o; mt(o); ST = []; V = p || { p: 'main' }; const d = shell(); d.hidden = false; document.documentElement.style.overflow = 'hidden'; draw(); };
  MT.close = function () { const d = e$('mtv'); if (!d || d.hidden) return false; if (x3) { x3.dispose(); x3 = null; } if (ST.length) { V = ST.pop(); draw(); return true; } d.hidden = true; document.documentElement.style.overflow = ''; O = null; render(); return true; };
  const go = (v) => { ST.push(V); V = v; draw(); const d = e$('mtv'); if (d) d.scrollTop = 0; };
  { const ob = window.__back; window.__back = function () { const dl = e$('dlg'); if (dl && dl.open) { dl.close(); return true; } if (MT.close()) return true; return ob ? ob() : false; }; }
  const btn = (a, t, cls, x) => '<button class="b ' + (cls || '') + '" data-m="' + a + '"' + (x || '') + '>' + t + '</button>';
  const hdr = (t) => '<div class="mth"><button class="b" data-m="back">←</button><h2>' + t + '</h2></div>';
  let x3 = null;
  function draw() {
    const d = e$('mtv'); if (!d || !O) return;
    if (x3) { x3.dispose(); x3 = null; }
    const m = mt(O);
    if (V.p === 'main') d.innerHTML = vMain(m);
    else if (V.p === 'sh') d.innerHTML = vSh(m);
    else if (V.p === 'rm') d.innerHTML = vRm(m);
    else if (V.p === 'wall') d.innerHTML = vWall(m);
    else if (V.p === 'me') d.innerHTML = vMe();
    after();
  }
  /* ---------- asosiy ---------- */
  function vMain(m) {
    const PJ = pjList(), sx = m.sx && PJ.find((p) => p.id === m.sx.id);
    return hdr('🏠 ' + esc(O.name)) +
      (window.PLAN ? '<div class="card"><h3>📐 Uy chizmasi → 3D</h3><div class="hint">Butun kvartira yoki uyni barmoq bilan chizasiz: devorlar, eshik, derazalar. Keyin har devorni metr bilan o\'lchab yozasiz — chizma o\'zi to\'g\'rilanadi, pol va shifti bilan 3D uy paydo bo\'ladi.</div>' +
        (m.pl || []).map((p, i) => '<button class="b opt" data-m="pl" data-i="' + i + '" style="text-align:left">📐 <b>' + esc(p.n) + '</b> · ' + PLAN.sum(p) + '</button>').join('') +
        '<div class="acts">' + btn('vskan', '🎥 3D skan (video)') + btn('pladd', '+ Yangi chizma') + '</div></div>' : '') +
      '<div class="card"><h3>🔗 Mijoz sahifasi</h3><div class="hint">Mijozga havola yuborasiz. Havolada 3 ta tugma: <b>🏠 3D va montaj</b>, <b>💰 Hisob-kitob</b>, <b>👷 Usta haqida</b>.</div>' +
      (O.pub ? '<div class="hint" style="margin-top:6px">Havola: <a href="' + PAGE + O.pub + '" target="_blank" rel="noopener">' + esc(PAGE + O.pub) + '</a>' + (O.pubT ? '<br>Oxirgi yangilangan: ' + new Date(O.pubT).toLocaleString('ru-RU').slice(0, 17) : '') + '</div>' : '') +
      '<div class="acts">' + btn('send', '📤 Mijozga yuborish', 'p') + (O.pub ? btn('pub', '🔄 Yangilash') : '') + '</div><div class="mtst" id="mtst"></div></div>' +
      '<div class="card"><h3>⚡ Shit</h3>' +
      '<div class="hint">Shitni yig\'ib bo\'lgach rasmga oling. 🤖 avtomatlarni o\'zi topadi — siz faqat qaysi avtomat qayerga ketganini yozasiz.</div>' +
      '<div class="mtg">' + m.sh.map((s, i) => '<button class="th" data-m="sh" data-i="' + i + '"><img data-img="' + s.img + '" alt=""><span>⚡ ' + (s.d || []).length + ' ta</span></button>').join('') + '</div>' +
      '<div class="acts">' + btn('shadd', '📷 Shit rasmi') + '</div>' +
      '<div class="hint" style="margin-top:10px">📐 Shit sxemasi (3D): ' + (sx ? '<b>' + esc(sx.name) + '</b>' : (m.sx ? '<b>' + esc(m.sx.name) + '</b> (bu telefonda yo\'q)' : 'tanlanmagan')) + '</div>' +
      '<div class="acts">' + btn('sxpick', PJ.length ? '📐 Sxemani tanlash' : '📐 Sxema chizish') + (m.sx ? btn('sxno', '✕') : '') + '</div></div>' +
      '<div class="card"><h3>🧱 Xonalar va kabellar</h3><div class="hint">Har devorni rasmga olasiz, 4 burchagini belgilaysiz — kabel yo\'lini chizasiz. O\'lchamlar (sm) o\'zi chiqadi, 3D xona yig\'iladi.</div>' +
      m.rm.map((r, i) => '<button class="b opt" data-m="rm" data-i="' + i + '" style="text-align:left">🧱 <b>' + esc(r.n) + '</b> · ' + r.W + '×' + r.L + '×' + r.H + ' sm · ' + (r.w || []).filter((w) => w.rimg).length + '/4 devor · ' + sm((r.w || []).map((w) => (w.cb || []).length)) + ' kabel</button>').join('') +
      '<div class="acts">' + btn('rmadd', '+ Xona qo\'shish') + '</div></div>' +
      '<div class="card"><h3>📝 Kelishuv (dogovor)</h3><div class="hint">Mijoz bilan nimalarga kelishdingiz: muddat, kafolat, narx shartlari. Mijoz sahifasida «Hisob-kitob» ichida chiqadi.</div>' +
      '<textarea id="mtdg" rows="5" style="width:100%;margin-top:8px;font-size:15px;padding:10px;border-radius:12px;border:1px solid var(--line,#cbd5e1);background:var(--card);color:var(--text)" placeholder="Masalan: Ish 10 kunda tugaydi. Kafolat 1 yil. Materialni mijoz oladi.">' + esc(m.dg || '') + '</textarea></div>' +
      '<div class="card"><h3>👷 Men haqimda</h3><div class="hint">Hamma mijoz sahifasida «Usta haqida» tugmasida chiqadi: o\'zingiz, tajriba, qilgan ishlaringiz rasmlari.</div><div class="acts">' + btn('me', '✏️ To\'ldirish') + '</div></div>';
  }
  function pjList() { try { return JSON.parse(localStorage.getItem('shit_projects_v1') || '[]') || []; } catch (e) { return []; } }
  /* ---------- shit rasmi ---------- */
  function vSh(m) {
    const s = m.sh[V.i]; if (!s) { V = { p: 'main' }; return vMain(m); }
    const D = s.d || [];
    return hdr('⚡ Shit rasmi') +
      '<div class="acts" style="margin-top:0">' + btn('ai', '🤖 Avtomatlarni topish', 'p') + btn('shdel', '🗑', 'd') + '</div><div class="mtst" id="mtst"></div>' +
      '<div class="hint">Rasmda bosing — o\'sha joyga raqam qo\'yiladi. Raqamni bosib turing va suring — joyi o\'zgaradi.</div>' +
      '<div class="mtw" id="shw" style="margin-top:6px"><img data-img="' + s.img + '" alt="">' +
      D.map((x, i) => (x.w ? '<div class="mtbx" style="left:' + (x.x - x.w / 2) * 100 + '%;top:' + (x.y - x.h / 2) * 100 + '%;width:' + x.w * 100 + '%;height:' + x.h * 100 + '%"></div>' : '') + '<div class="mtn" data-n="' + i + '" style="left:' + x.x * 100 + '%;top:' + x.y * 100 + '%">' + (i + 1) + '</div>').join('') + '</div>' +
      '<div class="card mtl" style="margin-top:10px"><h3>Qaysi avtomat qayerga</h3>' + (D.length ? D.map((x, i) => '<div class="r"><b>' + (i + 1) + '</b><input class="t" data-f="t" data-i="' + i + '" value="' + esc(x.t || '') + '" placeholder="C16"><input data-f="to" data-i="' + i + '" value="' + esc(x.to || '') + '" placeholder="Qayerga: oshxona rozetkalari"><button class="b" data-m="ndel" data-i="' + i + '" style="padding:6px 9px">✕</button></div>').join('') : '<div class="hint">Hali yo\'q. «🤖 Avtomatlarni topish» ni bosing yoki rasmda bosing.</div>') + '</div>';
  }
  /* ---------- xona ---------- */
  function vRm(m) {
    const r = m.rm[V.i]; if (!r) { V = { p: 'main' }; return vMain(m); }
    r.w = r.w || [];
    return hdr('🧱 ' + esc(r.n)) +
      '<div class="hint">Xona: ' + r.W + ' × ' + r.L + ' sm, balandligi ' + r.H + ' sm. <b>1-devor</b> — eshikka qarama-qarshi devor, keyin soat strelkasi bo\'yicha 2, 3, 4.</div>' +
      '<div class="mtg" style="grid-template-columns:1fr 1fr">' + [0, 1, 2, 3].map((s) => { const w = r.w.find((x) => +x.s === s); return '<button class="th" data-m="wall" data-s="' + s + '">' + (w && (w.rimg || w.img) ? '<img data-img="' + (w.rimg || w.img) + '" alt="">' : '<div style="height:100%;display:flex;align-items:center;justify-content:center;font-size:30px">📷</div>') + '<span>' + SN[s] + ' · ' + (s % 2 ? r.L : r.W) + ' sm' + (w && w.cb && w.cb.length ? ' · ' + w.cb.length + ' kabel' : '') + '</span></button>'; }).join('') + '</div>' +
      '<div class="acts">' + btn('x3', '🧊 3D ko\'rish', 'p') + btn('rmed', '✏️ O\'lchamlar') + btn('rmdel', '🗑', 'd') + '</div><div class="mt3" id="mt3" hidden></div>';
  }
  /* ---------- devor ---------- */
  function vWall(m) {
    const r = m.rm[V.i]; if (!r) { V = { p: 'main' }; return vMain(m); }
    const w = r.w.find((x) => +x.s === V.s), W = V.s % 2 ? r.L : r.W, H = r.H;
    if (!w || !w.img) return hdr('🧱 ' + esc(r.n) + ' · ' + SN[V.s]) + '<div class="card"><div class="hint">Devorni to\'liq sig\'adigan qilib rasmga oling: 4 burchagi (shift va pol) ko\'rinsin.</div><div class="acts">' + btn('wimg', '📷 Rasmga olish', 'p') + '</div></div>';
    if (V.corner || !w.rimg) {
      const c = w.c || [[0.08, 0.08], [0.92, 0.08], [0.92, 0.92], [0.08, 0.92]]; w.c = c;
      return hdr('📐 ' + SN[V.s] + ' — burchaklar') + '<div class="hint">4 ta ko\'k doirachani devorning 4 burchagiga suring: ↖ shift-chap, ↗ shift-o\'ng, ↘ pol-o\'ng, ↙ pol-chap.</div>' +
        '<div class="mtw" id="crw" style="margin-top:8px"><img data-img="' + w.img + '" alt=""><svg viewBox="0 0 1 1" preserveAspectRatio="none"><polygon id="crp" points="' + c.map((p) => p.join(',')).join(' ') + '" fill="rgba(37,99,235,.18)" stroke="#60a5fa" stroke-width=".006"/></svg>' +
        c.map((p, i) => '<div class="mtk" data-k="' + i + '" style="left:' + p[0] * 100 + '%;top:' + p[1] * 100 + '%">' + ['↖', '↗', '↘', '↙'][i] + '</div>').join('') + '</div>' +
        '<div class="acts">' + btn('rect', '✓ Tayyor', 'p') + btn('wimg', '📷 Qayta olish') + '</div><div class="mtst" id="mtst"></div>';
    }
    const md = V.md || 'cb';
    return hdr('🧱 ' + SN[V.s] + ' · ' + W + '×' + H + ' sm') +
      '<div class="mtt">' + [['cb', '〰 Kabel']].concat(PK).map((k) => '<button data-m="md" data-v="' + k[0] + '" class="' + (md === k[0] ? 'on' : '') + '">' + k[1] + '</button>').join('') + '</div>' +
      (md === 'cb' ? '<div class="mtt">' + KN.map((k) => '<button data-m="kn" data-v="' + k[0] + '" class="' + ((V.kn || '3x2.5') === k[0] ? 'on' : '') + '" style="border-left:6px solid ' + (X3K[k[0]] || '#475569') + '">' + k[0] + '</button>').join('') + '</div>' : '') +
      '<div class="hint" id="mth">' + (md === 'cb' ? (V.cur ? 'Keyingi nuqtani bosing (to\'g\'ri chiziqqa o\'zi tekislanadi). Tugagach «✓ Kabel tugadi».' : 'Kabel boshlanadigan joyni bosing (masalan, shit yoki quti).') : 'Rasmda o\'rnatilgan joyni bosing.') + '</div>' +
      '<div class="mtw" id="ww" style="margin-top:6px"><img data-img="' + w.rimg + '" alt=""><svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" id="wsv">' + X3wall({ cb: (w.cb || []).concat(V.cur ? [V.cur] : []), pt: w.pt }, W, H, esc) + '</svg></div>' +
      '<div class="acts">' + (V.cur ? btn('cbok', '✓ Kabel tugadi', 'p') + btn('cbx', '✕ Bekor') : '') + btn('undo', '↩ Oxirgisini o\'chirish') + btn('corner', '📐 Burchaklar') + '</div>' +
      '<div class="card" style="margin-top:10px"><h3>Ro\'yxat</h3>' + ((w.cb || []).length + (w.pt || []).length ? (w.cb || []).map((c, i) => '<div class="row"><span><span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:' + (X3K[c.k] || '#475569') + '"></span> ' + esc(c.k) + (c.n ? ' · ' + esc(c.n) : '') + ' — ' + Math.round(cbLen(c)) + ' sm</span><button class="b" data-m="cbdel" data-i="' + i + '" style="padding:4px 9px">✕</button></div>').join('') + (w.pt || []).map((p, i) => '<div class="row"><span>' + (PK.find((k) => k[0] === p.k) || ['', '•'])[1] + (p.n ? ' · ' + esc(p.n) : '') + ' — poldan ' + Math.round(H - p.y) + ' sm</span><button class="b" data-m="ptdel" data-i="' + i + '" style="padding:4px 9px">✕</button></div>').join('') : '<div class="hint">Hali chizilmagan</div>') + '</div>';
  }
  const cbLen = (c) => { let s = 0; for (let k = 1; k < (c.p || []).length; k++) s += Math.hypot(c.p[k][0] - c.p[k - 1][0], c.p[k][1] - c.p[k - 1][1]); return s; };
  /* ---------- men haqimda ---------- */
  function vMe() {
    const P = S.prof = S.prof || {}; P.ph = P.ph || [];
    const inp = (k, l, ph, t) => '<label>' + l + '</label>' + (t === 'a' ? '<textarea data-p="' + k + '" rows="4" placeholder="' + ph + '">' + esc(P[k] || '') + '</textarea>' : '<input data-p="' + k + '" value="' + esc(P[k] || '') + '" placeholder="' + ph + '">');
    return hdr('👷 Men haqimda') + '<div class="card mtme">' + inp('name', 'Ismingiz', 'Muhtorxon') + inp('role', 'Kasbingiz', 'Elektrik usta') + inp('phone', 'Telefon', '+998 90 123 45 67') +
      inp('yr', 'Tajriba (yil)', '10') + inp('ab', 'O\'zingiz haqingizda', 'Uy va ofislarda elektr montaj, shit yig\'ish…', 'a') + inp('sv', 'Xizmatlar (har qatorga bittadan)', 'Elektr montaj\nShit yig\'ish\nChiroq o\'rnatish', 'a') +
      inp('tg', 'Telegram (@nom)', '@usta') + inp('ig', 'Instagram (@nom)', '@usta') + '</div>' +
      '<div class="card"><h3>📸 Qilgan ishlarimiz</h3><div class="hint">Eng yaxshi ishlaringiz rasmlari (12 tagacha). Bosib o\'chirasiz.</div><div class="mtg">' + P.ph.map((id, i) => '<button class="th" data-m="phdel" data-i="' + i + '"><img data-img="' + id + '" alt=""><span>✕ o\'chirish</span></button>').join('') + '</div><div class="acts">' + btn('phadd', '+ Rasm qo\'shish') + '</div></div>' +
      '<div class="card"><h3>🎬 Videolar</h3><div class="hint">Ishlaringiz videosi — telefondan (qisqa, ' + VMAX + ' MB gacha) yoki havola (YouTube, Instagram, Telegram). Mijoz «Usta haqida» da ko\'radi.</div>' +
      (P.vd || []).map((v, i) => '<div class="row"><span>' + (v.l ? '🔗 ' + esc(v.l.replace(/^https?:\/\/(www\.)?/, '').slice(0, 38)) : '🎬 Video ' + (i + 1) + ' · ' + (v.s / 1048576).toFixed(1) + ' MB') + '</span><button class="x" data-m="vddel" data-i="' + i + '" aria-label="Videoni o\'chirish">✕</button></div>').join('') +
      '<div class="acts">' + btn('vdadd', '🎬 Video qo\'shish') + btn('vdlink', '🔗 Video havolasi') + '</div></div>';
  }
  /* 🎬 videolar (2026-12-09): fayl IndexedDB da (data URL), e'londa pub/<id>_<video>_<n> bo'laklarga bo'linadi */
  const VMAX = 20, VCH = 900000;
  function pickV() { return new Promise((ok) => { const i = document.createElement('input'); i.type = 'file'; i.accept = 'video/*'; i.style.display = 'none'; document.body.appendChild(i); i.onchange = () => { const f0 = (i.files || [])[0]; i.remove(); ok(f0 || null); }; i.click(); }); }
  async function vdAdd() {
    const f0 = await pickV(); if (!f0) return;
    if (f0.size > VMAX * 1048576) { yesno('Video juda katta', (f0.size / 1048576).toFixed(0) + ' MB. ' + VMAX + ' MB gacha qisqa video tanlang yoki videoni Instagram/YouTube ga joylab «🔗 Video havolasi» bilan qo\'shing.', 'Tushunarli', () => {}); return; }
    toast('⏳ Video saqlanmoqda…');
    const u = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(r.error); r.readAsDataURL(f0); });
    const id = 'v' + uid(); IC[id] = u; await idb('put', u, id);
    const P = S.prof; (P.vd = P.vd || []).push({ id, t: f0.type || 'video/mp4', s: f0.size, n: Math.ceil(u.length / VCH) }); save(); draw(); toast('🎬 Video qo\'shildi');
  }
  function vdLink() {
    const d = e$('dlg');
    d.innerHTML = '<h3 style="margin:0">🔗 Video havolasi</h3><div class="hint">YouTube, Instagram yoki Telegram dagi video havolasini qo\'ying.</div><input id="vdl" inputmode="url" placeholder="https://…" style="width:100%;margin-top:8px"><div class="acts" style="margin-top:12px"><button class="b p" id="ok" style="flex:1">Qo\'shish</button><button class="b" id="no">Bekor</button></div>';
    d.showModal(); e$('no').onclick = () => d.close();
    e$('ok').onclick = () => { const v = e$('vdl').value.trim(); if (!/^https?:\/\/\S+$/i.test(v)) { toast('Havola https:// bilan boshlansin'); return; } d.close(); const P = S.prof; (P.vd = P.vd || []).push({ l: v }); save(); draw(); };
  }
  /* ---------- chizilgandan keyin ---------- */
  function after() {
    const d = e$('mtv');
    d.querySelectorAll('img[data-img]').forEach((im) => imgGet(im.dataset.img).then((u) => { if (u) im.src = u; }));
    d.querySelectorAll('.mtme input,.mtme textarea').forEach((x) => { x.style.cssText = 'width:100%;font-size:15px;padding:9px;border-radius:10px;border:1px solid var(--line,#cbd5e1);background:var(--card);color:var(--text);margin-bottom:6px'; });
    if (V.p === 'sh') shDrag();
    if (V.p === 'wall') { const crw = e$('crw'); if (crw) crDrag(crw); const ww = e$('ww'); if (ww) ww.onclick = wTap; }
  }
  function rel(el, e) { const b = el.getBoundingClientRect(); return [Math.max(0, Math.min(1, (e.clientX - b.left) / b.width)), Math.max(0, Math.min(1, (e.clientY - b.top) / b.height))]; }
  function shDrag() {
    const w = e$('shw'), s = mt(O).sh[V.i]; let dr = null, moved = false;
    w.addEventListener('pointerdown', (e) => { const n = e.target.closest('.mtn'); if (!n) return; dr = n; moved = false; n.setPointerCapture(e.pointerId); e.preventDefault(); });
    w.addEventListener('pointermove', (e) => { if (!dr) return; const p = rel(w, e); moved = true; dr.style.left = p[0] * 100 + '%'; dr.style.top = p[1] * 100 + '%'; });
    w.addEventListener('pointerup', (e) => { if (dr) { const i = +dr.dataset.n; if (moved) { const p = rel(w, e); Object.assign(s.d[i], { x: p[0], y: p[1] }); save(); } else { const inp = document.querySelector('#mtv input[data-f="to"][data-i="' + i + '"]'); if (inp) inp.focus(); } dr = null; return; }
      if (e.target.closest('.mtn')) return; const p = rel(w, e); s.d = s.d || []; s.d.push({ x: p[0], y: p[1], w: 0, h: 0, t: '', to: '' }); save(); draw(); setTimeout(() => { const inp = document.querySelector('#mtv input[data-f="t"][data-i="' + (s.d.length - 1) + '"]'); if (inp) inp.focus(); }, 50); });
  }
  function crDrag(el) {
    const r = mt(O).rm[V.i], w = r.w.find((x) => +x.s === V.s); let k = -1;
    el.addEventListener('pointerdown', (e) => { const h = e.target.closest('.mtk'); if (!h) return; k = +h.dataset.k; h.setPointerCapture(e.pointerId); e.preventDefault(); });
    el.addEventListener('pointermove', (e) => { if (k < 0) return; const p = rel(el, e); w.c[k] = p; const h = el.querySelector('.mtk[data-k="' + k + '"]'); h.style.left = p[0] * 100 + '%'; h.style.top = p[1] * 100 + '%'; e$('crp').setAttribute('points', w.c.map((q) => q.join(',')).join(' ')); });
    el.addEventListener('pointerup', () => { if (k >= 0) { k = -1; save(); } });
  }
  function wTap(e) {
    const r = mt(O).rm[V.i], w = r.w.find((x) => +x.s === V.s), W = V.s % 2 ? r.L : r.W, H = r.H, p = rel(e$('ww'), e);
    let x = Math.round(p[0] * W), y = Math.round(p[1] * H);
    const md = V.md || 'cb';
    if (md === 'cb') {
      if (!V.cur) V.cur = { k: V.kn || '3x2.5', p: [] };
      const L = V.cur.p, q = L[L.length - 1];
      if (q) { const dx = Math.abs(x - q[0]), dy = Math.abs(y - q[1]); if (dx < dy * 0.35) x = q[0]; else if (dy < dx * 0.35) y = q[1]; if (x === q[0] && y === q[1]) return; }
      // devor chetiga yaqin bo'lsa — chetga yopishadi
      if (x < W * 0.02) x = 0; if (x > W * 0.98) x = W; if (y < H * 0.02) y = 0; if (y > H * 0.98) y = H;
      L.push([x, y]); redrawWall(w, W, H);
    } else { w.pt = w.pt || []; ask(PK.find((k) => k[0] === md)[1], [{ k: 'n', l: 'Nomi (ixtiyoriy, masalan: televizor ostida)' }], (v) => { w.pt.push({ k: md, x, y, n: v.n || '' }); MT.re(); }, 'Qo\'yish'); }
  }
  MT.re = () => { if (O && !e$('mtv').hidden) draw(); };
  function redrawWall(w, W, H) { const sv = e$('wsv'); if (sv) sv.innerHTML = X3wall({ cb: (w.cb || []).concat(V.cur ? [V.cur] : []), pt: w.pt }, W, H, esc); const a = document.querySelector('#mtv [data-m="cbok"]'); if (!a && V.cur) draw(); else { const h = e$('mth'); if (h) h.textContent = 'Keyingi nuqtani bosing (to\'g\'ri chiziqqa o\'zi tekislanadi). Tugagach «✓ Kabel tugadi».'; } }
  /* ---------- 4 burchak → to'g'ri devor rasmi ---------- */
  function homog(src, dst) { // dst (x,y) → src (u,v)
    const A = [], B = [];
    for (let i = 0; i < 4; i++) { const [x, y] = dst[i], [u, v] = src[i]; A.push([x, y, 1, 0, 0, 0, -x * u, -y * u]); B.push(u); A.push([0, 0, 0, x, y, 1, -x * v, -y * v]); B.push(v); }
    const n = 8; for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; [A[c], A[p]] = [A[p], A[c]]; [B[c], B[p]] = [B[p], B[c]];
      for (let r = 0; r < n; r++) { if (r === c) continue; const f = A[r][c] / A[c][c]; for (let k = c; k < n; k++) A[r][k] -= f * A[c][k]; B[r] -= f * B[c]; } }
    return B.map((b, i) => b / A[i][i]);
  }
  async function rectify(w, W, H) {
    const u = await imgGet(w.img), im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
    const sc = document.createElement('canvas'); sc.width = im.width; sc.height = im.height; const sg = sc.getContext('2d'); sg.drawImage(im, 0, 0); const sd = sg.getImageData(0, 0, sc.width, sc.height).data;
    const ow = 1000, oh = Math.round(ow * H / W), dc = document.createElement('canvas'); dc.width = ow; dc.height = oh; const dg = dc.getContext('2d'), od = dg.createImageData(ow, oh), o = od.data;
    const h = homog(w.c.map((p) => [p[0] * im.width, p[1] * im.height]), [[0, 0], [ow, 0], [ow, oh], [0, oh]]), iw = im.width, ih = im.height;
    for (let y = 0; y < oh; y++) for (let x = 0; x < ow; x++) {
      const z = h[6] * x + h[7] * y + 1, sx = (h[0] * x + h[1] * y + h[2]) / z, sy = (h[3] * x + h[4] * y + h[5]) / z;
      const x0 = Math.floor(sx), y0 = Math.floor(sy), j = (y * ow + x) * 4; if (x0 < 0 || y0 < 0 || x0 >= iw - 1 || y0 >= ih - 1) { o[j + 3] = 255; continue; }
      const fx = sx - x0, fy = sy - y0, i00 = (y0 * iw + x0) * 4, i10 = i00 + 4, i01 = i00 + iw * 4, i11 = i01 + 4;
      for (let c = 0; c < 3; c++) o[j + c] = (sd[i00 + c] * (1 - fx) + sd[i10 + c] * fx) * (1 - fy) + (sd[i01 + c] * (1 - fx) + sd[i11 + c] * fx) * fy;
      o[j + 3] = 255;
    }
    dg.putImageData(od, 0, 0);
    return dc.toDataURL('image/jpeg', 0.8);
  }
  /* ---------- bosishlar ---------- */
  function st(t, bad) { const s = e$('mtst'); if (s) { s.textContent = t; s.style.color = bad ? '#dc2626' : ''; } }
  async function onClick(e) {
    const b = e.target.closest('[data-m]'); if (!b) return; const a = b.dataset.m, m = mt(O);
    if (a === 'back') return MT.close();
    if (a === 'send') return MT.share(O);
    if (a === 'pub') { st('⏳ Yangilanmoqda…'); try { await publish(O, st); st('✅ Havola yangilandi'); } catch (x) { st('⚠️ ' + x.message, 1); } return; }
    if (a === 'shadd') { const L = await pick(); if (!L.length) return; const r = await shrink(L[0], 1600, 0.85), id = await imgPut(r.u); m.sh.push({ id: uid(), img: id, d: [] }); save(); go({ p: 'sh', i: m.sh.length - 1 }); return aiFind(); }
    if (a === 'sh') return go({ p: 'sh', i: +b.dataset.i });
    if (a === 'pladd' || a === 'pl') return PLAN.open(O, a === 'pl' ? +b.dataset.i : -1, draw);
    if (a === 'vskan') return PLAN.open(O, (m.pl || []).length ? 0 : -1, draw, 'skan'); // 2026-12-19: video skan — bir bosishda kamera
    if (a === 'ai') return aiFind();
    if (a === 'shdel') return yesno('O\'chirasizmi?', 'Shit rasmi va undagi belgilar o\'chadi.', 'Ha, o\'chirish', () => { m.sh.splice(V.i, 1); save(); MT.close(); });
    if (a === 'ndel') { const s = m.sh[V.i]; s.d.splice(+b.dataset.i, 1); save(); return draw(); }
    if (a === 'sxpick') { const PJ = pjList(); if (!PJ.length) { location.href = 'sxema.html'; return; } const d = e$('dlg'); d.innerHTML = '<h3 style="margin:0 0 6px">📐 Qaysi shit sxemasi?</h3>' + PJ.map((p) => '<button class="b opt" data-px="' + esc(p.id) + '">' + esc(p.name || 'Shit') + ' · ' + ((p.S && p.S.devs) || []).length + ' qurilma</button>').join('') + '<button class="b opt" id="px_no">Yopish</button>'; d.showModal(); e$('px_no').onclick = () => d.close(); d.querySelectorAll('[data-px]').forEach((x) => x.onclick = () => { const p = PJ.find((q) => q.id === x.dataset.px); m.sx = { id: p.id, name: p.name || 'Shit' }; d.close(); save(); draw(); }); return; }
    if (a === 'sxno') { delete m.sx; save(); return draw(); }
    if (a === 'rmadd' || a === 'rmed') { const r0 = a === 'rmed' ? m.rm[V.i] : { n: (m.rm.length + 1) + '-xona', W: 400, L: 350, H: 280 };
      return ask(a === 'rmed' ? 'O\'lchamlar' : '🧱 Yangi xona', [{ k: 'n', l: 'Nomi (oshxona, zal…)', v: r0.n, req: 1 }, { k: 'W', l: '1- va 3-devor uzunligi (sm)', t: 'number', v: String(r0.W), req: 1 }, { k: 'L', l: '2- va 4-devor uzunligi (sm)', t: 'number', v: String(r0.L), req: 1 }, { k: 'H', l: 'Balandligi — poldan shiftgacha (sm)', t: 'number', v: String(r0.H), req: 1 }],
        (v) => { const W = Math.max(50, +v.W || 0), L = Math.max(50, +v.L || 0), H = Math.max(100, +v.H || 0); if (a === 'rmed') { Object.assign(r0, { n: v.n, W, L, H }); (r0.w || []).forEach((w) => { w.rimg = null; }); } else m.rm.push({ id: uid(), n: v.n, W, L, H, w: [] }); setTimeout(() => { if (a === 'rmadd') go({ p: 'rm', i: m.rm.length - 1 }); else draw(); }, 30); }, 'Saqlash'); }
    if (a === 'rm') return go({ p: 'rm', i: +b.dataset.i });
    if (a === 'rmdel') return yesno('O\'chirasizmi?', 'Xona, devor rasmlari va kabellar o\'chadi.', 'Ha, o\'chirish', () => { m.rm.splice(V.i, 1); save(); MT.close(); });
    if (a === 'x3') { const el = e$('mt3'); el.hidden = false; b.disabled = true; try { x3 = await X3(el, m.rm[V.i], imgGet); el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (x) { toast(x.message); } b.disabled = false; return; }
    if (a === 'wall') return go({ p: 'wall', i: V.i, s: +b.dataset.s });
    if (a === 'wimg') { const L = await pick(); if (!L.length) return; const r = m.rm[V.i]; let w = r.w.find((x) => +x.s === V.s); if (!w) { w = { s: V.s, cb: [], pt: [] }; r.w.push(w); } const z = await shrink(L[0], 1600, 0.85); w.img = await imgPut(z.u); w.rimg = null; w.c = null; V.corner = 1; save(); return draw(); }
    if (a === 'rect' || a === 'corner') {
      if (a === 'corner') { V.corner = 1; V.cur = null; return draw(); }
      const r = m.rm[V.i], w = r.w.find((x) => +x.s === V.s); st('⏳ Devor to\'g\'rilanmoqda…'); await new Promise((ok) => setTimeout(ok, 30));
      try { w.rimg = await imgPut(await rectify(w, V.s % 2 ? r.L : r.W, r.H)); V.corner = 0; save(); draw(); } catch (x) { st('⚠️ Bo\'lmadi: ' + x.message, 1); } return;
    }
    if (a === 'md') { V.md = b.dataset.v; V.cur = null; return draw(); }
    if (a === 'kn') { V.kn = b.dataset.v; if (V.cur) V.cur.k = V.kn; return draw(); }
    if (a === 'cbx') { V.cur = null; return draw(); }
    if (a === 'cbok') { const r = m.rm[V.i], w = r.w.find((x) => +x.s === V.s), c = V.cur; V.cur = null; if (!c || c.p.length < 2) return draw();
      return ask('〰 Kabel ' + c.k + ' · ' + Math.round(cbLen(c)) + ' sm', [{ k: 'n', l: 'Qayerga ketadi (ixtiyoriy)', v: '' }], (v) => { c.n = v.n || ''; w.cb = w.cb || []; w.cb.push(c); MT.re(); }, 'Saqlash'); }
    if (a === 'undo') { if (V.cur && V.cur.p.length) { V.cur.p.pop(); if (!V.cur.p.length) V.cur = null; return draw(); } const r = m.rm[V.i], w = r.w.find((x) => +x.s === V.s); if ((w.pt || []).length && (!(w.cb || []).length || (V.md && V.md !== 'cb'))) w.pt.pop(); else if ((w.cb || []).length) w.cb.pop(); save(); return draw(); }
    if (a === 'cbdel' || a === 'ptdel') { const r = m.rm[V.i], w = r.w.find((x) => +x.s === V.s); (a === 'cbdel' ? w.cb : w.pt).splice(+b.dataset.i, 1); save(); return draw(); }
    if (a === 'me') return go({ p: 'me' });
    if (a === 'phadd') { const L = await pick(1); const P = S.prof; P.ph = P.ph || []; for (const f0 of L.slice(0, 12 - P.ph.length)) { const z = await shrink(f0, 1280, 0.8); P.ph.push(await imgPut(z.u)); } save(); return draw(); }
    if (a === 'vdadd') return vdAdd().catch((x) => toast('Video saqlanmadi: ' + x.message));
    if (a === 'vdlink') return vdLink();
    if (a === 'vddel') return yesno('O\'chirasizmi?', 'Video «Usta haqida» dan olinadi.', 'Ha', () => { S.prof.vd.splice(+b.dataset.i, 1); MT.re(); });
    if (a === 'phdel') return yesno('O\'chirasizmi?', 'Rasm «Qilgan ishlarimiz» dan olinadi.', 'Ha', () => { S.prof.ph.splice(+b.dataset.i, 1); MT.re(); });
  }
  function onChange(e) {
    const t = e.target;
    if (t.id === 'mtdg') { mt(O).dg = t.value; save(); return; }
    if (t.dataset.f) { const s = mt(O).sh[V.i]; if (s && s.d[+t.dataset.i]) { s.d[+t.dataset.i][t.dataset.f] = t.value.trim(); save(); } return; }
    if (t.dataset.p) { S.prof = S.prof || {}; S.prof[t.dataset.p] = t.value.trim(); save(); }
  }
  /* ---------- 🤖 shit rasmidan avtomatlarni topish (server: Gemini) ---------- */
  let aiB = false;
  async function aiFind() {
    if (aiB) return; const s = mt(O).sh[V.i]; if (!s) return;
    if (!C.rt) { st('🤖 uchun bulutga kiring (⚙ Sozlamalar → Bulut). Hozircha rasmda o\'zingiz bosib belgilang.', 1); return; }
    aiB = true; st('🤖 Avtomatlar qidirilmoqda… ⏳ (10–30 soniya)');
    try {
      const u = await imgGet(s.img), j = await bzAsk({ img: u.split(',')[1], mime: 'image/jpeg', mode: 'shit' });
      const L = (j.devs || []).sort((a, b) => (Math.abs(a.y - b.y) > Math.max(a.h, b.h) * 0.6 ? a.y - b.y : a.x - b.x));
      const old = s.d || []; s.d = L.map((d) => { const o2 = old.find((x) => Math.abs(x.x - d.x) < 0.03 && Math.abs(x.y - d.y) < 0.03); return { x: d.x, y: d.y, w: d.w, h: d.h, k: d.k, t: d.t || (o2 && o2.t) || '', to: (o2 && o2.to) || '' }; }).concat(old.filter((x) => !L.some((d) => Math.abs(x.x - d.x) < 0.03 && Math.abs(x.y - d.y) < 0.03)));
      save(); draw(); st(L.length ? '✅ ' + L.length + ' ta qurilma topildi. Endi har biriga «qayerga» ni yozing.' : 'Topilmadi. Rasmda o\'zingiz bosib belgilang.', !L.length);
    } catch (x) { st('⚠️ ' + (/Failed to fetch|abort|timeout|Load failed|NetworkError/i.test(x.message) ? 'Internet yo\'q yoki sekin.' : x.message) + ' Rasmda o\'zingiz bosib belgilashingiz mumkin.', 1); }
    finally { aiB = false; }
  }
  /* ---------- e'lon qilish (Firestore pub) ---------- */
  const rnd = () => { const a = new Uint8Array(12); crypto.getRandomValues(a); return [...a].map((x) => 'abcdefghijkmnpqrstuvwxyz23456789'[x % 32]).join(''); };
  async function fsSet(id, fields) { return jf(FS() + id, { method: 'PATCH', headers: { 'content-type': 'application/json', Authorization: 'Bearer ' + await tok() }, body: JSON.stringify({ fields }) }); }
  const UPK = 'hk_pubimg';
  function data(o) {
    const c = oc(o), m = mt(o), P = S.prof || {}, PJ = pjList(), sx = m.sx && PJ.find((p) => p.id === m.sx.id);
    const imgs = new Set();
    const sh = m.sh.map((s) => { imgs.add(s.img); return { img: s.img, d: (s.d || []).map((x) => ({ x: +(+x.x).toFixed(4), y: +(+x.y).toFixed(4), w: +(+x.w || 0).toFixed(4), h: +(+x.h || 0).toFixed(4), t: x.t || '', to: x.to || '' })) }; });
    const rm = m.rm.map((r) => ({ n: r.n, W: r.W, L: r.L, H: r.H, w: (r.w || []).filter((w) => w.rimg).map((w) => { imgs.add(w.rimg); return { s: w.s, rimg: w.rimg, cb: w.cb || [], pt: w.pt || [] }; }) }));
    (P.ph || []).forEach((id) => imgs.add(id));
    return { d: { v: 1, t: Date.now(), n: o.name, cl: o.client || '', c: { total: c.total, got: c.got, left: c.left, work: c.work, bz: c.bz, xr: c.xr || 0 }, xr: (c.xL || []).map((x) => ({ l: xLab(x), c: x.cat || '', date: x.date || '', n: x.n || '', a: +x.a || 0 })), nv: (S.prof || {}).nv ? 1 : 0,
      rc: rcL(c).map((x) => ({ date: x.date || '', n: x.n || '', a: +x.a || 0 })), it: c.it.map((i) => ({ d: i.d, q: i.q, p: i.p })),
      bz: bzSort(c.bzL).map((x) => ({ date: x.date || '', a: +x.a || 0, ph: (x.ph || []).map((p) => (imgs.add(p), p)), it: (x.it || []).map((i) => ({ n: i.n, q: bzQ(i), p: +i.p || 0, s: (+i.q || 0) * (+i.p || 0) })) })),
      dg: m.dg || '', sh, rm, ar: (() => { const L = []; (m.pl || []).forEach((p) => (p.ar || []).forEach((r) => L.push({ H: r.H, P: r.P, cb: r.cb, dv: r.dv, an: r.an }))); return L.length ? L : undefined; })(), sxN: sx ? (sx.name || 'Shit') : '', sx: sx ? sx.S : null,
      pr: { name: P.name || '', role: P.role || '', phone: P.phone || '', yr: P.yr || '', ab: P.ab || '', sv: P.sv || '', tg: P.tg || '', ig: P.ig || '', ph: P.ph || [], vd: (P.vd || []).map((v) => (v.l ? { l: v.l } : { id: v.id, t: v.t, n: v.n })) }, ttl: S.title || '' }, imgs: [...imgs], vids: (P.vd || []).filter((v) => v.id) };
  }
  MT._data = (o) => data(o);
  async function publish(o, msg) {
    if (!C.rt) throw new Error('Havola uchun bulutga kiring (⚙ Sozlamalar → Bulut)');
    if (!o.pub) { o.pub = rnd(); save(); }
    const { d, imgs, vids } = data(o), done =(() => { try { return JSON.parse(localStorage.getItem(UPK) || '{}'); } catch (e) { return {}; } })(), me = C.uid;
    let n = 0;
    for (const id of imgs) {
      const k = o.pub + '_' + id; if (done[k]) continue;
      const u = await imgGet(id); if (!u) continue;
      msg && msg('⏳ Rasmlar yuklanmoqda… ' + (++n));
      await fsSet(k, { u: { stringValue: me }, i: { stringValue: u } });
      done[k] = 1; try { localStorage.setItem(UPK, JSON.stringify(done)); } catch (e) { /* */ }
    }
    for (const v of vids) { // video — 900 KB lik bo'laklar
      const k = o.pub + '_' + v.id; if (done[k]) continue;
      const u = await imgGet(v.id); if (!u) continue;
      for (let i = 0; i < v.n; i++) { msg && msg('⏳ Video yuklanmoqda… ' + Math.round(i / v.n * 100) + '%'); await fsSet(k + '_' + i, { u: { stringValue: me }, i: { stringValue: u.slice(i * VCH, (i + 1) * VCH) } }); }
      done[k] = 1; try { localStorage.setItem(UPK, JSON.stringify(done)); } catch (e) { /* */ }
    }
    msg && msg('⏳ Hisob yuborilmoqda…');
    await fsSet(o.pub, { u: { stringValue: me }, d: { stringValue: JSON.stringify(d) }, t: { integerValue: String(d.t) } });
    o.pubT = d.t; o.pubD = 1; save();
    try { const H = JSON.parse(localStorage.getItem('hk_pubh') || '{}'); const d2 = Object.assign({}, d); delete d2.t; H[o.pub] = JSON.stringify(d2); localStorage.setItem('hk_pubh', JSON.stringify(H)); } catch (e) { /* */ }
    return PAGE + o.pub;
  }
  MT.publish = publish;
  /* Havola o'zi yangilanadi (2026-12-08): havolasi bor obyekt o'zgarsa — 15 soniyada bir tekshirib, jimgina qayta e'lon qilinadi (havola o'sha-o'sha) */
  const PHK = 'hk_pubh', hsh = (o) => { const d = data(o).d; delete d.t; return JSON.stringify(d); };
  let apB = false;
  async function autoPub() {
    if (apB || !C.rt || !navigator.onLine) return; apB = true;
    try {
      let H = {}; try { H = JSON.parse(localStorage.getItem(PHK) || '{}'); } catch (e) { /* */ }
      for (const o of (S.objects || []).filter((x) => x.pub)) {
        const h = hsh(o); if (H[o.pub] === h) continue;
        if (H[o.pub] === undefined && o.pubT && !o.pubD) { H[o.pub] = h; continue; } // boshqa telefonda e'lon qilingan — birinchi marta solishtirish uchun eslab qolamiz
        try { await publish(o); H[o.pub] = h; o.pubD = 1; } catch (e) { break; }
      }
      try { localStorage.setItem(PHK, JSON.stringify(H)); } catch (e) { /* */ }
    } finally { apB = false; }
  }
  MT.autoPub = autoPub;
  setInterval(autoPub, 15000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') autoPub(); });
  /* 2026-12-09 egasi: yozuv qisqa, faqat BITTA havola */
  MT.line = (o) => '«' + o.name + '» obyekti bo\'yicha hisob-kitob, montaj va kelishuvlar:';
  MT.text = function (o, link) { return MT.line(o) + '\n' + link; };
  MT.share = async function (o) {
    const d = e$('dlg');
    d.innerHTML = '<h3 style="margin:0 0 4px">📤 Mijozga havola</h3><div class="hint">' + esc(o.name) + (o.phone ? ' · ' + esc(o.phone) : '') + '</div><div class="mtst" id="shst" style="margin:10px 0">⏳ Havola tayyorlanmoqda…</div><div id="shb"></div><button class="b opt" id="sh_no">Yopish</button>';
    d.showModal(); e$('sh_no').onclick = () => d.close();
    const s = (t, bad) => { const x = e$('shst'); if (x) { x.textContent = t; x.style.color = bad ? '#dc2626' : ''; } };
    let link;
    try { link = await publish(o, s); }
    catch (x) { s('⚠️ ' + (/Failed to fetch|abort|timeout|Load failed|NetworkError/i.test(x.message) ? 'Internet yo\'q. Keyinroq qayta urinib ko\'ring.' : /PERMISSION|403/.test(x.message) ? 'Server hali ruxsat bermadi (bir marta sozlash kerak).' : x.message), 1);
      e$('shb').innerHTML = '<button class="b opt" id="sh_old">Eski usul: matn / rasm</button>'; e$('sh_old').onclick = () => { d.close(); shareMenu(o, 1); }; return; }
    const txt = MT.text(o, link), ph = String(o.phone || '').replace(/[^\d+]/g, '');
    s('✅ Havola tayyor. Qanday yuborasiz?');
    e$('shb').innerHTML = '<div class="msgbox" style="white-space:pre-wrap;font-size:14px;margin-bottom:8px">' + esc(txt) + '</div>' +
      '<a class="b p opt" id="sh_tg" href="https://t.me/share/url?url=' + encodeURIComponent(link) + '&text=' + encodeURIComponent(MT.line(o)) + '" target="_blank" rel="noopener">✈️ Telegram orqali</a>' +
      (ph ? '<a class="b p opt" href="sms:' + ph + '?body=' + encodeURIComponent(txt) + '">💬 SMS orqali</a>' : '') +
      (navigator.share ? '<button class="b opt" id="sh_any">📲 Boshqa ilova orqali</button>' : '') +
      '<button class="b opt" id="sh_cp">📋 Havola va yozuvni nusxalash</button>' +
      '<a class="b opt" href="' + link + '" target="_blank" rel="noopener">👁 Mijoz nima ko\'rishini ochish</a>';
    if (e$('sh_any')) e$('sh_any').onclick = () => navigator.share({ title: o.name, text: txt }).catch(() => {});
    e$('sh_cp').onclick = () => copy(txt).then((ok) => toast(ok ? 'Nusxalandi' : 'Nusxalab bo\'lmadi'));
  };
  /* ---------- obyekt kartochkasi (ilovaning obyekt ichida) ---------- */
  MT.card = function (o) {
    const m = o.mt || {}, n = (m.sh || []).length, r = (m.rm || []).length;
    return '<button class="b opt" data-a="mt" style="text-align:left;margin:0 0 10px"><b>🎥 3D skan · 🏠 Montaj, shit · uy chizmasi · mijoz sahifasi</b><small style="display:block;font-weight:400;color:var(--muted);margin-top:2px">' + (n || r || m.sx || (m.pl || []).length ? [n ? '⚡ ' + n + ' shit rasmi' : '', m.sx ? '📐 sxema' : '', r ? '🧱 ' + r + ' xona' : '', (m.pl || []).length ? '📐 ' + m.pl.length + ' uy chizmasi' : '', o.pub ? '🔗 havola bor' : ''].filter(Boolean).join(' · ') : '📐 Uy chizmasi → 3D, shit rasmi, kabellar, kelishuv') + '</small></button>';
  };
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-a="mt"]'); if (!b) return; const o = (S.objects || []).find((x) => x.id === cur); if (o) { e.stopPropagation(); MT.open(o); } }, true);
})();
