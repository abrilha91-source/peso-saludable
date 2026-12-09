'use strict';
// ---------- MÚSICA: YouTube / YouTube Music ----------
// (b) Sin configuración: enlaces a TU YouTube Music (sesión y Premium del iPad) + playlists pegadas por ti, reproducidas aquí en un reproductor de YouTube.
// (a) Opcional: Conectar con Google (Google Identity Services, permiso youtube.readonly) para listar tus playlists. El ID de cliente lo pega la usuaria en la app; no va en el código.
let REG=[],gTok=null,gExp=0;
const catName=k=>(MUS_CATS.find(c=>c[0]===k)||[,'',k])[2];
function plUser(){return S.get('pl',[])}
function plCat(k){return plUser().filter(p=>p.cat===k).concat(PL_BASE.filter(p=>p.cat===k).map(p=>({...p,base:1})))}
function parseYT(s){s=(s||'').trim();if(/^(PL|OLAK5uy_|RD|UU|FL)[\w-]{8,}$/.test(s))return {list:s};if(/^[\w-]{11}$/.test(s))return {v:s};
 try{const u=new URL(s),h=u.hostname.replace(/^(www|m)\./,'');if(!/(^|\.)youtube\.com$|^youtu\.be$|^youtube-nocookie\.com$/.test(h))return null;
  const list=u.searchParams.get('list');let v=u.searchParams.get('v');if(h==='youtu.be')v=u.pathname.slice(1,12);const m=u.pathname.match(/\/(shorts|embed|live)\/([\w-]{11})/);if(m)v=m[2];
  if(list&&/^[\w-]+$/.test(list))return {list};if(v&&/^[\w-]{11}$/.test(v))return {v};return null}catch{return null}}
const ytmUrl=p=>p.list?'https://music.youtube.com/playlist?list='+encodeURIComponent(p.list):'https://music.youtube.com/watch?v='+encodeURIComponent(p.v);
const ytUrl=p=>p.list?'https://www.youtube.com/playlist?list='+encodeURIComponent(p.list):'https://www.youtube.com/watch?v='+encodeURIComponent(p.v);
const embeddable=p=>p.priv!=='private'&&p.list!=='LL'&&p.list!=='LM';
function play(p){if(!p)return;if(!navigator.onLine)return toast('Sin internet: la música necesita conexión');
 if(S.get('mus_modo','aqui')==='app'||!embeddable(p)){window.open(ytmUrl(p),'_blank','noopener');return}
 const q='playsinline=1&rel=0&autoplay=1&modestbranding=1',src=p.list?'https://www.youtube-nocookie.com/embed/videoseries?list='+encodeURIComponent(p.list)+'&'+q:'https://www.youtube-nocookie.com/embed/'+encodeURIComponent(p.v)+'?'+q;
 const d=$('#dock');d.hidden=false;d.classList.remove('min');document.body.classList.add('dock');
 d.innerHTML=`<div class="dbar"><span>🎵 ${esc(p.t||'Música')}</span><a class="btn sm btn2" href="${ytmUrl(p)}" target="_blank" rel="noopener" title="Abrir en YouTube Music">YT Music</a><button class="sm btn2" onclick="dockMin()" aria-label="Minimizar">▾</button><button class="sm btn2" onclick="dockClose()" aria-label="Cerrar">✕</button></div><div class="dvid"><iframe src="${src}" title="Reproductor de YouTube" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`;
 S.set('mus_last',{t:p.t,list:p.list,v:p.v,priv:p.priv})}
window.dockMin=()=>{const d=$('#dock');d.classList.toggle('min');document.body.classList.toggle('dock',!d.classList.contains('min'))};
window.dockClose=()=>{const d=$('#dock');d.innerHTML='';d.hidden=true;document.body.classList.remove('dock')};
function musRestore(){/* el reproductor solo arranca con un toque (requisito de iPad); no se restaura solo */}
window.musCat=k=>{const L=plCat(k);if(!L.length){toast('Aún no tienes playlists de '+catName(k)+'. Agrega una en Música.');go('musica');return}play(L[0]);toast('🎵 '+catName(k)+': '+(L[0].t||''))};
window.pp=i=>play(REG[i]);
window.plAdd=()=>{const p=parseYT(($('#plurl')||{}).value),t=(($('#plname')||{}).value||'').trim(),cat=($('#plcat')||{}).value||'fuerza';if(!p)return toast('⚠️ No reconozco ese enlace. En YouTube Music: ⋮ → Compartir → Copiar enlace');
 const L=plUser();if(L.some(x=>x.cat===cat&&x.list===p.list&&x.v===p.v))return toast('Ya estaba guardada');L.unshift({...p,t:t||'Mi playlist',cat,id:Date.now()});S.set('pl',L);toast('✅ Guardada en '+catName(cat));render()};
