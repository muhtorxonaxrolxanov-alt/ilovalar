# 2026-12-06 (egasi yuborgan GoPrep videosidan): Aqlcha — jonli yuzcha (maskot), har holatga his-tuyg'u bilan javob beradi.
# python oyin/patch_maskot.py   (MASKOT belgisi — qayta ishlatsa buzmaydi)
import os, sys
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'index.html')
s = open(P, encoding='utf-8').read()
if 'MASKOT' in s:
    print('allaqachon'); sys.exit()
CSS = r"""
/* MASKOT (2026-12-06): jonli yuzcha */
#mf{position:fixed;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:40;width:78px;height:50px;border-radius:22px;background:#fff;border:3px solid #ff7aa8;box-shadow:0 6px 18px #7a5cff33,0 0 0 0 #ff7aa855;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:border-color .3s,box-shadow .3s,transform .3s;animation:mfFloat 3.2s ease-in-out infinite;-webkit-tap-highlight-color:transparent}
#mf .fc{position:relative;width:52px;height:30px}
#mf .ey{position:absolute;top:6px;width:9px;height:11px;border-radius:50%;background:#2b2140;transition:all .18s;transform-origin:center}
#mf .ey.l{left:10px}#mf .ey.r{right:10px}
#mf .mo{position:absolute;left:50%;bottom:2px;width:12px;height:5px;margin-left:-6px;border:2.5px solid #2b2140;border-top:0;border-radius:0 0 12px 12px;transition:all .18s}
#mf .bl{position:absolute;top:15px;width:8px;height:4px;border-radius:50%;background:#ff9ebd;opacity:.75}#mf .bl.l{left:1px}#mf .bl.r{right:1px}
#mf .zz{position:absolute;right:-6px;top:-16px;font:900 13px sans-serif;color:#7a5cff;opacity:0}
#mf.blink .ey{transform:scaleY(.1)}
#mf.idle .ey{animation:mfLook 6s ease-in-out infinite}
@keyframes mfLook{0%,40%,100%{margin-left:0}50%,62%{margin-left:3px}72%,84%{margin-left:-3px}}
@keyframes mfFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
/* xursand: yulduz ko'z */
#mf.star{border-color:#ffb800;box-shadow:0 0 22px 6px #ffd86f99}
#mf.star .ey{background:none;width:14px;height:14px;top:3px;transform:none}
#mf.star .ey::before{content:'★';position:absolute;inset:-4px 0 0;font:900 17px/1 sans-serif;color:#ffb800;text-align:center;animation:mfSpin .6s}
#mf.star .mo{width:16px;height:8px;margin-left:-8px;background:#ff6a88;border-color:#2b2140}
#mf.star .ey.l{left:7px}#mf.star .ey.r{right:7px}
@keyframes mfSpin{from{transform:scale(.2) rotate(-90deg)}to{transform:scale(1) rotate(0)}}
/* g'olib: sakraydi */
#mf.win{animation:mfJump .45s ease-in-out 3}
@keyframes mfJump{0%,100%{transform:translateY(0)}50%{transform:translateY(-16px) scale(1.08)}}
/* xafa */
#mf.sad{border-color:#ff4d6d;box-shadow:0 0 22px 4px #ff4d6d66}
#mf.sad .ey{height:8px;top:9px}
#mf.sad .ey.l{transform:rotate(-18deg)}#mf.sad .ey.r{transform:rotate(18deg)}
#mf.sad .mo{border:2.5px solid #2b2140;border-bottom:0;border-radius:12px 12px 0 0;height:6px;bottom:1px}
#mf.sad{animation:mfShake .35s 2}
@keyframes mfShake{0%,100%{transform:translateX(0)}25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
/* gapiryapti */
#mf.talk{border-color:#4a8cff;box-shadow:0 0 22px 6px #4a8cff66}
#mf.talk .mo{height:9px;width:11px;margin-left:-5.5px;border-radius:50%;background:#2b2140;animation:mfTalk .22s ease-in-out infinite alternate}
@keyframes mfTalk{from{transform:scaleY(.35)}to{transform:scaleY(1.1)}}
/* o'ylayapti / shoshilish */
#mf.hurry{border-color:#fc9d3c;animation:mfShake .5s infinite}
#mf.hurry .ey{height:13px;width:10px}
#mf.hurry .mo{width:8px;margin-left:-4px;height:8px;border-radius:50%;border:2.5px solid #2b2140}
/* uxlayapti */
#mf.sleep{border-color:#c3a6ff;box-shadow:0 6px 18px #7a5cff22;animation:mfBreath 3s ease-in-out infinite}
#mf.sleep .ey{height:2.5px;top:12px;border-radius:2px}
#mf.sleep .mo{width:6px;margin-left:-3px;height:4px}
#mf.sleep .zz{animation:mfZ 2.4s ease-in-out infinite}
@keyframes mfZ{0%{opacity:0;transform:translate(0,6px) scale(.7)}30%{opacity:1}100%{opacity:0;transform:translate(10px,-14px) scale(1.2)}}
@keyframes mfBreath{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}
#mf .bub{position:absolute;right:0;bottom:60px;max-width:220px;width:max-content;background:#fff;color:#3b2a5a;border-radius:16px;padding:10px 12px;font:700 14px/1.35 inherit;box-shadow:0 6px 18px #0002;opacity:0;transform:translateY(6px);transition:all .25s;pointer-events:none}
#mf .bub.on{opacity:1;transform:none}
body{padding-bottom:76px}
"""
JS = r"""
/* ---------- MASKOT (2026-12-06): jonli yuzcha ---------- */
const MF=(()=>{const e=document.createElement('div');e.id='mf';e.className='idle';e.setAttribute('aria-label','Aqlcha');
 e.innerHTML='<div class="fc"><i class="ey l"></i><i class="ey r"></i><i class="bl l"></i><i class="bl r"></i><i class="mo"></i><b class="zz">z</b></div><div class="bub"></div>';
 document.body.appendChild(e);let st='idle',tm=0,last=Date.now(),bt=0;
 const set=(c,ms)=>{clearTimeout(tm);st=c;e.className=c;if(ms)tm=setTimeout(()=>{st='idle';e.className='idle'},ms)};
 const blink=()=>{if(st==='idle'){e.classList.add('blink');setTimeout(()=>e.classList.remove('blink'),140)}setTimeout(blink,2500+R(3000))};setTimeout(blink,2000);
 const wake=()=>{last=Date.now();if(st==='sleep'){set('star',700)}};
 ['pointerdown','keydown'].forEach(t=>addEventListener(t,wake,{passive:true}));
 setInterval(()=>{if(st==='idle'&&Date.now()-last>25000)set('sleep')},2000);
 const bub=(t,ms=2600)=>{const b=e.querySelector('.bub');b.textContent=t;b.classList.add('on');clearTimeout(bt);bt=setTimeout(()=>b.classList.remove('on'),ms)};
 const OK=['Zo‘r! ⭐','Barakalla!','Aqlli-ku!','Ofarin! 🌟','To‘ppa-to‘g‘ri!'],BAD=['Hechqisi yo‘q 🙂','Yana urinib ko‘ring!','Keyingisida topasiz!'],TAP=['Salom! Men Aqlcha 🌸','O‘ynaymizmi? 🎮','Bugun 5 ta o‘yin — 5 ⭐ bonus!','Meni bossangiz qitiqlanaman 😆'];
 e.onclick=ev=>{ev.stopPropagation();if(st==='sleep'){set('star',900);bub('Uyg‘ondim! 😊');return}set('star',900);bub(TAP[R(TAP.length)])};
 return{ok(){last=Date.now();set('star',1100);if(!R(3))bub(OK[R(OK.length)],1400)},bad(){last=Date.now();set('sad',1200);if(!R(3))bub(BAD[R(BAD.length)],1500)},
  win(){last=Date.now();set('star',2200);e.classList.add('win')},talk(on){last=Date.now();if(on)set('talk');else if(st==='talk')set('idle')},hurry(on){if(on){if(st==='idle')set('hurry')}else if(st==='hurry')set('idle')}}})();
"""
R = [
 ("</style></head>", CSS + "</style></head>"),
 ("const ok=()=>{snd(660,.1);setTimeout(()=>snd(990,.14),70)};", "const ok=()=>{snd(660,.1);setTimeout(()=>snd(990,.14),70);MF.ok()};"),
 ("const bad=()=>{snd(200,.22,'square',.06);try{navigator.vibrate&&navigator.vibrate(60)}catch(e){}};", "const bad=()=>{snd(200,.22,'square',.06);try{navigator.vibrate&&navigator.vibrate(60)}catch(e){};MF.bad()};"),
 ("const win=()=>[523,659,784,1046].forEach((f,i)=>setTimeout(()=>snd(f,.22,'triangle'),i*110));", "const win=()=>{[523,659,784,1046].forEach((f,i)=>setTimeout(()=>snd(f,.22,'triangle'),i*110));MF.win()};"),
 ("u.rate=.85;speechSynthesis.cancel();speechSynthesis.speak(u)}", "u.rate=.85;u.onstart=()=>MF.talk(1);u.onend=u.onerror=()=>MF.talk(0);speechSynthesis.cancel();speechSynthesis.speak(u)}"),
 ("function tk(ms,sec){const a=$('#tm'),b=$('#tb');", "function tk(ms,sec){MF.hurry(ms>0&&ms<5000);const a=$('#tm'),b=$('#tb');"),
 ("/* ---------- salyut ---------- */", JS.strip('\n') + "\n\n/* ---------- salyut ---------- */"),
]
for a, b in R:
    n = s.count(a)
    if n != 1: sys.exit('XATO (%d): %s' % (n, a[:70]))
    s = s.replace(a, b)
s = s.replace('/* MASKOT (2026-12-06): jonli yuzcha */', '/* MASKOT (2026-12-06): jonli yuzcha */', 1)
open(P, 'w', encoding='utf-8', newline='\n').write(s)
print('OK')
