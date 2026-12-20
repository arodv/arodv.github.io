// This domain also serves unrelated sites. Intercept only the questionnaire shell.
const cacheName='aromd-guest-spark-a39f70b712595bc5'
// The Spark build injects a per-response SHA-256 integrity map for this release.
const integrity={"/":"sha256-HkW1zZ9ZLsJWyLGAuPEvyUSZO3yTiIxZCrDn6J7IMIM=","/aromd-main.css":"sha256-gXW7Vja1a1tIVwZz278FYqlpwWPbR0QWkVtEMwc3nDg=","/aromd-app.js":"sha256-lK7KzYCocOwOt6XVN6yorth4ExGksxOEhTA18CR1vWk=","/aromd-charts.css":"sha256-93Ptj1J50rnNmmce6ets+JMlY6F1uIR54c0JpRDG57A="}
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
  for(const key of await caches.keys())if(key.startsWith('aromd-guest-')&&key!==cacheName)await caches.delete(key)
  await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url)
  if(e.request.method!=='GET'||url.origin!==location.origin||url.searchParams.has('admin'))return
  const path=url.pathname==='/index.html'?'/':url.pathname
  if(!files.includes(path))return
  e.respondWith((async()=>{
    const cached=await (await caches.open(cacheName)).match(path)
    return cached||fetch(e.request)
  })())
})