window.plDel=id=>{if(!confirm('¿Quitar esta playlist de la app? (No se borra de YouTube)'))return;S.set('pl',plUser().filter(p=>p.id!==id));render()};
window.plTop=id=>{const L=plUser(),i=L.findIndex(p=>p.id===id);if(i<0)return;const [p]=L.splice(i,1);L.unshift(p);S.set('pl',L);toast('⭐ Será la primera en '+catName(p.cat));render()};
window.miaCat=(i,cat)=>{const m=REG[i];if(!m||!cat)return;const L=plUser();L.unshift({list:m.list,t:m.t,cat,priv:m.priv,id:Date.now(),src:'cuenta'});S.set('pl',L);toast('✅ “'+m.t+'” en '+catName(cat));render()};
function fila(p,user){const i=REG.push(p)-1;
 return `<div class="item"><div class="row sb"><span class="grow"><b>${esc(p.t||'Playlist')}</b>${p.base?' <span class="muted">· sugerida</span>':''}${p.priv==='private'?' <span class="muted">· privada (solo en la app)</span>':''}</span></div>
 <div class="row" style="margin-top:6px">${embeddable(p)?`<button class="sm" onclick="pp(${i})">▶ Aquí</button>`:''}<a class="btn sm btn2" href="${ytmUrl(p)}" target="_blank" rel="noopener">YouTube Music</a>${user?`<button class="sm btn2" onclick="plTop(${p.id})" aria-label="Poner primero">⭐</button><button class="sm btn2" onclick="plDel(${p.id})" aria-label="Quitar">🗑</button>`:''}</div></div>`}
