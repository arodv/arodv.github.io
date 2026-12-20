// Retire the previous questionnaire cache. No fetch handler and no access to form storage.
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  await self.clients.claim()
  const keys=await caches.keys()
  await Promise.all(keys.filter(k=>k.startsWith('aromd-guest-')).map(k=>caches.delete(k)))
  await self.registration.unregister()
})()))
