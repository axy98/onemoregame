/* Ludora · service worker: recibe notificaciones push con la app cerrada */
self.addEventListener("install",()=>self.skipWaiting());
const CK="ludora-v1";
self.addEventListener("activate",e=>e.waitUntil((async()=>{try{for(const k of await caches.keys())if(k!==CK)await caches.delete(k)}catch(x){}await self.clients.claim()})()));
/* Los archivos de la app se piden SIEMPRE a la red (revalidando) para que nadie vea una versión vieja; sin conexión se usa la última copia guardada. */
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;let u;try{u=new URL(r.url)}catch(x){return}if(u.origin!==self.location.origin)return;
e.respondWith((async()=>{const c=await caches.open(CK);try{const res=await fetch(r.url,{cache:"no-cache",credentials:"same-origin"});if(res&&res.redirected&&r.mode==="navigate")return Response.redirect(res.url,302);if(res&&res.ok&&res.status===200)c.put(r.url,res.clone()).catch(()=>{});return res}catch(x){const m=await c.match(r.url,{ignoreSearch:false})||(r.mode==="navigate"?await c.match(self.registration.scope):null);return m||Response.error()}})())});
self.addEventListener("push",e=>{
  let d={};try{d=e.data?e.data.json():{}}catch(x){d={title:"Ludora",body:e.data?e.data.text():""}}
  e.waitUntil((async()=>{
    const cl=await self.clients.matchAll({type:"window",includeUncontrolled:true});
    if(cl.some(c=>c.visibilityState==="visible"))return; /* si la app está abierta ya avisa ella */
    await self.registration.showNotification(d.title||"Ludora",{
      body:d.body||"",tag:d.tag||undefined,renotify:!!d.tag,
      icon:"icon-192.png?v=2",badge:"icon-192.png?v=2",data:{tab:d.tab||""}});
  })())});
self.addEventListener("notificationclick",e=>{
  e.notification.close();const tab=(e.notification.data||{}).tab||"";
  e.waitUntil((async()=>{
    const cl=await self.clients.matchAll({type:"window",includeUncontrolled:true});
    if(cl.length){const c=cl[0];try{await c.focus()}catch(x){}c.postMessage({omgTab:tab});return}
    await self.clients.openWindow("./"+(tab?"#"+tab:""))})())});
