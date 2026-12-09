// PESO SALUDABLE v2.0.0 — caché offline con actualización en segundo plano
const C='ps-v5-2.0.0';
const A=['./','index.html','app.css','app.js','data.js','music.js','manifest.json','icon-180.png','icon-192.png','icon-512.png','fonts/NotoSans-Regular.ttf','fonts/NotoSans-Bold.ttf',...['prensa','goblet','rdl','hip','femoral','extension','pecho','jalon','remo','hombro','biceps','triceps','plancha'].map(k=>'img/'+k+'.jpg')];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(A)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 e.respondWith(caches.open(C).then(c=>c.match(r,{ignoreSearch:true}).then(hit=>{const net=fetch(r).then(n=>{if(n&&n.ok&&n.type==='basic')c.put(r,n.clone());return n}).catch(()=>hit||(r.mode==='navigate'?c.match('index.html'):undefined));if(hit){e.waitUntil(net.catch(()=>{}));return hit}return net})))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(ws=>ws.length?ws[0].focus():clients.openWindow('./')))});
