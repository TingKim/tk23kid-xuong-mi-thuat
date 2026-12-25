/* Service worker: lưu sẵn giao diện để mở khi không có mạng; mô hình 3D được lưu khi xem lần đầu. */
const V='xuong-__PHIENBAN__', MAU='xuong-mau';
const SHELL=__SHELL__;
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!==MAU).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.origin===location.origin&&/\/mau\/(?!anh\/)/.test(u.pathname)&&!u.pathname.endsWith('.json')){
    e.respondWith(caches.open(MAU).then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res}))));return}
  if(u.origin===location.origin){
    if(r.mode==='navigate'){e.respondWith(fetch(r).then(res=>{const cl=res.clone();caches.open(V).then(c=>c.put('./',cl));return res}).catch(()=>caches.match('./').then(m=>m||caches.match('index.html'))));return}
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok){const cl=res.clone();caches.open(V).then(c=>c.put(r,cl))}return res})));return}
  if(/(^|\.)polyhaven\.(com|org)$/.test(u.host)){
    e.respondWith(caches.open(MAU).then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res}))));return}
  if(/fonts\.(googleapis|gstatic)\.com$/.test(u.host)){
    e.respondWith(caches.open(V).then(c=>c.match(r).then(m=>{const f=fetch(r).then(res=>{c.put(r,res.clone());return res}).catch(()=>m);return m||f})))}
});
