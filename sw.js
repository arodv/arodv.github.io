// This domain also serves unrelated sites. Intercept only the questionnaire shell.
const cacheName='aromd-guest-spark-8443490bad2fa618'
// The Spark build injects a per-response SHA-256 integrity map for this release.
const integrity={"/":"sha256-2oaEnpACVgk3VXXOLUnTyryTSYnOsOBZHmb9rOcRtII=","/aromd-main.css":"sha256-lAtgPzSMmCgVbbDZHJw11bPdmUVYgUNL7FCW1JpV9uQ=","/aromd-app.js":"sha256-N8xP1VSEPO/MGGxvtNsCFkAhQ9ubNctM18TX7uYWvGY=","/aromd-charts.css":"sha256-93Ptj1J50rnNmmce6ets+JMlY6F1uIR54c0JpRDG57A="}
const files=integrity?Object.keys(integrity):['/','/ennea/main.css','/ennea/app.js','/ennea/charts.js','/ennea/charts.css','/ennea/model.mjs','/ennea/endpoint.js']
async function installShell(){
  const requests=files.map(path=>{
    const request=new Request(new URL(path,location.origin),{
      mode:'same-origin',redirect:'error',cache:'reload',integrity:integrity?.[path]||''
    })
    if(integrity&&request.integrity!==integrity[path])throw Error('Shell integrity unavailable')
    return request
  })
  // Cache.addAll uses Fetch integrity checks and commits all entries together.
  // A stale root page or mixed asset versions must never replace the old shell.
  const cache=await caches.open(cacheName)
  await cache.addAll(requests)
  await self.skipWaiting()
}
self.addEventListener('install',e=>e.waitUntil(installShell()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const previous=(await caches.keys()).filter(k=>k.startsWith('aromd-guest-')&&k!==cacheName)
  const clients=previous.length?await self.clients.matchAll({type:'window'}):[]
  for(const key of previous)await caches.delete(key)
  await self.clients.claim()
  // Refresh only our former questionnaire shell. Old, partially completed
  // surveys have already persisted the current page and answers.
  // A navigation can dispatch fetch to *this* worker. Waiting for it
  // inside activate would block the very fetch needed for the navigation.
  void Promise.allSettled(clients.map(client=>{
    const u=new URL(client.url)
    if(u.origin===location.origin && ['/', '/index.html'].includes(u.pathname) && !u.searchParams.has('admin'))
      return client.navigate(u.href)
  }))
})()))
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url)
  if(e.request.method!=='GET'||url.origin!==location.origin)return
  // The login entry contains the pin for this release's private panel.
  // Never serve an older browser cache entry when switching releases.
  if(url.pathname==='/aromd-login.js'){
    e.respondWith(fetch(e.request,{cache:'no-cache'}))
    return
  }
  if(url.searchParams.has('admin'))return
  const path=url.pathname==='/index.html'?'/':url.pathname
  if(!files.includes(path))return
  e.respondWith((async()=>{
    const cached=await (await caches.open(cacheName)).match(path)
    return cached||fetch(e.request)
  })())
})
