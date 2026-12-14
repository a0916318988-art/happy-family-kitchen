const key='happy-table-v2.0.1'
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(['./','index.html','app.js','style.css','recipes.json','manifest.webmanifest','icon180.png','icon192.png','icon512.png',...Array.from({length:90},(_,i)=>'art/'+i+'.svg')].map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('happy-table-')&&k!==key).map(k=>caches.delete(k)))).then(()=>clients.claim()))
self.onfetch=e=>{if(e.request.url.startsWith(self.registration.scope))e.respondWith(caches.open(key).then(async c=>(await c.match(e.request,{ignoreSearch:true}))||fetch(e.request)))}
