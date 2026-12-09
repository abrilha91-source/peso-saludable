'use strict';
const VER='2.0.0';
const $=s=>document.querySelector(s);
const S={get(k,d){try{const v=localStorage.getItem('ps_'+k);return v===null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem('ps_'+k,JSON.stringify(v))}catch(e){toast('⚠️ No se pudo guardar: almacenamiento lleno')}},del(k){localStorage.removeItem('ps_'+k)}};
window.S=S;
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>{d=new Date(d);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const hoy=()=>ymd(new Date());
const dt=s=>new Date(s+'T12:00');
const fLarga=s=>dt(s).toLocaleDateString('es-MX',{weekday:'long',day:'numeric',month:'long'});
const fCorta=s=>dt(s).toLocaleDateString('es-MX',{day:'numeric',month:'short'});
const DIAS=['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];
const fmt=s=>Math.floor(s/60)+':'+pad(s%60);
const diaAnio=()=>{const n=new Date();return Math.floor((n-new Date(n.getFullYear(),0,0))/864e5)};
function toast(msg,btn,fn){const t=$('#toast');t.innerHTML='<span>'+esc(msg)+'</span>'+(btn?'<button class="sm" id="tbtn">'+esc(btn)+'</button>':'');t.classList.add('on');if(btn)$('#tbtn').onclick=()=>{t.classList.remove('on');fn()};clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),btn?9000:2800)}
function vib(p){try{navigator.vibrate&&navigator.vibrate(p)}catch{}}
function fiesta(msg){toast(msg);vib([40,40,80]);if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const em=['🎉','💪','⭐','🔥','💚','✨'];for(let i=0;i<26;i++){const s=document.createElement('span');s.className='conf';s.textContent=em[i%em.length];s.style.left=Math.random()*100+'vw';s.style.animationDelay=Math.random()*.5+'s';document.body.appendChild(s);setTimeout(()=>s.remove(),2700)}}

// ---------- MIGRACIÓN (v1 → v2): conserva todo, guarda copia y limpia marcas temporales ----------
function migrar(){if(S.get('schema',1)>=2)return;const snap={};Object.keys(localStorage).forEach(k=>{if(k.startsWith('ps_')&&!k.startsWith('ps_sent_'))snap[k]=localStorage.getItem(k)});
 if(Object.keys(snap).length)try{localStorage.setItem('ps__respaldo_v1',JSON.stringify({fecha:new Date().toISOString(),datos:snap}))}catch{}
 Object.keys(localStorage).filter(k=>k.startsWith('ps_sent_')).forEach(k=>localStorage.removeItem(k));
 const P=S.get('pesos',[]);if(!S.get('inicio',null))S.set('inicio',P.length?P[0].d:hoy());S.set('schema',2)}
function aplicarTema(){const t=S.get('tema','auto'),dark=t==='dark'||(t==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.dataset.theme=dark?'dark':'light';const m=document.querySelector('meta[name=theme-color]');if(m)m.content=dark?'#0b1220':'#0d9488'}

// ---------- DÍA ----------
const ITEMS=[["licuado","🥤","Shaker o licuado antes del pase de lista"],["c1","🍌","Snack de media mañana"],["c2","🍗","Comida con proteína"],["c3","🥜","Snack de la tarde"],["c4","⚡","Pre-entreno o snack extra"],["c5","🌮","Cena con proteína"],["gym","🏋️","Gym (o descanso planeado)"],["crea","💊","Creatina 3-5 g"],["sueno","😴","Dormí 7 h o más"]];
const META_DIA=6,TOT=ITEMS.length+1;
function dia(d=hoy()){return S.get('d_'+d,{})}
function setDia(o,d=hoy()){S.set('d_'+d,o)}
function puntos(d){const o=dia(d);return ITEMS.filter(([k])=>o[k]).length+((o.agua||0)>=8?1:0)}
function racha(){let n=0;const t=new Date();for(let i=0;i<400;i++){const d=ymd(t);if(puntos(d)>=META_DIA)n++;else if(d!==hoy())break;t.setDate(t.getDate()-1)}return n}
function celebra(antes){const p=puntos(hoy());if(p===TOT&&antes<TOT)fiesta('¡Día perfecto! 🎉');else if(p>=META_DIA&&antes<META_DIA)fiesta('🔥 ¡Hoy ya cuenta para tu racha!')}
window.tog=k=>{const antes=puntos(hoy()),o=dia();o[k]=!o[k];setDia(o);if(o[k])vib(30);celebra(antes);render()};
window.agua=n=>{const antes=puntos(hoy()),o=dia();o.agua=Math.max(0,(o.agua||0)+n);setDia(o);if(n>0)vib(20);celebra(antes);render()};
window.setModo=m=>{S.set('modo',m);render()};
window.setEn=k=>{const o=dia();o.en=k;setDia(o);if(k==='b'&&new Date().getHours()<12&&S.get('modo','m')==='m'&&!o.gym)toast('¿Pasamos tu gym de hoy a las 20:00?','Sí, plan B',()=>{const x=dia();x.pb=true;setDia(x);render()});render()};
window.setGr=v=>{const o=dia();o.gr=v.trim();setDia(o);if(o.gr)toast('✨ Gratitud guardada');render()};
function pesos(){return S.get('pesos',[]).slice().sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0)}
function pesoAct(){const P=pesos();return P.length?P[P.length-1].kg:null}
function semana(){const i=S.get('inicio',hoy());return Math.max(1,Math.floor((dt(hoy())-dt(i))/864e5/7)+1)}

// ---------- HOY ----------
function vHoy(){const o=dia(),p=puntos(hoy()),pct=Math.round(p/TOT*100),h=new Date().getHours(),ag=o.agua||0;
 return `<div class="grid">
 ${h>=4&&h<7?cArranque():''}
 ${cSigEntreno()}
 <div class="card"><div class="row sb"><h2>✅ Mi día</h2><span class="pill">${p}/${TOT}</span></div>
 <div class="ring" style="--v:${pct}"><div><b>${pct}%</b><small>${p>=META_DIA?'¡cuenta para tu racha! 🔥':'faltan '+(META_DIA-p)+' para la racha'}</small></div></div>
 ${ITEMS.map(([k,ic,l])=>`<button class="chk ${o[k]?'on':''}" onclick="tog('${k}')" aria-pressed="${!!o[k]}"><span class="box">${o[k]?'✓':''}</span><span class="l">${ic} ${l}</span></button>`).join('')}
 <h3>💧 Agua: ${ag} de 8 vasos</h3><div class="drops" aria-hidden="true">${[0,1,2,3,4,5,6,7].map(i=>`<span class="${i<ag?'on':''}">💧</span>`).join('')}</div>
 <div class="row"><button class="grow" onclick="agua(1)">+ 1 vaso</button><button class="btn2" onclick="agua(-1)" aria-label="Quitar un vaso">−</button></div></div>
 ${cSigEntreno()}
 ${cEnergia()}
 ${cPesoPend()}
 ${supCard(true)}
 ${cAgenda()}
 ${cFe()}
 ${cMusicaMini()}
 ${cRespPend()}
 </div>`}
function cArranque(){const o=dia();return `<div class="card hot"><h2>🌅 Arranque de 5 minutos</h2><p>Antes de abrir redes: tres toques y ya ganaste la mañana.</p>
 <div class="row"><button class="grow ${(o.agua||0)?'btn2':''}" onclick="agua(1)">💧 Un vaso de agua</button><button class="grow ${o.licuado?'btn2':''}" onclick="desayuno()">🥤 Shaker listo</button><button class="grow" onclick="musCat('calentar')">🎵 Música de arranque</button></div></div>`}
