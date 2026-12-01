/* ===QULF=== 🔒 Ilovaga kirish qulfi (2026-12-01, HAMMA ilova): PIN kod + barmoq izi / Face ID.
   Yoqish/o'chirish: ❓ oynasida «🔒 Kirish qulfi» yoki window.yQulf(). Sozlama har ilovaga alohida: localStorage 'yq_<YAPP>'.
   Barmoq izi: Android ilovada (APK) — Android/AndroidBridge.bioAuth() → window.onBio(1|0); brauzer/iPhone — WebAuthn (qurilmaning o'z qulfi).
   Ilova ochilganda va 1 daqiqadan ko'p boshqa joyda bo'lib qaytganda so'raladi. */
(function () {
  if (window.__yq) return; window.__yq = 1;
  var A = window.YAPP || ''; if (!A) return;
  var SKIP = /(gate|murojaat|ochirish|o)\.html$|\/yuklash\//;
  var KEY = 'yq_' + A, AWAY = 60000, hid = 0, shown = false;
  function cfg() { try { return JSON.parse(localStorage.getItem(KEY) || 'null') || {}; } catch (e) { return {}; } }
  function save(c) { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {} }
  function hx(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function rnd(n) { var a = new Uint8Array(n); crypto.getRandomValues(a); return a; }
  function b64(u8) { var s = ''; for (var i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]); return btoa(s); }
  function unb64(s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function hash(pin, salt) { return crypto.subtle.digest('SHA-256', new TextEncoder().encode('yq1:' + salt + ':' + pin)).then(hx); }
  var NB = function () { return window.AndroidBridge && AndroidBridge.bioAuth ? AndroidBridge : (window.Android && Android.bioAuth ? Android : null); };
  function bioAvail() {
    var n = NB(); if (n) { try { return Promise.resolve(!!n.bioAvail()); } catch (e) { return Promise.resolve(false); } }
    if (!window.PublicKeyCredential || !PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable || !window.isSecureContext) return Promise.resolve(false);
    return PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable().catch(function () { return false; });
  }
  function bioAuth(c) {
    var n = NB();
    if (n) return new Promise(function (res) { window.onBio = function (ok) { window.onBio = null; res(!!+ok); }; try { n.bioAuth(); } catch (e) { res(false); } });
    if (!c.cid) return Promise.resolve(false);
    return navigator.credentials.get({ publicKey: { challenge: rnd(32), allowCredentials: [{ type: 'public-key', id: unb64(c.cid) }], userVerification: 'required', timeout: 60000 } })
      .then(function (r) { return !!r; }).catch(function () { return false; });
  }
  function bioReg() {
    if (NB()) return bioAuth({}).then(function (ok) { return ok ? 'and' : ''; });
    return navigator.credentials.create({ publicKey: { challenge: rnd(32), rp: { name: document.title || 'Ilova' }, user: { id: rnd(16), name: 'egasi', displayName: 'Egasi' },
      pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
      authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' }, timeout: 60000 } })
      .then(function (r) { return r ? b64(new Uint8Array(r.rawId)) : ''; }).catch(function () { return ''; });
  }
  var CSS = '#yq{position:fixed;inset:0;z-index:2147483646;background:linear-gradient(160deg,#0f172a,#1e3a5f);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;font:16px/1.4 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;padding:20px;text-align:center;user-select:none}' +
    '#yq h2{margin:8px 0 4px;font-size:22px}#yq .s{opacity:.8;font-size:15px;min-height:22px}#yq .d{display:flex;gap:14px;margin:18px 0}#yq .d i{width:16px;height:16px;border-radius:50%;border:2px solid #fff;display:block}#yq .d i.f{background:#fff}' +
    '#yq .k{display:grid;grid-template-columns:repeat(3,76px);gap:14px}#yq .k button{height:76px;border-radius:50%;border:0;background:rgba(255,255,255,.12);color:#fff;font-size:28px;font-weight:600}#yq .k button:active{background:rgba(255,255,255,.3)}' +
    '#yq .l{background:none;border:0;color:#93c5fd;font-size:15px;margin-top:18px;padding:8px}#yq.sh .d{animation:yqs .35s}@keyframes yqs{25%{transform:translateX(-10px)}75%{transform:translateX(10px)}}' +
    '#yqs{position:fixed;inset:0;z-index:2147483645;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center}#yqs .b{background:#fff;color:#1f2937;width:100%;max-width:520px;border-radius:20px 20px 0 0;padding:18px 16px 26px;font:16px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}' +
    '@media (prefers-color-scheme:dark){#yqs .b{background:#1f2023;color:#f3f4f6}}#yqs h3{margin:0 0 6px}#yqs .r{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:13px 0;border-bottom:1px solid rgba(127,127,127,.25)}#yqs .r small{display:block;opacity:.7}' +
    '#yqs .t{width:52px;height:30px;border-radius:15px;background:#cbd5e1;position:relative;border:0;flex:none}#yqs .t::after{content:"";position:absolute;top:3px;left:3px;width:24px;height:24px;border-radius:50%;background:#fff;transition:left .2s}#yqs .t.on{background:#16a34a}#yqs .t.on::after{left:25px}' +
    '#yqs .x{display:block;width:100%;margin-top:16px;padding:13px;border:0;border-radius:12px;background:#e5e7eb;font-size:16px;font-weight:700}';
  function css() { if (document.getElementById('yqcss')) return; var s = document.createElement('style'); s.id = 'yqcss'; s.textContent = CSS; document.head.appendChild(s); }
  /* PIN oynasi: mode 'lock' | 'set' | 'check' → Promise(pin|true) */
  function pad(title, sub, onPin, extra) {
    css(); var o = document.createElement('div'); o.id = 'yq'; var v = '';
    o.innerHTML = '<div style="font-size:44px">🔒</div><h2>' + title + '</h2><div class="s">' + sub + '</div><div class="d">' + '<i></i><i></i><i></i><i></i>' + '</div>' +
      '<div class="k">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return '<button data-n="' + n + '">' + n + '</button>'; }).join('') + '<button data-n="b" style="font-size:22px">' + (extra && extra.bio ? '👆' : '') + '</button><button data-n="0">0</button><button data-n="x" style="font-size:22px">⌫</button></div>' +
      (extra && extra.link ? '<button class="l" data-n="f">' + extra.link + '</button>' : '');
    document.body.appendChild(o);
    var dots = o.querySelectorAll('.d i'), msg = o.querySelector('.s');
    function draw() { for (var i = 0; i < 4; i++) dots[i].className = i < v.length ? 'f' : ''; }
    o.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var n = b.getAttribute('data-n'); e.stopPropagation();
      if (n === 'x') { v = v.slice(0, -1); draw(); return; }
      if (n === 'b') { if (extra && extra.bio) extra.bio(); return; }
      if (n === 'f') { if (extra && extra.forgot) extra.forgot(); return; }
      if (v.length >= 4) return; v += n; draw();
      if (v.length === 4) { var p = v; setTimeout(function () { Promise.resolve(onPin(p)).then(function (r) { if (r === false) { o.classList.remove('sh'); void o.offsetWidth; o.classList.add('sh'); v = ''; draw(); if (navigator.vibrate) navigator.vibrate(120); } }); }, 120); }
    }, true);
    return { el: o, msg: function (t) { msg.textContent = t; }, close: function () { o.remove(); } };
  }
  function forgot() {
    if (!confirm("PIN kodni unutdingizmi? Ilovadan chiqasiz va qaytadan telefon raqam + parol bilan kirasiz. Ma'lumotlaringiz bulutda saqlanadi.")) return;
    var c = cfg(); delete c.on; save({});
    try { if (window.yLogout) return window.yLogout(); } catch (e) {}
    try { var ks = []; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (/(^|:)[a-z]{2}_lic$/.test(k)) ks.push(k); } ks.forEach(function (k) { localStorage.removeItem(k); }); } catch (e) {}
    location.reload();
  }
  function lock() {
    var c = cfg(); if (!c.on || !c.pin || shown || SKIP.test(location.pathname)) return; shown = true;
    var P = pad('Ilova qulflangan', 'PIN kodni kiriting', function (pin) {
      return hash(pin, c.salt).then(function (h) { if (h !== c.pin) { P.msg("PIN noto'g'ri"); return false; } P.close(); shown = false; });
    }, { bio: c.bio ? tryBio : null, link: 'PIN kodni unutdim', forgot: forgot });
    function tryBio() { bioAuth(c).then(function (ok) { if (ok && shown) { P.close(); shown = false; } }); }
    if (c.bio) setTimeout(tryBio, 300);
  }
  function askPin() { /* yangi PIN: ikki marta */
    return new Promise(function (res) {
      var first = '', P = pad('Yangi PIN kod', '4 ta raqam o\'ylab toping', function (pin) {
        if (!first) { first = pin; P.msg('Yana bir marta kiriting'); return false; }
        if (pin !== first) { first = ''; P.msg('Mos kelmadi. Qaytadan 4 ta raqam'); return false; }
        P.close(); res(pin);
      }, { link: 'Bekor qilish', forgot: function () { P.close(); res(''); } });
      P.el.querySelector('.d').style.animation = 'none';
    });
  }
  function checkPin(c) {
    return new Promise(function (res) {
      var P = pad('Joriy PIN kod', 'Tasdiqlash uchun kiriting', function (pin) {
        return hash(pin, c.salt).then(function (h) { if (h !== c.pin) { P.msg("PIN noto'g'ri"); return false; } P.close(); res(true); });
      }, { bio: c.bio ? function () { bioAuth(c).then(function (ok) { if (ok) { P.close(); res(true); } }); } : null, link: 'Bekor qilish', forgot: function () { P.close(); res(false); } });
    });
  }
  function sheet() {
    css(); var old = document.getElementById('yqs'); if (old) old.remove();
    var c = cfg(), o = document.createElement('div'); o.id = 'yqs';
    o.innerHTML = '<div class="b"><h3>🔒 Kirish qulfi</h3><div style="opacity:.75;font-size:14px">Ilovani ochganda PIN kod yoki barmoq izi so\'raladi — telefoningiz boshqa odam qo\'liga tushsa ham ma\'lumotingizni ko\'ra olmaydi.</div>' +
      '<div class="r"><div>PIN kod bilan kirish<small>' + (c.on ? 'Yoqilgan' : 'O\'chirilgan — parolsiz ochiladi') + '</small></div><button class="t' + (c.on ? ' on' : '') + '" data-a="on"></button></div>' +
      (c.on ? '<div class="r"><div>PIN kodni almashtirish<small>Yangi 4 xonali kod</small></div><button class="t" style="background:#2563eb;width:auto;padding:0 14px;color:#fff;font-weight:700" data-a="ch">✏️</button></div>' : '') +
      '<div class="r" id="yqbio" style="display:none"><div>👆 Barmoq izi / Face ID bilan<small>' + (c.bio ? 'Yoqilgan' : 'O\'chirilgan') + '</small></div><button class="t' + (c.bio ? ' on' : '') + '" data-a="bio"></button></div>' +
      '<button class="x" data-a="x">Yopish</button></div>';
    document.body.appendChild(o);
    if (c.on) bioAvail().then(function (ok) { if (ok) o.querySelector('#yqbio').style.display = ''; });
    o.addEventListener('click', function (e) {
      if (e.target === o) return o.remove(); var b = e.target.closest('[data-a]'); if (!b) return; var a = b.getAttribute('data-a'); e.stopPropagation();
      if (a === 'x') return o.remove();
      if (a === 'on' && !c.on) return askPin().then(function (pin) { if (!pin) return; var s = b64(rnd(9)); hash(pin, s).then(function (h) { save({ on: 1, pin: h, salt: s }); sheet(); }); });
      if (a === 'on' && c.on) return checkPin(c).then(function (ok) { if (ok) { save({}); sheet(); } });
      if (a === 'ch') return checkPin(c).then(function (ok) { if (!ok) return; askPin().then(function (pin) { if (!pin) return; var s = b64(rnd(9)); hash(pin, s).then(function (h) { c.pin = h; c.salt = s; save(c); sheet(); }); }); });
      if (a === 'bio' && !c.bio) return bioReg().then(function (id) { if (!id) return alert("Barmoq izi yoqilmadi. Telefon sozlamalarida barmoq izi yoki ekran qulfi qo'yilganini tekshiring."); c.bio = 1; if (id !== 'and') c.cid = id; save(c); sheet(); });
      if (a === 'bio' && c.bio) { delete c.bio; delete c.cid; save(c); sheet(); }
    });
  }
  window.yQulf = sheet; window.yQulfLock = lock;
  document.addEventListener('visibilitychange', function () { if (document.hidden) hid = Date.now(); else if (hid && Date.now() - hid > AWAY) lock(); });
  if (document.body) lock(); else document.addEventListener('DOMContentLoaded', lock);
})();
/* ===/QULF=== */
