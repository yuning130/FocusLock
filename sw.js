const scope=self.registration.scope,cacheName='focuslock-v4-'+scope
const url=f=>new URL(f,scope).href,home=url('index.html')
const assets=[home,url('manifest.webmanifest'),url('icon-180.png')]
self.oninstall=e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 await cache.addAll(assets.map(u=>new Request(u,{cache:'reload'})))
 await self.skipWaiting()
})())
self.onactivate=e=>e.waitUntil(self.clients.claim())
self.onfetch=e=>{
 const r=e.request,u=new URL(r.url);u.search=''
 const key=u.href===scope?home:u.href
 if(r.method!=='GET'||!assets.includes(key))return
 e.respondWith((async()=>{
 const c=await caches.open(cacheName)
 try{
 const res=await fetch(r,{cache:'no-cache'})
 if(res.ok){try{await c.put(key,res.clone())}catch{};return res}
 return await c.match(key)||res
 }catch{return await c.match(key)||Response.error()}
 })())
}