function vMusica(){REG=[];const modo=S.get('mus_modo','aqui'),cid=S.get('yt_cid',''),mias=S.get('yt_mias',[]);
 return `<div class="grid">
 <div class="card full"><h2>🎧 Modo entreno</h2><p class="muted">Un toque y suena. Elige dónde:</p>
 <div class="row seg"><button class="${modo==='aqui'?'':'btn2'}" onclick="S.set('mus_modo','aqui');render()">📱 Aquí, con el temporizador</button><button class="${modo==='app'?'':'btn2'}" onclick="S.set('mus_modo','app');render()">🎵 App YouTube Music (pantalla bloqueada)</button></div>
 <div class="tiles" style="margin-top:14px">${MUS_CATS.map(([k,ic,l])=>`<button class="tile c-${k}" onclick="musCat('${k}')"><span>${ic}</span>${l}<small>${plCat(k).length} playlist${plCat(k).length===1?'':'s'}</small></button>`).join('')}</div></div>
 <div class="card"><h2>❤️ Mi YouTube Music</h2><p class="muted">Abre tu cuenta directo en la app, con tu sesión y tu Premium. No hay que configurar nada.</p>
 <div class="row"><a class="btn grow" href="https://music.youtube.com/playlist?list=LM" target="_blank" rel="noopener">❤️ Mis me gusta</a><a class="btn btn2 grow" href="https://music.youtube.com/library/playlists" target="_blank" rel="noopener">📚 Mis playlists</a><a class="btn btn2 grow" href="https://www.youtube.com/feed/playlists" target="_blank" rel="noopener">▶ YouTube</a></div></div>
 <div class="card"><h2>➕ Agrega tus playlists</h2><p class="muted">En YouTube Music abre tu playlist → ⋮ → Compartir → Copiar enlace, y pégalo aquí.</p>
 <input id="plurl" placeholder="https://music.youtube.com/playlist?list=…" inputmode="url" autocapitalize="off" spellcheck="false">
 <div class="row" style="margin-top:10px"><input id="plname" placeholder="Nombre (ej. Gym rap)" style="flex:2;min-width:150px"><select id="plcat" style="flex:1;min-width:140px">${MUS_CATS.map(([k,ic,l])=>`<option value="${k}">${ic} ${l}</option>`).join('')}</select></div>
 <button style="margin-top:10px;width:100%" onclick="plAdd()">Guardar playlist</button></div>
 ${MUS_CATS.map(([k,ic,l])=>{const L=plCat(k);return `<div class="card"><h2>${ic} ${l}</h2>${L.length?L.map(p=>fila(p,!p.base)).join(''):'<p class="muted">Vacía. Agrega una tuya o busca:</p>'}<a class="btn sm btn2" style="margin-top:8px" href="https://music.youtube.com/search?q=${encodeURIComponent(MUS_BUSCA[k])}" target="_blank" rel="noopener">🔎 Buscar en YouTube Music</a></div>`}).join('')}
 <div class="card full"><h2>🔗 Conectar mi cuenta de YouTube (opcional)</h2>
 <p>Con un paso único de 10 minutos, la app lee <b>la lista de tus playlists</b> (solo lectura: no puede cambiar ni borrar nada) y puedes asignarlas a Fuerza, Cardio, Alabanza…</p>
 <label>ID de cliente de Google<input id="ytcid" value="${esc(cid)}" placeholder="123456-abc.apps.googleusercontent.com" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
 <div class="row" style="margin-top:10px"><button class="btn2" onclick="ytGuardarCid()">Guardar ID</button>${cid?'<button onclick="ytConectar()">🔐 Conectar con Google</button>':''}${mias.length?'<button class="btn2" onclick="ytDesconectar()">Desconectar</button>':''}</div>
 ${mias.length?`<h3>Mis playlists (${mias.length}) <span class="muted">· actualizado ${fCorta(S.get('yt_fecha',hoy()))}</span></h3>${mias.map(m=>{const i=REG.push(m)-1;return `<div class="item row sb"><span class="grow"><b>${esc(m.t)}</b><br><span class="muted">${m.n} canciones · ${m.priv==='private'?'privada (se abre en la app)':m.priv==='unlisted'?'no listada':'pública'}</span></span><select class="sel" onchange="miaCat(${i},this.value)" aria-label="Usar en"><option value="">Usar en…</option>${MUS_CATS.map(([k,ic,l])=>`<option value="${k}">${ic} ${l}</option>`).join('')}</select>${embeddable(m)?`<button class="sm" onclick="pp(${i})">▶</button>`:`<a class="btn sm btn2" href="${ytmUrl(m)}" target="_blank" rel="noopener">Abrir</a>`}</div>`}).join('')}`:''}
 <details><summary>📋 Guía paso a paso para obtener el ID (una sola vez)</summary><ol class="guia">
 <li>Abre <a href="https://console.cloud.google.com/" target="_blank" rel="noopener">console.cloud.google.com</a> con la misma cuenta de Google de tu YouTube.</li>
 <li>Arriba, en el selector de proyecto: <b>Proyecto nuevo</b> → nombre “Peso Saludable” → <b>Crear</b>.</li>
 <li>Menú ☰ → <b>APIs y servicios → Biblioteca</b> → busca <b>YouTube Data API v3</b> → <b>Habilitar</b>.</li>
 <li>Menú ☰ → <b>Google Auth Platform</b> (o “Pantalla de consentimiento de OAuth”) → <b>Comenzar</b>: nombre de la app “Peso Saludable”, tu correo de asistencia, público <b>Externo</b>, tu correo de contacto → <b>Crear</b>.</li>
 <li>En <b>Público</b> (Audience) → <b>Usuarios de prueba → Agregar usuarios</b> → tu Gmail → Guardar. Deja la app en modo <b>Prueba</b>: no necesita verificación.</li>
 <li>En <b>Clientes</b> (o Credenciales → Crear credenciales → ID de cliente de OAuth): tipo <b>Aplicación web</b>, nombre “Peso Saludable web”. En <b>Orígenes de JavaScript autorizados</b> agrega exactamente <code>https://abrilha91-source.github.io</code> (sin “/” al final). No hace falta URI de redireccionamiento → <b>Crear</b>.</li>
 <li>Copia el <b>ID de cliente</b> (termina en <code>.apps.googleusercontent.com</code>), pégalo arriba y toca <b>Guardar ID</b>. <b>No copies el “secreto del cliente”</b>: no se usa y no debe pegarse en ningún lado.</li>
 <li>Toca <b>Conectar con Google</b> → elige tu cuenta. Si aparece “Google no verificó esta app”, toca <b>Continuar</b> (es tu propia app en prueba) y permite “Ver tu cuenta de YouTube”.</li>
 <li>Listo: aparecen tus playlists. El permiso dura ~1 hora; para actualizar la lista vuelve a tocar Conectar. La lista queda guardada en este iPad.</li></ol></details></div>
 <div class="card full"><h2>ℹ️ Bueno saber en iPad</h2><ul>
 <li>Con “Aquí” la música suena dentro de la app; en iPad a veces hay que tocar ▶ dentro del video la primera vez.</li>
 <li>Si bloqueas la pantalla o cambias de app, Safari pausa el video. Para música con pantalla bloqueada usa el modo “App YouTube Music” (tu Premium permite reproducir en segundo plano).</li>
 <li>Las playlists <b>privadas</b> y “Me gusta” solo se abren en la app de YouTube Music; para escucharlas “Aquí”, cámbialas a <b>No listada</b>.</li>
 <li>La música necesita internet; el resto de la app funciona sin conexión.</li></ul></div>
 </div>`}
