/* Xưởng hoa văn – TK23KID Xưởng Mĩ thuật
   Vẽ một nét, máy nhân ra theo cách sắp xếp: đối xứng quanh tâm, đường diềm, hoa văn kín nền.
   Nét lưu dạng vector theo tọa độ chuẩn hóa (tâm: theo khung; diềm/nền: theo một ô) nên đổi số trục, số ô vẫn giữ hình. */
export async function khoiDong(ctx){
  const {$,toast,luuAnh}=ctx;
  const S=1200, cv=$('#hvCanvas'), g=cv.getContext('2d');
  const MAU=['#b8322a','#e0a526','#f2d36b','#3c8d4f','#7cc06a','#23395b','#3d7cc9','#7a4ea3','#e57a9a','#8a5a32','#222222','#ffffff'];
  const NEN=['#fffaf0','#f6e7c8','#fbe3d6','#e3efe0','#dfe9f5','#23395b','#b8322a','#222222'];
  const st={kieu:'tam',n:8,guong:true,bien:'lap',cot:4,nen:'#fffaf0',cong:'but',hinh:'hoa',dac:true,mau:'#b8322a',co:12,luoi:true,
    ve:{tam:[],o:[]},do:'giay'};
  const ds=()=>st.ve[st.kieu==='tam'?'tam':'o'];
  /* ---------- hình in (bán kính 1, tâm 0,0) ---------- */
  const HINH={tron:'Tròn',vuong:'Vuông',tamgiac:'Tam giác',thoi:'Thoi',la:'Chiếc lá',giot:'Giọt nước',hoa:'Bông hoa',sao:'Ngôi sao'};
  function duongHinh(c,h){c.beginPath();
    if(h==='tron')c.arc(0,0,1,0,Math.PI*2);
    else if(h==='vuong')c.rect(-.8,-.8,1.6,1.6);
    else if(h==='tamgiac'){c.moveTo(0,-1);c.lineTo(.9,.65);c.lineTo(-.9,.65);c.closePath()}
    else if(h==='thoi'){c.moveTo(0,-1);c.lineTo(.62,0);c.lineTo(0,1);c.lineTo(-.62,0);c.closePath()}
    else if(h==='la'){c.moveTo(0,-1);c.quadraticCurveTo(.75,0,0,1);c.quadraticCurveTo(-.75,0,0,-1);c.closePath()}
    else if(h==='giot'){c.moveTo(0,-1);c.bezierCurveTo(.15,-.55,.7,-.1,.7,.32);c.arc(0,.32,.7,0,Math.PI);c.bezierCurveTo(-.7,-.1,-.15,-.55,0,-1);c.closePath()}
    else if(h==='hoa'){for(let k=0;k<5;k++){const a=k*Math.PI*2/5-Math.PI/2,x=Math.cos(a)*.52,y=Math.sin(a)*.52;c.moveTo(x+.48,y);c.arc(x,y,.48,0,Math.PI*2)}c.moveTo(.3,0);c.arc(0,0,.3,0,Math.PI*2)}
    else if(h==='sao'){for(let k=0;k<10;k++){const a=k*Math.PI/5-Math.PI/2,r=k%2?.42:1;k?c.lineTo(Math.cos(a)*r,Math.sin(a)*r):c.moveTo(Math.cos(a)*r,Math.sin(a)*r)}c.closePath()}}
  /* ---------- vẽ một nét (tọa độ đã đổi sang px của lớp đang vẽ, k = hệ số) ---------- */
  function veNet(c,n,k,phan=1){
    c.save();if(n.loai==='tay')c.globalCompositeOperation='destination-out';
    if(n.loai==='hinh'){c.translate(n.x*k,n.y*k);c.rotate(n.goc||0);const r=n.r*k;c.scale(r,r);duongHinh(c,n.hinh);
      if(n.dac){c.fillStyle=n.mau;c.fill()}else{c.lineWidth=Math.max(2,n.co*k*.5)/r;c.strokeStyle=n.mau;c.lineJoin='round';c.stroke()}c.restore();return}
    const p=n.pts,m=Math.max(1,Math.ceil(p.length*phan));c.lineCap='round';c.lineJoin='round';c.lineWidth=n.co*k;c.strokeStyle=n.loai==='tay'?'#000':n.mau;
    if(n.loai==='dut')c.setLineDash([n.co*k*2.2,n.co*k*1.7]);if(n.loai==='cham')c.setLineDash([.001,n.co*k*2.1]);
    c.beginPath();c.moveTo(p[0]*k,p[1]*k);
    if(m<2){c.lineTo(p[0]*k+.01,p[1]*k)}
    else{for(let i=2;i<m*2-2;i+=2){const mx=(p[i]+p[i+2])/2,my=(p[i+1]+p[i+3])/2;c.quadraticCurveTo(p[i]*k,p[i+1]*k,mx*k,my*k)}c.lineTo(p[m*2-2]*k,p[m*2-1]*k)}
    c.stroke();c.restore()}
  /* ---------- bố cục ---------- */
  const lopVe=document.createElement('canvas');lopVe.width=lopVe.height=S;const gL=lopVe.getContext('2d'); // lớp hoa văn (nền trong suốt)
  const goc=document.createElement('canvas');const gG=goc.getContext('2d'); // một phần gốc hoặc một ô gốc
  const C=()=>S/st.cot;
  const diemY=()=>S/2-C()/2;
  function cacO(){const c=C(),o=[];
    if(st.kieu==='diem'){for(let i=0;i<st.cot;i++)o.push({i,j:0,x:i*c,y:diemY()})}
    else{for(let j=0;j<st.cot;j++)for(let i=-1;i<=st.cot;i++){const x=i*c+(st.bien==='sole'&&j%2?c/2:0);if(x>-c&&x<S)o.push({i,j,x,y:j*c})}}
    return o.map(t=>({...t,fx:st.bien==='lat'?(t.i+t.j+8)%2===1:st.bien==='guong'?(t.i+8)%2===1:false,fy:st.bien==='dao'?(t.i+t.j+8)%2===1:st.bien==='guong'&&st.kieu==='nen'?t.j%2===1:false}))}
  function dungLop(phan){ // phan: {so nét, tỉ lệ nét cuối} để phát lại
    gL.clearRect(0,0,S,S);const L=ds(),het=phan?phan.n:L.length;
    if(st.kieu==='tam'){goc.width=goc.height=S;gG.clearRect(0,0,S,S);gG.save();gG.translate(S/2,S/2);
      for(let i=0;i<het&&i<L.length;i++)veNet(gG,L[i],S,i===het-1&&phan?phan.t:1);gG.restore();
      for(let k=0;k<st.n;k++)for(const m of st.guong?[1,-1]:[1]){gL.save();gL.translate(S/2,S/2);gL.rotate(k*Math.PI*2/st.n);gL.scale(m,1);gL.drawImage(goc,-S/2,-S/2);gL.restore()}}
    else{const c=C(),M=Math.ceil(c);goc.width=goc.height=M*3;gG.clearRect(0,0,M*3,M*3);gG.save();gG.translate(M,M);
      for(let i=0;i<het&&i<L.length;i++)veNet(gG,L[i],c,i===het-1&&phan?phan.t:1);gG.restore();
      if(st.kieu==='diem'){gL.save();gL.beginPath();gL.rect(0,diemY(),S,c);gL.clip()}
      for(const t of cacO()){gL.save();gL.translate(t.x+(t.fx?c:0),t.y+(t.fy?c:0));gL.scale(t.fx?-1:1,t.fy?-1:1);gL.drawImage(goc,-M,-M,M*3,M*3);gL.restore()}
      if(st.kieu==='diem')gL.restore()}}
  function veKhung(phan){dungLop(phan);g.fillStyle=st.nen;g.fillRect(0,0,S,S);
    if(st.kieu==='diem'){g.fillStyle='rgba(0,0,0,.035)';g.fillRect(0,diemY(),S,C())}
    if(st.luoi){g.save();g.strokeStyle=toiNen()?'rgba(255,255,255,.16)':'rgba(30,40,80,.13)';g.lineWidth=2;g.setLineDash([10,10]);g.beginPath();
      if(st.kieu==='tam'){const so=st.guong?st.n*2:st.n;if(st.n>1||st.guong)for(let k=0;k<so;k++){const a=-Math.PI/2+k*Math.PI*2/so;g.moveTo(S/2,S/2);g.lineTo(S/2+Math.cos(a)*S*.75,S/2+Math.sin(a)*S*.75)}g.moveTo(S/2+S*.3,S/2);g.arc(S/2,S/2,S*.3,0,7);g.moveTo(S/2+S*.45,S/2);g.arc(S/2,S/2,S*.45,0,7)}
      else for(const t of cacO()){g.rect(t.x,t.y,C(),C())}
      g.stroke();g.restore()}
    g.drawImage(lopVe,0,0);
    if(st.kieu!=='tam'&&st.luoi&&!phan){const t=cacO().find(o=>o.i===0&&o.j===0);if(t){g.save();g.strokeStyle='#e0a526';g.lineWidth=4;g.strokeRect(t.x+2,t.y+2,C()-4,C()-4);g.restore()}}
    hen()}
  const toiNen=()=>{const h=st.nen.replace('#','');return (parseInt(h.slice(0,2),16)*.3+parseInt(h.slice(2,4),16)*.59+parseInt(h.slice(4,6),16)*.11)<110};
  /* ---------- con trỏ ---------- */
  let dang=null,oDang=null;
  const diem=e=>{const r=cv.getBoundingClientRect();return {x:(e.clientX-r.left)*S/r.width,y:(e.clientY-r.top)*S/r.height}};
  function doiToaDo(p,t){ // px khung → tọa độ lưu
    if(st.kieu==='tam')return [(p.x-S/2)/S,(p.y-S/2)/S];
    const c=C();let x=p.x-t.x,y=p.y-t.y;if(t.fx)x=c-x;if(t.fy)y=c-y;return [x/c,y/c]}
  const heSo=()=>st.kieu==='tam'?S:C();
  function timO(p){const os=cacO(),c=C();return os.find(t=>p.x>=t.x&&p.x<t.x+c&&p.y>=t.y&&p.y<t.y+c)}
  cv.addEventListener('pointerdown',e=>{if(phat)return;const p=diem(e);oDang=null;
    if(st.kieu!=='tam'){oDang=timO(p);if(!oDang){toast(st.kieu==='diem'?'Vẽ trong dải diềm ở giữa khung nhé.':'Vẽ trong khung nhé.');return}}
    cv.setPointerCapture(e.pointerId);const k=heSo(),[x,y]=doiToaDo(p,oDang);
    if(st.cong==='hinh'){dang={loai:'hinh',hinh:st.hinh,dac:st.dac,mau:st.mau,co:st.co/k,x,y,r:st.co*2.4/k,goc:0,p0:p}}
    else dang={loai:st.cong,mau:st.mau,co:(st.cong==='tay'?st.co*2:st.co)/k,pts:[x,y]};
    ds().push(dang);st.lamLai=[];veKhung()});
  cv.addEventListener('pointermove',e=>{if(!dang)return;const p=diem(e),k=heSo();
    if(dang.loai==='hinh'){const dx=p.x-dang.p0.x,dy=p.y-dang.p0.y,d=Math.hypot(dx,dy);if(d>8){dang.r=Math.max(st.co*1.2,d)/k;dang.goc=Math.atan2(dy,dx)+Math.PI/2;if(oDang?.fx)dang.goc=-dang.goc;if(oDang?.fy)dang.goc=Math.PI-dang.goc}}
    else{const [x,y]=doiToaDo(p,oDang),q=dang.pts;if(Math.hypot((x-q[q.length-2])*k,(y-q[q.length-1])*k)>2.5)q.push(x,y)}
    veKhung()});
  const xong=()=>{if(!dang)return;if(dang.loai==='hinh')delete dang.p0;dang=null;luuNhap();veDo()};
  cv.addEventListener('pointerup',xong);cv.addEventListener('pointercancel',xong);
  /* ---------- công cụ ---------- */
  const CONG=[['but','Bút nét'],['dut','Nét đứt'],['cham','Chấm'],['hinh','Hình in'],['tay','Tẩy']];
  $('#hvCong').innerHTML=CONG.map(([k,t])=>`<button data-k="${k}" class="${k===st.cong?'on':''}">${t}</button>`).join('');
  $('#hvCong').onclick=e=>{const b=e.target.closest('button');if(!b)return;st.cong=b.dataset.k;$$('#hvCong button').forEach(x=>x.classList.toggle('on',x===b));$('#hvHinhDong').classList.toggle('hide',st.cong!=='hinh')};
  function $$(s){return [...document.querySelectorAll(s)]}
  $('#hvHinh').innerHTML=Object.entries(HINH).map(([k,t])=>`<option value="${k}">${t}</option>`).join('');$('#hvHinh').value=st.hinh;
  $('#hvHinh').onchange=e=>st.hinh=e.target.value;$('#hvDac').onchange=e=>st.dac=e.target.checked;
  $('#hvCo').oninput=e=>{st.co=+e.target.value;$('#hvCoSo').textContent=st.co};
  const veO=(el,ds,chon,fn)=>{el.innerHTML=ds.map(m=>`<button class="hvO${m===chon?' on':''}" data-m="${m}" style="background:${m}" aria-label="Màu ${m}"></button>`).join('');
    el.onclick=e=>{const b=e.target.closest('button');if(!b)return;el.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));fn(b.dataset.m)}};
  veO($('#hvMau'),MAU,st.mau,m=>{st.mau=m;$('#hvMauTu').value=m;if(st.cong==='tay')$('#hvCong button[data-k="but"]').click()});
  $('#hvMauTu').oninput=e=>{st.mau=e.target.value;$('#hvMau').querySelectorAll('button').forEach(x=>x.classList.remove('on'))};
  veO($('#hvNen'),NEN,st.nen,m=>{st.nen=m;veKhung();veDo()});
  /* ---------- cách sắp xếp ---------- */
  const BIEN={diem:[['lap','Lặp lại'],['lat','Xen kẽ – lật ngang'],['dao','Xen kẽ – lật dọc'],['guong','Đối xứng gương']],nen:[['lap','Lặp lại'],['sole','So le'],['lat','Xen kẽ – lật ngang'],['guong','Đối xứng gương (gạch hoa)']]};
  function capNhatBang(){$('#hvKieu').value=st.kieu;$('#hvTamDong').classList.toggle('hide',st.kieu!=='tam');$('#hvODong').classList.toggle('hide',st.kieu==='tam');
    if(st.kieu!=='tam'){const b=BIEN[st.kieu];if(!b.some(x=>x[0]===st.bien))st.bien='lap';$('#hvBien').innerHTML=b.map(([k,t])=>`<option value="${k}">${t}</option>`).join('');$('#hvBien').value=st.bien;
      $('#hvCot').value=st.cot;$('#hvCotSo').textContent=st.cot}
    $('#hvN').value=st.n;$('#hvGuong').checked=st.guong;$('#hvLuoi').checked=st.luoi}
  $('#hvKieu').onchange=e=>{st.kieu=e.target.value;capNhatBang();veKhung();veDo();luuNhap()};
  $('#hvN').onchange=e=>{st.n=+e.target.value;veKhung();veDo();luuNhap()};
  $('#hvGuong').onchange=e=>{st.guong=e.target.checked;veKhung();veDo();luuNhap()};
  $('#hvBien').onchange=e=>{st.bien=e.target.value;veKhung();veDo();luuNhap()};
  $('#hvCot').oninput=e=>{st.cot=+e.target.value;$('#hvCotSo').textContent=st.cot;veKhung();veDo()};$('#hvCot').onchange=luuNhap;
  $('#hvLuoi').onchange=e=>{st.luoi=e.target.checked;veKhung()};
  /* ---------- hoàn tác, xóa, phát lại ---------- */
  st.lamLai=[];
  $('#hvHoanTac').onclick=()=>{const n=ds().pop();if(n)st.lamLai.push(n);veKhung();veDo();luuNhap()};
  $('#hvLamLai').onclick=()=>{const n=st.lamLai.pop();if(n)ds().push(n);veKhung();veDo();luuNhap()};
  $('#hvXoa').onclick=e=>{const b=e.target;if(!ds().length)return;if(b.dataset.hoi!=='1'){b.dataset.hoi='1';b.textContent='Bấm lần nữa để xóa';setTimeout(()=>{b.dataset.hoi='';b.textContent='Xóa hết'},2500);return}
    b.dataset.hoi='';b.textContent='Xóa hết';st.lamLai=[...ds()].reverse();ds().length=0;veKhung();veDo();luuNhap();toast('Đã xóa. Bấm "Làm lại" để lấy lại từng nét.')};
  let phat=null;
  $('#hvPhat').onclick=()=>{if(phat){cancelAnimationFrame(phat);phat=null;veKhung();$('#hvPhat').textContent='▶ Phát lại cách vẽ';return}
    const L=ds();if(!L.length){toast('Chưa có nét nào để phát lại.');return}const T=Math.min(14000,Math.max(3500,L.length*450)),t0=performance.now();$('#hvPhat').textContent='■ Dừng';
    const buoc=now=>{const f=Math.min(1,(now-t0)/T),x=f*L.length,n=Math.min(L.length,Math.floor(x)+1);veKhung({n,t:f>=1?1:x-Math.floor(x)});
      if(f<1)phat=requestAnimationFrame(buoc);else{phat=null;$('#hvPhat').textContent='▶ Phát lại cách vẽ';veKhung()}};phat=requestAnimationFrame(buoc)};
  /* ---------- ảnh xuất ---------- */
  function anhHoaVan(nen=true){dungLop();const c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');if(nen){x.fillStyle=st.nen;x.fillRect(0,0,S,S)}x.drawImage(lopVe,0,0);
    if(st.kieu==='diem'&&!nen){const d=document.createElement('canvas');d.width=S;d.height=Math.ceil(C());d.getContext('2d').drawImage(c,0,-diemY());return d}return c}
  const tenTep=t=>'hoa-van-'+t+'-'+new Date().toISOString().slice(0,10)+'.png';
  $('#hvPng').onclick=()=>luuAnh(anhHoaVan(),tenTep(st.kieu));
  $('#hvVaoTranh').onclick=()=>{if(!ds().length){toast('Chưa có hoa văn để đưa vào tranh.');return}
    const c=st.do!=='giay'?catVien(veDo(true)):catVien(anhHoaVan(false));(window.__tk23VaoTranh||=[]).push({ten:st.do!=='giay'?TEN_DO[st.do]+' hoa văn':'Hoa văn',src:c});
    dispatchEvent(new CustomEvent('tk23-vaotranh'));toast('Đã đưa hoa văn sang Tranh nhiều lớp.');location.hash='nhieu-lop'};
  function catVien(c){const x=c.getContext('2d'),d=x.getImageData(0,0,c.width,c.height).data;let x0=c.width,y0=c.height,x1=-1,y1=-1;
    for(let y=0;y<c.height;y+=2)for(let i=0;i<c.width;i+=2)if(d[(y*c.width+i)*4+3]>10){if(i<x0)x0=i;if(i>x1)x1=i;if(y<y0)y0=y;if(y>y1)y1=y}
    if(x1<0)return c;const o=document.createElement('canvas');o.width=x1-x0+2;o.height=y1-y0+2;o.getContext('2d').drawImage(c,-x0,-y0);return o}
  $('#hvFull').onclick=()=>{const el=$('#hvStage');document.fullscreenElement?document.exitFullscreen():el.requestFullscreen?.().catch(()=>toast('Trình duyệt chưa cho toàn màn hình.'))};
  /* ---------- ướm lên đồ vật ---------- */
  const TEN_DO={giay:'Tờ giấy',dia:'Đĩa',khan:'Khăn vuông',ao:'Áo phông',tui:'Túi vải',gach:'Gạch hoa lát nền',vo:'Bìa vở'};
  $('#hvDo').innerHTML=Object.entries(TEN_DO).map(([k,t])=>`<option value="${k}">${t}</option>`).join('');
  $('#hvDo').onchange=e=>{st.do=e.target.value;veDo();luuNhap()};
  const dc=$('#hvDoCv'),dg=dc.getContext('2d'),D=600;
  function duongAo(c){c.beginPath();c.moveTo(210,95);c.quadraticCurveTo(300,150,390,95);c.lineTo(500,140);c.lineTo(560,250);c.lineTo(470,290);c.lineTo(450,255);c.lineTo(450,530);c.quadraticCurveTo(300,550,150,530);c.lineTo(150,255);c.lineTo(130,290);c.lineTo(40,250);c.lineTo(100,140);c.closePath()}
  function duongTui(c){c.beginPath();c.rect(110,200,380,360)}
  function veDo(traVe){const ve=traVe?document.createElement('canvas'):dc;if(traVe){ve.width=ve.height=D}const c=traVe?ve.getContext('2d'):dg;
    c.clearRect(0,0,D,D);const H=anhHoaVan(true),coVe=ds().length>0;
    const bang=()=>{const b=document.createElement('canvas'),cc=Math.ceil(C());b.width=S;b.height=cc;b.getContext('2d').drawImage(H,0,-diemY());return b};
    const bong=(x0,y0,r)=>{const gr=c.createRadialGradient(x0-r*.3,y0-r*.35,r*.1,x0,y0,r*1.1);gr.addColorStop(0,'rgba(255,255,255,.22)');gr.addColorStop(1,'rgba(0,0,0,.16)');return gr};
    c.save();
    if(st.do==='giay'){c.drawImage(H,30,30,D-60,D-60);c.strokeStyle='rgba(0,0,0,.12)';c.lineWidth=2;c.strokeRect(30,30,D-60,D-60)}
    else if(st.do==='dia'){const R=250;c.fillStyle='rgba(0,0,0,.18)';c.beginPath();c.ellipse(300,312,R,R*.97,0,0,7);c.fill();c.fillStyle='#fbfaf6';c.beginPath();c.arc(300,300,R,0,7);c.fill();
      c.save();c.beginPath();c.arc(300,300,R-14,0,7);c.clip();
      if(st.kieu==='diem'){c.fillStyle=st.nen;c.fill();const b=bang(),cc=b.height,doan=Math.ceil(cc*2),r1=R-14,bh=r1*.34,rm=r1-bh/2,so=Math.max(6,Math.round(Math.PI*2*rm/(bh*2)));
        const don=document.createElement('canvas');don.width=doan;don.height=cc;don.getContext('2d').drawImage(b,0,0);
        for(let k=0;k<so;k++){c.save();c.translate(300,300);c.rotate(k*Math.PI*2/so);c.drawImage(don,-Math.PI*rm/so,-r1,Math.PI*2*rm/so+1,bh);c.restore()}
        c.fillStyle='#fbfaf6';c.beginPath();c.arc(300,300,r1-bh-6,0,7);c.fill()}
      else c.drawImage(H,300-R,300-R,R*2,R*2);
      c.restore();c.fillStyle=bong(300,300,R);c.beginPath();c.arc(300,300,R,0,7);c.fill();c.strokeStyle='rgba(0,0,0,.18)';c.lineWidth=3;c.beginPath();c.arc(300,300,R-14,0,7);c.stroke()}
    else if(st.do==='khan'){c.translate(300,300);c.rotate(-.08);const W=440;c.fillStyle='rgba(0,0,0,.16)';c.fillRect(-W/2+10,-W/2+14,W,W);
      if(st.kieu==='diem'){c.fillStyle=st.nen;c.fillRect(-W/2,-W/2,W,W);const b=bang(),bh=W*.16,bw=bh*b.width/b.height;
        for(let s=0;s<4;s++){c.save();c.rotate(s*Math.PI/2);c.beginPath();c.moveTo(-W/2,-W/2);c.lineTo(W/2,-W/2);c.lineTo(W/2-bh,-W/2+bh);c.lineTo(-W/2+bh,-W/2+bh);c.closePath();c.clip();for(let x=-W/2;x<W/2;x+=bw)c.drawImage(b,x,-W/2,bw,bh);c.restore()}}
      else c.drawImage(H,-W/2,-W/2,W,W);
      c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=2;for(let s=0;s<4;s++){c.save();c.rotate(s*Math.PI/2);for(let x=-W/2+6;x<W/2;x+=9){c.beginPath();c.moveTo(x,W/2);c.lineTo(x+2,W/2+16);c.stroke()}c.restore()}}
    else if(st.do==='ao'){c.fillStyle='rgba(0,0,0,.15)';c.translate(6,10);duongAo(c);c.fill();c.translate(-6,-10);c.fillStyle='#f7f3ea';duongAo(c);c.fill();c.save();duongAo(c);c.clip();
      if(st.kieu==='tam')c.drawImage(H,195,180,210,210);else if(st.kieu==='diem'){const b=bang(),bh=90,bw=bh*b.width/b.height;for(let x=20;x<580;x+=bw)c.drawImage(b,x,330,bw,bh)}else c.drawImage(H,0,40,600,600);
      c.restore();c.save();duongAo(c);c.clip();c.fillStyle=bong(300,300,330);c.fillRect(0,0,D,D);c.restore();c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=3;duongAo(c);c.stroke();c.beginPath();c.moveTo(210,95);c.quadraticCurveTo(300,175,390,95);c.stroke()}
    else if(st.do==='tui'){c.strokeStyle='#c9b48d';c.lineWidth=18;c.beginPath();c.moveTo(190,205);c.bezierCurveTo(190,60,410,60,410,205);c.stroke();c.fillStyle='rgba(0,0,0,.15)';c.fillRect(118,210,380,360);c.fillStyle='#efe5cf';duongTui(c);c.fill();c.save();duongTui(c);c.clip();
      if(st.kieu==='tam')c.drawImage(H,170,250,260,260);else if(st.kieu==='diem'){const b=bang(),bh=100,bw=bh*b.width/b.height;for(let x=110;x<490;x+=bw)c.drawImage(b,x,330,bw,bh)}else c.drawImage(H,110,200,380,380);
      c.fillStyle=bong(300,380,260);c.fillRect(110,200,380,360);c.restore();c.strokeStyle='rgba(0,0,0,.22)';c.lineWidth=3;duongTui(c);c.stroke()}
    else if(st.do==='gach'){c.translate(300,320);c.transform(1,0,0,.55,0,0);c.rotate(Math.PI/4);const W=190;for(let j=-1;j<1;j++)for(let i=-1;i<1;i++){if(st.kieu==='diem'){c.fillStyle=st.nen;c.fillRect(i*W,j*W,W,W);const b=bang(),bh=W*.3;c.drawImage(b,i*W,j*W+W/2-bh/2,W,bh)}else c.drawImage(H,i*W,j*W,W,W)}
      c.strokeStyle='#d8d2c4';c.lineWidth=5;for(let k=-1;k<=1;k++){c.beginPath();c.moveTo(k*W,-W);c.lineTo(k*W,W);c.moveTo(-W,k*W);c.lineTo(W,k*W);c.stroke()}}
    else if(st.do==='vo'){c.fillStyle='rgba(0,0,0,.15)';c.fillRect(150,52,320,520);c.fillStyle='#fbfaf6';c.fillRect(140,40,320,520);c.save();c.beginPath();c.rect(140,40,320,520);c.clip();
      if(st.kieu==='diem'){const b=bang(),bh=70,bw=bh*b.width/b.height;for(const y of [40,490])for(let x=140;x<460;x+=bw)c.drawImage(b,x,y,bw,bh)}else if(st.kieu==='tam')c.drawImage(H,190,230,220,220);else c.drawImage(H,140,40,520,520);
      c.restore();c.fillStyle='#fff';c.strokeStyle='#23395b';c.lineWidth=3;c.beginPath();c.roundRect(190,130,220,80,12);c.fill();c.stroke();c.fillStyle='#23395b';c.font='700 26px "Be Vietnam Pro",system-ui';c.textAlign='center';c.fillText('VỞ MĨ THUẬT',300,170);c.font='500 17px "Be Vietnam Pro",system-ui';c.fillText('Lớp '+(ctx.lop?.()||''),300,197);
      c.fillStyle='rgba(0,0,0,.1)';c.fillRect(140,40,14,520)}
    c.restore();
    if(!coVe&&!traVe){dg.fillStyle='rgba(0,0,0,.45)';dg.font='600 26px "Be Vietnam Pro",system-ui';dg.textAlign='center';dg.fillText('Vẽ vài nét để ướm thử',300,590)}
    return ve}
  $('#hvLuuDo').onclick=()=>luuAnh(veDo(true),'do-vat-hoa-van-'+st.do+'.png');
  /* ---------- mẫu hoa văn có sẵn (vẽ bằng nét, mở ra sửa tiếp được) ---------- */
  const cung=(r,a0,a1,b=24)=>{const p=[];for(let i=0;i<=b;i++){const a=a0+(a1-a0)*i/b;p.push(Math.cos(a)*r,Math.sin(a)*r)}return p};
  const net=(loai,mau,co,pts)=>({loai,mau,co,pts});const hinh=(h,mau,x,y,r,goc=0,dac=true,co=.01)=>({loai:'hinh',hinh:h,mau,x,y,r,goc,dac,co});
  const MAU_HV={
    'trong-dong':{ten:'Mặt trống đồng (đối xứng 12 trục)',kieu:'tam',n:12,guong:false,nen:'#f6e7c8',ve:()=>{const s=Math.PI*2/12,a=-Math.PI/2-s/2,b=a+s+.02,o=[];
      o.push(hinh('sao','#8a5a32',0,0,.07));o.push(hinh('tamgiac','#8a5a32',0,-.1,.045,0));
      o.push(net('but','#8a5a32',.006,cung(.15,a,b)));o.push(net('cham','#8a5a32',.008,cung(.175,a,b,10)));o.push(net('but','#8a5a32',.006,cung(.2,a,b)));
      const z=[];for(let i=0;i<=6;i++){const t=a+(b-a)*i/6,r=i%2?.215:.255;z.push(Math.cos(t)*r,Math.sin(t)*r)}o.push(net('but','#b8322a',.006,z));
      o.push(net('but','#8a5a32',.006,cung(.27,a,b)));o.push(hinh('la','#8a5a32',Math.cos(a+s/2)*.32,Math.sin(a+s/2)*.32,.035,a+s/2,true));
      o.push(net('cham','#b8322a',.009,cung(.365,a,b,8)));o.push(net('but','#8a5a32',.006,cung(.385,a,b)));o.push(net('dut','#8a5a32',.006,cung(.41,a,b)));o.push(net('but','#8a5a32',.008,cung(.44,a,b)));return o}},
    'hoa-cuc':{ten:'Hoa cúc cách điệu (đối xứng 8 trục, soi gương)',kieu:'tam',n:8,guong:true,nen:'#fffaf0',ve:()=>[hinh('tron','#e0a526',0,0,.06),hinh('la','#e0a526',.04,-.13,.06,.3),hinh('la','#b8322a',.07,-.26,.07,.27),hinh('giot','#3c8d4f',.09,-.38,.045,Math.PI+.25),
      net('cham','#b8322a',.01,[.0,-.08,.02,-.2,.04,-.3]),net('but','#23395b',.005,cung(.44,-Math.PI/2,-Math.PI/2+Math.PI/8,8)),hinh('tron','#23395b',.0,-.47,.012)]},
    'tho-cam':{ten:'Thổ cẩm (hoa văn kín nền, lặp lại)',kieu:'nen',bien:'lap',cot:4,nen:'#222222',ve:()=>[hinh('thoi','#b8322a',.5,.5,.36,0,true),hinh('thoi','#e0a526',.5,.5,.2,0,true),hinh('thoi','#222222',.5,.5,.08,0,true),
      net('but','#ffffff',.04,[0,.06,.25,.0,.5,.06,.75,0,1,.06]),net('but','#ffffff',.04,[0,.94,.25,1,.5,.94,.75,1,1,.94]),hinh('tron','#7cc06a',0,.5,.06),hinh('tron','#7cc06a',1,.5,.06)]},
    'song-nuoc':{ten:'Sóng nước (đường diềm, lặp lại)',kieu:'diem',bien:'lap',cot:5,nen:'#dfe9f5',ve:()=>{const p=[];for(let i=0;i<=20;i++){const x=i/20;p.push(x,.62-Math.sin(x*Math.PI*2)*.16)}
      const xo=[];for(let i=0;i<=26;i++){const a=i/26*Math.PI*3.2,r=.2*(1-i/30);xo.push(.5+Math.cos(a+Math.PI)*r,.42+Math.sin(a+Math.PI)*r)}
      return [net('but','#23395b',.07,p),net('but','#3d7cc9',.05,xo),net('cham','#3d7cc9',.05,[0,.9,1,.9])]}},
    'vay-ca':{ten:'Vảy cá (kín nền, so le)',kieu:'nen',bien:'sole',cot:6,nen:'#e3efe0',ve:()=>[net('but','#3c8d4f',.07,cung(.5,0,Math.PI,20).map((v,i)=>i%2?v*1+0:v+.5)),hinh('giot','#7cc06a',.5,.62,.14,0)]},
    'may':{ten:'Mây cách điệu (đường diềm, đối xứng gương)',kieu:'diem',bien:'guong',cot:4,nen:'#fbe3d6',ve:()=>{const xo=[];for(let i=0;i<=30;i++){const a=i/30*Math.PI*2.6,r=.32*(1-i/36);xo.push(.62+Math.cos(a)*r,.5+Math.sin(a)*r)}
      return [net('but','#b8322a',.06,xo),net('but','#b8322a',.06,[0,.86,.3,.8,.62,.82]),hinh('tron','#e0a526',.12,.22,.07)]}},
    'gach-hoa':{ten:'Gạch hoa (kín nền, đối xứng gương)',kieu:'nen',bien:'guong',cot:3,nen:'#f6e7c8',ve:()=>[hinh('hoa','#b8322a',0,0,.36),hinh('tron','#e0a526',0,0,.12),hinh('la','#3c8d4f',.4,.4,.2,-Math.PI/4),
      net('but','#23395b',.035,cung(.62,0,Math.PI/2,14)),net('cham','#23395b',.04,cung(.78,0,Math.PI/2,10)),hinh('thoi','#23395b',1,1,.16)]}
  };
  $('#hvMauHV').innerHTML='<option value="">Chọn một mẫu…</option>'+Object.entries(MAU_HV).map(([k,m])=>`<option value="${k}">${m.ten}</option>`).join('');
  $('#hvMoMau').onclick=()=>{const m=MAU_HV[$('#hvMauHV').value];if(!m){toast('Chọn một mẫu trước.');return}
    Object.assign(st,{kieu:m.kieu,n:m.n||st.n,guong:m.guong??st.guong,bien:m.bien||st.bien,cot:m.cot||st.cot,nen:m.nen});st.ve[m.kieu==='tam'?'tam':'o']=m.ve();st.lamLai=[];
    veO($('#hvNen'),NEN,st.nen,x=>{st.nen=x;veKhung();veDo()});capNhatBang();veKhung();veDo();luuNhap();toast('Đã mở mẫu. Thầy vẽ thêm hoặc bấm "Phát lại cách vẽ".')};
  /* ---------- gợi ý theo lớp ---------- */
  const GOI_Y={'1':'Lớp 1: cho các bé vẽ chấm to – nhỏ, nét thẳng – cong – gấp khúc ở chế độ đối xứng; quan sát máy nhân nét thành bông hoa.','2':'Lớp 2: thử lặp lại một hình và đổi màu xen kẽ ở đường diềm để thấy nhịp điệu.',
    '3':'Lớp 3: đường diềm với cách lặp lại, xen kẽ; so sánh khi lật ngang và lật dọc.','4':'Lớp 4: hoa văn đối xứng quanh tâm, ướm lên đĩa, khăn để thấy cách trang trí đồ vật.','5':'Lớp 5: tìm hiểu hoa văn trống đồng, thổ cẩm, gạch hoa; tự sáng tạo hoa văn rồi trang trí sản phẩm.'};
  const veGoiY=()=>{$('#hvGoiY').textContent=GOI_Y[ctx.lop?.()||'3']||''};$('#lop')?.addEventListener('change',()=>{veGoiY();veDo()});veGoiY();
  /* ---------- nhớ bản đang vẽ trên máy này ---------- */
  function luuNhap(){try{const {lamLai,...x}=st;localStorage.setItem('tk23-hoa-van',JSON.stringify(x))}catch(e){}}
  try{const x=JSON.parse(localStorage.getItem('tk23-hoa-van')||'null');if(x&&x.ve)Object.assign(st,x,{cong:'but'})}catch(e){}
  if(!st.ve.tam.length&&!st.ve.o.length){const m=MAU_HV['hoa-cuc'];st.ve.tam=m.ve()}
  veO($('#hvNen'),NEN,st.nen,m=>{st.nen=m;veKhung();veDo()});
  $('#hvCo').value=st.co;$('#hvCoSo').textContent=st.co;$('#hvDac').checked=st.dac;$('#hvHinh').value=st.hinh;$('#hvDo').value=st.do;$('#hvMauTu').value=st.mau;
  function hen(){}
  capNhatBang();veKhung();veDo();
}
