/* 📷 XONANI ILOVA ICHIDA SKANERLASH — 360° (2026-12-18, egasi: «boshqa ilovaga o'tib yurmayman»).
   Kamera (getUserMedia) + telefon giroskopi (deviceorientation). Xona o'rtasida turib atrofga aylanasiz: nuqtalarga qaratsangiz
   rasm o'zi olinadi va 360° (equirect 2048×1024) rasmga yig'iladi. Natija: MT.put(jpeg) → id. plan.js uni 3D xona devor/pol/shiftiga
   o'sha nuqtadan proyeksiya qiladi (📷 Haqiqiy rasm rejimi). */
(function () {
  const PN = window.PANO = {};
  const EW = 2048, EH = 1024;
  function load(src) { return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error(src)); document.head.appendChild(s); }); }
  // nishonlar: [yaw°, pitch°]
  const TG = []; for (let y = 0; y < 360; y += 30) TG.push([y, 0]); for (let y = 0; y < 360; y += 45) { TG.push([y + 22, 38]); TG.push([y + 22, -38]); } for (let y = 0; y < 360; y += 90) { TG.push([y, 68]); TG.push([y, -68]); } TG.push([0, 89]); TG.push([0, -89]);
  PN.fov = () => +(localStorage.getItem('pano_fov') || 64); // kameraning uzun tomoni bo'yicha ko'rish burchagi
  PN.capture = async function () {
    // iPhone: giroskop ruxsati — tugma bosilgan zahoti so'raladi
    try { if (window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission) await DeviceOrientationEvent.requestPermission(); } catch (x) { /* ruxsat kerak bo'lmagan qurilmalar — davom etadi; giroskop javob bermasa oynada aytiladi */ }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('Bu brauzerda kamera ochilmaydi');
    if (!window.THREE) await load('three.min.js');
    const T = window.THREE;
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false }); }
    catch (x) { throw new Error('Kamera ochilmadi — ruxsat bering (' + (x.name || x.message) + ')'); }
    return new Promise((done, fail) => {
      const d = document.createElement('div'); d.id = 'pnv';
      d.style.cssText = 'position:fixed;inset:0;z-index:200;background:#000;color:#fff;font-family:system-ui,sans-serif;touch-action:none';
      d.innerHTML = '<video playsinline muted autoplay style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"></video><canvas style="position:absolute;inset:0;width:100%;height:100%"></canvas>' +
        '<div id="pnt" style="position:absolute;top:0;left:0;right:0;padding:calc(12px + env(safe-area-inset-top)) 14px 10px;background:linear-gradient(#000c,#0000);font-size:15px;text-align:center;font-weight:600;padding-right:100px">🔴 Video yozilmoqda — xona o\'rtasida turib telefonni sekin atrofga, keyin tepaga va pastga buring</div><div style="position:absolute;top:calc(64px + env(safe-area-inset-top));right:14px;font-size:13px;font-weight:700;background:#dc2626;border-radius:10px;padding:3px 8px">● REC</div>' +
        '<div style="position:absolute;left:0;right:0;bottom:0;padding:12px 14px calc(14px + env(safe-area-inset-bottom));display:flex;gap:10px;align-items:center;background:linear-gradient(#0000,#000c)"><button id="pnx" style="border:0;border-radius:14px;padding:12px 16px;background:#334155;color:#fff;font-size:15px">✕ Bekor</button><div id="pnc" style="flex:1;text-align:center;font-size:14px">0%</div><button id="pnok" style="border:0;border-radius:14px;padding:12px 16px;background:#f97316;color:#fff;font-size:15px;font-weight:700;opacity:.45">✓ Tayyor</button></div>';
      document.body.appendChild(d);
      const vid = d.querySelector('video'), cv = d.querySelector('canvas'), cx = cv.getContext('2d'); vid.srcObject = stream;
      const eq = document.createElement('canvas'); eq.width = EW; eq.height = EH; const ex = eq.getContext('2d'); ex.fillStyle = '#808080'; ex.fillRect(0, 0, EW, EH);
      const ED = ex.getImageData(0, 0, EW, EH), EWt = new Float32Array(EW * EH); // har piksel — eng yaxshi (markazga yaqin) kadr
      const fr = document.createElement('canvas'), fx = fr.getContext('2d', { willReadFrequently: true });
      const got = TG.map(() => false); let q = null, qPrev = null, still = 0, last = 0, busy = false, n = 0, alive = true;
      const zee = new T.Vector3(0, 0, 1), q0 = new T.Quaternion(), q1 = new T.Quaternion(-Math.sqrt(0.5), 0, 0, Math.sqrt(0.5)), eu = new T.Euler();
      function onO(e) { if (e.alpha == null) return; const D = Math.PI / 180, so = ((screen.orientation && screen.orientation.angle) || window.orientation || 0) * D; eu.set(e.beta * D, e.alpha * D, -e.gamma * D, 'YXZ'); const qq = new T.Quaternion().setFromEuler(eu); qq.multiply(q1); qq.multiply(q0.setFromAxisAngle(zee, -so)); q = qq; }
      window.addEventListener('deviceorientation', onO);
      const dirOf = (yaw, pit) => { const D = Math.PI / 180, l = yaw * D, a = pit * D; return new T.Vector3(Math.cos(a) * Math.sin(l), Math.sin(a), -Math.cos(a) * Math.cos(l)); };
      const TD = TG.map((t) => dirOf(t[0], t[1]));
      function stop(res, err) { if (!alive) return; alive = false; window.removeEventListener('deviceorientation', onO); try { stream.getTracks().forEach((t) => t.stop()); } catch (x) { /* */ } d.remove(); if (err) fail(err); else done(res); }
      d.querySelector('#pnx').onclick = () => stop(null);
      d.querySelector('#pnok').onclick = () => { if (got.slice(0, 12).filter(Boolean).length < 8) return msg('Avval bir aylana (gorizont bo\'ylab) aylaning'); const c = eq.getContext('2d'); c.putImageData(ED, 0, 0); done2(); };
      function done2() { const u = eq.toDataURL('image/jpeg', 0.86); stop({ u, n, fov: PN.fov(), t: Date.now() }); }
      const msg = (t) => { d.querySelector('#pnt').textContent = t; };
      setTimeout(() => { if (alive && !q) msg('⚠️ Telefon giroskopi javob bermayapti — bu qurilmada 360° skan ishlamaydi'); }, 2500);
      function grab() { // joriy kadrni 360° rasmga qo'shish
        const vw = vid.videoWidth, vh = vid.videoHeight; if (!vw || !q) return false;
        const sc = 720 / Math.max(vw, vh), w = Math.round(vw * sc), h = Math.round(vh * sc); fr.width = w; fr.height = h; fx.drawImage(vid, 0, 0, w, h);
        const F = fx.getImageData(0, 0, w, h).data, f = (Math.max(w, h) / 2) / Math.tan(PN.fov() * Math.PI / 360), qi = q.clone().invert(), m = new T.Matrix4().makeRotationFromQuaternion(qi).elements;
        const fw = new T.Vector3(0, 0, -1).applyQuaternion(q), lon0 = Math.atan2(fw.x, -fw.z), lat0 = Math.asin(Math.max(-1, Math.min(1, fw.y)));
        const half = Math.atan(Math.hypot(w, h) / 2 / f) + 0.05, E = ED.data;
        const v0 = Math.max(0, Math.floor((Math.PI / 2 - Math.min(Math.PI / 2, lat0 + half)) / Math.PI * EH)), v1 = Math.min(EH - 1, Math.ceil((Math.PI / 2 - Math.max(-Math.PI / 2, lat0 - half)) / Math.PI * EH));
        for (let v = v0; v <= v1; v++) {
          const lat = Math.PI / 2 - (v + 0.5) / EH * Math.PI, cl = Math.cos(lat), sl = Math.sin(lat);
          const dl = cl > 0.02 ? Math.min(Math.PI, half / cl) : Math.PI, u0 = dl >= Math.PI ? 0 : Math.floor(((lon0 - dl + Math.PI) / (2 * Math.PI)) * EW), u1 = dl >= Math.PI ? EW - 1 : Math.ceil(((lon0 + dl + Math.PI) / (2 * Math.PI)) * EW);
          for (let uu = u0; uu <= u1; uu++) {
            const u = ((uu % EW) + EW) % EW, lon = (u + 0.5) / EW * 2 * Math.PI - Math.PI, X = cl * Math.sin(lon), Y = sl, Z = -cl * Math.cos(lon);
            const xc = m[0] * X + m[4] * Y + m[8] * Z, yc = m[1] * X + m[5] * Y + m[9] * Z, zc = m[2] * X + m[6] * Y + m[10] * Z; if (zc > -0.05) continue;
            const px = w / 2 + f * xc / -zc, py = h / 2 - f * yc / -zc; if (px < 0 || py < 0 || px >= w - 1 || py >= h - 1) continue;
            const wt = 1 - Math.hypot(px / w - 0.5, py / h - 0.5) * 1.3, k = v * EW + u; if (wt <= EWt[k]) continue; EWt[k] = wt;
            const s = ((py | 0) * w + (px | 0)) * 4, o = k * 4; E[o] = F[s]; E[o + 1] = F[s + 1]; E[o + 2] = F[s + 2]; E[o + 3] = 255;
          }
        }
        return true;
      }
      function frame(t) {
        if (!alive) return; requestAnimationFrame(frame);
        const W = cv.clientWidth, H = cv.clientHeight; if (cv.width !== W) { cv.width = W; cv.height = H; } cx.clearRect(0, 0, W, H);
        if (!q || !vid.videoWidth) return;
        const vw = vid.videoWidth, vh = vid.videoHeight, s = Math.max(W / vw, H / vh), f = (Math.max(vw, vh) / 2) / Math.tan(PN.fov() * Math.PI / 360) * s, qi = q.clone().invert();
        const fw = new T.Vector3(0, 0, -1).applyQuaternion(q);
        if (qPrev) { const a = qPrev.angleTo(q); still = a < 0.03 ? still + 1 : 0; } qPrev = q.clone();
        let best = -1, bd = 1e9;
        TD.forEach((dv, i) => { const c = dv.clone().applyQuaternion(qi); if (c.z >= -0.1) return; const x = W / 2 + f * c.x / -c.z, y = H / 2 - f * c.y / -c.z; if (x < -40 || y < -40 || x > W + 40 || y > H + 40) return;
          cx.beginPath(); cx.arc(x, y, got[i] ? 9 : 14, 0, 7); cx.fillStyle = got[i] ? 'rgba(34,197,94,.9)' : 'rgba(255,255,255,.95)'; cx.fill(); if (!got[i]) { cx.lineWidth = 3; cx.strokeStyle = '#0f172a'; cx.stroke(); }
          const ang = dv.angleTo(fw); if (!got[i] && ang < bd) { bd = ang; best = i; } });
        cx.beginPath(); cx.arc(W / 2, H / 2, 30, 0, 7); cx.lineWidth = 4; cx.strokeStyle = bd < 0.14 ? '#22c55e' : '#f97316'; cx.stroke();
        if (still > 2 && !busy && t - last > 220) { busy = true; if (grab()) { n++; last = t; TD.forEach((dv, i) => { if (!got[i] && dv.angleTo(fw) < 0.3) got[i] = true; }); } busy = false; } // videodan uzluksiz: harakat sekin bo'lsa har 220 ms da kadr
        const pc = Math.round(got.filter(Boolean).length / got.length * 100); d.querySelector('#pnc').textContent = pc + '% · ' + n + ' rasm';
        d.querySelector('#pnok').style.opacity = got.slice(0, 12).filter(Boolean).length >= 8 ? 1 : 0.45; d.querySelector('#pnc').textContent = pc + '% qoplandi';
        if (pc === 100) { msg('✓ Hammasi olindi'); const c = eq.getContext('2d'); c.putImageData(ED, 0, 0); done2(); }
        else msg(got.slice(0, 12).some((g) => !g) ? '🔴 Sekin aylaning → oq nuqtalar yashil bo\'lguncha' : '🔴 Endi tepaga (shift) va pastga (pol) qarab aylaning');
      }
      vid.onloadedmetadata = () => { vid.play().catch(() => {}); };
      requestAnimationFrame(frame);
      PN._t = { grab, setQ: (x) => { q = x; }, got, ED, eq };
    });
  };
})();