function sigDia(){const b=BLOQ[bSel],ds=Object.keys(b.dias),ses=S.get('ses',[]).filter(s=>s.b===bSel),u=ses[ses.length-1];if(!u)return ds[0];if(u.d===hoy())return u.dia;const i=ds.indexOf(u.dia);return ds[(i+1)%ds.length]}
function sigCuando(){const o=dia(),modo=S.get('modo','m'),h=modo==='n'||o.pb?'20:00':'05:10',dd=ENT_DIAS[bSel],now=new Date();
 for(let i=0;i<8;i++){const d=new Date();d.setDate(d.getDate()+i);if(!dd.includes(d.getDay()))continue;
  if(i===0){if(o.gym)continue;if(o.pb)return 'Hoy · 20:00 (plan B)';if(modo==='m'&&now.getHours()>=6)return now.getHours()<20?'Hoy · plan B 20:00':'Hoy · versión corta';return 'Hoy · '+h}
  return (i===1?'Mañana':DIAS[d.getDay()])+' · '+h}return ''}
function cSigEntreno(){const o=dia(),d=sigDia(),b=BLOQ[bSel],ex=b.dias[d],cuando=sigCuando();
 if(o.gym)return `<div class="card next done"><h2>🏋️ Entreno de hoy ✔</h2><p>¡Bien hecho! Tu músculo crece cuando comes y descansas: cuida tu cena y tu sueño.</p><p class="muted">Siguiente: ${esc(cuando)}</p></div>`;
 return `<div class="card next"><div class="row sb"><h2>🏋️ Siguiente entreno</h2><span class="pill">Semana ${semana()}</span></div>
 <p class="big2">${esc(d)} <small>${esc(cuando)}</small></p>
 <p class="muted">${ex.map(k=>esc(EX[k].n)).join(' · ')}</p>
 <p class="muted">${esc(b.sr)}. Calienta 5 min en escaladora.</p>
 <div class="row"><button class="grow" onclick="empezar()">▶ Empezar</button><button class="btn2 grow" onclick="empezar(1)">⚡ Versión corta 20 min</button></div></div>`}
window.empezar=c=>{dSel=sigDia();S.set('corta',!!c);go('entreno')};
function cEnergia(){const e=dia().en,tips={b:'Energía baja: haz la versión corta (3 ejercicios × 2 series) o pásate al gym de 20:00. Cuenta igual. 💛',m:'Energía media: rutina normal dejando 3 repeticiones en reserva.',a:'¡Energía alta! Rutina completa; si completas todas las repeticiones, la próxima vez sube un poco el peso.'};
 return `<div class="card"><h2>🔋 ¿Cómo está tu energía?</h2><div class="row seg">${[['b','🪫 Baja'],['m','🙂 Media'],['a','⚡ Alta']].map(([k,l])=>`<button class="${e===k?'':'btn2'}" onclick="setEn('${k}')">${l}</button>`).join('')}</div>${e?`<p>${tips[e]}</p>`:'<p class="muted">Un toque y te ajusto el plan del día.</p>'}</div>`}
function cPesoPend(){const P=pesos(),u=P[P.length-1];if(u&&(dt(hoy())-dt(u.d))/864e5<7)return '';
 return `<div class="card"><h2>⚖️ Toca registrar tu peso</h2><p class="muted">${u?'Último: '+u.kg+' kg ('+fCorta(u.d)+'). ':''}Mejor en domingo, en ayunas.</p><div class="row"><input id="pkg" type="number" step="0.1" inputmode="decimal" placeholder="kg" style="flex:1;min-width:120px"><button onclick="addPeso()">Guardar</button></div></div>`}
function cAgenda(){const modo=S.get('modo','m'),H=HORARIO[modo],n=new Date(),m=n.getHours()*60+n.getMinutes(),toMin=s=>{const [h,mi]=s.split('-')[0].split(':').map(Number);return h*60+mi};
 const i=H.findIndex(r=>toMin(r[0])>=m),sig=i<0?null:H[i];
 return `<div class="card"><div class="row sb"><h2>🕒 Lo que sigue</h2><button class="sm btn2" onclick="setModo('${modo==='m'?'n':'m'}')">Gym a las ${modo==='m'?'20:00':'5:10'}</button></div>
 ${sig?`<p class="big2">${sig[0]} <small>${esc(sig[1])}</small></p>`:'<p>Tu día terminó. A descansar 😴</p>'}
 <details><summary>Ver horario completo (gym ${modo==='m'?'5:10':'20:00'})</summary>${horarioTabla(modo)}</details></div>`}
function horarioTabla(m){return `<table>${HORARIO[m].map(r=>`<tr><td><b>${r[0]}</b></td><td>${esc(r[1])}</td></tr>`).join('')}</table>`}
function cFe(){if(!S.get('fe',true))return '';const v=VERSOS[diaAnio()%VERSOS.length],o=dia();
 return `<div class="card fe"><h2>🙏 Fuerza para hoy</h2><blockquote>“${esc(v[0])}”<cite>${esc(v[1])} · RVR1960</cite></blockquote>
 <label>Hoy agradezco por…<input id="grat" value="${esc(o.gr||'')}" placeholder="Escribe una sola cosa" onchange="setGr(this.value)" enterkeyhint="done"></label>
 ${o.gr?'<p class="muted">✨ Guardado. Un corazón agradecido también es fuerza.</p>':''}</div>`}
function cMusicaMini(){return `<div class="card"><h2>🎵 Música</h2><div class="tiles sm3">${MUS_CATS.slice(0,4).map(([k,ic,l])=>`<button class="tile c-${k}" onclick="musCat('${k}')"><span>${ic}</span>${l}</button>`).join('')}</div></div>`}
function cRespPend(){const u=S.get('ultResp',null),n=Object.keys(localStorage).filter(k=>k.startsWith('ps_d_')).length;if(n<7||(u&&(dt(hoy())-dt(u))/864e5<14))return '';
 return `<div class="card"><h2>💾 Respalda tu avance</h2><p class="muted">${u?'Tu último respaldo fue el '+fCorta(u)+'.':'Aún no tienes respaldo.'} Guárdalo en iCloud Drive en un toque.</p><button onclick="exportar()">⬆️ Respaldar ahora</button></div>`}

