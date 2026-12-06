# 2026-12-06 (egasi): Aqlcha — 1–4 kishilik «Birga o'ynash»: ismlar, qur'a, o'yin tanlash yoki «Aralash savollar» (vaqtli), navbat, natijalar va tarix.
# python oyin/patch_kop.py   (KOPCHILIK belgisi — qayta ishlatsa buzmaydi)
import os, sys
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'index.html')
s = open(P, encoding='utf-8').read()
if 'KOPCHILIK' in s:
    print('allaqachon'); sys.exit()
CSS = r"""
/* KOPCHILIK (2026-12-06): birga o'ynash */
.mpb{display:flex;align-items:center;gap:12px;width:100%;border:0;border-radius:22px;padding:16px;margin:0 0 6px;color:#fff;font:inherit;text-align:left;cursor:pointer;background:linear-gradient(135deg,#ff7eb3,#7a5cff 60%,#3a8ef6);box-shadow:0 8px 22px #7a5cff44}
.mpb .e{font-size:38px}.mpb b{display:block;font-size:19px}.mpb small{opacity:.92}
.mpn{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:14px 0}
.mpn button{border:0;border-radius:20px;padding:18px 8px;font:inherit;font-weight:900;font-size:20px;background:#fff;color:#5b3fd6;box-shadow:0 4px 14px #7a4bd022;cursor:pointer}
.mpn button span{display:block;font-size:30px}
.mpi{width:100%;padding:13px 14px;border-radius:14px;border:2px solid #e3dbff;font:inherit;font-size:17px;margin:6px 0;background:#fff}
.mpi:focus{outline:0;border-color:#7a5cff}
.mpr{font-size:34px;font-weight:900;margin:18px 0 6px;min-height:46px;color:#5b3fd6}
.mpr.go{animation:mpPop .5s}@keyframes mpPop{0%{transform:scale(.4)}70%{transform:scale(1.15)}100%{transform:scale(1)}}
.mpo{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:8px 0}.mpo span{background:#f1ecff;border-radius:999px;padding:5px 12px;font-weight:700;font-size:14px}
.mpo span.on{background:#7a5cff;color:#fff}
.mpt{display:flex;gap:8px;justify-content:center;margin:8px 0 2px}.mpt button{border:2px solid #e3dbff;background:#fff;border-radius:12px;padding:7px 12px;font:inherit;font-weight:800;cursor:pointer}.mpt button.on{border-color:#7a5cff;background:#7a5cff;color:#fff}
.mpg{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}.mpg button{border:0;border-radius:18px;padding:14px 8px;color:#fff;font:inherit;font-weight:800;cursor:pointer;box-shadow:0 4px 12px #0002}.mpg button span{display:block;font-size:30px}
.mprow{display:flex;align-items:center;gap:10px;background:#fff;border-radius:16px;padding:11px 14px;margin:8px 0;box-shadow:0 3px 10px #7a4bd014;text-align:left}
.mprow .md{font-size:30px;width:38px;text-align:center}.mprow b{flex:1;font-size:17px}.mprow .pt{font-size:22px;font-weight:900;color:#5b3fd6}
.mprow small{display:block;color:#8a7fb0;font-weight:600;font-size:12px}
.mprow.w1{background:linear-gradient(135deg,#fff6cf,#ffe58a)}
.mpq{font-size:21px;font-weight:800;margin:10px 0 14px;line-height:1.35}.mpq small{display:block;font-size:13px;color:#8a7fb0;font-weight:700;margin-bottom:4px}
.mpodd{display:grid;gap:8px;margin:6px auto;max-width:300px}.mpodd button{font-size:30px;border:0;background:#fff;border-radius:14px;padding:8px 0;box-shadow:0 2px 8px #0001;cursor:pointer}
.ob.mpok{background:#3ddc84!important;color:#fff!important}.ob.mpno{background:#ff6b81!important;color:#fff!important}
.mph{font-size:13px;color:#8a7fb0;text-align:left;margin:4px 2px}
"""
JS = r"""
/* ---------- KOPCHILIK (2026-12-06): 1–4 kishi birga o'ynash ---------- */
const MP={on:false,pl:[],i:0,mode:'',k:'',sec:60};
D.mpH=D.mpH||[];
const MEDAL=['🥇','🥈','🥉','🏅'];
function mpStart(){RUN++;stopT();MP.on=false;
 app.innerHTML=`<div class="top"><button class="back" onclick="home()">←</button><h1>👨‍👩‍👧‍👦 Birga o‘ynash</h1></div><div class="stage"><h2>Necha kishi o‘ynaydi?</h2>
 <div class="mpn">${[1,2,3,4].map(n=>`<button onclick="mpNames(${n})"><span>${['🙋','👫','👨‍👩‍👦','👨‍👩‍👧‍👦'][n-1]}</span>${n} kishi</button>`).join('')}</div>
 ${D.mpH.length?`<button class="btn w" style="width:100%" onclick="mpHist()">📜 Natijalar tarixi (${D.mpH.length})</button>`:''}</div>`}
function mpNames(n){const old=(D.mpLast||[]);
 app.innerHTML=`<div class="top"><button class="back" onclick="mpStart()">←</button><h1>✏️ Ismlar</h1></div><div class="stage"><h2>Ismingizni kiriting</h2><p style="margin:0 0 8px">Har bir o‘yinchi o‘z ismini yozadi.</p>
 ${Array.from({length:n},(_,i)=>`<input class="mpi" id="mpi${i}" maxlength="16" placeholder="${i+1}-o‘yinchi ismi" value="${esc(old[i]||(i===0?D.name||'':''))}">`).join('')}
 <button class="btn" style="width:100%;margin-top:10px" onclick="mpGo(${n})">Davom etish ➡️</button></div>`;
 setTimeout(()=>{const e=[...document.querySelectorAll('.mpi')].find(x=>!x.value);const f=e||$('#mpi0');f&&f.focus()},100)}
function mpGo(n){const L=[];for(let i=0;i<n;i++){const v=$('#mpi'+i).value.trim();if(!v){toast('✏️ '+(i+1)+'-o‘yinchi ismini yozing');$('#mpi'+i).focus();return}L.push(v)}
 if(new Set(L.map(x=>x.toLowerCase())).size<L.length){toast('Ismlar har xil bo‘lsin (masalan: Ali, Ali 2)');return}
 D.mpLast=L;save();MP.pl=L.map(x=>({n:x,s:0,ok:0,no:0,done:false}));mpDraw()}
/* Qur'a: kim birinchi — o'zi tanlaydi */
function mpDraw(){const L=MP.pl;
 app.innerHTML=`<div class="top"><button class="back" onclick="mpStart()">←</button><h1>🎯 Qur’a</h1></div><div class="stage"><h2>Kim birinchi boshlaydi?</h2><div class="mpr" id="mpr">…</div><div class="mpo" id="mpo"></div><div id="mpc"></div></div>`;
 if(L.length===1){mpChoose();return}
 const w=R(L.length);let t=0,i=0;const id=RUN;
 const spin=()=>{if(id!==RUN)return;$('#mpr').textContent=L[i%L.length].n;snd(500+(i%L.length)*90,.05);i++;t+=(t<1600?70:t<2600?140:260);
  if(t<3400||(i-1)%L.length!==w)setTimeout(spin,t<1600?70:t<2600?140:260);
  else{const r=$('#mpr');r.textContent='🎉 '+L[w].n+'!';r.classList.add('go');win();burst(80);MP.pl=L.slice(w).concat(L.slice(0,w));mpChoose(true)}};
 spin()}
function mpChoose(after){const L=MP.pl;
 const c=$('#mpc')||$('#st');if(!c)return;
 $('#mpo').innerHTML=L.length>1?'Navbat: '+L.map((p,i)=>`<span class="${i?'':'on'}">${i+1}. ${esc(p.n)}</span>`).join(''):'';
 if(L.length===1)$('#mpr').textContent='🙋 '+L[0].n;
 c.innerHTML=`<p style="margin:14px 0 6px"><b>${esc(L[0].n)}</b> boshlaydi. Nima o‘ynaymiz?</p>
 <button class="mpb" onclick="mpGames()"><span class="e">🎮</span><span><b>O‘yinni tanlash</b><small>Hamma bitta o‘yinni navbat bilan o‘ynaydi</small></span></button>
 <button class="mpb" style="background:linear-gradient(135deg,#ffbf69,#ff5e8a)" onclick="mpMixAsk()"><span class="e">🎲</span><span><b>Aralash savollar</b><small>Hisob, mantiq, bilim, til, ziyraklik — aralash, vaqt bilan</small></span></button>`}
function mpGames(){app.innerHTML=`<div class="top"><button class="back" onclick="mpDraw2()">←</button><h1>🎮 O‘yinni tanlang</h1></div><div class="stage"><p style="margin:0">Har biringiz shu o‘yinni navbat bilan o‘ynaysiz.</p><div class="mpg">${Object.keys(G).map(k=>`<button style="background:${G[k].c}" onclick="MP.mode='game';MP.k='${k}';mpTurn(0)"><span>${G[k].e}</span>${G[k].n}</button>`).join('')}</div></div>`}
function mpDraw2(){app.innerHTML=`<div class="top"><button class="back" onclick="mpStart()">←</button><h1>🎯 Navbat</h1></div><div class="stage"><div class="mpr">${esc(MP.pl[0].n)}</div><div class="mpo" id="mpo"></div><div id="mpc"></div></div>`;mpChoose()}
function mpMixAsk(){app.innerHTML=`<div class="top"><button class="back" onclick="mpDraw2()">←</button><h1>🎲 Aralash savollar</h1></div><div class="stage"><h2>Har kishiga qancha vaqt?</h2>
 <div class="mpt" id="mpt">${[[60,'1 daq'],[90,'1,5 daq'],[120,'2 daq'],[180,'3 daq']].map(([v,t])=>`<button data-v="${v}" class="${v===MP.sec?'on':''}">${t}</button>`).join('')}</div>
 <p>Vaqt ichida iloji boricha ko‘p savolga javob bering: ✅ +1 ball, ❌ 0 ball. Savollar hamma bo‘limdan aralash keladi.</p><button class="btn" style="width:100%" onclick="MP.mode='mix';MP.k='mix';mpTurn(0)">Boshladik ▶️</button></div>`;
 document.querySelectorAll('#mpt button').forEach(b=>b.onclick=()=>{MP.sec=+b.dataset.v;document.querySelectorAll('#mpt button').forEach(x=>x.classList.toggle('on',x===b))})}
/* Navbat ekrani: telefonni keyingisiga bering */
function mpTurn(i){RUN++;stopT();MP.on=true;MP.i=i;const p=MP.pl[i],L=MP.pl;
 if(i===0)L.forEach(x=>{x.s=0;x.ok=0;x.no=0;x.done=false});
 const what=MP.mode==='mix'?'🎲 Aralash savollar · '+(MP.sec/60).toString().replace('.',',')+' daq':G[MP.k].e+' '+G[MP.k].n;
 app.innerHTML=`<div class="top"><h1>🎯 Navbat</h1></div><div class="stage"><div class="mpo">${L.map((x,j)=>`<span class="${j===i?'on':''}">${x.done?'✅ ':''}${esc(x.n)}</span>`).join('')}</div>
 <div style="font-size:60px;margin-top:10px">${L.length>1?'📱':'🙋'}</div><div class="mpr go">${esc(p.n)}</div><p>${L.length>1&&i>0?'Telefonni <b>'+esc(p.n)+'</b>ga bering.<br>':''}${what}</p>
 <button class="btn" style="width:100%" onclick="mpPlay()">▶️ Boshlash</button><button class="btn w" style="width:100%;margin-top:8px" onclick="mpQuit()">✕ To‘xtatish</button></div>`;MF.ok()}
function mpPlay(){if(MP.mode==='mix')mpMix();else play(MP.k)}
function mpQuit(){if(MP.pl.some(x=>x.done)&&confirm('O‘yinni to‘xtatib, hozirgi natijalarni ko‘rasizmi?'))return mpRes();if(!MP.pl.some(x=>x.done)||confirm('Chiqilsinmi? Natija saqlanmaydi.')){MP.on=false;home()}}
function mpDone(score,ok,no){const p=MP.pl[MP.i];p.s=score;p.ok=ok;p.no=no;p.done=true;MP.on=false;
 if(MP.i+1<MP.pl.length){app.innerHTML=`<div class="top"><h1>⏱ Tugadi!</h1></div><div class="stage"><div style="font-size:56px">👏</div><div class="mpr go">${esc(p.n)}: ${score} ball</div>${ok+no?`<p>✅ ${ok} to‘g‘ri · ❌ ${no} xato</p>`:''}<p>Endi navbat — <b>${esc(MP.pl[MP.i+1].n)}</b></p><button class="btn" style="width:100%" onclick="mpTurn(${MP.i+1})">Keyingisi ➡️</button></div>`;ok?MF.ok():0}
 else mpRes()}
/* O'yin tugaganda (oddiy finish o'rniga) */
const finish0=finish;
finish=function(k,score,stars,txt){if(MP.on&&MP.mode==='game'&&k===MP.k){stopT();RUN++;try{if(history.state&&history.state.g)history.replaceState(null,'')}catch(e){}return mpDone(score,0,0)}return finish0(k,score,stars,txt)};
const home0=home;
home=function(p){if(MP.on&&MP.mode==='game'){MP.on=false}home0(p);if(!D.name)return;const h=document.querySelector('.hello');if(h&&!document.querySelector('.mpb'))h.insertAdjacentHTML('afterend',`<button class="mpb" onclick="mpStart()"><span class="e">👨‍👩‍👧‍👦</span><span><b>Birga o‘ynash</b><small>1–4 kishi · navbat bilan · kim g‘olib?</small></span></button>`)};
/* ---- Aralash savollar generatori ---- */
function mpQ(){const t=R(6);
 if(t===0){const ops=['+','−','×'],op=ops[R(3)];let a,b,r;if(op==='+'){a=5+R(60);b=5+R(40);r=a+b}else if(op==='−'){a=20+R(70);b=1+R(a-1);r=a-b}else{a=2+R(9);b=2+R(9);r=a*b}
  const o=new Set([r]);while(o.size<4){const d=r+(R(2)?1:-1)*(1+R(Math.max(4,Math.round(r*.15))));if(d>=0)o.add(d)}const opts=mix([...o]);return{c:'➕ Hisob',q:`${a} ${op} ${b} = ?`,opts,r:opts.indexOf(r)}}
 if(t===1){const q=seqGen(1+R(3));return{c:'🧩 Mantiq',q:q.q,opts:q.opts,r:q.r}}
 if(t===2&&typeof RID!=='undefined'){const r=RID[R(RID.length)];return{c:'🤔 Topishmoq',q:r[0],opts:r[1],r:r[2]}}
 if(t===3&&typeof QZ!=='undefined'){const q=QZ[R(QZ.length)];return{c:q[0],q:q[1],opts:q[2],r:q[3]}}
 if(t===4&&typeof VOC!=='undefined'){const w=VOC[R(VOC.length)],en=R(3)>0,opts=mix([w].concat(mix(VOC.filter(x=>x!==w)).slice(0,3)));return{c:'🗣️ Til',q:`${w[0]} <b>${en?w[2]:w[3]}</b> — o‘zbekcha nima?`,opts:opts.map(x=>x[1]),r:opts.indexOf(w)}}
 const p=PAIRS[R(PAIRS.length)],n=9,sw=R(2),odd=R(n);return{c:'👀 Boshqasini top',odd:true,cells:Array.from({length:n},(_,i)=>i===odd?p[1-sw]:p[sw]),r:odd}}
function mpMix(){const id=++RUN;stopT();let sc=0,okN=0,no=0,lock=false;const p=MP.pl[MP.i];
 app.innerHTML=`<div class="top"><button class="back" onclick="mpQuit()">✕</button><h1>🎲 ${esc(p.n)}</h1><span class="pill">✅ <b id="sc">0</b></span></div><div class="stage" id="st"><div class="hud"><span id="tm">⏱ ${MP.sec}</span><span>❌ <b id="mpx">0</b></span></div><div class="time"><i id="tb" style="width:100%"></i></div><div id="mpw"></div></div>`;
 const nq=()=>{if(id!==RUN)return;lock=false;const q=mpQ(),w=$('#mpw');
  if(q.odd){w.innerHTML=`<div class="mpq"><small>${q.c}</small>Qaysi biri boshqacha?</div><div class="mpodd" style="grid-template-columns:repeat(3,1fr)">${q.cells.map((c,i)=>`<button data-i="${i}">${c}</button>`).join('')}</div>`;
   w.querySelectorAll('.mpodd button').forEach(b=>b.onclick=()=>ans(+b.dataset.i===q.r,b,null))}
  else{w.innerHTML=`<div class="mpq"><small>${q.c}</small>${q.q}</div><div class="opts">${q.opts.map((o,i)=>`<button class="ob" data-i="${i}">${o}</button>`).join('')}</div>`;
   w.querySelectorAll('.ob').forEach(b=>b.onclick=()=>ans(+b.dataset.i===q.r,b,w.querySelectorAll('.ob')[q.r]))}};
 const ans=(good,b,right)=>{if(lock||id!==RUN)return;lock=true;if(good){sc++;okN++;b.classList.add('mpok');ok()}else{no++;b.classList.add('mpno');right&&right.classList.add('mpok');bad()}
  $('#sc').textContent=sc;$('#mpx').textContent=no;setTimeout(nq,good?350:900)};
 nq();timer(MP.sec,(ms,sec)=>{tk(ms,sec)},()=>{if(id!==RUN)return;RUN++;mpDone(sc,okN,no)})}
/* ---- Natijalar ---- */
function mpRes(){RUN++;stopT();MP.on=false;const L=MP.pl.filter(x=>x.done).slice().sort((a,b)=>b.s-a.s);if(!L.length)return home();
 const what=MP.mode==='mix'?'🎲 Aralash savollar':G[MP.k].e+' '+G[MP.k].n;const top=L[0].s,wn=L.filter(x=>x.s===top);
 D.mpH.unshift({d:Date.now(),w:what,p:L.map(x=>({n:x.n,s:x.s,ok:x.ok,no:x.no})),m:0});D.mpH=D.mpH.slice(0,40);save();
 app.innerHTML=`<div class="top"><button class="back" onclick="home()">←</button><h1>🏆 Natijalar</h1></div><div class="stage"><div style="font-size:60px">🏆</div>
 <h2>${L.length>1?(wn.length>1?'Durrang: '+wn.map(x=>esc(x.n)).join(', ')+'!':'G‘olib — '+esc(L[0].n)+'! 🎉'):esc(L[0].n)+': '+top+' ball'}</h2><p class="mph" style="text-align:center">${what}</p>
 ${L.map((x,i)=>{const pl=L.findIndex(y=>y.s===x.s);return `<div class="mprow ${pl===0&&L.length>1?'w1':''}"><span class="md">${MEDAL[Math.min(pl,3)]}</span><b>${esc(x.n)}${x.ok+x.no?`<small>✅ ${x.ok} · ❌ ${x.no}</small>`:''}</b><span class="pt">${x.s}</span></div>`}).join('')}
 <p class="mph" style="text-align:center">💾 Natija saqlandi — «📜 Tarix» da ko‘rasiz.</p>
 <div class="row"><button class="btn" onclick="mpTurn(0)">🔁 Yana shu o‘yin</button><button class="btn w" onclick="mpDraw()">🎯 Yangi qur’a</button></div>
 <div class="row" style="margin-top:8px"><button class="btn w" onclick="mpHist()">📜 Tarix</button><button class="btn w" onclick="home()">🏠 Menyu</button></div></div>`;
 win();burst(160)}
function mpHist(){const H=D.mpH,f=d=>{const x=new Date(d);return x.getDate()+'.'+String(x.getMonth()+1).padStart(2,'0')+' '+String(x.getHours()).padStart(2,'0')+':'+String(x.getMinutes()).padStart(2,'0')};
 const tot={};H.forEach(h=>{const t=h.p[0].s;h.p.forEach(p=>{tot[p.n]=tot[p.n]||{w:0,g:0};tot[p.n].g++;if(h.p.length>1&&p.s===t)tot[p.n].w++})});
 const T=Object.entries(tot).filter(([,v])=>v.g).sort((a,b)=>b[1].w-a[1].w||b[1].g-a[1].g);
 app.innerHTML=`<div class="top"><button class="back" onclick="mpStart()">←</button><h1>📜 Tarix</h1></div><div class="stage">
 ${T.length?`<div class="sec" style="margin-top:0">👑 Kim ko‘p yutgan</div>${T.slice(0,6).map(([n,v],i)=>`<div class="mprow"><span class="md">${MEDAL[Math.min(i,3)]}</span><b>${esc(n)}<small>${v.g} ta o‘yin</small></b><span class="pt">${v.w} 🏆</span></div>`).join('')}`:''}
 <div class="sec">🗓 O‘yinlar</div>${H.length?H.map((h,i)=>`<div class="mprow" style="flex-wrap:wrap"><b style="flex:1 1 100%;font-size:14px">${h.m?'📌 ':''}${f(h.d)} · ${h.w}<button onclick="D.mpH[${i}].m=!D.mpH[${i}].m;save();mpHist()" style="float:right;border:0;background:none;font-size:18px;cursor:pointer" title="Belgilash">${h.m?'📌':'📍'}</button></b>${h.p.map((p,j)=>`<span style="font-size:14px">${MEDAL[Math.min(j,3)]} ${esc(p.n)} <b>${p.s}</b></span>`).join(' · ')}</div>`).join(''):'<p>Hali o‘yin yo‘q.</p>'}
 ${H.length?`<button class="btn w" style="width:100%;margin-top:10px" onclick="if(confirm('Tarix o‘chirilsinmi? (📌 belgilanganlar qoladi)')){D.mpH=D.mpH.filter(x=>x.m);save();mpHist()}">🗑 Tozalash (📌 qoladi)</button>`:''}</div>`}
if(document.querySelector('.hello'))home();
"""
s = s.replace('</style></head>', CSS + '</style></head>', 1)
i = s.rindex('</script></body></html>')
s = s[:i] + JS.strip('\n') + '\n' + s[i:]
s = s.replace('/* ---------- KOPCHILIK', '/* ---------- KOPCHILIK', 1)
open(P, 'w', encoding='utf-8', newline='\n').write(s)
print('OK')
