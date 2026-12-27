// My Shop · Seuls les fichiers publics de cette installation sont conservés.
const scope = self.registration.scope
const prefix = 'my-shop:' + scope + ':'
const cacheName = prefix + 'shop-pro-03'
const assets = ['index.html','config.js?installation=1','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/maskable-512.png','icons/apple-touch-icon.png','icons/favicon.png'].map(path=>new URL(path,scope).href)
self.addEventListener('install', event => event.waitUntil((async()=>{
 const cache = await caches.open(cacheName)
 await cache.addAll(assets.map(url=>new Request(url,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate', event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key)
 const legacy=prefix+'obsolete'
 if(await caches.has(legacy)){
  const cache=await caches.open(legacy)
  for(const r of await cache.keys())if(r.url.startsWith(scope))await cache.delete(r)
 }
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return
 const url=event.request.url===scope?assets[0]:event.request.url
 if(event.request.mode==='navigate'&&[scope,assets[0]].includes(url.split('?')[0])){
  event.respondWith((async()=>{
   const c=await caches.open(cacheName)
   try{
    const r=await fetch(event.request,{cache:'no-cache'})
    if(r.ok&&r.headers.get('content-type')?.includes('text/html'))await c.put(assets[0],r.clone())
    return r
   }catch(e){return (await c.match(assets[0]))||Response.error()}
  })())
  return
 }
 if(url===assets[1]||url===new URL('config.js',scope).href){
  event.respondWith((async()=>{
   const c=await caches.open(cacheName)
   try{const r=await fetch(event.request,{cache:'no-store'});if(r.ok)await c.put(assets[1],r.clone());return r}
   catch{return (await c.match(assets[1]))||Response.error()}
  })())
  return
 }
 if(!assets.includes(url))return
 event.respondWith(caches.open(cacheName).then(cache=>cache.match(url)).then(hit=>hit||fetch(event.request)))
})