// ---------- ENTRENO ----------
let bSel=Math.min(2,Math.max(0,+S.get('bloque',0)||0)),dSel=null;
function vEntreno(){const b=BLOQ[bSel],ds=Object.keys(b.dias);if(!dSel||!b.dias[dSel])dSel=sigDia();const corta=S.get('corta',false),o=dia(),lista=corta?b.dias[dSel].slice(0,3):b.dias[dSel],ser=corta?2:b.ser,sets=o.sets||{},hechos=lista.filter(k=>(sets[k]||0)>=ser).length,sug=semana()>4*(bSel+1)&&bSel<2;
 return `<div class="grid">
 <div class="card full"><div class="row sb"><h2>📋 ${esc(b.n)}</h2><span class="pill">Semana ${semana()}</span></div>
 ${sug?`<p class="tip">Ya vas en la semana ${semana()}. ¿Pasas al siguiente bloque? <button class="sm" onclick="setB(${bSel+1})">Sí, avanzar</button></p>`:''}
 <label>Bloque<select onchange="setB(this.value)">${BLOQ.map((x,i)=>`<option value="${i}" ${i==bSel?'selected':''}>${esc(x.n)}</option>`).join('')}</select></label>
 <p><b>${esc(b.sr)}</b><br><span class="muted">${esc(b.nota)} Calienta 5 min en escaladora. Cardio ligero, máximo 10-15 min.</span></p>
 <div class="row">${ds.map(d=>`<button class="sm ${d===dSel?'':'btn2'}" onclick="setD('${d}')">${esc(d)}</button>`).join('')}</div>
 <div class="row" style="margin-top:10px"><button class="sm ${corta?'':'btn2'}" onclick="S.set('corta',${!corta});render()">⚡ Versión corta ${corta?'ON':'OFF'}</button><button class="sm btn2" onclick="musCat('fuerza')">🎵 Música de fuerza</button></div>
 <h3>Avance: ${hechos} de ${lista.length} ejercicios</h3><div class="bar"><i style="width:${lista.length?hechos/lista.length*100:0}%"></i></div>
 <p class="muted">Toca cada círculo al terminar una serie: se guarda tu peso y arranca el descanso de ${b.rest} s.</p></div>
 ${lista.map((k,i)=>exCard(k,i,ser,sets)).join('')}
 <div class="card"><h2>📘 Guía de principiante</h2><ul>
 <li><b>Técnica antes que peso.</b> Si dudas, mira el video del ejercicio.</li>
 <li>Termina cada serie sintiendo que podrías hacer <b>2-3 repeticiones más</b>.</li>
 <li>Cuando completes todas las series con ${b.rmax} repeticiones, la próxima vez sube <b>1-2 kg</b> o una placa.</li>
 <li>Exhala al empujar o jalar; inhala al regresar.</li>
 <li>Dolor agudo, mareo o falta de aire: detente y avisa al servicio médico.</li>
 <li>La OMS recomienda fortalecer músculos al menos 2 días por semana. <a href="https://www.who.int/es/news-room/fact-sheets/detail/physical-activity" target="_blank" rel="noopener">OMS</a></li></ul></div>
 <div class="card"><h2>🌙 Si entrenas a las 20:00 cansada</h2><p>Misma rutina con 1 serie menos o 10-20 % menos peso. Agotada: solo los 3 primeros ejercicios. Termina unas 2 h antes de dormir (MedlinePlus).</p></div>
 <div class="card"><button class="grow ok" style="width:100%" onclick="terminar()">✅ Terminar entreno</button><p class="muted" style="text-align:center">Marca “Gym” en tu día y suma a tus logros.</p></div>
 </div>`}
function sube(k){const log=S.get('log_'+k,[]),u=log[log.length-1];return u&&u.r>=BLOQ[bSel].rmax}
function exCard(k,i,ser,sets){const e=EX[k],log=S.get('log_'+k,[]),u=log[log.length-1],n=sets[k]||0,done=n>=ser;
 return `<div class="card ex ${done?'done':''}"><div class="row sb"><h2>${i+1}. ${esc(e.n)}</h2>${done?'<span class="pill ok">✓ Listo</span>':''}</div>
 <img loading="lazy" src="img/${k}.jpg" alt="${esc(e.n)}">
 <div class="row" style="margin:12px 0 4px"><label class="f">Peso (kg)<input id="w_${k}" type="number" step="0.5" inputmode="decimal" value="${u?u.w:''}" placeholder="kg"></label><label class="f">Repeticiones<input id="r_${k}" type="number" inputmode="numeric" value="${u?u.r:''}" placeholder="reps"></label></div>
 <div class="sets">${Array.from({length:ser},(_,j)=>`<button class="set ${j<n?'on':''}" onclick="serie('${k}',${j},${ser})" aria-label="Serie ${j+1}">${j<n?'✓':j+1}</button>`).join('')}</div>
 <p class="muted">${u?`Último: ${u.w} kg × ${u.r} (${fCorta(u.d)})${sube(k)?' · 💪 ¡Toca subir 1-2 kg!':''}`:'Peso inicial sugerido: '+esc(e.peso)}</p>
 <details><summary>Cómo se hace</summary><p><b>Aparato:</b> ${esc(e.ap)}<br><b>Ajuste:</b> ${esc(e.aj)}</p><ol>${e.pasos.map(p=>`<li>${esc(p)}</li>`).join('')}</ol><p><b>Evita:</b> ${esc(e.err)}<br><b>Peso inicial:</b> ${esc(e.peso)}</p>
 <a class="btn btn2 sm" href="https://www.youtube.com/watch?v=${e.vid}" target="_blank" rel="noopener">▶ Ver video</a><p class="muted">Imagen: Wikimedia Commons, ${esc(e.cred)}</p></details></div>`}
window.setB=v=>{bSel=Math.min(2,Math.max(0,+v||0));S.set('bloque',bSel);dSel=null;render()};
window.setD=d=>{dSel=d;render()};
window.serie=(k,j,ser)=>{const o=dia();o.sets=o.sets||{};const n=o.sets[k]||0;
 if(j<n){o.sets[k]=j;setDia(o);render();return}
 o.sets[k]=j+1;o.ses=dSel;setDia(o);const w=+($('#w_'+k)||{}).value,r=+($('#r_'+k)||{}).value;
 if(w>0){const l=S.get('log_'+k,[]);l.push({w,r:r||0,d:hoy()});if(l.length>300)l.splice(0,l.length-300);S.set('log_'+k,l)}
 vib(30);const b=BLOQ[bSel],corta=S.get('corta',false),lista=corta?b.dias[dSel].slice(0,3):b.dias[dSel],sr=corta?2:b.ser;
 if(lista.every(x=>(o.sets[x]||0)>=sr)){render();toast('¡Terminaste todas las series! 🎉','Terminar',terminar);return}
 descanso(b.rest);render()};
window.terminar=()=>{const antes=puntos(hoy()),o=dia();o.gym=true;setDia(o);const ses=S.get('ses',[]);if(!ses.length||ses[ses.length-1].d!==hoy())ses.push({d:hoy(),b:bSel,dia:dSel||sigDia(),corta:S.get('corta',false)});S.set('ses',ses);S.set('corta',false);paraRest();celebra(antes);fiesta('🏋️ ¡Entreno completo! Ahora proteína y descanso.');go('hoy')};
let restEnd=0,restInt=null,actx=null;
function audioOn(){try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();if(actx.state==='suspended')actx.resume()}catch{}}
window.descanso=s=>{audioOn();restEnd=Date.now()+s*1000;clearInterval(restInt);restInt=setInterval(tickRest,250);tickRest()};
window.masRest=()=>{restEnd+=15000;tickRest()};
window.paraRest=()=>{restEnd=0;clearInterval(restInt);const el=$('#rest');if(el)el.hidden=true};
function tickRest(){const el=$('#rest');if(!restEnd){el.hidden=true;return}const left=Math.ceil((restEnd-Date.now())/1000);
 if(left<=0){paraRest();beep();vib([300,150,300]);toast('⏱ ¡Descanso terminado! Siguiente serie 💪');return}
 el.hidden=false;el.innerHTML=`⏱ <b>${fmt(left)}</b><button onclick="masRest()" aria-label="Más 15 segundos">+15</button><button onclick="paraRest()" aria-label="Parar descanso">✕</button>`}
function beep(){try{audioOn();const a=actx;[0,.35,.7].forEach(t=>{const o=a.createOscillator(),g=a.createGain();o.frequency.value=880;g.gain.value=.25;o.connect(g);g.connect(a.destination);o.start(a.currentTime+t);o.stop(a.currentTime+t+.2)})}catch(e){}}

