/* 📅 Reja va eslatmalar (2026-12-01): S.rem = [{id,t,d,p,tm,oid,lead,r,done,dn}]
   Bildirishnoma: Android ilovada telefonning o'zi (AndroidBridge.remSet → AlarmManager, budilnikdek); brauzerda Telegram bot (gate act:'esl'). */
(function(){
const SL={ert:['Ertalab','09:00'],tush:['Tushgacha','11:00'],tk:['Tushdan keyin','14:00'],kech:['Kechqurun','18:00']};
const SLN=Object.keys(SL).map(k=>SL[k][0]+' ('+SL[k][1]+')');
const LEADS=[['0',"O'sha kuni, 1 soat oldin"],['1',"1 kun oldin va o'sha kuni"],['2',"2 kun oldin, 1 kun oldin va o'sha kuni"],['3',"3 kun oldin, 1 kun oldin va o'sha kuni"]];
const REP=[['','Bir marta'],['d','Har kuni'],['w','Har hafta']];
const WD=['Yakshanba','Dushanba','Seshanba','Chorshanba','Payshanba','Juma','Shanba'];
const OY=['yanvar','fevral','mart','aprel','may','iyun','iyul','avgust','sentabr','oktabr','noyabr','dekabr'];
let RV='b';
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const addD=(s,n)=>{const d=new Date(s+'T12:00');d.setDate(d.getDate()+n);return ymd(d)};
const tday=()=>ymd(new Date()),tmr=()=>addD(tday(),1);
const dName=s=>{const d=new Date(s+'T12:00');const rel=s===tday()?'Bugun, ':s===tmr()?'Ertaga, ':'';return rel+WD[d.getDay()]+', '+d.getDate()+'-'+OY[d.getMonth()]};
const tmOf=x=>x.tm||(SL[x.p]?SL[x.p][1]:'09:00');
const whenTxt=x=>x.tm?x.tm:(SL[x.p]?SL[x.p][0]+' ('+SL[x.p][1]+')':'');
const R=()=>(S.rem=S.rem||[]);
const objName=id=>{const o=S.objects.find(z=>z.id===id);return o?o.name:''};
// takrorlanadiganlarni sanaga yoyish
function occ(from,days){const out=[],end=addD(from,days);
  for(const x of R()){if(x.r==='d'||x.r==='w'){let d=x.d;const st=x.r==='d'?1:7;
      if(d<from){const diff=Math.round((new Date(from+'T12:00')-new Date(d+'T12:00'))/864e5);d=addD(d,Math.ceil(diff/st)*st)}
      for(;d<=end;d=addD(d,st))out.push({x,d,done:!!(x.dn&&x.dn[d])});}
    else out.push({x,d:x.d,done:!!x.done});}
  return out.sort((a,b)=>(a.d+tmOf(a.x)).localeCompare(b.d+tmOf(b.x)))}
// bildirishnoma vaqtlari (ms)
function fires(o){const at=new Date(o.d+'T'+tmOf(o.x)).getTime(),n=+o.x.lead||0,L=[];
  let s=at-36e5;const d7=new Date(o.d+'T07:00').getTime();if(s<d7)s=Math.min(at,d7);L.push([s,'⏰ Bugun']);
  const pre=[];if(n>=1)pre.push(1);if(n>=2)pre.push(n);
  for(const k of pre){L.push([new Date(addD(o.d,-k)+'T19:00').getTime(),k===1?'📅 Ertaga':'📅 '+k+' kundan keyin'])}
  return L}
window.planView=function(){
  const T=tday(),all=occ(addD(T,-30),60);
  const today=all.filter(o=>o.d===T&&!o.done),tom=all.filter(o=>o.d===tmr()&&!o.done),
    late=all.filter(o=>o.d<T&&!o.done&&!o.x.r),next=all.filter(o=>o.d>tmr()&&!o.done&&o.d<=addD(T,30)),done=all.filter(o=>o.done&&o.d>=addD(T,-7));
  const it=o=>{const x=o.x,on=objName(x.oid),L=LEADS.find(l=>l[0]===String(x.lead||'0'));
    return '<div class="tx rmi" data-rm="ed" data-id="'+x.id+'" data-d="'+o.d+'" style="align-items:flex-start;cursor:pointer"><span style="display:flex;gap:10px;align-items:flex-start;min-width:0">'+
    '<button class="b" data-rm="ok" data-id="'+x.id+'" data-d="'+o.d+'" aria-label="Bajarildi" style="padding:4px 10px;flex:none">'+(o.done?'✅':'⬜')+'</button>'+
    '<span style="min-width:0;white-space:normal;overflow-wrap:anywhere"><b style="'+(o.done?'text-decoration:line-through;opacity:.6':'')+'">'+esc(x.t)+'</b><br><small style="color:var(--muted)">🕘 '+esc(whenTxt(x))+(on?' · 📍 '+esc(on):'')+(x.r?' · 🔁 '+REP.find(r=>r[0]===x.r)[1]:'')+' · 🔔 '+esc(L?L[1]:'')+'</small></span></span></div>'};
  const grp=(ttl,L,emp)=>'<div class="card"><h3>'+ttl+'</h3>'+(L.length?L.map(it).join(''):'<div class="hint">'+emp+'</div>')+'</div>';
  const byDay=L=>{const g={};L.forEach(o=>(g[o.d]=g[o.d]||[]).push(o));return Object.keys(g).map(d=>grp(dName(d),g[d],'')).join('')};
  const st=(()=>{try{return JSON.parse(localStorage.getItem('rem_sync')||'null')}catch(e){return null}})();
  const sync=(window.AndroidBridge&&AndroidBridge.remSet)?'<div class="hint" style="margin:0 0 10px">🔔 Eslatma ilova yopiq bo\'lsa ham <b>telefonning o\'zida</b> (tepada, ovoz bilan) chiqadi — budilnikdek. '+(st&&st.ph?(st.ok?'✅ Telefonga qo\'yildi.':'⚠️ '+esc(st.msg)):'')+'</div>':'<div class="hint" style="margin:0 0 10px">🔔 '+(window.AndroidBridge?'Ilovangiz <b>eski versiya</b> — yangilang':'Bu brauzer')+': ilova yopiq bo\'lsa eslatma <b>Telegramga</b> keladi (@muhtorxon_hisob_bot). Telefonning o\'zida budilnikdek chiqishi uchun <a href="https://muhtorxonaxrolxanov-alt.github.io/ilovalar/yuklash/apk/hisob-kitob.apk" download target="_blank" onclick="if(window.AndroidBridge&&AndroidBridge.open){AndroidBridge.open(this.href);return false}"><b>📥 Android ilovani (APK) yuklab oling</b></a> — fayl tushgach uni oching va «O\'rnatish» ni bosing (telefon so\'rasa «Noma\'lum manbalarga ruxsat» bering). O\'rnatilgan ilovani oching va shu raqam bilan kiring. '+(st&&!st.ph?(st.ok?'✅ Ulangan, '+new Date(st.t).toLocaleTimeString('ru-RU').slice(0,5)+' da yangilandi.':'⚠️ '+esc(st.msg)):'')+'</div>';
  const seg='<div class="acts" style="margin:0 0 10px">'+[['b','Bugun'],['e','Ertaga'],['k','Keyingi'],['h','Bajarilgan']].map(s=>'<button class="b'+(RV===s[0]?' p':'')+'" data-rm="v" data-v="'+s[0]+'">'+s[1]+'</button>').join('')+'</div>';
  const quick='<div class="acts" style="margin:0 0 10px"><button class="b p" data-rm="plan" style="flex:1">🗓 Ertangi kunni rejalash</button></div>';
  let body;
  if(RV==='b')body=(late.length?grp('⚠️ O\'tib ketgan, bajarilmagan',late,''):'')+grp('📌 '+dName(T),today,'Bugunga reja yo\'q. Pastdagi «+ Reja / eslatma» bilan qo\'shing.');
  else if(RV==='e')body=grp('📌 '+dName(tmr()),tom,'Ertaga uchun reja yo\'q. «🗓 Ertangi kunni rejalash» ni bosing.');
  else if(RV==='k')body=next.length?byDay(next):grp('Keyingi kunlar',[],'Keyingi 30 kunga reja yo\'q.');
  else body=grp('✅ Oxirgi 7 kunda bajarilganlar',done,'Hali yo\'q.');
  return sync+seg+quick+body};
function form(x,d0){const on=S.objects.map(o=>o.name),cur=x||{};
  const pv=cur.tm?'Aniq vaqt':(SL[cur.p]?SLN[Object.keys(SL).indexOf(cur.p)]:SLN[0]);
  const F=[{k:'t',l:'Nima ish qilasiz? (masalan: rozetka almashtirish, material olish)',req:1,v:cur.t||''},
    {k:'d',l:'Qaysi kuni',t:'date',v:cur.d||d0||tmr()},
    {k:'p',l:'Kunning qaysi vaqtida',opts:SLN.concat(['Aniq vaqt']),v:pv},
    {k:'tm',l:'Aniq vaqt (faqat «Aniq vaqt» tanlansa)',t:'time',v:cur.tm||''},
    {k:'o',l:'Qaysi obyektda (ro\'yxatdan)',opts:['— Obyektsiz —'].concat(on),v:objName(cur.oid)||'— Obyektsiz —'},
    {k:'l',l:'Qachon eslatsin',opts:LEADS.map(l=>l[1]),v:(LEADS.find(l=>l[0]===String(cur.lead||'1'))||LEADS[1])[1]},
    {k:'r',l:'Takrorlansinmi',opts:REP.map(r=>r[1]),v:(REP.find(r=>r[0]===(cur.r||''))||REP[0])[1]}];
  ask(x?'Rejani tahrirlash':'Yangi reja / eslatma',F,v=>{
    const pk=Object.keys(SL)[SLN.indexOf(v.p)],ob=S.objects.find(o=>o.name===v.o);
    const y=x||{id:uid()};y.t=v.t;y.d=v.d||tmr();y.p=pk||'';y.tm=(v.p==='Aniq vaqt'&&v.tm)?v.tm:'';if(v.p==='Aniq vaqt'&&!v.tm)y.p='ert';
    y.oid=ob?ob.id:'';y.lead=(LEADS.find(l=>l[1]===v.l)||LEADS[1])[0];y.r=(REP.find(r=>r[1]===v.r)||REP[0])[0];
    if(!x)R().push(y);RV=y.d===tday()?'b':y.d===tmr()?'e':'k';toast('Saqlandi ✓ Eslatma Telegramga keladi')},x?'✓ Saqlash':'✓ Qo\'shish');
  if(x){const d=$('dlg'),a=d.querySelector('.acts');if(a){const b=document.createElement('button');b.className='b d';b.textContent='🗑 O\'chirish';b.onclick=()=>{d.close();yesno('O\'chirasizmi?',esc(x.t),'Ha, o\'chirish',()=>{tomb(x.id);S.rem=R().filter(z=>z.id!==x.id)})};a.prepend(b)}}}
window.rmAdd=()=>form(null,RV==='b'?tday():tmr());
document.addEventListener('click',e=>{const t=e.target.closest('[data-rm]');if(!t||!$('app').contains(t))return;const a=t.dataset.rm;
  if(a==='v'){RV=t.dataset.v;render();return}
  if(a==='plan'){RV='e';form(null,tmr());return}
  const x=R().find(z=>z.id===t.dataset.id);if(!x)return;
  if(a==='ok'){e.stopPropagation();if(x.r){x.dn=x.dn||{};if(x.dn[t.dataset.d])delete x.dn[t.dataset.d];else x.dn[t.dataset.d]=1}else x.done=x.done?0:1;save();render();return}
  if(a==='ed')form(x)});
// Telegram bot bilan sinxron (o'zgarganda)
let last='',busy=false;
const PH=()=>!!(window.AndroidBridge&&AndroidBridge.remSet);
async function sync(){if(busy)return;const now=Date.now();
  const L=[];occ(addD(tday(),-1),PH()?120:30).filter(o=>!o.done).forEach(o=>{const on=objName(o.x.oid);fires(o).forEach(([ms,k],i)=>{if(ms>now-36e5)L.push({id:o.x.id+'_'+o.d+'_'+i,ms,k,t:o.x.t,w:dName(o.d)+' · '+whenTxt(o.x),o:on})})});
  const h=JSON.stringify(L.map(z=>[z.id,z.ms,z.t,z.o]));if(h===last)return;
  if(PH()){try{const r=AndroidBridge.remSet(JSON.stringify(L.slice(0,500).map(z=>({i:z.id,ms:z.ms,t:z.k+' — '+z.t,b:z.w+(z.o?' · 📍 '+z.o:'')}))));last=h;
    localStorage.setItem('rem_sync',JSON.stringify({ok:r!=='noperm',ph:1,t:Date.now(),msg:'Bildirishnomaga ruxsat berilmagan — telefon Sozlamalari → Ilovalar → Hisob-kitob → Bildirishnomalar'}))}catch(e){}
    if(tab==5)render();return}
  if(!window.HK||!HK.lic||!HK.lic())return;busy=true;
  try{const idt=await tok();const r=await HK.call(HK.lic().phone,{act:'esl',idt,items:L.slice(0,300)},30000);
    const ok=r&&r.st==='eslok';if(ok)last=h;localStorage.setItem('rem_sync',JSON.stringify({ok,t:Date.now(),msg:(r&&r.msg)||'Telegramga ulanmadi'}))}
  catch(e){try{localStorage.setItem('rem_sync',JSON.stringify({ok:false,t:Date.now(),msg:'Internet yoki bulut yo\'q — keyin o\'zi yuboriladi'}))}catch(_){}}
  busy=false;if(tab==5)render()}
setInterval(()=>{if(S.rem&&S.rem.length||last)sync()},4000);
// ilova ochiq bo'lsa — ichida ham eslatadi
setInterval(()=>{const now=Date.now();let seen={};try{seen=JSON.parse(localStorage.getItem('rem_seen')||'{}')}catch(e){}
  occ(addD(tday(),-1),4).filter(o=>!o.done).forEach(o=>fires(o).forEach(([ms,k],i)=>{const id=o.x.id+'_'+o.d+'_'+i;if(ms<=now&&now-ms<15*6e4&&!seen[id]){seen[id]=now;toast(k+': '+o.x.t)}}));
  try{localStorage.setItem('rem_seen',JSON.stringify(seen))}catch(e){}},30000);
})();
