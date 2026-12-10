/* sxplus2.js — Shit sxemasi: egasi talablari 2026-12-10
   1) Ognetushitel va kuchlanish relesi shitga qo'yiladi (avval ro'yxatga tushib qolardi)
   2) Katalogda har qurilma BITTADAN turadi; qo'yilgandan keyin nominal (amper, mA, xarakteristika, kuchlanish) so'raladi
   3) «Hammasi»dagi avtomatlar (📦 edi) — haqiqiy qurilma bo'lib qo'yiladi; qo'shimcha material bosilsa tushuntirish
   4) Maydonni xohlagancha kattalashtirish/kichraytirish (2 barmoq va −/+), maydonni kattalashtirish ⤢
   5) Difavtomat 1P+N — bitta richag; rubilnik — haqiqiy modulli (keng qizil richag); modulli kontaktor 2P/4P, g'altak 12/24/230 V
   6) Hisoblagich — O'zbekistondagi elektron hisoblagich ko'rinishida; ognetushitel — avtomat o'lchamida, 2 ta sezgich simi */
(function(){
'use strict';
const $=id=>document.getElementById(id);
/* ---------- 1) qo'yiladigan turlar ---------- */
KN.fire='Ognetushitel';
const _rk=refKind;refKind=function(ref){if(ref.ci==null&&['vrel','fire'].includes(kindOf(ref.ai)))return 'dev';return _rk(ref)};
const _pr=palRail;palRail=function(){_pr();const st=$('strip');st.innerHTML=st.innerHTML.replace('Agnetushitel','Ognetushitel (o\'t o\'chirgich)').replace(/sudrab qo'ying/g,"bosing yoki sudrang")};
/* ---------- 2) bittadan + so'rash ---------- */
const PN={1:'1 qutbli',2:'2 qutbli',3:'3 qutbli',4:'4 qutbli'};
const TN={mcb:'avtomat',rcd:'UZO',rcbo:'difavtomat',cont:'kontaktor (modulli)'};
function grpCat(t){const m={};CAT.forEach((it,i)=>{if(it[0]!==t)return;const k=pl(it);(m[k]||(m[k]=[])).push(i)});return m}
function repOf(L){/* eng ko'p ishlatiladigani: 16 A / 25 A, C */const pref=[16,25,40,20,10];for(const a of pref){const j=L.find(i=>+CAT[i][3]===a&&(CAT[i][4]==='C'||!CAT[i][4]));if(j!=null)return j}return L[0]}
const _palR=palRender;
palRender=function(){
 if(isCat(P.cat)){$('tabs').innerHTML=Object.keys(TIPS).map(k=>`<button class="${P.cat===k?'on':''}" data-k="${k}">${TIPS[k]}</button>`).join('');$('q').style.display='none';
  $('cP').innerHTML='';$('cS').style.display='none';const g=grpCat(P.cat);
  $('strip').innerHTML=Object.keys(g).sort().map(k=>{const ci=repOf(g[k]),it=CAT[ci];return `<div class="card" data-i="${ci}">${cardSvg(it)}<b>${PN[it[7]]||k} ${TN[P.cat]}<small> ${k}</small></b><span>qo'ying → nominal so'raladi</span></div>`}).join('');return}
 _palR();
 if(['rub','meter','blk','mod'].includes(P.cat)&&!P.q)grpAll();
 if(P.cat==='all'||P.q)fixAll()};
/* gen turlar: guruh kaliti */
function gKey(ai){const k=kindOf(ai),n=ALL[ai][1],g=genOf(ai);
 if(k==='rub')return 'rub'+(g[7]||3);
 if(k==='meter')return /(Трехфаз|DTSU|3×|3x|3Ф)/i.test(n)?'m3':'m1';
 if(k==='blk')return /UKK/i.test(n)?'ukk':/207|2[xх×]/i.test(n)?'npe':'nsh';
 if(k==='mod'){if(/Контактор/i.test(n))return 'cont';if(/УЗИП/i.test(n))return 'uzip';if(/Реле напряжения/i.test(n))return 'vrel';if(/(Таймер|времени)/i.test(n))return 'tmr';if(/Лампа|Сигнал/i.test(n))return 'lamp';if(/Розетка/i.test(n))return 'roz';if(/Импульсн/i.test(n))return 'imp';return 'rele'}
 return k}
const GN={rub3:'Rubilnik 3 qutbli',rub4:'Rubilnik 4 qutbli',rub2:'Rubilnik 2 qutbli',rub1:'Rubilnik 1 qutbli',m1:'Bir fazali hisoblagich',m3:'Uch fazali hisoblagich',ukk:'UKK taqsimlash bloki',npe:'N/PE shina (korpusda)',nsh:'Nol shina (dinreykada)',cont:'Kontaktor',uzip:'UZIP (chaqmoqdan himoya)',vrel:'Kuchlanish relesi',tmr:'Taymer / vaqt relesi',lamp:'Signal lampa',roz:'Dinreyka rozetka',imp:'Impuls rele',rele:'Rele'};
function grpAll(){const m={};for(let i=0;i<ALL.length;i++){if(kindOf(i)!==P.cat)continue;if(P.cat==='meter'&&!/сч[её]тчик/i.test(ALL[i][1])||/корпус KNS/i.test(ALL[i][1]))continue;const k=gKey(i);(m[k]||(m[k]=[])).push(i)}
 $('cP').innerHTML='';$('cS').style.display='none';
 $('strip').innerHTML=Object.keys(m).map(k=>{const L=m[k],ai=L[Math.min(L.length-1,P.cat==='rub'?1:0)];return `<div class="card wide" data-a="${ai}" data-g="${k}">${prevOf(ai)}<b class="nm2">${GN[k]||k}</b><span>${L.length} xil · qo'ygach tanlanadi</span></div>`}).join('')||'<span class="muted">Yo\'q</span>'}
/* «Hammasi»: avtomat/UZO/difavtomat nomlari CAT dan topiladi */
let N2C=null;function n2c(n){if(!N2C){N2C=new Map();CAT.forEach((it,i)=>{if(it[9])N2C.set(it[9],i)})}return N2C.get(n)}
function fixAll(){$('strip').querySelectorAll('.card[data-a]').forEach(c=>{const ai=+c.dataset.a,ci=n2c(ALL[ai][1]);if(ci!=null){const pv=c.firstElementChild;pv.outerHTML=cardSvg(CAT[ci]);c.removeAttribute('data-a');c.dataset.i=ci;const s=c.querySelector('span');if(s)s.textContent='$'+CAT[ci][6]+' · qo\'yiladi'}
  else if(kindOf(ai)==='list'){const s=c.querySelector('span');if(s&&!/material/.test(s.textContent))s.textContent+=' · material (shitga qo\'yilmaydi)'}})}
/* qo'shimcha material bosilganda — tushuntirish */
$('strip').addEventListener('click',e=>{const c=e.target.closest('.card[data-a]');if(!c)return;const ai=+c.dataset.a;if(kindOf(ai)!=='list')return;e.stopImmediatePropagation();
 setTimeout(()=>{const r=ALL[ai];modal(`<h2>📦 ${esc(r[1])}</h2><p>Bu — <b>qo'shimcha material</b> (kabel, izolenta, nakonechnik, qopqoq va h.k.). U shitning ichiga qurilma bo'lib qo'yilmaydi, faqat <b>xarid ro'yxatiga</b> (📋) yoziladi.</p><p>Narxi: $${r[2]} · ro'yxatda: <b id="exN">${S.extra[ai]||0}</b> ta</p><div style="display:flex;gap:8px"><button class="pri" id="exP">＋ Ro'yxatga qo'shish</button><button id="exM">−</button><button onclick="document.getElementById('mdl').classList.remove('sh')">Yopish</button></div>`);
  $('exP').onclick=()=>{S.extra[ai]=(S.extra[ai]||0)+1;dirty=true;save();$('exN').textContent=S.extra[ai]};$('exM').onclick=()=>{S.extra[ai]=Math.max(0,(S.extra[ai]||0)-1);if(!S.extra[ai])delete S.extra[ai];dirty=true;save();$('exN').textContent=S.extra[ai]||0}},0)},true);
/* palitradan qo'yilganda — so'rash */
let ASK=0,AG=null;
const _pd=palDown;palDown=function(e,ref){const c=e.target.closest&&e.target.closest('.card');AG=c&&c.dataset.g||null;return _pd(e,ref)};
const _pl=place;place=function(ref,d){if(d&&d.t==='dev')ASK=1;try{return _pl(ref,d)}finally{ASK=0}};
const _pdf=placeDefault;placeDefault=function(ref){ASK=1;try{return _pdf(ref)}finally{ASK=0}};
const _ad=addDev;addDev=function(ref,row,slot){const d=_ad(ref,row,slot);if(ASK&&d){const g=AG;setTimeout(()=>askDev(d,g),60)}return d};
function fits(d,w){return free(d.row,d.slot,w,d.id)||(()=>{for(let o=1;o<S.cols;o++){if(free(d.row,d.slot-o,w,d.id)){d.slot-=o;return true}if(free(d.row,d.slot+o,w,d.id)){d.slot+=o;return true}}return false})()}
function setCi(d,j){const w=CAT[j][2];if(w!==IT(d)[2]&&!fits(d,w)){toast("Bu kenglik sig'maydi — yonida joy bo'shating");return false}snap();d.ci=j;return true}
function setAi(d,ai){const w=genOf(ai)[2];if(w!==IT(d)[2]&&!fits(d,w)){toast("Bu kenglik sig'maydi — yonida joy bo'shating");return false}snap();d.ai=ai;return true}
window.askDev=askDev;
function askDev(d,g){const it=IT(d);let h='';
 const btn=(a,t,on)=>`<button data-x="${a}" style="margin:3px;min-width:58px;${on?'background:#e8730c;color:#fff;border-color:#e8730c':''}">${t}</button>`;
 if(d.ci!=null){const t=it[0],P0=it[7],N0=it[8];
  const same=CAT.map((c,j)=>[c,j]).filter(([c])=>c[0]===t&&c[7]===P0&&c[8]===N0);
  const sers=[...new Set(same.map(([c])=>ser(c)))],cs=ser(it);
  const curves=[...new Set(same.filter(([c])=>ser(c)===cs).map(([c])=>c[4]).filter(Boolean))];
  const L=same.filter(([c])=>ser(c)===cs&&(!it[4]||c[4]===it[4]));const seen={};
  const amps=L.filter(([c])=>{const k=c[3]+'|'+c[5];if(seen[k])return false;seen[k]=1;return true}).sort((a,b)=>a[0][3]-b[0][3]||a[0][5]-b[0][5]);
  h=`<h2>⚡ Nechi amperlik ${TN[t]||'qurilma'}? <small>${pl(it)}</small></h2>`;
  h+='<div><b>Amper'+(t==='rcd'||t==='rcbo'?' / sezgirlik':'')+':</b><br>'+amps.map(([c,j])=>btn('j'+j,c[3]+'A'+(t==='rcd'||t==='rcbo'?' '+c[5]+'mA':''),j===d.ci)).join('')+'</div>';
  if(curves.length>1)h+='<div style="margin-top:6px"><b>Xarakteristika:</b><br>'+curves.map(cv=>btn('c'+cv,cv,cv===it[4])).join('')+' <small>(B — yorug\'lik, C — uy, D — dvigatel)</small></div>';
  if(sers.length>1)h+='<div style="margin-top:6px"><b>Seriya:</b><br>'+sers.map(s=>btn('s'+s,s,s===cs)).join('')+'</div>';
  if(t==='cont'){const pc=[...new Set(CAT.filter(c=>c[0]==='cont').map(c=>c[7]))].sort();h+='<div style="margin-top:6px"><b>Qutblar:</b><br>'+pc.map(p=>btn('p'+p,p+' qutbli',p===P0)).join('')+'</div>';
   h+='<div style="margin-top:6px"><b>G\'altak (A1–A2) kuchlanishi:</b><br>'+[12,24,230].map(v=>btn('v'+v,v+' V',(d.coil||230)===v)).join('')+'<br><small>Modulli kontaktorlar 2 va 4 qutbli, 20–63 A bo\'ladi. G\'altak odatda 230 V yoki 24 V; 12 V lisi ham bor (kam uchraydi).</small></div>'}}
 else{const k=g||gKey(d.ai),L=[];for(let i=0;i<ALL.length;i++){if(kindOf(i)===kindOf(d.ai)&&gKey(i)===k&&!/корпус KNS/i.test(ALL[i][1]))L.push(i)}
  if(L.length<2&&kindOf(d.ai)!=='vrel'&&kindOf(d.ai)!=='fire')return;
  h=`<h2>⚙ ${GN[k]||KN[kindOf(d.ai)]||'Qurilma'}: qaysi biri?</h2>`;
  if(kindOf(d.ai)==='fire')h=`<h2>🧯 Ognetushitel (o't o'chirgich modul)</h2><p>Avtomat o'lchamida (1 modul). Tepasidan va pastidan bittadan <b>sezgich simi</b> chiqadi — ular hech qayerga ulanmaydi, shit ichida yong'inni (issiqlikni) sezadi va o'zi ishga tushadi.</p>`;
  else if(kindOf(d.ai)==='vrel')h=`<h2>🔌 Kuchlanish relesi</h2><p>Kuchlanish 170 V dan past yoki 270 V dan baland bo'lsa, tokni o'zi uzadi. Nechi amperlik?</p>`+[32,40,50,63].map(a=>btn('a'+a,a+' A',(d.amp||40)===a)).join('');
  else h+=L.slice(0,40).map(i=>btn('i'+i,esc(shortOf(ALL[i][1]))+(ampsOf(ALL[i][1])?' · '+ampsOf(ALL[i][1])+'A':''),i===d.ai)).join('')}
 h+='<div style="margin-top:10px"><button class="pri" id="askOk">✓ Tayyor</button></div>';
 modal(h);
 $('mbox').onclick=e=>{const b=e.target.closest('[data-x]');if(!b)return;const x=b.dataset.x,c=x[0],v=x.slice(1);const it2=IT(d);
  if(c==='j')setCi(d,+v);
  else if(c==='c'||c==='s'||c==='p'){const want={c:it2[4],s:ser(it2),p:it2[7]};want[c]=c==='p'?+v:v;
   const L=CAT.map((q,j)=>[q,j]).filter(([q])=>q[0]===it2[0]&&ser(q)===want.s&&(c==='p'?q[7]===want.p:q[7]===it2[7]&&q[8]===it2[8])&&(!want.c||!q[4]||q[4]===want.c));
   if(L.length){L.sort((a,b)=>Math.abs(a[0][3]-it2[3])-Math.abs(b[0][3]-it2[3]));setCi(d,L[0][1])}}
  else if(c==='v'){snap();d.coil=+v}
  else if(c==='a'){snap();d.amp=+v}
  else if(c==='i')setAi(d,+v);
  render();askDev(d,g)};
 $('askOk').onclick=()=>{$('mdl').classList.remove('sh');$('mbox').onclick=null;render()}}
/* qurilmani bosib turish o'rniga: info qatoridagi ⚙ tugma ham shu oynani ochadi */
const _ib=window.infoBar;if(typeof _ib==='function')infoBar=function(){const r=_ib.apply(this,arguments);try{if(sel&&sel.k==='d'&&dev(sel.id)&&!$('askB')){const b=$('info');if(b){const x=document.createElement('button');x.id='askB';x.textContent='⚙ Nominal / turi';x.style.cssText='margin:4px 4px 0 0';x.onclick=()=>askDev(dev(sel.id));b.appendChild(x)}}}catch(e){}return r};
/* ---------- 4) zoom ---------- */
const ZMIN=.35,ZMAX=6;
$('zp').onclick=()=>{zoom=Math.min(ZMAX,zoom*1.3);renderKeep()};$('zm').onclick=()=>{zoom=Math.max(ZMIN,zoom/1.3);renderKeep()};
{const pan=$('pan');let g=null;pan.style.touchAction='pan-x pan-y';
 const dd=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
 pan.addEventListener('touchstart',e=>{if(e.touches.length===2){const r=pan.getBoundingClientRect();g={d:dd(e.touches),z:zoom,mx:(e.touches[0].clientX+e.touches[1].clientX)/2-r.left,my:(e.touches[0].clientY+e.touches[1].clientY)/2-r.top,sl:pan.scrollLeft,st:pan.scrollTop};e.preventDefault()}},{passive:false,capture:true});
 pan.addEventListener('touchmove',e=>{if(!g||e.touches.length!==2)return;e.preventDefault();e.stopPropagation();const z=Math.max(ZMIN,Math.min(ZMAX,g.z*dd(e.touches)/g.d));sv.style.width=(z*100)+'%';const k=z/g.z;pan.scrollLeft=(g.sl+g.mx)*k-g.mx;pan.scrollTop=(g.st+g.my)*k-g.my;zoom=z},{passive:false,capture:true});
 pan.addEventListener('touchend',e=>{if(g&&e.touches.length<2){g=null}},{capture:true});
 pan.addEventListener('wheel',e=>{if(!e.ctrlKey)return;e.preventDefault();zoom=Math.max(ZMIN,Math.min(ZMAX,zoom*(e.deltaY>0?1/1.15:1.15)));renderKeep()},{passive:false});
 /* kichik zoomda sxema markazda turadi */
 const css=document.createElement('style');css.textContent='#sv{display:block;margin:0 auto}body.sxbig #pal,body.sxbig #info,body.sxbig .modes{display:none!important}';document.head.appendChild(css);
 const bb=document.createElement('button');bb.id='bBig';bb.title='Maydonni kattalashtirish';bb.textContent='⤢';$('zoom').insertBefore(bb,$('zm'));
 bb.onclick=()=>{document.body.classList.toggle('sxbig');bb.textContent=document.body.classList.contains('sxbig')?'⤡':'⤢';setTimeout(()=>renderKeep(),30)}}
/* ---------- 5) ko'rinishlar ---------- */
/* difavtomat 1P+N (2 modul) — bitta richag */
const _lx=lvXs;lvXs=function(it){if(it[0]==='rcbo'&&it[2]===2)return[MW/2];return _lx(it)};
/* rubilnik — modulli ajratgich: oq korpus, hamma qutbni birga uzadigan keng qizil richag, 0 / I */
rubFace=function(it,W,opt){const n=String(it[9]),on=opt.on!==false,m=W/2+.75,a=ampsOf(n)||'';
 let s=plate(W);s+=txt(6,35.5,5.4,a?a+'A':'',{b:800,c:'#2c3036'})+txt(W-3,34.6,3.4,'I-ON',{a:'end',b:700,c:'#c8102e'})+txt(W-3,39.2,3.4,'O-OFF',{a:'end',b:700,c:'#2c3036'});
 s+=txt(m,47,3.4,'AJRATGICH',{a:'middle',b:700,c:'#5d636a'});
 s+=lvSvg(Array.from({length:it[2]},(_,k)=>k*MW+MW/2),opt,true).split('url(#gBlueL)').join('#d32f2f').split('#12408e').join('#9e1b1b').split('#0a2455').join('#5c0d0d').split('#0a1f4a').join('#5c0d0d');
 s+=`<rect x="${m-9}" y="92" width="18" height="7" rx="1.5" fill="${on?'#d32f2f':'#2e9d4a'}"/>`+txt(m,97.6,4.6,on?'I':'O',{a:'middle',b:800,c:'#fff'});
 return s};
/* kontaktor: g'altak kuchlanishi tanlangani yoziladi */
const _cf=contFace;contFace=function(it,W,opt){let s=_cf(it,W,opt);const d=opt&&opt.id!=null?dev(opt.id):null;if(d&&d.coil&&d.coil!==230)s=s.replace(/>(\d+)V (AC|DC)</,'>'+d.coil+'V '+(d.coil<48?'AC/DC':'AC')+'<');return s};
/* ognetushitel: tepasidan va pastidan sezgich simlari (hech qayerga ulanmaydi) */
const _fs=fireSvg;fireSvg=function(it,opt){let s=_fs(it,opt);const c=(MW-1.5)/2+.75;
 s+=`<path d="M${c} 4 C ${c} -8, ${c+9} -10, ${c+6} -20 S ${c-4} -30, ${c+2} -36" fill="none" stroke="#1d1f22" stroke-width="2.6" stroke-linecap="round"/><path d="M${c} ${BH-4} C ${c} ${BH+8}, ${c-9} ${BH+10}, ${c-6} ${BH+20} S ${c+4} ${BH+30}, ${c-2} ${BH+36}" fill="none" stroke="#1d1f22" stroke-width="2.6" stroke-linecap="round"/>`;
 return s};
/* hisoblagich — O'zbekistonda uyga qo'yiladigan elektron hisoblagich: och kulrang korpus, ЖК displey, qizil «imp» chiroq, pastda shaffof klemma qopqog'i va plomba */
meterFront=function(it,W){const ph=/(Трехфаз|DTSU|3×|3x)/i.test(it[1]+' '+it[9]),m=W/2+.75;let s='';
 s+=`<rect x="1.5" y="2" width="${W-1}" height="${BH-4}" rx="6" fill="#e3e6e9" stroke="#8d949b" stroke-width="1"/><rect x="3" y="3.5" width="${W-4}" height="5" rx="2.5" fill="#fff" opacity=".7"/>`;
 s+=`<rect x="5" y="12" width="${W-8}" height="44" rx="3" fill="#cfd4d9" stroke="#a3aab1" stroke-width=".6"/>`;
 s+=txt(m,19,3.6,ph?'UCH FAZALI ELEKTRON HISOBLAGICH':'ELEKTRON HISOBLAGICH',{a:'middle',b:700,c:'#3a3f46'});
 s+=`<rect x="${m-Math.min(26,W/2-8)}" y="22" width="${2*Math.min(26,W/2-8)}" height="15" rx="1.5" fill="#9bb38c" stroke="#2a3326" stroke-width=".9"/>`+txt(m,33,ph?9:8,'0012345.6',{a:'middle',b:700,c:'#1f2a19'})+txt(m+Math.min(26,W/2-8)-2,35.8,2.8,'kWh',{a:'end',c:'#1f2a19'});
 s+=`<circle cx="${m-14}" cy="44" r="2.4" fill="#e3242b"/>`+txt(m-14,50.5,3,'imp',{a:'middle',c:'#3a3f46'})+`<circle cx="${m+14}" cy="44" r="3.4" fill="#5b6168"/>`+txt(m+14,50.5,3,'SCROLL',{a:'middle',c:'#3a3f46'});
 s+=txt(m,54.5,2.9,(ph?'3×230/400V':'230V')+' 5(60)A 50Hz  '+(ph?'400':'1600')+' imp/kWh',{a:'middle',c:'#3a3f46'});
 /* klemma qopqog'i */
 s+=`<rect x="4" y="62" width="${W-6}" height="${BH-70}" rx="3" fill="#dfe8ee" fill-opacity=".55" stroke="#8d949b" stroke-width=".8"/>`;
 const n=ph?8:4;for(let i=0;i<n;i++){const x=6+(i+.5)*(W-10)/n;s+=`<rect x="${x-4}" y="70" width="8" height="12" rx="1" fill="#c9a24a" stroke="#6b4c10" stroke-width=".5"/><circle cx="${x}" cy="76" r="2.4" fill="url(#gScrew)" stroke="#5b6068" stroke-width=".4"/>`+txt(x,90,3.4,String(i+1),{a:'middle',c:'#3a3f46'})}
 s+=txt(m,99,3,ph?'L1 L1′ L2 L2′ L3 L3′ N N′':'L kirish · L chiqish · N · N',{a:'middle',c:'#3a3f46'});
 s+=`<circle cx="${m}" cy="${BH-12}" r="2.6" fill="#c0392b"/><path d="M${m-6} ${BH-12}h12" stroke="#7a1d14" stroke-width=".6"/>`;
 return s};
/* hisoblagich kengligi — haqiqiy o'lchamga yaqin: 1 faza 5 modul, 3 faza 7 modul */
const _go=genOf;genOf=function(ai){const r=_go(ai);if(r[10]==='meter'&&!r._mw){r._mw=1;r[2]=/(Трехфаз|DTSU|3×|3x|3Ф)/i.test(r[9])?7:5}return r};
if(typeof fa==="function"){const _fa=fa;fa=function(re,k,w){return _fa(re,k,k==="meter"?0:w)}}
try{render()}catch(e){}
})();