// ---------- PROGRESO ----------
function nGym(){return Object.keys(localStorage).filter(k=>k.startsWith('ps_d_')).reduce((a,k)=>{try{return a+(JSON.parse(localStorage.getItem(k)).gym?1:0)}catch{return a}},0)}
function rachaCrea(){let n=0;const t=new Date();for(let i=0;i<400;i++){const d=ymd(t);if(dia(d).crea)n++;else if(d!==hoy())break;t.setDate(t.getDate()-1)}return n}
function ritmo(P){if(P.length<2)return null;const u=P[P.length-1];let a=P[0];for(const p of P){if((dt(u.d)-dt(p.d))/864e5>=21)a=p}const dd=(dt(u.d)-dt(a.d))/864e5;return dd>=7?(u.kg-a.kg)/(dd/7):null}
function vProg(){const P=pesos(),h=+S.get('estatura',0)||0,meta=+S.get('meta',50)||50,u=P[P.length-1],ini=P[0],imc=u&&h?u.kg/(h*h):null,r=ritmo(P),falta=u?Math.max(0,meta-u.kg):null,rc=racha();
 const cat=imc?(imc<18.5?'Bajo peso':imc<25?'Normal':imc<30?'Sobrepeso':'Obesidad'):'';
 const pct=u&&ini&&meta>ini.kg?Math.max(0,Math.min(100,(u.kg-ini.kg)/(meta-ini.kg)*100)):0;
 const logros=[["📝","Primer registro",P.length>=1],["🔥","Racha de 3 días",rc>=3],["🔥","Racha de 7 días",rc>=7],["🏆","Racha de 21 días",rc>=21],["💪","+1 kg",u&&ini&&u.kg-ini.kg>=1],["💪","+3 kg",u&&ini&&u.kg-ini.kg>=3],["✅","IMC ≥ 18.5",imc&&imc>=18.5],["🎯","¡Meta alcanzada!",u&&u.kg>=meta],["🏋️","10 entrenos",nGym()>=10],["🏋️","30 entrenos",nGym()>=30],["💊","Creatina 30 días",rachaCrea()>=30]];
 return `<div class="grid">
 <div class="card full"><h2>⚖️ Mi peso</h2>
 <div class="stats"><div><b>${u?u.kg:'—'}</b><span>kg actual</span></div><div><b>${u&&ini?((u.kg-ini.kg>=0?'+':'')+(u.kg-ini.kg).toFixed(1)):'—'}</b><span>kg desde el inicio</span></div><div><b>${r===null?'—':(r>=0?'+':'')+r.toFixed(2)}</b><span>kg por semana</span></div><div><b>${imc?imc.toFixed(1):'—'}</b><span>IMC ${cat?'· '+cat:''}</span></div></div>
 ${chart(P,meta)}
 <h3>Hacia ${meta} kg ${falta!==null?'· faltan '+falta.toFixed(1)+' kg':''}</h3><div class="bar"><i style="width:${pct}%"></i></div>
 ${r&&r>0.05&&falta>0?`<p class="muted">A este ritmo llegarías en unas ${Math.ceil(falta/r)} semanas.</p>`:''}
 ${r!==null&&r<=0?'<p class="tip">Sin subir en 2 semanas → suma 200-300 kcal (un shaker extra). Sin subir en 4-6 semanas, mareos, fatiga extrema o cambios en la menstruación → consulta al servicio médico.</p>':''}
 <div class="row" style="margin-top:12px"><input id="pkg" type="number" step="0.1" inputmode="decimal" placeholder="Peso en kg" style="flex:2;min-width:130px"><input id="pfe" type="date" value="${hoy()}" max="${hoy()}" style="flex:1;min-width:150px"><button onclick="addPeso()">Guardar</button></div>
 ${h?'':'<p class="muted">Pon tu estatura en Más → Ajustes para calcular tu IMC.</p>'}
 ${P.length?`<details><summary>Mis registros (${P.length})</summary>${P.slice().reverse().slice(0,12).map(p=>`<div class="item row sb"><span>${fCorta(p.d)} · <b>${p.kg} kg</b></span><button class="sm btn2" onclick="delPeso('${p.d}',${p.kg})" aria-label="Borrar">🗑</button></div>`).join('')}</details>`:''}
 <p class="muted">IMC según la <a href="https://www.who.int/data/gho/data/themes/topics/topic-details/GHO/body-mass-index" target="_blank" rel="noopener">OMS</a>: menos de 18.5 = bajo peso; 18.5-24.9 = normal.</p></div>
 <div class="card"><h2>📅 Últimas 4 semanas</h2>${heat()}<p class="muted">Cada cuadro es un día: más intenso = más hábitos cumplidos.</p></div>
 <div class="card"><h2>🏅 Logros</h2><div class="ach">${logros.map(([ic,n,ok])=>`<div class="${ok?'':'off'}"><b>${ok?ic:'🔒'}</b>${n}</div>`).join('')}</div></div>
 </div>`}
function heat(){const t=new Date();t.setDate(t.getDate()-27);let s='<div class="heat">'+DIAS.slice(1).concat(DIAS[0]).map(d=>'<small>'+d[0]+'</small>').join('');const off=(t.getDay()+6)%7;for(let i=0;i<off;i++)s+='<i class="e"></i>';
 for(let i=0;i<28;i++){const d=ymd(t),p=puntos(d),l=p>=META_DIA?3:p>=4?2:p>=1?1:0;s+=`<i class="l${l} ${d===hoy()?'t':''}" title="${d}: ${p}"></i>`;t.setDate(t.getDate()+1)}return s+'</div>'}
