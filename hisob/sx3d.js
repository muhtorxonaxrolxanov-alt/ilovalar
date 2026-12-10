/* sx3d.js — shit sxemasining haqiqiy 3D ko'rinishi (Three.js, chuqurlik buferi bilan). 2026-12-06
   Avtomat: DIN profili (orqa — reyka, yelkalar — vintlar, oldi — tutqich oynasi), tepada/pastda kabel teshigi
   (oldingi qisqich — sim, orqadagisi — faza taroq), «+» vint. Simlar aynan teshikka kiradi, hech narsa yo'qolmaydi. */
(function(){
'use strict';
const KM=MW/18;                       // 1 mm = KM px
const ZB=72;                          // qurilma orqasi: reyka tayanchda, orqasida simlar yo'lagi (SXBACK 2026-12-10)
const RD7=12.5;                       // DIN reyka chuqurligi (7,5 mm)
const DS=76, DF=112;                  // yelka va old yuz chuqurligi
const FY0=26, FY1=104;                // old (tutqich) qismi, qurilma ichida y
const ZH=ZB+36, ZC=ZB+47;             // SXREAL6 bitta teshik: oldida faza taroq tishi, orqasida sim
let V=null, TP=null;
const old3D=window.open3D;
function three(){if(window.THREE)return Promise.resolve();if(TP)return TP;
 TP=new Promise((ok,no)=>{const s=document.createElement('script');s.src='three.min.js';s.onload=ok;s.onerror=()=>{TP=null;no(new Error('three.min.js topilmadi'))};document.head.appendChild(s)});return TP}
function open3D(){if(V)return;three().then(start).catch(e=>{console.log('3DERR',e&&e.stack);if(typeof old3D==='function'){old3D()}else toast('3D: '+e.message)})}
window.open3D=open3D;
const b3=document.getElementById('b3d');if(b3)b3.onclick=()=>{try{render();open3D()}catch(e){toast('3D xato: '+e.message)}};

function start(){
 if(V)return;const T3=THREE;
 const ov=document.createElement('div');ov.id='v3';
 ov.style.cssText='position:fixed;inset:0;z-index:70;background:var(--bg);display:flex;flex-direction:column;padding-top:env(safe-area-inset-top,0px)';
 ov.innerHTML='<div style="display:flex;gap:6px;padding:8px;align-items:center;flex-wrap:wrap"><button id="v3x" style="font-size:18px">✕</button><b style="flex:1;min-width:60px">3D ko\'rinish</b><button data-v="front">Old</button><button data-v="side">Yon</button><button data-v="top">Tepa</button><button data-v="under">Past</button></div>'+
  '<div style="display:flex;gap:6px;padding:0 8px 8px;flex-wrap:wrap"><button id="v3xr">🔍 Rentgen</button><button id="v3pl" class="on">▦ Plastina</button><button id="v3wo">〰 Faqat simlar</button><button id="v3fl" class="on">⚡ Tok</button><span id="v3i" style="font-size:12.5px;color:var(--mu);align-self:center"></span></div>'+
  '<div id="v3w" style="flex:1;min-height:0;position:relative"><canvas id="v3c" style="position:absolute;inset:0;width:100%;height:100%;touch-action:none"></canvas></div>';
 const st=document.createElement('style');st.textContent='#v3 button{border:1px solid var(--ln);background:var(--sf);color:var(--tx);border-radius:10px;padding:8px 11px;font-size:14px;font-weight:600}#v3 button.on{background:var(--ac);border-color:var(--ac);color:#fff}';ov.appendChild(st);
 document.body.appendChild(ov);
 const cv=ov.querySelector('#v3c'),wrap=ov.querySelector('#v3w');
 const RD=new T3.WebGLRenderer({canvas:cv,antialias:true});RD.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
 RD.outputEncoding=T3.sRGBEncoding;RD.shadowMap.enabled=true;RD.shadowMap.type=T3.PCFSoftShadowMap;
 const SC=new T3.Scene();SC.background=new T3.Color(getComputedStyle(document.body).getPropertyValue('--bg').trim()||'#eef1f4');
 const W=WW(),H=HH();
 const CAM=new T3.PerspectiveCamera(28,1,5,40000);
 SC.add(new T3.HemisphereLight(0xffffff,0x6b7178,.9));
 const DL=new T3.DirectionalLight(0xffffff,1.15);DL.position.set(-W*.35,H*.6,900);DL.castShadow=true;
 DL.shadow.mapSize.set(2048,2048);const sc=DL.shadow.camera;sc.left=-W*.7;sc.right=W*.7;sc.top=H*.7;sc.bottom=-H*.7;sc.near=10;sc.far=3000;DL.shadow.bias=-.0015;
 SC.add(DL);SC.add(DL.target);
 const F2=new T3.DirectionalLight(0xffffff,.25);F2.position.set(W*.5,-H*.3,600);SC.add(F2);
 const P=(x,y,z)=>new T3.Vector3(x-W/2,H/2-y,z);
 const G={plate:new T3.Group(),dev:new T3.Group(),wire:new T3.Group()};Object.values(G).forEach(g=>SC.add(g));
 const MAT={};const mat=(c,o)=>{const k=c+JSON.stringify(o||{});return MAT[k]||(MAT[k]=new T3.MeshStandardMaterial(Object.assign({color:new T3.Color(c).convertSRGBToLinear(),roughness:.55,metalness:0},o||{})))};
 const devMats=new Set();const dmat=(c,o)=>{const m=new T3.MeshStandardMaterial(Object.assign({color:new T3.Color(c).convertSRGBToLinear(),roughness:.5,metalness:0},o||{}));devMats.add(m);return m};
 function add(g,geo,m,x,y,z,o){const me=new T3.Mesh(geo,m);me.position.copy(P(x,y,z));me.castShadow=!(o&&o.ns);me.receiveShadow=true;if(o&&o.rx)me.rotation.x=o.rx;g.add(me);return me}
 const boxG=(w,h,d)=>new T3.BoxGeometry(w,h,d);
 function box(g,x0,y0,z0,x1,y1,z1,m,o){return add(g,boxG(Math.abs(x1-x0),Math.abs(y1-y0),Math.abs(z1-z0)),m,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,o)}
 const cylZ=(r,len,seg)=>{const c=new T3.CylinderGeometry(r,r,len,seg||20);c.rotateX(Math.PI/2);return c};
 /* SVG -> tekstura (qurilma oldi) */
 const defs=()=>{const d=document.getElementById('sv').querySelector('defs');return d?d.innerHTML:''};
 const TX=new Map();
 function texFor(d){const it=IT(d),w=it[2]*MW-1.5,key=[d.ci,d.ai,JSON.stringify(d.cu||0),d.on!==false,d.lp,d.col,d.v,d.fx,!!d.flip,d.tag].join('|');
  if(TX.has(key))return TX.get(key);
  const im=new Image(),t=new T3.Texture(im);t.encoding=T3.sRGBEncoding;t.anisotropy=4;TX.set(key,t);
  let inner=drawDev(it,d.id,{id:d.id,on:d.on!==false,lp:d.lp,col:d.col,v:d.v,fx:d.fx,nolv:LV(it),t3:1})/*SXREAL4*/;
  if(d.flip)inner='<g transform="rotate(180 '+(it[2]*MW/2)+' '+(BH/2)+')">'+inner+'</g>';
  im.onload=()=>{t.needsUpdate=true;need()};
  im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+Math.round(w*4)+'" height="'+(BH*4)+'" viewBox="0 0 '+w+' '+BH+'"><defs>'+defs()+'</defs>'+inner+'</svg>');
  return t}
 function texPlane(g,t,x0,y0,x1,y1,z,v0,v1){const tt=t.clone();tt.needsUpdate=true;t.image&&t.image.addEventListener&&t.image.addEventListener('load',()=>{tt.needsUpdate=true;need()});
  tt.repeat.set(1,v1-v0);tt.offset.set(0,1-v1);const m=new T3.MeshStandardMaterial({map:tt,roughness:.45,alphaTest:.5});devMats.add(m);
  const me=add(g,new T3.PlaneGeometry(x1-x0,y1-y0),m,(x0+x1)/2,(y0+y1)/2,z,{ns:1});return me}
 /* avtomat profili (yon tomondan): y — qurilma ichida (0 tepa), z — chuqurlik */
 function profGeo(w,FY0,FY1){/*SXREAL5*/const yz=[[0,0],[0,DS-10],[3,DS-3],[FY0-5,DS],[FY0-1,DS+6],[FY0+2,DF-2],[FY0+5,DF],[FY1-5,DF],[FY1-2,DF-2],[FY1+1,DS+6],[FY1+5,DS],[BH-3,DS-3],[BH,DS-10],[BH,0],[BH-8,0],[BH-8,-3],[8,-3],[8,0]];
  const sh=new T3.Shape();yz.forEach((p,i)=>{const X=-p[1],Y=-p[0];i?sh.lineTo(X,Y):sh.moveTo(X,Y)});sh.closePath();
  const g=new T3.ExtrudeGeometry(sh,{depth:w,bevelEnabled:true,bevelThickness:.6,bevelSize:.6,bevelSegments:2,steps:1});g.rotateY(Math.PI/2);return g}
 const LV=it=>['mcb','rcd','rcbo'].includes(it[0]);
 let PAD=null;function padGeo(){if(PAD)return PAD;const sh=new T3.Shape();sh.moveTo(-6.2,0);sh.lineTo(6.2,0);sh.lineTo(8.4,19);sh.lineTo(-8.4,19);sh.closePath();
  const g=new T3.ExtrudeGeometry(sh,{depth:7,bevelEnabled:true,bevelThickness:.8,bevelSize:.8,bevelSegments:2});g.translate(0,0,-3.5);g.rotateX(Math.PI/2);g._keep=1;PAD=g;return g}
 function latch(x,y,w,lc){const c=x+w/2,m=mat(lc||'#d9dad6');box(G.dev,c-6,y+BH-3,ZB,c+6,y+BH+4.5,ZB+9,m);box(G.dev,c-3,y+BH+1.2,ZB+9,c+3,y+BH+3,ZB+9.4,mat('#3a3e44'),{ns:1})}
 const PROF=new Map();const prof=(w,a,b)=>{a=a||FY0;b=b||FY1;const k=w+'|'+a+'|'+b;return PROF.get(k)||(PROF.set(k,profGeo(w,a,b)),PROF.get(k))};
 /* qurish */
 const darkKind=it=>it[0]==='gen'&&it[10]==='mod'&&/NC1|NC2|NXC|CJ40/.test(it[9]);
 function build(){
  FLAN.length=0;Object.values(G).forEach(g=>{while(g.children.length){const c=g.children.pop();if(c.geometry&&!c.geometry._keep)c.geometry.dispose()}});
  /* plastina */
  box(G.plate,0,0,-4,W,H,0,mat('#aab1b9',{metalness:.15,roughness:.75}));
  [[14,14],[W-14,14],[14,H-14],[W-14,H-14]].forEach(c=>add(G.plate,cylZ(5,2),mat('#9aa1a9',{metalness:.6,roughness:.35}),c[0],c[1],1));
  /* kirish bloki */
  {const w5=S.cols*MW/5;box(G.dev,X0(),14,ZB,X0()+S.cols*MW,IH-16,ZB+34,dmat('#2b2f35'));box(G.plate,X0()+20,18,0,X0()+S.cols*MW-20,IH-20,ZB,mat('#30343a'));
   ['L1','L2','L3','N','PE'].forEach((nm,i)=>{const x=X0()+w5*i+w5/2,c=nm==='N'?'#1f6fd1':nm==='PE'?'#2e9d4a':nm==='L1'?'#e8c20c':nm==='L2'?'#2e9d4a':'#d62a2a';box(G.dev,x-10,26,ZB+34,x+10,40,ZB+37,dmat(c));
    box(G.dev,x-6,IH-16.5,ZB+12,x+6,IH-15.5,ZB+28,mat('#0d0f11'),{ns:1})})}
  /* DIN reykalar (shlyapa profili 35×7,5 mm) */
  for(let r=0;r<S.rows;r++){const yc=rowTop(r)+BH/2,hw=17.5*KM,cw=12.5*KM,x0=X0()-12,x1=X0()+S.cols*MW+12,rm=mat('#b9bfc6',{metalness:.7,roughness:.32});
   box(G.plate,x0,yc-hw,ZB-1.6,x1,yc-cw,ZB,rm);box(G.plate,x0,yc+cw,ZB-1.6,x1,yc+hw,ZB,rm);
   box(G.plate,x0,yc-cw,ZB-RD7,x1,yc-cw+1.6,ZB,rm);box(G.plate,x0,yc+cw-1.6,ZB-RD7,x1,yc+cw,ZB,rm);box(G.plate,x0,yc-cw,ZB-RD7,x1,yc+cw,ZB-RD7+1.6,rm);
   const sm=mat('#7d848c',{metalness:.6,roughness:.4});[x0+6,x1-6].forEach(sx=>box(G.plate,sx-5,yc-cw,0,sx+5,yc+cw,ZB-RD7,sm))}
  /* N va PE shinalar */
  const bt=busTop(),half=S.cols*MW/2;
  [['N',S.hasN!==false,X0(),X0()+half-6,'#1f6fd1'],['P',S.hasP!==false,X0()+half+6,X0()+S.cols*MW,'#2e9d4a']].forEach(([k,on,a,b,c])=>{if(!on)return;
   box(G.dev,a,bt,ZB,b,bt+24,ZB+26,mat('#d9a441',{metalness:.75,roughness:.3}));[a+8,b-8].forEach(sx=>box(G.plate,sx-6,bt+2,0,sx+6,bt+22,ZB,mat('#30343a')));box(G.dev,a,bt+20,ZB-4,b,bt+30,ZB+28,dmat(c));
   for(let i=0;i<busHoles();i++){const x=busX(k,i);box(G.dev,x-4.5,bt-.4,ZB+7,x+4.5,bt+.6,ZB+19,mat('#15110a'),{ns:1});add(G.dev,cylZ(3.2,1.5),mat('#c8ccd1',{metalness:.8,roughness:.3}),x,bt+12,ZB+26.6)}});
  /* qurilmalar */
  S.devs.forEach(d=>{const n0=G.dev.children.length;try{devB(d)}finally{for(let i=n0;i<G.dev.children.length;i++)G.dev.children[i].userData.did=d.id}});
  function devB(d){const it=IT(d),w=it[2]*MW-1.5,x=X0()+d.slot*MW+.75,y=rowTop(d.row),fire=isFire(it),blk=isBlk(it);
   const t=texFor(d);
   if(it[10]==='meter'){const dp=70;box(G.dev,x,y+2,ZB,x+w,y+BH-2,ZB+dp,dmat('#e3e6e9'));texPlane(G.dev,t,x,y,x+w,y+BH,ZB+dp+.9,0,1);return}
   if(blk){const dp=blk?60:58;const m=dmat(fire?'#b8322a':'#eef0f2');const uk=blk&&isUKK(it),u=uk?w/2-18:0,yy=blk?blkY(it):[4,BH-4],v2=blk&&is207(it);box(G.dev,x+u,y+yy[0],ZB,x+w-u,y+yy[1],ZB+(uk?34:dp),m);if(uk){const mm=x+w/2;box(G.dev,mm-23,y+32,ZB+34,mm+23,y+91.3,ZB+dp,mat(({y:'#f4c414',r:'#e3242b',b:'#2f7de1',g:'#27b04f'})[d.col||(/красн/i.test(it[9])?'r':/желт/i.test(it[9])?'y':/син|голуб/i.test(it[9])?'b':'g')],{roughness:.25}))/*SXREAL8*/;box(G.dev,mm-19.5,y+16,ZB,mm+19.5,y+32,ZB+5,m)}
    texPlane(G.dev,t,x,y,x+w,y+BH,ZB+dp+.9,0,1);
    if(uk){/*SXREAL7*/const hm=mat('#15171a'),cl=mat('#c9ccd0'),fl=!!d.flip,X=bx=>x+(fl?w-bx:bx),T=y+yy[0],B=y+yy[1];const dsk=(cx,fy,z,r,s,m)=>add(G.dev,new T3.CylinderGeometry(r,r,1.2,22),m,cx,fy+.5*s,z,{ns:1});const faceIn=(fy,s)=>{for(let k=0;k<3;k++)dsk(X(blkX(true,k,it)),fy,ZB+24,3.4,s,hm)};const faceOut=(fy,s)=>{for(let k=0;k<3;k++){const cx=X(blkX(true,k,it));dsk(cx,fy,ZB+16,4.7,s,cl);dsk(cx,fy+.5*s,ZB+16,3.4,s,hm);box(G.dev,cx-1.4,fy,ZB+9.5,cx+1.4,fy+1.3*s,ZB+11.5,hm,{ns:1})}for(let k=0;k<4;k++)dsk(X(blkX(false,k,it)),fy,ZB+29,2.6,s,hm)};if(fl){faceOut(T,-1);faceIn(B,1)}else{faceIn(T,-1);faceOut(B,1)}}else if(blk){const q=blkN(it),hm=mat('#101214');[[true,y+yy[0],1],[false,y+yy[1],-1]].forEach(([tp,ey,s])=>{for(let k=0;k<q[tp?0:1];k++){const bx=blkX(tp,k,it),cx=x+(d.flip?w-bx:bx);{const hw=uk?(tp?3.6:2.9):3.6,z0=uk?ZB+14:ZB+24,z1=uk?ZB+28:ZB+38;box(G.dev,cx-hw,ey-1.1*s,z0,cx+hw,ey+.9*s,z1,hm,{ns:1})}}})}
    if(!v2)latch(x,uk?y+106-BH:y,w,blk?'#f2cf2a':0);return}
   const body=dmat(fire?'#c0302a':darkKind(it)?'#7d838b':'#eef0f2');const fy=LV(it)?[19,95]:[FY0,FY1];const me=new T3.Mesh(prof(w,fy[0],fy[1]),body);me.position.copy(P(x,y,ZB));me.castShadow=me.receiveShadow=true;G.dev.add(me);
   /* old oyna — tekstura (2D chizmaning o'rta qismi) */
   texPlane(G.dev,t,x+1,y+fy[0]+5,x+w-1,y+fy[1]-5,ZB+DF+.9,(fy[0]+5)/BH,(fy[1]-5)/BH);/* old yuz: qirra (bevel) ustida */
   /* yelkadagi vintlar «+» va tepa/past teshiklar */
   const blackM=mat('#101214'),scrM=mat('#c9cdd2',{metalness:.85,roughness:.28}),crM=mat('#2a2e33');
   for(let k=0;k<it[2];k++){const cx=x-.75+k*MW+MW/2;
    [[y+13.5,y,1],[y+BH-13.5,y+BH,-1]].forEach(([sy,ey,s])=>{const zf=ZB+DS+.3;
     add(G.dev,cylZ(7.4,2.4,24),blackM,cx,sy,zf+.2,{ns:1});add(G.dev,cylZ(5.4,2,24),scrM,cx,sy,zf+1.4);
     box(G.dev,cx-3.6,sy-.7,zf+2.3,cx+3.6,sy+.7,zf+2.9,crM,{ns:1});box(G.dev,cx-.7,sy-3.6,zf+2.3,cx+.7,sy+3.6,zf+2.9,crM,{ns:1});
     /* kabel teshigi (oldingi qisqich) va taroq tirqishi (orqa) */
     box(G.dev,cx-6.8,ey-1.1*s,ZH-4,cx+6.8,ey+.9*s,ZC+6,blackM,{ns:1})})}
   latch(x,y,w);
   if(fire){const cm=mat('#1d1f22',{roughness:.6}),cx=x+w/2;[[y,-1],[y+BH,1]].forEach(([ey,s])=>{const c=new T3.CatmullRomCurve3([P(cx,ey,ZH),P(cx,ey+s*10,ZH+4),P(cx+8,ey+s*20,ZH+12),P(cx-4,ey+s*30,ZH+8),P(cx+2,ey+s*38,ZH+16)]);add(G.dev,new T3.TubeGeometry(c,30,1.6,8,false),cm,0,0,0).position.set(0,0,0)});return}
   /* tutqich */
   const rubL=it[0]==='gen'&&it[10]==='rub';if(LV(it)||rubL){const on=d.on!==false,t0=it[0],ww=it[2],ks=[];for(let k=0;k<ww;k++)ks.push(k*MW+MW/2);const LK=rubL?ks:lvXs(it);/*SXREAL3*/
    const pvy=76.5,pv=new T3.Group(),bm=dmat(rubL?'#d32f2f':'#2a6cd6',{roughness:.35}),rib=mat('#123a80');
    pv.position.copy(P(x-.75+(d.flip?0:0),y+(d.flip?BH-pvy:pvy),ZB+DF-6));pv.rotation.x=(on?-1:1)*.62*(d.flip?-1:1);
    LK.forEach(lx=>{const cx=d.flip?ww*MW-lx:lx;const m=new T3.Mesh(padGeo(),bm);m.castShadow=true;if(t0==='rcd')m.scale.x=1.3;m.position.set(cx,0,0);pv.add(m);
     for(let i=0;i<3;i++){const r=new T3.Mesh(boxG(10,.9,1),rib);r.position.set(cx,4.2,8+i*4.2);pv.add(r)}});
    if(LK.length>1){const a=Math.min(...LK.map(v=>d.flip?ww*MW-v:v)),b=Math.max(...LK.map(v=>d.flip?ww*MW-v:v));const tb=new T3.Mesh(boxG(b-a+16,6,7),bm);tb.position.set((a+b)/2,0,17);tb.castShadow=true;pv.add(tb)}
    G.dev.add(pv)}}
  /* faza taroqlar: orqa tirqishga kiradi */
  S.combs.forEach(c=>{const top=c.side==='t',x0=X0()+c.slot*MW+2,w=c.len*MW-4,ey=top?rowTop(c.row):rowTop(c.row)+BH,yb=top?ey-13:ey+4,cols=c.P===1?['#d62a2a']:['#e8c20c','#2e9d4a','#d62a2a'];
   box(G.dev,x0,yb,ZC-6,x0+w,yb+9,ZC+5,mat('#d9a441',{metalness:.8,roughness:.3}));
   for(let j=0;j<c.len;j++){const cx=X0()+(c.slot+j)*MW+MW/2;box(G.dev,cx-MW/2+3,yb+1.5,ZC+5,cx+MW/2-3,yb+7.5,ZC+6.2,mat(cols[j%cols.length]));
    const a=top?yb+9:ey-14,b=top?ey+14:yb;box(G.dev,cx-3,Math.min(a,b),ZC-1.6,cx+3,Math.max(a,b),ZC+1.6,mat('#d9a441',{metalness:.8,roughness:.3}))}});
  /* simlar — SXBACK: klemmadan chiqadi → qurilma orqasiga o'tadi → dinreyka orqasidan yon tomonga yuradi → kerakli qurilmaga orqadan kelib, teshigiga kiradi.
     Har simga alohida yo'lak (chuqurlik va balandlik) tanlanadi — simlar bir-biriga tegmaydi. */
  const PE=peTex();let AN=null;try{if(opt.flow&&typeof analyze==='function')AN=analyze()}catch(e){AN=null}
  const placed=[];/* [{a,b,r}] */
  const segD=(p1,q1,p2,q2)=>{const d1=q1.clone().sub(p1),d2=q2.clone().sub(p2),r=p1.clone().sub(p2),a=d1.dot(d1),e=d2.dot(d2),f=d2.dot(r);let s0,t0;
   if(a<1e-9&&e<1e-9)return p1.distanceTo(p2);if(a<1e-9){s0=0;t0=Math.min(1,Math.max(0,f/e))}else{const c=d1.dot(r);if(e<1e-9){t0=0;s0=Math.min(1,Math.max(0,-c/a))}else{const bb=d1.dot(d2),den=a*e-bb*bb;s0=den>1e-9?Math.min(1,Math.max(0,(bb*f-c*e)/den)):0;t0=(bb*s0+f)/e;if(t0<0){t0=0;s0=Math.min(1,Math.max(0,-c/a))}else if(t0>1){t0=1;s0=Math.min(1,Math.max(0,(bb-c)/a))}}}
   return p1.clone().add(d1.multiplyScalar(s0)).distanceTo(p2.clone().add(d2.multiplyScalar(t0)))};
  const railY=e=>{if(e.row!=null)return rowTop(e.row)+BH/2;return null};
  const ZMAX=ZB-RD7-2;
  /* yo'laklar: har «tasma»da (qator yarmi / shina / kirish) yotiq yo'laklar; band oraliqlar (x) ustma-ust tushmaydi */
  let LS=0;S.wires.forEach(w=>{LS=Math.max(LS,wth(wsq(w)))});LS+=2.4;const ZV=ZMAX-LS/2,ZH0=LS/2+2;
  const BANDS={},SIDES={};let best0=null;
  /* qator tasmasi: dinreyka atrofidagi butun balandlik (tepa chiqishdan past chiqishgacha) — har yo'lak o'z balandligida (y takrorlanmaydi) */
  function bandOf(e){if(e.k!=='e')return{k:'p'+e.x+'_'+e.y,y0:e.y,st:1,n:1};
   if(e.row!=null){const y0=rowTop(e.row)-12,n=Math.max(2,Math.floor((BH+24)/LS));return e.dir<0?{k:'r'+e.row,y0,st:LS,n,rev:0}:{k:'r'+e.row,y0,st:LS,n,rev:1}}
   if(e.y>=busTop()-2)return{k:'bus',y0:busTop()+30,st:LS,n:8,rev:0};
   return{k:'in',y0:IH-24,st:-LS,n:4,rev:0}}
  function laneOf(b,x0,x1,skip){const L=BANDS[b.k]||(BANDS[b.k]=[]);let sk=skip;for(let j=0;j<b.n*3;j++){const lvl=Math.floor(j/b.n),q=j%b.n,i=b.rev?b.n-1-q:q,key=lvl*1000+i,used=L[key]||[];if(used.some(u=>!(u[1]+LS<x0||u[0]-LS>x1)))continue;if(sk-->0)continue;
    return{y:b.y0+i*b.st,z:ZH0+lvl*LS,i,take:()=>{(L[key]||(L[key]=[])).push([x0,x1])}}}return{y:b.y0,z:ZH0,i:0,take:()=>{}}}
  function sideOf(sd,y0,y1,skip){const L=SIDES[sd]||(SIDES[sd]=[]);let sk=skip;for(let i=0;i<200;i++){const used=L[i]||[];if(used.some(u=>!(u[1]+LS<y0||u[0]-LS>y1)))continue;if(sk-->0)continue;const ii=i;return{i,take:()=>{(L[ii]||(L[ii]=[])).push([y0,y1])}}}return{i:0,take:()=>{}}}
  const t0w=performance.now();window.__sxBad=0;const TCN={},TCT={};S.wires.forEach(w=>{TCT[w.a]=(TCT[w.a]||0)+1;TCT[w.b]=(TCT[w.b]||0)+1});
  S.wires.forEach((w,wi)=>{const p=w._p;if(!p||p.length<2)return;const sq=wsq(w),r=wth(sq)/2,cc=(WC[w.col]||WC.k)[0];
   const e0=endOf(w.a,p[0]),e1=endOf(w.b,p[p.length-1]);if(!e0||!e1)return;
   const D=LS;best0=null;[[w.a,e0],[w.b,e1]].forEach(([ref,e])=>{TCN[ref]=(TCN[ref]||0)+1;const n=TCT[ref]||1,k=TCN[ref]-1;e.ou=20+k*LS;e.kk=k;if(e.k==='e'&&n>1)e.x+=(k-(n-1)/2)*Math.min(2*r+1.4,11/(n-1))});
   const head=(e,out)=>{out=e.ou||out;if(e.k!=='e')return[P(e.x,e.y,e.z)];const a=P(e.x,e.y-e.dir*9,e.z),m=P(e.x,e.y+e.dir*1.5,e.z);e.sl=[m,P(e.x,e.y+e.dir*20,e.z)];return[a,m,P(e.x,e.y+e.dir*out,e.z)]};
   const zv=Math.max(ZH0+LS*1.5,ZV-Math.min(2,Math.max(e0.kk||0,e1.kk||0))*LS);const outP=e=>e.k==='e'?{x:e.x,y:e.y+e.dir*(e.ou||20)}:{x:e.x,y:e.y};
   const ba=bandOf(e0),bb=bandOf(e1),pa=outP(e0),pb=outP(e1);
   const sameRow=e0.row!=null&&e0.row===e1.row,oneBand=ba.k===bb.k;
   const sd=((pa.x+pb.x)/2-X0())<S.cols*MW/2?-1:1;
   const hits=(pts)=>{for(let i=3;i<pts.length-2;i++){const a=pts[i-1],b=pts[i];
     const mnx=Math.min(a.x,b.x),mxx=Math.max(a.x,b.x),mny=Math.min(a.y,b.y),mxy=Math.max(a.y,b.y),mnz=Math.min(a.z,b.z),mxz=Math.max(a.z,b.z);
     for(const q of placed){const c=r+q.r+1.6;if(q.mnx>mxx+c||q.mxx<mnx-c||q.mny>mxy+c||q.mxy<mny-c||q.mnz>mxz+c||q.mxz<mnz-c)continue;if(segD(a,b,q.a,q.b)<c)return 1}}return 0};
   const h=MW/2,cross=false,XO=[0,-h,h,-D,D,-h+D,h-D,-h+D/2,h-D/2,-D/2,D/2,-2*D,2*D];let best=null,bestT=null;
   for(let tr=0;tr<16&&!best;tr++){const bq=(cross&&tr%2)?bb:ba;
    let pts;const A=head(e0,20),B=head(e1,20).reverse();
    if(oneBand||(e0.k==='p'||e1.k==='p')){const L=laneOf(bq,Math.min(pa.x,pb.x)-h,Math.max(pa.x,pb.x)+h,cross?tr>>1:tr);
     for(const xa of XO){for(const xb of XO){const ax=pa.x+xa,bx=pb.x+xb;
      const M=[P(pa.x,pa.y,zv),P(ax,pa.y,zv),P(ax,L.y,zv),P(ax,L.y,L.z),P(bx,L.y,L.z),P(bx,L.y,zv),P(bx,pb.y,zv),P(pb.x,pb.y,zv)];
      pts=A.concat(M,B).filter((v,i,a)=>!i||v.distanceTo(a[i-1])>.05);if(!hits(pts)){best=pts;bestT=[L];break}if(!bestT&&!best)best0=pts}if(best)break}}
    else{const xs0=sd<0?X0()-26:X0()+S.cols*MW+26;
     const LA=laneOf(ba,sd<0?-1e5:pa.x-h,sd<0?pa.x+h:1e5,tr>>1),LB=laneOf(bb,sd<0?-1e5:pb.x-h,sd<0?pb.x+h:1e5,(tr+1)>>1),SL=sideOf(sd,Math.min(LA.y,LB.y),Math.max(LA.y,LB.y),tr);const xs=xs0+sd*SL.i*D;
     for(const xa of XO){for(const xb of XO){const ax=pa.x+xa,bx=pb.x+xb;
      const M=[P(pa.x,pa.y,zv),P(ax,pa.y,zv),P(ax,LA.y,zv),P(ax,LA.y,LA.z),P(xs,LA.y,LA.z),P(xs,LA.y,zv),P(xs,LB.y,zv),P(xs,LB.y,LB.z),P(bx,LB.y,LB.z),P(bx,LB.y,zv),P(bx,pb.y,zv),P(pb.x,pb.y,zv)];
      pts=A.concat(M,B).filter((v,i,a)=>!i||v.distanceTo(a[i-1])>.05);if(!hits(pts)){best=pts;bestT=[LA,LB,SL];break}if(!best0)best0=pts}if(best)break}}
    if(!best)best0=best0||pts}
   if(!best){best=best0;window.__sxBad++}
   if(bestT)bestT.forEach(t=>t.take());
   const pts=best;for(let i=3;i<pts.length-2;i++){const a=pts[i-1],b=pts[i];placed.push({a,b,r,mnx:Math.min(a.x,b.x),mxx:Math.max(a.x,b.x),mny:Math.min(a.y,b.y),mxy:Math.max(a.y,b.y),mnz:Math.min(a.z,b.z),mxz:Math.max(a.z,b.z)})}
   const curve=rounded(pts,Math.max(3,r*2));const len=curve.getLength();
   let m;if(cc==='pe'){const tx=PE.clone();tx.needsUpdate=true;tx.repeat.set(Math.max(1,len/14),1);m=new T3.MeshStandardMaterial({map:tx,roughness:.45})}else m=new T3.MeshStandardMaterial({color:new T3.Color(cc).convertSRGBToLinear(),roughness:.42});
   const seg=Math.min(900,Math.max(16,Math.round(len/2.5)));
   const tube=new T3.Mesh(new T3.TubeGeometry(curve,seg,r,10,false),m);tube.castShadow=true;tube.userData.wid=w.id;tube.userData.cv=curve;tube.userData.r=r;tube.userData.m0=m;G.wire.add(tube);
   /* tok oqimi: sim ustida yuguruvchi yorug' chiziqlar */
   const f=AN&&AN.flow[w.id];if(f){const glow=f.k==='L'?'#ffb000':f.k==='N'?'#3d8bff':f.k==='P'?'#2fd05a':'#ff2020';
    const ft=flowTex(glow);ft.repeat.set(Math.max(1,len/40),1);const fm=new T3.MeshBasicMaterial({map:ft,transparent:true,depthWrite:false});
    ft.userData={d:f.dir};const fl=new T3.Mesh(new T3.TubeGeometry(curve,seg,r+.9,10,false),fm);fl.userData.flow=f.dir;fl.userData.fx=1;G.wire.add(fl)}
   /* nakonechnik izolyatsiyasi teshik og'zida (metall ichkarida) */
   [e0,e1].forEach(e=>{if(!e.sl)return;const lg=wlug(w);if(lg==='none')return;const c=lg==='cast'?(w.mat==='al'?'#cfd4da':'#d9944f'):(SQC[sq]||'#999');
    const ln=lg==='cast'?13:10,g=new T3.CylinderGeometry(r+1,r+.8,ln,14);const s=new T3.Mesh(g,mat(c,{roughness:.4}));s.castShadow=true;
    const a=e.sl[0],b=e.sl[1],dir=b.clone().sub(a).normalize();s.position.copy(a.clone().add(dir.clone().multiplyScalar(ln/2)));s.quaternion.setFromUnitVectors(new T3.Vector3(0,1,0),dir);G.wire.add(s)})});
  window.__sxT=performance.now()-t0w;
  /* chiroqchalar: kuchlanish bor chiqishlar */
  if(AN)AN.lamps.forEach(ref=>{const tp=tpos(ref);if(!tp)return;add(G.wire,new T3.SphereGeometry(4.5,14,10),new T3.MeshBasicMaterial({color:0xffd23a}),tp.x,tp.y+tp.dir*3,ZH+14,{ns:1})});
  applyOpt()}
 /* sim uchi: qayerdan va qanday kiradi */
 function endOf(ref,q0){if(ref[0]==='d'){const [i,pk]=ref.slice(1).split(':');const d=dev(+i);if(!d)return null;const it=IT(d);const tp=tpos(ref);if(!tp)return null;
   if(isBlk(it))return{k:'e',x:tp.x,y:tp.y,dir:tp.dir,row:d.row,z:isUKK(it)?(pk[0]==='t'?ZB+24:ZB+29):ZB+31};
   return{k:'e',x:tp.x,y:tp.y,dir:tp.dir,row:d.row,z:ZH}}
  if(ref[0]==='N'||ref[0]==='P')return{k:'e',x:q0.x,y:busTop(),dir:-1,z:ZB+13};
  if(ref[0]==='I')return{k:'e',x:q0.x,y:IH-16,dir:1,z:ZB+20};
  return{k:'p',x:q0.x,y:q0.y,z:ZB+30}}
 function lead(L,e,nx,rev){
  if(e.k==='e'){const a=P(e.x,e.y-e.dir*9,e.z),b=P(e.x,e.y+e.dir*1.5,e.z),c=P(e.x,nx.y,e.z);L.push(a,b,c);e.sl=[b,P(e.x,e.y+e.dir*20,e.z)]}
  else if(e.k==='f'){L.push(P(e.x,e.y,e.z-6),P(e.x,e.y,e.z+14));e.sl=[P(e.x,e.y,e.z+1),P(e.x,e.y,e.z+20)]}
  else L.push(P(e.x,e.y,e.z))}
 function rounded(pts,R){const cp=new T3.CurvePath();if(pts.length<2)pts=[pts[0],pts[0].clone().add(new T3.Vector3(0,.1,0))];let cur=pts[0].clone();
  for(let i=1;i<pts.length-1;i++){const a=pts[i-1],b=pts[i],c=pts[i+1],l1=a.distanceTo(b),l2=b.distanceTo(c),rr=Math.min(R,l1/2.05,l2/2.05);
   if(rr<.3){cp.add(new T3.LineCurve3(cur,b.clone()));cur=b.clone();continue}
   const s1=b.clone().add(a.clone().sub(b).normalize().multiplyScalar(rr)),s2=b.clone().add(c.clone().sub(b).normalize().multiplyScalar(rr));
   if(cur.distanceTo(s1)>.01)cp.add(new T3.LineCurve3(cur,s1));cp.add(new T3.QuadraticBezierCurve3(s1,b.clone(),s2));cur=s2}
  cp.add(new T3.LineCurve3(cur,pts[pts.length-1].clone()));return cp}
 const FLT={};function flowTex(c){if(FLT[c]){const t=FLT[c].clone();t.needsUpdate=true;FLAN.push(t);return t}const cv=document.createElement('canvas');cv.width=64;cv.height=4;const x=cv.getContext('2d');x.clearRect(0,0,64,4);const gr=x.createLinearGradient(0,0,64,0);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.55,c);gr.addColorStop(.8,'#fffbe0');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,64,4);
  const t=new T3.CanvasTexture(cv);t.wrapS=t.wrapT=T3.RepeatWrapping;t.encoding=T3.sRGBEncoding;FLT[c]=t;const t2=t.clone();t2.needsUpdate=true;FLAN.push(t2);return t2}
 let FLAN=[];
 let PET=null;function peTex(){if(PET)return PET;const c=document.createElement('canvas');c.width=64;c.height=8;const x=c.getContext('2d');x.fillStyle='#2e9d4a';x.fillRect(0,0,64,8);x.fillStyle='#e8c20c';for(let i=0;i<64;i+=32){x.beginPath();x.moveTo(i,0);x.lineTo(i+16,0);x.lineTo(i+24,8);x.lineTo(i+8,8);x.fill()}
  PET=new T3.CanvasTexture(c);PET.wrapS=PET.wrapT=T3.RepeatWrapping;PET.encoding=T3.sRGBEncoding;return PET}
 /* ko'rinish tanlovlari */
 const opt={xr:false,plate:true,wo:false,flow:true};let selW=null;
 function applyOpt(){G.plate.visible=opt.plate&&!opt.wo;G.dev.visible=!opt.wo;
  devMats.forEach(m=>{m.transparent=opt.xr;m.opacity=opt.xr?.18:1;m.depthWrite=!opt.xr;m.needsUpdate=true});
  G.wire.children.forEach(o=>{if(o.userData.wid==null)return;const m=o.material;if(o.userData.wid===selW){m.emissive=new T3.Color('#ff7a1a');m.emissiveIntensity=.55}else{m.emissive=new T3.Color(0)}})}
 /* kamera */
 const cam={yaw:-.5,pitch:.42,dist:1000,tx:0,ty:0};
 function size(){const r=wrap.getBoundingClientRect();RD.setSize(r.width,r.height,false);CAM.aspect=r.width/Math.max(1,r.height);CAM.updateProjectionMatrix()}
 function fit(){size();const t=Math.tan(CAM.fov*Math.PI/360);cam.dist=Math.max(H/2/t,W/2/t/CAM.aspect)*1.12+DF*.6;cam.tx=0;cam.ty=0}
 function place(){const cp=Math.cos(cam.pitch);CAM.position.set(cam.tx+cam.dist*Math.sin(cam.yaw)*cp,cam.ty+cam.dist*Math.sin(cam.pitch),cam.dist*Math.cos(cam.yaw)*cp+DF/2);CAM.up.set(0,1,0);CAM.lookAt(cam.tx,cam.ty,DF/2)}
 let raf=0;function need(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;place();RD.render(SC,CAM)})}
 const views={front:[0,.02],side:[-1.15,.12],top:[-.15,1.1],under:[-.35,-.7]};
 build();fit();cam.yaw=-.5;cam.pitch=.42;need();setTimeout(()=>{fit();need()},80);
 const ro=new ResizeObserver(()=>{size();need()});ro.observe(wrap);
 /* boshqaruv: 1 barmoq — aylantirish, 2 barmoq — kattalashtirish va surish */
 const pts=new Map();let g=null,moved=false;
 const pd=()=>{const a=[...pts.values()];return a.length<2?0:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)},pm=()=>{const a=[...pts.values()];return{x:a.reduce((s,p)=>s+p.x,0)/a.length,y:a.reduce((s,p)=>s+p.y,0)/a.length}};
 const snapG=()=>{const m=pts.size?pm():{x:0,y:0};g={yaw:cam.yaw,pitch:cam.pitch,x:m.x,y:m.y,dist:cam.dist,tx:cam.tx,ty:cam.ty,d:pd()}};
 cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=false;snapG()});
 cv.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId)||!g)return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pts.size>=2){const d=pd(),m=pm();if(g.d>0){cam.dist=Math.max(60,Math.min(9000,g.dist*g.d/d));const k=cam.dist/(cv.clientHeight||600)*.9;cam.tx=g.tx-(m.x-g.x)*k*Math.cos(cam.yaw);cam.ty=g.ty+(m.y-g.y)*k;moved=true;need()}return}
  const dx=e.clientX-g.x,dy=e.clientY-g.y;if(Math.hypot(dx,dy)>5)moved=true;if(!moved)return;cam.yaw=g.yaw-dx*.008;cam.pitch=Math.max(-1.45,Math.min(1.45,g.pitch+dy*.008));need()});
 const up=e=>{const was=pts.size;pts.delete(e.pointerId);if(!moved&&was===1&&e.type==='pointerup')pick(e);if(pts.size)snapG();else g=null};
 cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 cv.addEventListener('wheel',e=>{e.preventDefault();cam.dist=Math.max(60,Math.min(9000,cam.dist*(e.deltaY>0?1.12:1/1.12)));need()},{passive:false});
 const RC=new T3.Raycaster();
 function pick(e){const r=cv.getBoundingClientRect();RC.setFromCamera(new T3.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),CAM);
  const info=ov.querySelector('#v3i');const hd=G.dev.visible?RC.intersectObjects(G.dev.children,true)[0]:null;const hw0=RC.intersectObjects(G.wire.children.filter(o=>o.userData.wid!=null),false)[0];
  if(hd&&(!hw0||hd.distance<hw0.distance)){let o=hd.object;while(o&&o.userData.did==null)o=o.parent;const d=o&&dev(o.userData.did);if(d){const it=IT(d);if(hasLever(it)){snap&&snap();d.on=d.on===false;try{dirty=true;save()}catch(e){}build();anim();info.textContent=dname(it)+': '+(d.on!==false?'YONDI ✅':"O'CHDI ⛔");need();return}info.textContent=dname(it);need();return}}
  const hit=hw0;
  if(hit){const id=hit.object.userData.wid;selW=selW===id?null:id;const w=S.wires.find(x=>x.id===selW);info.textContent=w?(termName(w.a)+' → '+termName(w.b)+' · '+wsq(w)+' mm² '+(w.mat==='al'?'Al':'Cu')):''}
  else{selW=null;info.textContent=''}applyOpt();need()}
 ov.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{const v=views[b.dataset.v];fit();cam.yaw=v[0];cam.pitch=v[1];need()});
 const tg=(id,k)=>{ov.querySelector(id).onclick=function(){opt[k]=!opt[k];this.classList.toggle('on',opt[k]);applyOpt();need()}};
 tg('#v3xr','xr');tg('#v3pl','plate');tg('#v3wo','wo');
 ov.querySelector('#v3fl').onclick=function(){opt.flow=!opt.flow;this.classList.toggle('on',opt.flow);build();anim()};
 ov.querySelector('#v3i').textContent="Avtomatni bosing — o'chadi/yonadi, tok oqishi ko'rinadi";
 ov.querySelector('#v3x').onclick=()=>{ro.disconnect();cancelAnimationFrame(araf);araf=0;try{render()}catch(e){}SC.traverse(o=>{if(o.geometry)o.geometry.dispose()});TX.forEach(t=>t.dispose());RD.dispose();ov.remove();V=null};
 let araf=0,at=0;function anim(){if(araf||!opt.flow||!FLAN.length){need();return}const tick=t=>{araf=0;if(!V||!opt.flow||!FLAN.length)return;const dt=at?Math.min(.1,(t-at)/1000):0;at=t;FLAN.forEach(x=>{x.offset.x-=dt*1.2*(x.userData.d||1)});place();RD.render(SC,CAM);araf=requestAnimationFrame(tick)};araf=requestAnimationFrame(tick)}
 anim();
 /* sinov uchun: simlar orasidagi eng kichik bo'shliq (uchlaridan 25 px dan tashqari) */
 window.__sxGap=()=>{const T=G.wire.children.filter(o=>o.userData.cv).map(o=>({r:o.userData.r,p:o.userData.cv.getSpacedPoints(Math.max(20,Math.round(o.userData.cv.getLength()/3)))}));let mn=1e9;for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length;j++){const A=T[i].p,B=T[j].p,ea=[A[0],A[A.length-1]],eb=[B[0],B[B.length-1]];for(const a of A){if(ea.some(e=>e.distanceTo(a)<25))continue;for(const b of B){if(eb.some(e=>e.distanceTo(b)<25))continue;const g=a.distanceTo(b)-T[i].r-T[j].r;if(g<mn)mn=g}}}return mn};
 window.__sxGapD=()=>{const O=G.wire.children.filter(o=>o.userData.cv);const T=O.map(o=>({id:o.userData.wid,r:o.userData.r,p:o.userData.cv.getSpacedPoints(Math.max(20,Math.round(o.userData.cv.getLength()/3)))}));const res=[];for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length;j++){const A=T[i].p,B=T[j].p,ea=[A[0],A[A.length-1]],eb=[B[0],B[B.length-1]];let mn=1e9,at=null;for(const a of A){if(ea.some(e=>e.distanceTo(a)<25))continue;for(const b of B){if(eb.some(e=>e.distanceTo(b)<25))continue;const g=a.distanceTo(b)-T[i].r-T[j].r;if(g<mn){mn=g;at=a}}}if(mn<1){const wa=S.wires.find(w=>w.id===T[i].id),wb=S.wires.find(w=>w.id===T[j].id);res.push([mn.toFixed(1),wa.a,wa.b,wb.a,wb.b,at&&[at.x|0,at.y|0,at.z|0]])}}return res};
 V={ov,need};
}
})();
