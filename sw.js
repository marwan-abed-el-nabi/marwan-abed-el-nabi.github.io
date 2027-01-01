const V='handover-v10';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
function fromNetwork(req){
  return new Promise((res,rej)=>{
    const t=setTimeout(()=>rej(new Error('timeout')),4000);
    fetch(req,{cache:'no-store'}).then(r=>{clearTimeout(t);if(r&&r.ok){const cp=r.clone();caches.open(V).then(c=>c.put('./index.html',cp));}res(r);}).catch(err=>{clearTimeout(t);rej(err);});
  });
}
self.addEventListener('fetch',e=>{
  const req=e.request; if(req.method!=='GET')return;
  const url=new URL(req.url); if(url.origin!==location.origin)return;
  const isPage=req.mode==='navigate'||url.pathname.endsWith('/')||url.pathname.endsWith('/index.html');
  if(isPage){
    e.respondWith(fromNetwork(req).catch(()=>caches.match('./index.html').then(r=>r||caches.match('./'))));
    return;
  }
  e.respondWith(caches.match(req,{ignoreSearch:true}).then(r=>r||fetch(req).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put(req,cp));return res;})));
});
