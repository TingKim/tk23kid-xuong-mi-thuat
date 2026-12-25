/* TK23KID Xưởng Mĩ thuật – bản cài đặt độc lập.
   Thay cho các dịch vụ của Claude: lưu tranh, Kho ảnh Gemini và tệp tải về ngay trên máy (IndexedDB).
   Trợ lý AI chỉ có ở bản trong Claude. */
(function(){
  var GOC_APP='__GOC_APP__';
  window.__GOC=(window.Capacitor||location.protocol==='capacitor:')?GOC_APP:'';
  var dbp=null;
  function idb(){return dbp||(dbp=new Promise(function(ok,no){var r=indexedDB.open('tk23kid-xuong',1);r.onupgradeneeded=function(){var d=r.result;d.createObjectStore('docs');d.createObjectStore('blobs')};r.onsuccess=function(){ok(r.result)};r.onerror=function(){no(r.error)}}))}
  function lam(store,mode,fn){return idb().then(function(d){return new Promise(function(ok,no){var t=d.transaction(store,mode),rq=fn(t.objectStore(store));t.oncomplete=function(){ok(rq&&rq.result)};t.onerror=function(){no(t.error)}})})}
  function duyet(store,cb){return idb().then(function(d){return new Promise(function(ok){var c=d.transaction(store).objectStore(store).openCursor();c.onsuccess=function(){var cur=c.result;if(cur){cb(cur.key,cur.value);cur.continue()}else ok()};c.onerror=function(){ok()}})}).catch(function(){})}
  var urls=new Map();
  /* Kho ảnh Gemini đóng sẵn (mau/kho/kho.json): ảnh nằm trong mau/kho/, thầy thêm ảnh mới thì lưu riêng trên máy và được ưu tiên */
  var KHO={},KHO_ANH=new Set();
  var napKho=fetch('mau/kho/kho.json').then(function(r){return r.ok?r.json():{}}).then(function(k){KHO=k||{};Object.keys(KHO).forEach(function(col){(KHO[col]||[]).forEach(function(d){if(d.data&&d.data.assetId)KHO_ANH.add(d.data.assetId)})})}).catch(function(){});
  var napBlob=Promise.all([napKho,duyet('blobs',function(k,v){urls.set(k,URL.createObjectURL(v))})]);
  window.__blobURL=function(id){return urls.get(id)||(KHO_ANH.has(id)?'mau/kho/'+id+'.webp':('/_blob/'+encodeURIComponent(id)))};
  function laKho(col,id){return (KHO[col]||[]).some(function(d){return d.id===id})}
  var subs={};
  function chup(col){var rieng={};return duyet('docs',function(k,v){k=String(k);if(k.indexOf(col+'/')===0)rieng[k.slice(col.length+1)]=v}).then(function(){
    var gop={};(KHO[col]||[]).forEach(function(d){gop[d.id]=d.data});Object.keys(rieng).forEach(function(id){gop[id]=rieng[id]});
    var out=Object.keys(gop).filter(function(id){return gop[id]&&!gop[id]._xoa}).map(function(id){var x=gop[id];return {id:id,data:function(){return x}}});return {docs:out}})}
  function bao(col){return chup(col).then(function(s){(subs[col]||[]).forEach(function(cb){try{cb(s)}catch(e){}})})}
  var db={collection:function(col){return{onSnapshot:function(cb,loi){(subs[col]=subs[col]||[]).push(cb);napBlob.then(function(){return chup(col)}).then(cb).catch(function(e){loi&&loi(e)});return function(){subs[col]=subs[col].filter(function(x){return x!==cb})}}}},
    doc:function(p){var col=p.split('/')[0];return{
      set:function(v){return lam('docs','readwrite',function(s){return s.put(v,p)}).then(function(){return bao(col)})},
      update:function(v){var id=p.slice(col.length+1);return lam('docs','readonly',function(s){return s.get(p)}).then(function(cu){if(!cu){var d=(KHO[col]||[]).find(function(x){return x.id===id});cu=d&&d.data}return lam('docs','readwrite',function(s){return s.put(Object.assign({},cu||{},v),p)})}).then(function(){return bao(col)})},
      delete:function(){var id=p.slice(col.length+1);return lam('docs','readwrite',function(s){return laKho(col,id)?s.put({_xoa:1},p):s.delete(p)}).then(function(){return bao(col)})},
      get:function(){var id=p.slice(col.length+1);return napKho.then(function(){return lam('docs','readonly',function(s){return s.get(p)})}).then(function(v){if(v)return v._xoa?undefined:v;var d=(KHO[col]||[]).find(function(x){return x.id===id});return d&&d.data})}}}};
  var assets={upload:function(blob){var id='may-'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);return lam('blobs','readwrite',function(s){return s.put(blob,id)}).then(function(){var u=URL.createObjectURL(blob);urls.set(id,u);return {id:id,url:u}})}};
  var downloads={save:function(o){var b=o.data instanceof Blob?o.data:new Blob([o.data]);
    if(window.TKApp&&TKApp.luu)return new Promise(function(ok){var r=new FileReader();r.onload=function(){var x=String(r.result);ok(TKApp.luu(x.slice(x.indexOf(',')+1),o.filename||'tep',b.type||'application/octet-stream'))};r.onerror=function(){ok(false)};r.readAsDataURL(b)});
var u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=o.filename||'tep';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000);return Promise.resolve(true)}};
  /* app Android gọi: phím Quay lại (đóng hộp đang mở) và báo có bản mới */
  window.tkLui=function(){var m=[].slice.call(document.querySelectorAll('.modal')).filter(function(x){return x.offsetParent!==null||getComputedStyle(x).display!=='none'}).pop();if(m){var d=m.querySelector('[id$=Dong],.dong,button[aria-label*="Đóng"]');if(d)d.click();else m.remove();return 1}return 0};
  window.tkBanMoi=function(){if(document.getElementById('tkBanMoi'))return;var b=document.createElement('button');b.id='tkBanMoi';b.textContent='Có bản Xưởng mới, chạm để mở';b.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:16px;z-index:99;border:0;border-radius:14px;min-height:52px;padding:4px 22px;background:#ffd21f;color:#1b1d2a;font:700 17px system-ui,sans-serif;box-shadow:0 8px 22px #0006';b.onclick=function(){location.replace('index.html')};document.body.appendChild(b)};
  window.claude={use:function(n){return Promise.resolve({db:db,assets:assets,downloads:downloads}[n]||null)}};

  /* Cài ứng dụng, dùng không mạng */
  var hoan=null,laIOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  var daCai=matchMedia('(display-mode: standalone)').matches||navigator.standalone||window.__GOC;
  addEventListener('beforeinstallprompt',function(e){e.preventDefault();hoan=e;var b=document.getElementById('nutCai');if(b)b.classList.remove('hide')});
  function hop(html){var o=document.createElement('div');o.className='modal';o.innerHTML='<div style="max-width:520px"><div style="font:16px/1.6 \'Be Vietnam Pro\',system-ui,sans-serif">'+html+'</div><button style="margin-top:12px">Đã hiểu</button></div>';o.onclick=function(e){if(e.target===o||e.target.tagName==='BUTTON')o.remove()};document.body.appendChild(o)}
  addEventListener('DOMContentLoaded',function(){
    var b=document.getElementById('nutCai'),f=document.getElementById('nutOffline'),c=document.getElementById('banClaude');
    if(c&&window.__GOC){c.removeAttribute('target')}
    if(b){if(!daCai&&laIOS)b.classList.remove('hide');
      b.onclick=function(){if(hoan){hoan.prompt();hoan.userChoice.then(function(){hoan=null;b.classList.add('hide')})}
        else if(laIOS)hop('<b>Cài trên iPhone/iPad</b><br>1. Mở trang này bằng <b>Safari</b>.<br>2. Bấm nút <b>Chia sẻ</b> (ô vuông có mũi tên lên).<br>3. Chọn <b>Thêm vào MH chính</b>, rồi bấm <b>Thêm</b>.');
        else hop('<b>Cài ứng dụng</b><br>Trên Chrome hoặc Edge: bấm biểu tượng cài đặt ở cuối thanh địa chỉ, hoặc menu ⋮ → <b>Cài đặt Xưởng Mĩ thuật</b>.')}}
    if(f){f.onclick=async function(){if(f.dataset.chay)return;f.dataset.chay=1;var loi=0;
      try{var ids=await (await fetch('mau/ds.json')).json();
        for(var i=0;i<ids.length;i++){f.textContent='Đang tải mô hình '+(i+1)+'/'+ids.length;
          try{var j=await (await fetch('https://api.polyhaven.com/files/'+encodeURIComponent(ids[i]))).json();var g=(j.gltf['1k']||j.gltf['2k']).gltf;
            var ds=[g.url].concat(Object.values(g.include||{}).map(function(x){return x.url}));
            await Promise.all(ds.map(function(u){return fetch(u).then(function(r){if(!r.ok)loi++})}))}catch(e){loi++}}
        await fetch('mau/Tinh-vat.glb');
        f.textContent=loi?('Xong, lỗi '+loi+' tệp – bấm lại'):'✓ Đã sẵn sàng không mạng'}catch(e){f.textContent='Chưa tải được, thử lại'}
      delete f.dataset.chay}}
  });
  if('serviceWorker' in navigator&&!window.__GOC&&(location.protocol==='https:'||location.hostname==='localhost')){addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){})})}
})();
