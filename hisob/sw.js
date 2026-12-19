/* tez.py: avval saqlangan nusxa, yangisi orqada. Versiya — fayllar mazmuni xeshi. */
const P='hk-',C=P+'6d7f6f644752',FILES=["./GLTFLoader.js", "./ar.html", "./arx.html", "./gate.html", "./gate.js", "./hisob.html", "./icon-192.png", "./icon-512.png", "./", "./m.html", "./manifest.webmanifest", "./montaj.js", "./murojaat.html", "./ochirish.html", "./pano.js", "./plan.js", "./qrcode.js", "./reja.js", "./santex.html", "./shogird.html", "./skan.js", "./sx3d.js", "./sxplus2.js", "./xona3d.js"],LAZY=["./3d.html", "./sxema.html", "./three.min.js"];
/* 2026-12-09: o'rnatishda faqat kichik asosiy fayllar (katta 3D/sxema birinchi ochilganda saqlanadi) — telefonda tez va uzilsa ham buzilmaydi */
const put=(c,f)=>fetch(new Request(f,{cache:'reload'})).then(r=>{if(r.ok)return c.put(new Request(new URL(f,self.registration.scope).href),r)}).catch(()=>{});
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(FILES.map(f=>put(c,f))).then(()=>c.match(new URL(FILES[0]||'./',self.registration.scope).href))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith(P)&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
 setTimeout(()=>caches.open(C).then(c=>LAZY.reduce((p,f)=>p.then(()=>c.match(new URL(f,self.registration.scope).href).then(m=>m||put(c,f))),Promise.resolve())),3000)});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
 if(/\/(sw\.js|o\.html|ilova\.mobileconfig)$/.test(u.pathname))return;
 const key=u.origin+u.pathname.replace(/\/index\.html$/,'/');
 e.respondWith(caches.open(C).then(c=>c.match(key).then(m=>m||fetch(r).then(res=>{if(res&&res.ok&&res.type==='basic')c.put(key,res.clone()).catch(()=>{});return res}).catch(x=>{if(r.mode==='navigate')return caches.match(self.registration.scope).then(z=>{if(z)return z;throw x});throw x}))))});
self.addEventListener('notificationclick',e=>{e.notification.close();const url=e.notification.data&&e.notification.data.url;e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{if(url)return self.clients.openWindow(url);if(cs[0])return cs[0].focus();return self.clients.openWindow('./')}))});