window.ytGuardarCid=()=>{const v=(($('#ytcid')||{}).value||'').trim();if(v&&!/^[\w-]+\.apps\.googleusercontent\.com$/.test(v))return toast('⚠️ El ID debe terminar en .apps.googleusercontent.com');S.set('yt_cid',v);toast(v?'✅ ID guardado':'ID borrado');render()};
function loadGIS(){return new Promise((res,rej)=>{if(window.google&&google.accounts&&google.accounts.oauth2)return res();const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;s.onload=()=>res();s.onerror=()=>rej(new Error('gis'));document.head.appendChild(s)})}
window.ytConectar=async()=>{const cid=S.get('yt_cid','');if(!cid)return toast('Primero pega tu ID de cliente');if(!navigator.onLine)return toast('Necesitas internet para conectar');
 if(gTok&&Date.now()<gExp)return ytCargar();
 try{await loadGIS()}catch{return toast('No se pudo cargar Google. Revisa tu conexión.')}
 const tc=google.accounts.oauth2.initTokenClient({client_id:cid,scope:'https://www.googleapis.com/auth/youtube.readonly',
  callback:r=>{if(!r||r.error){toast('Google: '+((r&&r.error)||'error'));return}gTok=r.access_token;gExp=Date.now()+((+r.expires_in||3600)-60)*1000;ytCargar()},
  error_callback:e=>toast(e&&e.type==='popup_closed'?'Inicio de sesión cancelado':'No se pudo abrir Google (¿bloqueador de ventanas?)')});
 tc.requestAccessToken({prompt:S.get('yt_ok',false)?'':'consent'})};
async function ytCargar(){try{let items=[],page='';do{const r=await fetch('https://www.googleapis.com/youtube/v3/playlists?part=snippet,contentDetails,status&mine=true&maxResults=50'+(page?'&pageToken='+page:''),{headers:{Authorization:'Bearer '+gTok}});
  if(!r.ok){toast(r.status===403?'⚠️ Activa “YouTube Data API v3” en tu proyecto de Google':'YouTube respondió '+r.status);return}const j=await r.json();items=items.concat(j.items||[]);page=j.nextPageToken||''}while(page&&items.length<200);
  S.set('yt_mias',items.map(i=>({t:i.snippet.title,list:i.id,n:(i.contentDetails||{}).itemCount||0,priv:(i.status||{}).privacyStatus||''})));S.set('yt_ok',true);S.set('yt_fecha',hoy());toast('✅ '+items.length+' playlists de tu cuenta');render()}
 catch{toast('No se pudo leer YouTube. Intenta de nuevo.')}}
window.ytDesconectar=()=>{try{if(gTok&&window.google)google.accounts.oauth2.revoke(gTok,()=>{})}catch{}gTok=null;S.del('yt_mias');S.del('yt_ok');toast('Cuenta desconectada');render()};
