# 2026-12-06 (egasi): Aqlcha «Birga o'ynash» — 3-variant: bir nechta o'yinni belgilab, ketma-ket o'ynash.
# python oyin/patch_kop3.py   (KOPMULTI belgisi — qayta ishlatsa buzmaydi). patch_kop.py dan keyin.
import os, sys
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'index.html')
s = open(P, encoding='utf-8').read()
if 'KOPMULTI' in s:
    print('allaqachon'); sys.exit()
if 'KOPCHILIK' not in s:
    sys.exit('avval patch_kop.py')
CSS = r"""
/* KOPMULTI: bir nechta o'yin */
.mpg button.sel{outline:4px solid #fff;box-shadow:0 0 0 7px #7a5cff,0 6px 16px #0003;transform:scale(.96)}
.mpg button{position:relative;transition:transform .15s}
.mpg button .nm{position:absolute;top:6px;right:8px;width:24px;height:24px;border-radius:50%;background:#fff;color:#7a5cff;font:900 14px/24px sans-serif;display:none}
.mpg button.sel .nm{display:block}
.mpgl{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:8px 0}.mpgl span{background:#f1ecff;border-radius:12px;padding:4px 10px;font-weight:800;font-size:14px}.mpgl span.on{background:#7a5cff;color:#fff}.mpgl span.ok{opacity:.55}
"""
JS = r"""
/* ---------- KOPMULTI (2026-12-06): bir nechta o'yin ketma-ket ---------- */
MP.ks=MP.ks||[];MP.j=0;
const mpChoose1=mpChoose;
mpChoose=function(after){mpChoose1(after);const c=$('#mpc')||$('#st');if(c&&!c.querySelector('.mpb3'))c.insertAdjacentHTML('beforeend',`<button class="mpb mpb3" style="background:linear-gradient(135deg,#5ee7b0,#3a8bff)" onclick="mpMulti()"><span class="e">🧩</span><span><b>Bir nechta o‘yin</b><small>O‘yinlarni belgilang — har kim hammasini ketma-ket o‘ynaydi, ballar qo‘shiladi</small></span></button>`)};
function mpMulti(){const sel=MP.ks.filter(k=>G[k]);
 app.innerHTML=`<div class="top"><button class="back" onclick="mpDraw2()">←</button><h1>🧩 O‘yinlarni belgilang</h1></div><div class="stage"><p style="margin:0">Bir nechta o‘yinni bosib belgilang (tartib — bosgan tartibingiz). Har biringiz hammasini ketma-ket o‘ynaysiz.</p>
 <div class="mpg" id="mpms">${Object.keys(G).map(k=>`<button data-k="${k}" style="background:${G[k].c}" onclick="mpMsel('${k}')"><i class="nm"></i><span>${G[k].e}</span>${G[k].n}</button>`).join('')}</div>
 <button class="btn" id="mpmgo" style="width:100%;margin-top:12px" onclick="mpMgo()"></button></div>`;MP.ks=sel;mpMdraw()}
function mpMsel(k){const i=MP.ks.indexOf(k);i<0?MP.ks.push(k):MP.ks.splice(i,1);mpMdraw()}
function mpMdraw(){document.querySelectorAll('#mpms button').forEach(b=>{const i=MP.ks.indexOf(b.dataset.k);b.classList.toggle('sel',i>=0);b.querySelector('.nm').textContent=i>=0?i+1:''});
 const g=$('#mpmgo');if(!g)return;const n=MP.ks.length;g.disabled=n<2;g.style.opacity=n<2?.5:1;g.textContent=n<2?'Kamida 2 ta o‘yin belgilang':'Boshladik ▶️ ('+n+' ta o‘yin)'}
function mpMgo(){if(MP.ks.length<2)return;MP.mode='multi';MP.j=0;MP.k=MP.ks[0];mpTurn(0)}
const mpWhat=()=>'🧩 '+MP.ks.map(k=>G[k].e+' '+G[k].n).join(', ');
const mpGl=()=>`<div class="mpgl">${MP.ks.map((k,j)=>`<span class="${j===MP.j?'on':j<MP.j?'ok':''}">${j<MP.j?'✅ ':''}${G[k].e} ${G[k].n}</span>`).join('')}</div>`;
const mpTurn1=mpTurn;
mpTurn=function(i){if(MP.mode!=='multi')return mpTurn1(i);MP.j=0;MP.k=MP.ks[0];mpTurn1(i);
 const pp=app.querySelector('.stage p');if(pp)pp.innerHTML=pp.innerHTML.replace(G[MP.k].e+' '+G[MP.k].n,'🧩 '+MP.ks.length+' ta o‘yin ketma-ket:')+mpGl()};
const mpPlay1=mpPlay;
mpPlay=function(){if(MP.mode!=='multi')return mpPlay1();MP.on=true;MP.k=MP.ks[MP.j];play(MP.k)};
function mpStep(score){const p=MP.pl[MP.i];p.s=(p.s||0)+score;const k=MP.ks[MP.j];MP.j++;
 if(MP.j>=MP.ks.length){const t=p.s;MP.j=0;return mpDone(t,0,0)}
 app.innerHTML=`<div class="top"><h1>✅ ${G[k].e} ${G[k].n}</h1></div><div class="stage"><div style="font-size:56px">👍</div><div class="mpr go">${esc(p.n)}: +${score} ball</div><p>Jami: <b>${p.s}</b> ball</p>${mpGl()}
 <p>Keyingi o‘yin — <b>${G[MP.ks[MP.j]].e} ${G[MP.ks[MP.j]].n}</b></p><button class="btn" style="width:100%" onclick="mpPlay()">▶️ Keyingi o‘yin</button><button class="btn w" style="width:100%;margin-top:8px" onclick="mpQuit()">✕ To‘xtatish</button></div>`;MF.ok()}
const finish1=finish;
finish=function(k,score,stars,txt){if(MP.on&&MP.mode==='multi'&&k===MP.ks[MP.j]){stopT();RUN++;try{if(history.state&&history.state.g)history.replaceState(null,'')}catch(e){}return mpStep(score)}return finish1(k,score,stars,txt)};
const home1=home;
home=function(p){if(MP.on&&MP.mode==='multi')MP.on=false;return home1(p)};
const mpRes1=mpRes;
mpRes=function(){if(MP.mode!=='multi')return mpRes1();const n0=D.mpH.length;mpRes1();
 if(D.mpH.length&&D.mpH[0]){D.mpH[0].w=mpWhat();save()}const w=app.querySelector('p.mph');if(w)w.textContent=mpWhat();
 const b=[...app.querySelectorAll('button')].find(x=>/Yana shu o/.test(x.textContent));if(b)b.textContent='🔁 Yana shu o‘yinlar'};
"""
s = s.replace('</style></head>', CSS + '</style></head>', 1)
i = s.rindex('</script></body></html>')
s = s[:i] + JS.strip('\n') + '\n' + s[i:]
open(P, 'w', encoding='utf-8', newline='\n').write(s)
print('OK')