function chart(P,meta){if(P.length<2)return '<p class="muted">La gráfica aparece con 2 o más registros.</p>';
 const W=360,H=180,L=34,R=12,T=14,B=26,t0=dt(P[0].d).getTime(),t1=Math.max(dt(P[P.length-1].d).getTime(),t0+864e5),v=P.map(p=>p.kg).concat(meta),mn=Math.floor(Math.min(...v)-1),mx=Math.ceil(Math.max(...v)+1);
 const x=d=>L+(dt(d).getTime()-t0)/(t1-t0)*(W-L-R),y=k=>T+(mx-k)/(mx-mn)*(H-T-B),st=Math.max(1,Math.ceil((mx-mn)/4));let g='';
 for(let k=mn;k<=mx;k+=st)g+=`<line x1="${L}" x2="${W-R}" y1="${y(k)}" y2="${y(k)}" style="stroke:var(--ln)"/><text x="${L-6}" y="${y(k)+4}" font-size="11" text-anchor="end" style="fill:var(--m)">${k}</text>`;
 const pts=P.map(p=>x(p.d)+','+y(p.kg)).join(' ');
 return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="Gráfica de peso"><defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d9488" stop-opacity=".35"/><stop offset="1" stop-color="#0d9488" stop-opacity="0"/></linearGradient></defs>${g}
 <polygon points="${x(P[0].d)},${H-B} ${pts} ${x(P[P.length-1].d)},${H-B}" fill="url(#ga)"/>
 <line x1="${L}" x2="${W-R}" y1="${y(meta)}" y2="${y(meta)}" stroke="#f97316" stroke-width="2" stroke-dasharray="5 4"/><text x="${W-R}" y="${y(meta)-5}" font-size="11" text-anchor="end" fill="#f97316">meta ${meta} kg</text>
 <polyline fill="none" stroke="#0d9488" stroke-width="3" stroke-linejoin="round" points="${pts}"/>${P.map(p=>`<circle cx="${x(p.d)}" cy="${y(p.kg)}" r="4" fill="#0d9488"/>`).join('')}
 <text x="${L}" y="${H-6}" font-size="11" style="fill:var(--m)">${fCorta(P[0].d)}</text><text x="${W-R}" y="${H-6}" font-size="11" text-anchor="end" style="fill:var(--m)">${fCorta(P[P.length-1].d)}</text></svg>`}
window.addPeso=()=>{const v=+($('#pkg')||{}).value,d=($('#pfe')||{}).value||hoy();if(!(v>20&&v<250))return toast('Escribe tu peso en kg (ej. 43.5)');const P=pesos().filter(p=>p.d!==d);P.push({kg:v,d});P.sort((a,b)=>a.d<b.d?-1:1);S.set('pesos',P);if(!S.get('inicio',null))S.set('inicio',P[0].d);fiesta('⚖️ Peso guardado');render()};
window.delPeso=(d,kg)=>{if(!confirm('¿Borrar el registro de '+kg+' kg del '+fCorta(d)+'?'))return;S.set('pesos',pesos().filter(p=>!(p.d===d&&p.kg===kg)));render()};

// ---------- COMIDA ----------
function metaProt(){const kg=pesoAct();return kg?[Math.round(kg*1.6),Math.round(kg*2)]:[70,85]}
function vComida(){const [pmin,pmax]=metaProt(),r=S.get('refri',false),p=prot();
 return `<div class="grid">
 <div class="card"><h2>🎯 Meta de hoy</h2><p><b>2,000-2,200 kcal</b> y <b>${pmin}-${pmax} g de proteína</b> (1.6-2.0 g por kg de tu peso), en 4-5 tomas de 20-25 g.</p>
 <div class="bar"><i style="width:${Math.min(100,p/pmax*100)}%"></i></div><p class="muted">Llevas <b>${p} g</b> hoy. Toca “+” en cualquier alimento para sumarlo.</p>
 <p class="muted">Fuentes: <a href="https://jissn.biomedcentral.com/articles/10.1186/s12970-017-0177-8" target="_blank" rel="noopener">ISSN (proteína)</a> · <a href="https://www.who.int/es/news-room/fact-sheets/detail/healthy-diet" target="_blank" rel="noopener">OMS (alimentación sana)</a></p></div>
 <div class="card hot"><h2>🥤 Desayuno sin cocina</h2><p><b>Shaker express (1 min):</b> 300 ml de leche UHT + 1 scoop de whey ≈ 33 g de proteína. Agita y listo, antes del pase de lista.</p>
 <p class="muted">Con licuadora: + 40 g de avena + 1 plátano + 1 cda de crema de cacahuate ≈ 650 kcal y 40 g de proteína.</p>
 <button class="grow" style="width:100%" onclick="desayuno()">${dia().licuado?'✓ Desayuno tomado':'Ya lo tomé'}</button></div>
 <div class="card"><div class="row sb"><h2>🧺 Snacks sin cocina</h2><div class="row"><button class="sm ${r?'btn2':''}" onclick="S.set('refri',false);render()">Sin refri</button><button class="sm ${r?'':'btn2'}" onclick="S.set('refri',true);render()">Con refri</button></div></div>
 ${SIN_COCINA.filter(x=>r||!x[3]).map(x=>`<div class="item row sb"><span class="grow">${x[0]} ${esc(x[1])}<br><span class="muted">≈ ${x[2]} g de proteína${x[3]?' · necesita refri':''}</span></span><button class="sm btn2" onclick="pAdd(${x[2]})">+${x[2]} g</button></div>`).join('')}</div>
 <div class="card full"><h2>🛵 Pedidos a domicilio altos en proteína</h2><p class="muted">Cantidades aproximadas. Truco: pide “doble proteína” y acompaña con leche o una Lala. Programa el pedido a las 13:30 para comer a las 14:00.</p>
 <div class="pedidos">${PEDIDOS.map(x=>`<div class="ped"><b>${x[0]} ${esc(x[1])}</b><span class="muted">≈ ${x[2]} g · ${esc(x[3])}</span><div class="row"><a class="btn sm" target="_blank" rel="noopener" href="https://www.ubereats.com/mx/search?q=${encodeURIComponent(x[4])}">Uber Eats</a><a class="btn sm btn2" target="_blank" rel="noopener" href="https://www.rappi.com.mx/">Rappi</a><button class="sm btn2" onclick="pAdd(${x[2]})">+${x[2]} g</button></div></div>`).join('')}</div>
 <p class="muted">Evita que la comida principal sea solo frituras o pan dulce: dan calorías pero casi nada de proteína.</p></div>
 <div class="card full"><h2>📅 Menú de la semana</h2><div class="tw"><table><tr><th>Día</th><th>9:30</th><th>Comida</th><th>17:30</th><th>Cena</th></tr>${MENU.map(m=>`<tr class="${DIAS[new Date().getDay()]===m[0]?'hl':''}">${m.map((c,i)=>`<td>${i?esc(c):'<b>'+c+'</b>'}</td>`).join('')}</tr>`).join('')}</table></div>
 <p class="muted">Desayuno diario: shaker o licuado. Antes de dormir: un vaso de leche.</p></div>
 </div>`}
window.desayuno=()=>{const antes=puntos(hoy()),o=dia();if(o.licuado){toast('Ya lo tenías marcado ✓');return}o.licuado=true;o.sw=true;setDia(o);celebra(antes);fiesta('🥤 ¡Desayuno listo! +'+SUPL.whey.p+' g');render()};

// ---------- SUPLEMENTOS ----------
const pmax=()=>metaProt()[1];
function prot(o=dia()){return (o.sw?SUPL.whey.p:0)+(o.sl?SUPL.lala.p:0)+(o.pc||0)}
window.pAdd=g=>{const o=dia();o.pc=Math.max(0,(o.pc||0)+g);setDia(o);const p=prot(o),M=pmax();if(g>0){vib(20);toast(p>=M?'⚠️ Llegaste a tu tope de ~'+M+' g':'+'+g+' g · llevas '+p+' g')}render()};
function tomaRow(k,ic,t,sub){const o=dia();return `<button class="chk ${o[k]?'on':''}" onclick="tog('${k}')" aria-pressed="${!!o[k]}"><span class="box">${o[k]?'✓':''}</span><span class="l"><b>${ic} ${t}</b><br><span class="muted">${sub}</span></span></button>`}
function supCard(mini){const o=dia(),p=prot(o),M=pmax(),pct=Math.min(100,p/M*100),col=p>=M?'#b45309':p>=M-10?'#d97706':'#0d9488';
 const msg=p>=M?'⚠️ Llegaste al tope razonable (~'+M+' g). Ya no sumes más suplementos hoy.':p>=M-10?'Casi llegas: te faltan '+(M-p)+' g. Con comida normal es suficiente.':'Faltan '+(M-p)+' g para tu meta de '+M+' g.';
 return `<div class="card supl"><div class="row sb"><h2>💪 Proteína y suplementos</h2><span class="pill">💊 Creatina: ${rachaCrea()} días</span></div>
 <div class="ring" style="--v:${pct};--rc:${col}"><div><b>${p}</b><small>/ ${M} g proteína</small></div></div>
 <p class="muted" style="text-align:center">${msg}</p>
 ${tomaRow('sw','🥤','Shaker o licuado con whey','+'+SUPL.whey.p+' g proteína')}
 ${tomaRow('crea','⚡','Creatina 3-5 g','Diaria, aunque no entrenes')}
 ${tomaRow('sl','🧃','Lala +Proteína fría','+'+SUPL.lala.p+' g proteína · '+SUPL.lala.kcal+' kcal')}
 <p class="muted" style="margin:10px 0 6px">Proteína de comida (un toque):</p>
 <div class="row"><button class="sm btn2 grow" onclick="pAdd(5)">+5 g</button><button class="sm btn2 grow" onclick="pAdd(10)">+10 g</button><button class="sm btn2 grow" onclick="pAdd(25)">+25 g</button><button class="sm btn2" onclick="pAdd(-5)" aria-label="Quitar 5 g">−5</button></div>
 ${mini?`<button class="sm btn2" style="margin-top:10px" onclick="go('supl')">Ver plan y etiquetas →</button>`:''}</div>`}
function vSupl(){const m=S.get('modo','m')==='n';return `<div class="grid">${supCard(false)}
 <div class="card"><h2>Tu plan</h2><ol>
 <li><b>${m?'Post-gym (≈20:45)':'Desayuno (5:00)'}: shaker o licuado</b> — 250-300 ml de leche o agua + 1 scoop whey (31 g) + 3-5 g de creatina.</li>
 <li><b>${m?'Media tarde (17:30)':'Media mañana (9:30)'}: 1 Lala fría</b> (o la hora que te acomode).</li>
 <li><b>Creatina todos los días</b>, aunque no entrenes. Sin licuado: en agua o jugo.</li>
 <li><b>Agua 2-2.5 L al día</b> (referencia práctica): usa el contador de vasos en Hoy.</li>
 <li><b>Tope de proteína ~${pmax()} g/día</b> sumando comida y suplementos.</li></ol>
 <div class="row"><button class="sm ${m?'btn2':''}" onclick="setModo('m')">Gym 5:10</button><button class="sm ${m?'':'btn2'}" onclick="setModo('n')">Gym 20:00</button><button class="sm btn2" onclick="go('rec')">⏰ Recordatorios</button></div></div>
 <div class="card"><h2>Etiquetas verificadas</h2>${['whey','crea','lala'].map(k=>{const x=SUPL[k];return `<div class="item"><b>${esc(x.n)}</b><br><span class="muted">Porción ${esc(x.por)} · ${x.p} g proteína · ${x.kcal} kcal${x.extra?' · '+esc(x.extra):''}</span><br><a href="${x.url}" target="_blank" rel="noopener">Fuente: ${esc(x.src)}</a></div>`}).join('')}
 <p class="muted">Verificado el ${SUPL_FECHA}. Revisa la etiqueta de tu envase: puede variar.</p></div>
 <div class="card"><h2>Precauciones</h2><ul>
 <li>Si tienes enfermedad renal, embarazo o lactancia: no los tomes sin indicación médica.</li>
 <li>La creatina puede subir 1-2 kg por agua en el músculo (normal, no es grasa).</li>
 <li>Compra productos con registro o aviso COFEPRIS en la etiqueta.</li>
 <li>La Lala trae azúcares: 1 al día como snack.</li>
 <li>Consulta a tu médico antes de empezar, sobre todo si tienes examen médico.</li></ul>
 <p class="quote"><b>Información, no prescripción.</b> Fuentes: <a href="https://jissn.biomedcentral.com/articles/10.1186/s12970-017-0177-8" target="_blank" rel="noopener">ISSN proteína</a> · <a href="https://jissn.biomedcentral.com/articles/10.1186/s12970-017-0173-z" target="_blank" rel="noopener">ISSN creatina</a> · <a href="https://ods.od.nih.gov/factsheets/ExerciseAndAthleticPerformance-DatosEnEspanol/" target="_blank" rel="noopener">NIH ODS</a> · <a href="https://medlineplus.gov/spanish/dietarysupplements.html" target="_blank" rel="noopener">MedlinePlus</a> · <a href="https://www.gob.mx/cofepris" target="_blank" rel="noopener">COFEPRIS</a></p></div></div>`}

// ---------- COMPRAS (lista y encargo al bot COMPRAS; sin precios) ----------
function vCompras(){const H=S.get('hechas',{}),X=S.get('compras_extra',[]),g=[...new Set(COMPRAS.map(c=>c[0]))],pend=pendientes().length;
 return `<div class="grid"><div class="card full"><h2>🛒 Lista de compras</h2><p>Marca lo que <b>ya tienes</b>. Lo que falte se lo pasas al bot <b>COMPRAS</b>, que cotiza en Amazon, Mercado Libre, Rappi, Uber Eats y DiDi y te recomienda la mejor opción calidad-precio.</p>
 <div class="row"><button class="grow" onclick="copiarCompras()">📋 Copiar pendientes para COMPRAS (${pend})</button><button class="btn2" onclick="if(confirm('¿Desmarcar toda la lista?')){S.set('hechas',{});render()}">Reiniciar</button></div></div>
 ${g.map(gr=>`<div class="card"><h2>${esc(gr)}</h2>${COMPRAS.filter(c=>c[0]===gr).map((c,i)=>{const id=gr+i;return `<div class="item"><button class="chk ${H[id]?'on':''}" onclick="hecha('${id}')" style="border:0"><span class="box">${H[id]?'✓':''}</span><span class="l"><b>${esc(c[1])}</b><br><span class="muted">${esc(c[2])}</span></span></button>${c[3]?`<a class="btn sm btn2" target="_blank" rel="noopener" href="https://www.amazon.com.mx/dp/${c[3]}">Ver producto</a>`:''}</div>`}).join('')}</div>`).join('')}
 <div class="card"><h2>➕ Otros</h2>${X.map((x,i)=>`<div class="item row sb"><button class="chk ${x.ok?'on':''}" style="border:0;flex:1" onclick="extraTog(${i})"><span class="box">${x.ok?'✓':''}</span><span class="l">${esc(x.t)}</span></button><button class="sm btn2" onclick="extraDel(${i})" aria-label="Quitar">🗑</button></div>`).join('')}
 <div class="row"><input id="cx" placeholder="Ej. bloqueador, tenis" style="flex:1;min-width:160px"><button onclick="extraAdd()">Agregar</button></div></div></div>`}
function pendientes(){const H=S.get('hechas',{}),g=[...new Set(COMPRAS.map(c=>c[0]))],out=[];g.forEach(gr=>COMPRAS.filter(c=>c[0]===gr).forEach((c,i)=>{if(!H[gr+i])out.push(c[1]+' ('+c[2]+')')}));S.get('compras_extra',[]).forEach(x=>{if(!x.ok)out.push(x.t)});return out}
window.hecha=id=>{const H=S.get('hechas',{});H[id]=!H[id];S.set('hechas',H);render()};
window.extraAdd=()=>{const t=($('#cx')||{}).value?.trim();if(!t)return;const X=S.get('compras_extra',[]);X.push({t,ok:false});S.set('compras_extra',X);render()};
window.extraTog=i=>{const X=S.get('compras_extra',[]);X[i].ok=!X[i].ok;S.set('compras_extra',X);render()};
window.extraDel=i=>{const X=S.get('compras_extra',[]);X.splice(i,1);S.set('compras_extra',X);render()};
window.copiarCompras=async()=>{const P=pendientes();if(!P.length)return toast('¡No falta nada! 🎉');const t='COMPRAS, por favor cotiza (calidad-precio) y arma el carrito sin pagar de lo que me falta para Peso Saludable:\n- '+P.join('\n- ');
 try{await navigator.clipboard.writeText(t);toast('📋 Copiado. Pégalo en el chat de COMPRAS')}catch{prompt('Copia este texto para COMPRAS:',t)}};

// ---------- RECORDATORIOS ----------
const BYD=['SU','MO','TU','WE','TH','FR','SA'];
function recs(){const n=S.get('modo','m')==='n',gd=ENT_DIAS[bSel].map(i=>BYD[i]).join(','),pre=ENT_DIAS[bSel].map(i=>BYD[(i+6)%7]).join(',');
 return [["licuado",n?"🥤 Licuado post-gym: whey + creatina":"🥤 Shaker con whey + creatina, antes de las redes",[n?"20:45":"05:00"],"DAILY"],["lala","🧃 Lala fría o snack con proteína",[n?"17:30":"09:30"],"DAILY"],["comida","🍗 Pide tu comida con doble proteína",["13:30"],"DAILY"],["creachk","💊 Creatina: ¿ya la tomaste?",["19:00"],"DAILY"],["agua","💧 Un vaso de agua",["08:00","10:00","12:00","16:00","18:00"],"DAILY"],["gym","🏋️ Gym: solo empieza con 5 min de escaladora",[n?"20:00":"05:10"],"WEEKLY;BYDAY="+gd],...(n?[]:[["ropa","🎒 Deja lista tu ropa del gym para mañana",["21:15"],"WEEKLY;BYDAY="+pre]]),["dormir","🌙 Rutina de sueño",[n?"22:00":"21:30"],"DAILY"],["peso","⚖️ Pésate en ayunas y regístralo",["06:30"],"WEEKLY;BYDAY=SU"]]}
function tocaHoy(f,d){if(f==='DAILY')return true;const m=f.match(/BYDAY=([A-Z,]+)/);return !!m&&m[1].split(',').includes(BYD[d])}
function vRec(){const on=S.get('notif',false),perm=('Notification' in window)?Notification.permission:'no disponible',n=S.get('modo','m')==='n';
 return `<div class="grid"><div class="card"><h2>📅 En tu calendario (recomendado)</h2><p>Descarga el archivo y ábrelo: tu calendario crea los avisos repetidos con tu horario actual (gym ${n?'20:00':'5:10'}).</p>
 <table>${recs().map(r=>`<tr><td><b>${r[2].join(', ')}</b></td><td>${esc(r[1])}${r[3]!=='DAILY'?' <span class="muted">('+r[3].split('=')[1].split(',').map(x=>DIAS[BYD.indexOf(x)]).join(' ')+')</span>':''}</td></tr>`).join('')}</table>
 <button style="margin-top:12px;width:100%" onclick="ics()">📅 Crear eventos en mi calendario</button><p class="muted">Funcionan aunque la app esté cerrada. Si cambias de horario (5:10 / 20:00), borra los anteriores y vuelve a descargarlos.</p></div>
 <div class="card"><h2>🔔 Avisos de la app</h2><p>Permiso: <b>${perm}</b></p><div class="row"><button onclick="pedir()">Activar avisos</button>${on?'<button class="btn2" onclick="S.set(\'notif\',false);render()">Desactivar</button>':''}</div>
 <p class="muted">Son avisos “inteligentes”: si ya marcaste algo, no te lo recuerdan. En iPad solo funcionan con la app instalada en la pantalla de inicio y abierta o en segundo plano reciente. Para avisos seguros, usa el calendario.</p></div></div>`}
window.pedir=async()=>{if(!('Notification' in window))return toast('En iPad: primero agrega la app a tu pantalla de inicio');const p=await Notification.requestPermission();S.set('notif',p==='granted');if(p==='granted')notif('PESO SALUDABLE','Avisos activados 💪');render()};
function notif(t,b){(navigator.serviceWorker?navigator.serviceWorker.ready:Promise.reject()).then(r=>r.showNotification(t,{body:b,icon:'icon-192.png'})).catch(()=>{try{new Notification(t,{body:b})}catch(e){}})}
setInterval(()=>{if(!S.get('notif',false))return;const n=new Date(),hm=pad(n.getHours())+':'+pad(n.getMinutes()),o=dia(),sent=S.get('sent',{d:'',k:[]});if(sent.d!==hoy()){sent.d=hoy();sent.k=[]}
 const skip={creachk:o.crea,lala:o.sl,gym:o.gym,licuado:o.licuado,peso:pesos().some(p=>p.d===hoy())};
 recs().forEach(([k,l,hs,f])=>{const key=k+hm;if(skip[k]||!hs.includes(hm)||!tocaHoy(f,n.getDay())||sent.k.includes(key))return;notif('PESO SALUDABLE',l);sent.k.push(key)});S.set('sent',sent)},30000);
window.ics=()=>{const d=new Date(),ymd8=ymd(d).replace(/-/g,''),st=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
 const ev=recs().flatMap(([k,l,hs,f])=>hs.map(h=>{const hh=h.replace(':','');return 'BEGIN:VEVENT\r\nUID:ps-'+k+'-'+hh+'-'+ymd8+'@peso-saludable\r\nDTSTAMP:'+st+'\r\nDTSTART;TZID=America/Mexico_City:'+ymd8+'T'+hh+'00\r\nDURATION:PT15M\r\nRRULE:FREQ='+f+'\r\nSUMMARY:'+l+'\r\nBEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:'+l+'\r\nTRIGGER:PT0M\r\nEND:VALARM\r\nEND:VEVENT'})).join('\r\n');
 dl('peso-saludable-recordatorios.ics','BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//PESO SALUDABLE//ES\r\nCALSCALE:GREGORIAN\r\nBEGIN:VTIMEZONE\r\nTZID:America/Mexico_City\r\nBEGIN:STANDARD\r\nDTSTART:19700101T000000\r\nTZOFFSETFROM:-0600\r\nTZOFFSETTO:-0600\r\nEND:STANDARD\r\nEND:VTIMEZONE\r\n'+ev+'\r\nEND:VCALENDAR\r\n','text/calendar')};
function dl(n,t,m){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:m}));a.download=n;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000)}

// ---------- AJUSTES Y RESPALDO ----------
window.setNum=(k,v)=>{v=+v;if(v>0){S.set(k,v);render()}};
function vAjustes(){const t=S.get('tema','auto'),ult=S.get('ultResp',null),n=Object.keys(localStorage).filter(k=>k.startsWith('ps_')&&!k.startsWith('ps__')).length,m=S.get('modo','m'),fe=S.get('fe',true);
 return `<div class="grid">
 <div class="card"><h2>👤 Mis datos</h2><p class="muted">Se guardan solo en este dispositivo.</p>
 <label>Nombre para saludarte (opcional)<input value="${esc(S.get('nombre',''))}" onchange="S.set('nombre',this.value.trim());render()" autocomplete="given-name"></label>
 <div class="row" style="margin-top:10px"><label class="f">Estatura (m)<input type="number" step="0.01" inputmode="decimal" value="${S.get('estatura','')}" placeholder="1.60" onchange="setNum('estatura',this.value)"></label><label class="f">Meta (kg)<input type="number" step="0.5" inputmode="decimal" value="${S.get('meta',50)}" onchange="setNum('meta',this.value)"></label></div>
 <label style="margin-top:10px">Inicio del plan (para contar semanas)<input type="date" value="${S.get('inicio',hoy())}" onchange="if(this.value){S.set('inicio',this.value);render()}"></label>
 <h3>Horario de gym</h3><div class="row seg"><button class="${m==='m'?'':'btn2'}" onclick="setModo('m')">🌅 5:10</button><button class="${m==='n'?'':'btn2'}" onclick="setModo('n')">🌙 20:00</button></div>
 <h3>Versículo y gratitud en Hoy</h3><div class="row seg"><button class="${fe?'':'btn2'}" onclick="S.set('fe',true);render()">Mostrar</button><button class="${fe?'btn2':''}" onclick="S.set('fe',false);render()">Ocultar</button></div></div>
 <div class="card"><h2>🎨 Apariencia</h2><div class="row seg">${[['auto','Automático'],['light','☀️ Claro'],['dark','🌙 Oscuro']].map(([k,l])=>`<button class="${t===k?'':'btn2'}" onclick="S.set('tema','${k}');aplicarTema();render()">${l}</button>`).join('')}</div></div>
 <div class="card"><h2>💾 Respaldo</h2><p>${n} datos guardados. Último respaldo: <b>${ult?fCorta(ult):'nunca'}</b>.</p><p class="muted">En iPad, “Exportar” abre Compartir: elige “Guardar en Archivos” → iCloud Drive.</p>
 <div class="row"><button class="grow" onclick="exportar()">⬆️ Exportar</button><label class="btn btn2 grow">⬇️ Importar<input type="file" accept=".json,application/json" hidden onchange="importar(this)"></label></div>
 ${localStorage.getItem('ps__respaldo_v1')?'<p class="muted">✅ Al actualizar se guardó una copia automática de tus datos de la versión anterior.</p>':''}</div>
 <div class="card"><h2>🧹 Zona de cuidado</h2><button class="btn2" onclick="borrarTodo()">Borrar mis datos de este dispositivo</button><p class="muted">PESO SALUDABLE v${VER} · almacenamiento ${S.get('persist',false)?'protegido ✅':'normal'}</p></div></div>`}
window.exportar=async()=>{const o={_app:'peso-saludable',_ver:VER,_fecha:new Date().toISOString()};Object.keys(localStorage).filter(k=>k.startsWith('ps_')&&!k.startsWith('ps__')).forEach(k=>o[k]=localStorage.getItem(k));
 const name='peso-saludable-respaldo-'+hoy()+'.json',txt=JSON.stringify(o);
 try{const f=new File([txt],name,{type:'application/json'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'Respaldo Peso Saludable'});S.set('ultResp',hoy());toast('✅ Respaldo listo');render();return}}catch(e){if(e&&e.name==='AbortError')return}
 dl(name,txt,'application/json');S.set('ultResp',hoy());render()};
window.importar=inp=>{const f=inp.files[0];if(!f)return;f.text().then(t=>{let o;try{o=JSON.parse(t)}catch{return toast('⚠️ Ese archivo no es un respaldo válido')}
 const ks=Object.keys(o||{}).filter(k=>k.startsWith('ps_')&&!k.startsWith('ps__')&&typeof o[k]==='string');if(!ks.length)return toast('⚠️ No encontré datos de Peso Saludable en ese archivo');
 if(!confirm('¿Combinar '+ks.length+' datos del respaldo con los de este dispositivo? Lo del respaldo reemplaza lo que tenga el mismo nombre.'))return;
 ks.forEach(k=>{try{JSON.parse(o[k]);localStorage.setItem(k,o[k])}catch{}});if(S.get('schema',1)<2)S.set('schema',2);bSel=Math.min(2,Math.max(0,+S.get('bloque',0)||0));toast('✅ Respaldo importado');render()}).finally(()=>{inp.value=''})};
window.borrarTodo=()=>{if(!confirm('¿Borrar TODOS tus datos de este dispositivo?'))return;if(!confirm('Última confirmación: esto no se puede deshacer. ¿Exportaste tu respaldo?'))return;Object.keys(localStorage).filter(k=>k.startsWith('ps_')).forEach(k=>localStorage.removeItem(k));location.hash='hoy';location.reload()};

// ---------- FUENTES ----------
function vInfo(){return `<div class="grid"><div class="card"><h2>📚 Fuentes oficiales</h2><ul>
<li><a href="https://www.who.int/es/news-room/fact-sheets/detail/physical-activity" target="_blank" rel="noopener">OMS – Actividad física</a></li>
<li><a href="https://www.who.int/es/news-room/fact-sheets/detail/healthy-diet" target="_blank" rel="noopener">OMS – Alimentación sana</a></li>
<li><a href="https://www.who.int/data/gho/data/themes/topics/topic-details/GHO/body-mass-index" target="_blank" rel="noopener">OMS – Índice de masa corporal</a></li>
<li><a href="https://ods.od.nih.gov/factsheets/ExerciseAndAthleticPerformance-DatosEnEspanol/" target="_blank" rel="noopener">NIH ODS – Suplementos y ejercicio</a></li>
<li><a href="https://www.nhlbi.nih.gov/health/sleep-deprivation/how-much-sleep" target="_blank" rel="noopener">NIH – Cuánto dormir</a></li>
<li><a href="https://medlineplus.gov/spanish/healthysleep.html" target="_blank" rel="noopener">MedlinePlus – Sueño saludable</a></li>
<li><a href="https://www.gob.mx/cofepris/acciones-y-programas/suplementos-alimenticios" target="_blank" rel="noopener">COFEPRIS – Suplementos alimenticios</a></li>
<li><a href="https://www.imss.gob.mx/salud-en-linea/plato-bien-comer" target="_blank" rel="noopener">IMSS – Plato del Bien Comer</a></li>
<li><a href="https://jissn.biomedcentral.com/articles/10.1186/s12970-017-0177-8" target="_blank" rel="noopener">ISSN – Proteína y ejercicio</a></li>
<li><a href="https://jissn.biomedcentral.com/articles/10.1186/s12970-017-0173-z" target="_blank" rel="noopener">ISSN – Creatina</a></li></ul>
<p class="muted">Esta app no sustituye la valoración médica. Privacidad: no hay cuentas ni servidores propios; todo se guarda en este dispositivo.</p></div></div>`}

// ---------- MÁS / NAV ----------
const TABS=[["hoy","✅","Hoy",vHoy],["entreno","🏋️","Entreno",vEntreno],["comida","🍽️","Comida",vComida],["progreso","📈","Progreso",vProg],["musica","🎵","Música",vMusica],["mas","☰","Más",vMas]];
const SUB={supl:["💊","Suplementos",vSupl],rec:["⏰","Recordatorios",vRec],compras:["🛒","Compras",vCompras],ajustes:["⚙️","Ajustes y respaldo",vAjustes],info:["📚","Fuentes oficiales",vInfo]};
const SUBT={entreno:'Rutina de 12 semanas para principiante',comida:'Sin cocina y con pedidos a domicilio',progreso:'Tu peso, tus rachas y tus logros',musica:'Tu música de YouTube para entrenar',mas:'Suplementos, avisos, compras y ajustes',supl:'Plan diario y etiquetas verificadas',rec:'Avisos suaves con tu horario real',compras:'Lista y encargo para el bot COMPRAS',ajustes:'Tus datos, respaldo y apariencia',info:'OMS, NIH, COFEPRIS y más'};
function vMas(){return `<div class="mas">${Object.entries(SUB).map(([k,[ic,t]])=>`<button onclick="go('${k}')"><b>${ic}</b>${t}</button>`).join('')}</div><p class="muted" style="text-align:center;margin-top:24px">PESO SALUDABLE v${VER} · tus datos viven solo en este dispositivo</p>`}
function header(key){const h=new Date().getHours(),nom=S.get('nombre','');
 if(key==='hoy'){const sal=h<12?'Buenos días':h<19?'Buenas tardes':'Buenas noches',u=pesoAct(),meta=S.get('meta',50);return `<h1>${sal}${nom?', '+esc(nom):''} 👋</h1><p>${fLarga(hoy())}</p><div class="hchips"><span>🔥 Racha: ${racha()} días</span><span>🏋️ Semana ${semana()}</span>${u?`<span>⚖️ ${u} → ${meta} kg</span>`:`<span>🎯 Meta: ${meta} kg</span>`}</div>`}
 const T=TABS.find(t=>t[0]===key),Sb=SUB[key],ic=T?T[1]:Sb[0],t=T?T[2]:Sb[1];
 return `${Sb?'<button class="back sm" onclick="go(\'mas\')">← Más</button>':''}<h1>${ic} ${t}</h1><p>${SUBT[key]||''}</p>`}
let tab=location.hash.slice(1)||'hoy';
function render(){if(!TABS.some(t=>t[0]===tab)&&!SUB[tab])tab='hoy';const T=TABS.find(t=>t[0]===tab),fn=T?T[3]:SUB[tab][2],nk=SUB[tab]?'mas':tab;
 $('#hdr').innerHTML=header(tab);$('#m').innerHTML=fn();
 $('#nav').innerHTML=TABS.map(t=>`<button class="${t[0]===nk?'on':''}" onclick="go('${t[0]}')" ${t[0]===nk?'aria-current="page"':''}><b>${t[1]}</b>${t[2]}</button>`).join('')}
window.go=t=>{if((location.hash.slice(1)||'hoy')===t){tab=t;render();scrollTo(0,0);return}location.hash=t};
addEventListener('hashchange',()=>{tab=location.hash.slice(1)||'hoy';render();scrollTo(0,0)});
window.render=render;

// ---------- INICIO ----------
migrar();aplicarTema();
try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',aplicarTema)}catch{}
render();musRestore();
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().then(ok=>S.set('persist',!!ok)).catch(()=>{});
let midnight=hoy();setInterval(()=>{if(hoy()!==midnight){midnight=hoy();render()}},60000);
if('serviceWorker' in navigator){const had=!!navigator.serviceWorker.controller;navigator.serviceWorker.register('sw.js').catch(()=>{});
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had)toast('✨ Nueva versión lista','Actualizar',()=>location.reload())})}
