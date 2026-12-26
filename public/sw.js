// No fetch handler or caching. Chats and keys never enter this worker.
self.addEventListener("install",event=>event.waitUntil(self.skipWaiting()));
self.addEventListener("activate",event=>event.waitUntil(self.clients.claim()));
self.addEventListener("push",event=>{
  let msg;
  try { msg=event.data.json(); } catch { msg={}; }
  event.waitUntil(self.registration.showNotification(msg?.title||"AstroPocket",{
    body:msg?.body||"Nova tiene novedades en el Club orbital.",
    icon:"/nova-192.png",tag:msg?.tag||"nova",data:{target:msg?.target==="mision"?"mision":"avisos"}
  }));
});
self.addEventListener("notificationclick",event=>{
  event.notification.close();
  const hash=event.notification.data?.target==="mision"?"#mision":"#avisos";
  event.waitUntil((async()=>{
    const windows=await self.clients.matchAll({type:"window",includeUncontrolled:true});
    const current=windows.find(w=>new URL(w.url).pathname==="/");
    if(current){
      try{await current.focus();current.postMessage({type:"nova-open",hash});return;}catch{}
    }
    await self.clients.openWindow(new URL("/"+hash,self.location.origin).href);
  })());
});
