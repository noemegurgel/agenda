/* Agenda Noeme Gurgel: guarda a página no aparelho para abrir sem internet.
   Os dados nunca vêm daqui: eles ficam no Supabase e na cópia da própria agenda. */
const CACHE="agenda-noeme-v1";
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{
  const r=e.request;if(r.method!=="GET")return;
  const u=new URL(r.url);
  if(u.hostname.endsWith("supabase.co"))return;
  const lib=["cdn.jsdelivr.net","cdnjs.cloudflare.com","fonts.googleapis.com","fonts.gstatic.com"].includes(u.hostname);
  if(lib){e.respondWith(caches.open(CACHE).then(async c=>{const m=await c.match(r);if(m)return m;const n=await fetch(r);if(n.ok||n.type==="opaque")c.put(r,n.clone());return n}));return}
  if(u.origin===location.origin){
    /* página: sempre tenta a versão nova primeiro; sem internet usa a guardada */
    e.respondWith(fetch(r).then(n=>{if(n.ok){const cp=n.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return n})
      .catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match("./").then(x=>x||caches.match("index.html")))))}
});
