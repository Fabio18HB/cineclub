const CACHE='cineclub-public-v5-cinectra-update';
const PUBLIC_FILES=['/offline.html','/icons/cinectra-v2-192.png','/icons/cinectra-v2-512.png','/icons/cinectra-v2-apple-touch.png','/icons/cinectra-notification-badge-96.png'];
self.addEventListener('install',event=>{event.waitUntil((async()=>{const cache=await caches.open(CACHE);for(const path of PUBLIC_FILES){const response=await fetch(path,{cache:'reload',credentials:'same-origin'});if(!response.ok||!response.headers.get('content-type')?.includes(path.endsWith('.html')?'text/html':'image/png'))throw Error('Offline asset unavailable');await cache.put(path,response);}await self.skipWaiting();})());});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('cineclub-public-')&&key!==CACHE)await caches.delete(key);await self.clients.claim();})());});
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==self.location.origin)return;
 // Personal pages and APIs always use the network. Only a generic offline page is cached.
 if(request.mode==='navigate'){event.respondWith(fetch(request).catch(async()=>await caches.match('/offline.html')||new Response('Sem conexão. Tente novamente.',{status:503,headers:{'Content-Type':'text/plain;charset=utf-8'}})));return;}
 if(PUBLIC_FILES.includes(url.pathname))event.respondWith(fetch(request).catch(()=>caches.match(url.pathname)));
});

self.addEventListener('push',event=>{event.waitUntil((async()=>{let data={};try{data=event.data?.json()||{}}catch{}let url='/';try{const target=new URL(data.url||'/',self.location.origin);if(target.origin===self.location.origin)url=target.pathname+target.search;}catch{}const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true}).catch(()=>[]);for(const client of windows){try{client.postMessage({type:'cineclub-update'})}catch{}}await self.registration.showNotification((data.title||'Cinéctra').replace(/Cineclub/g,'Cinéctra'),{body:data.body||'Você tem novidades no Cinéctra.',icon:'/icons/cinectra-v2-192.png',badge:'/icons/cinectra-notification-badge-96.png',tag:data.tag||'cineclub',data:{url},renotify:true});})());});
self.addEventListener('notificationclick',event=>{event.notification.close();event.waitUntil((async()=>{let target=new URL(event.notification.data?.url||'/',self.location.origin);if(target.origin!==self.location.origin)target=new URL('/',self.location.origin);const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});for(const client of windows){if(new URL(client.url).origin===target.origin&&'focus'in client){await client.navigate(target.href);return client.focus()}}return self.clients.openWindow(target.href)})());});

self.addEventListener('message',event=>{if(event.data?.type==='CINECTRA_SKIP_WAITING')event.waitUntil(self.skipWaiting());});
