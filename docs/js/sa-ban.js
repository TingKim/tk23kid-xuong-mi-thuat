/* TK23KID · Phòng "Sa bàn giấy": kho 17 chủ đề theo Lớp/Chủ đề/Tuần, 4 dạng sa bàn
   (dựng đứng · pop-up mở gập · cắt lớp nhiều tầng · hộp sa bàn), tấm giấy có chân gập, kéo thả, in bộ hình A4. */
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {HINH,timHinh,anhHinh,vienTrang,xoaNen,catVua,docAnh} from './thu-vien-hinh.js';
import {TEN_LOAI} from './hinh-them.js';
import {CHU_DE,nhanCD,PHONG,vePhong,tranhGap,boPhong,MAT,veMat,napMatAnh} from './chu-de-sa-ban.js';
import {napKhoAI,coAnhThay,DS} from './kho-anh-ai.js';
import {CHAT,DONG,apChatLieu,goiYChat,goiYDong,lech as lechDong} from './vat-lieu.js';
import {dungXuong,dangDi,taoBuoc,buoc} from './di-bo.js';
import {uonLuoi} from './lam-viec.js';
import {taoTo,macDinh,sach,phong as phongTranh,traiPhang,kep,F_MIN,F_MAX,CAO_TUONG as NEN_CAO,SAU as NEN_SAU,RONG as NEN_RONG} from './nen-gap.js';

const CAO={'mat-troi':.9,'may':.75,'chim':.5,'dieu':.8,'buom':.35,'hang-cay-xa':1.1,'nui-xa':1.6,'nha-ngoi':1.5,'nha-pho':2.1,'truong-hoc':2,'cau':.85,'cay-dua':2.6,'cay-xanh':1.9,'cay-phuong':1.9,'cay-xoai':2,'bui-tre':2.3,'lua':.6,'ghe':.75,'nguoi-non-la':1.05,'be-gai':.95,'be-trai':.95,'con-co':.7,'hoa-dai':.5,'bui-co':.38,
  'co-giao':1.25,'me':1.2,'cha':1.25,'ong':1.15,'ba':1.1,'hoc-sinh':.95,'be-ao-dai':.95,'ban-doc-sach':.95,'ban-nhay-day':.95,'nguoi-ban-hang':1.15,'ga-trong':.55,'cho':.55,'meo':.45,'trau':.9,'vit':.4,'mam-com':.5,'gio-trai-cay':.45,'xe-dap':.65,'o-to':.8,'den-giao-thong':1.7,'thung-rac':.55,'sap-hang':1.4,'hang-rao':.55,'ghe-da':.45,'hoa-sen':.5,'co-viet-nam':2.6,'qua-bong':.22};
const TREO={'mat-troi':3.4,'may':3,'chim':3.2,'dieu':2.6,'buom':1.7};
const HS=1.3; // hệ số cỡ chung
const DANG={bac:'Thiệp nổi bậc thang (3–5 thanh)',tangnoi:'Thiệp nổi nhiều tầng',nen:'Nền gấp một tranh',dung:'Sa bàn giấy dựng',popup:'Pop-up mở gập',tang:'Cắt lớp nhiều tầng',hop:'Hộp sa bàn'};
/* Thiệp nổi bậc thang: mỗi thanh cắt 2 đường song song qua nếp gấp, dài a ở mỗi bên → bậc cao a, sâu a (đúng như gấp giấy thật). [x, rộng, a] */
const THANH={3:[[-2.6,1.6,1.7],[0,2.4,.85],[2.5,1.3,1.3]],4:[[-3.4,1.4,1.7],[-1.1,2.2,.85],[1.2,1.4,1.3],[3.4,1.3,1.9]],5:[[-4,1.1,1.5],[-2.1,1.4,1.1],[0,1.9,.8],[2.1,1.4,1.3],[4,1.1,1.8]]};
const NEP=-3.3,TUONG_CAO=4.6;
/* Thiệp nổi nhiều tầng: tầng trên cắt từ tầng dưới, đứng lùi vào trên mặt tầng dưới. [x, rộng, chân yb, đỉnh Y, sau zb, trước Z] */
const TANG={thac:{ten:'Thác nước 2 tầng',hop:[[0,5.4,0,1.25,0,1.4],[-.2,3.2,1.25,2.35,0,.75]]},
  bac3:{ten:'Bậc thang 3 tầng',hop:[[0,6.2,0,.85,0,1.9],[0,4.4,.85,1.7,0,1.25],[0,2.6,1.7,2.55,0,.6]]},
  nui:{ten:'Núi đôi 2 tầng + 2 thanh bên',hop:[[-.2,3.8,0,1.15,0,1.25],[-.2,2,1.15,2.2,0,.65],[-3.6,1.5,0,1.5,0,1.5],[3.4,1.4,0,1.1,0,1.1]]},
  san:{ten:'Sân khấu 2 tầng rộng',hop:[[0,7.6,0,.7,0,1.8],[0,5.2,.7,1.6,0,1]]}};
/* các dạng gập được: tường xoay quanh nếp gấp */
const laThiep=d=>d==='popup'||d==='bac'||d==='tangnoi'||d==='nen';
const NGUOI_VAT=new Set(['be-gai','be-trai','co-giao','me','cha','ong','ba','hoc-sinh','be-ao-dai','ban-doc-sach','ban-nhay-day','nguoi-ban-hang','nguoi-non-la','ga-trong','cho','meo','trau','vit','con-co']);
const laNguoi=(id,h)=>NGUOI_VAT.has(id)||h?.loai==='nguoi'||h?.loai==='con-vat'||h?.nhom==='nguoi'||h?.nhom==='con-vat';
const laDoNho=(id,h)=>!laNguoi(id,h)&&!TREO[id]&&((CAO[id]||h?.cao||1)<=.62);

export async function khoiDong(ctx){
  const {$,$$,toast,luuAnh}=ctx;
  await napKhoAI();await napMatAnh(coAnhThay());
  const stage=$('#sbStage');
  /* ================= KHO CHỦ ĐỀ ================= */
  let locLop=0;
  async function anhXem(cd){const c=document.createElement('canvas');c.width=480;c.height=300;const g=c.getContext('2d');const p=await vePhong(cd.phong);g.drawImage(p,0,0,2048,900,0,0,480,211);
    const m=veMat(cd.mat);g.save();g.beginPath();g.moveTo(0,190);g.lineTo(480,190);g.lineTo(480,300);g.lineTo(0,300);g.clip();g.drawImage(m,0,0,1024,614,-60,190,600,120);g.restore();
    const ds=[...cd.vat].sort((a,b)=>a[2]-b[2]);
    for(const v of ds){const h=timHinh(v[0]);if(!h)continue;const im=await anhHinh(v[0],.5);const d=(v[2]+3)/6,sc=.6+.4*d;const cao=(CAO[v[0]]||h.cao||1)*(v[3]||1)*sc*80;const w=cao*im.width/im.height;
      const x=240+v[1]*46*(.8+.2*d),y=TREO[v[0]]?70+(3.6-TREO[v[0]])*24:200+d*92;g.save();g.translate(x,y);if(v[4])g.scale(-1,1);g.shadowColor='rgba(0,0,0,.25)';g.shadowBlur=4;g.shadowOffsetY=2;g.drawImage(im,-w/2,-cao,w,cao);g.restore()}
    return c}
  const cacAnh=new Map();
  async function veKho(){const q=$('#sbTim').value.trim().toLowerCase();const box=$('#sbLuoi');box.textContent='';
    const ds=CHU_DE.filter(c=>(!locLop||c.lop===locLop)&&(!q||(c.ten+' '+c.bai).toLowerCase().includes(q)));
    $('#sbDem').textContent=`${ds.length} chủ đề`;
    for(const cd of ds){const b=document.createElement('button');b.className='sbThe';const k=document.createElement('div');k.className='sbAnh';
      const t=document.createElement('small');t.textContent=nhanCD(cd).replace('Chủ đề ','CĐ ');const h=document.createElement('b');h.textContent=cd.ten;const p=document.createElement('span');p.textContent=cd.bai;
      b.append(k,t,h,p);b.onclick=()=>moChuDe(cd);box.append(b);
      (cacAnh.get(cd.id)||(cacAnh.set(cd.id,anhXem(cd)),cacAnh.get(cd.id))).then(c=>{const im=new Image();im.alt='';im.src=c.toDataURL('image/jpeg',.82);k.append(im)})}}
  $('#sbLocLop').innerHTML=['Tất cả',1,2,3,4,5].map((l,i)=>`<button data-l="${i}" class="${i===0?'on':''}">${i?'Lớp '+l:l}</button>`).join('');
  $('#sbLocLop').onclick=e=>{const b=e.target.closest('button');if(!b)return;locLop=+b.dataset.l;$$('#sbLocLop button').forEach(x=>x.classList.toggle('on',x===b));veKho()};
  $('#sbTim').oninput=veKho;
  function hienKho(kho){$('#sbKho').classList.toggle('hide',!kho);$('#sbVung').classList.toggle('hide',kho);$('#sbBen').classList.toggle('hide',kho);if(!kho)coGian()}
  $('#sbVeKho').onclick=()=>{hienKho(true)};

  /* ================= CẢNH 3D ================= */
  const ren=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});ren.setPixelRatio(Math.min(devicePixelRatio,2));ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;ren.outputColorSpace=THREE.SRGBColorSpace;stage.prepend(ren.domElement);
  const scene=new THREE.Scene();scene.background=new THREE.Color('#ece6da');
  const cam=new THREE.PerspectiveCamera(36,1,.1,100);
  const ctl=new OrbitControls(cam,ren.domElement);ctl.target.set(0,1,-.3);ctl.enableDamping=true;ctl.maxPolarAngle=Math.PI*.49;ctl.minDistance=4;ctl.maxDistance=18;ctl.enablePan=false;ctl.autoRotateSpeed=.8;
  scene.add(new THREE.HemisphereLight('#ffffff','#a08a6a',1.05));
  const den=new THREE.DirectionalLight('#fff1dc',2.1);den.position.set(-5,9,6);den.castShadow=true;den.shadow.mapSize.set(2048,2048);Object.assign(den.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:1,far:30});den.shadow.bias=-.0005;den.shadow.normalBias=.02;scene.add(den);
  const ban=new THREE.Mesh(new THREE.BoxGeometry(30,.4,20),new THREE.MeshStandardMaterial({color:'#d9c7a3',roughness:.95}));ban.position.y=-.65;ban.receiveShadow=true;scene.add(ban);
  const khung=new THREE.Group();scene.add(khung);
  const tex=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t};
  const giay=m=>new THREE.MeshStandardMaterial({color:m,roughness:.95,side:THREE.DoubleSide});
  let st={cd:null,dang:'bac',soThanh:3,kieuTang:'thac',thanhNen:true,phong:'que',mat:'co',mo:1,vl:'goc'},phongMesh=null,canhSau=null,thanh=[],to=null;
  /* giấy trắng có vân + viền bút lông xanh như thiệp thật */
  function giayThanh(w,h,tc,vien){const k=160,c=document.createElement('canvas');c.width=Math.max(32,Math.round(w*k));c.height=Math.max(32,Math.round(h*k));const g=c.getContext('2d');g.fillStyle='#f4f3ee';g.fillRect(0,0,c.width,c.height);
    const d=g.getImageData(0,0,c.width,c.height),a=d.data;for(let i=0;i<a.length;i+=4){const n=(Math.random()-.5)*10;a[i]+=n;a[i+1]+=n;a[i+2]+=n-1}g.putImageData(d,0,0);
    const sh=g.createLinearGradient(0,0,0,c.height);sh.addColorStop(0,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(90,80,60,.07)');g.fillStyle=sh;g.fillRect(0,0,c.width,c.height);
    if(vien){g.strokeStyle='#2f5fc4';g.lineCap='round';g.lineWidth=Math.max(4,c.width*.028);g.globalAlpha=.85;const lac=()=> (Math.random()-.5)*3;
      const net=(x1,y1,x2,y2)=>{g.beginPath();g.moveTo(x1+lac(),y1);for(let t=.1;t<=1.001;t+=.1)g.lineTo(x1+(x2-x1)*t+lac(),y1+(y2-y1)*t+lac());g.stroke()};
      const m=g.lineWidth*.6;if(vien.includes('t'))net(m,0,m,c.height);if(vien.includes('p'))net(c.width-m,0,c.width-m,c.height);if(vien.includes('d'))net(0,c.height-m,c.width,c.height-m);g.globalAlpha=1}
    g.strokeStyle='rgba(120,110,90,.35)';g.lineWidth=2;g.strokeRect(1,1,c.width-2,c.height-2);return tc?apChatLieu(c,'carton-nhe'):c}
  /* hộp bậc: mặt trước song song tường (cách nếp Z, từ tầng yb lên Y), mặt trên song song đế (cao Y, từ zb tới Z) */
  const coThanh=()=>st.dang==='bac'||st.dang==='tangnoi';
  function dsHop(){if(st.dang==='tangnoi'){const k=TANG[st.kieuTang]||TANG.thac;return k.hop.map(([x,w,yb,Y,zb,Z])=>({x,w,yb,Y,zb,Z}))}
    return (THANH[st.soThanh]||THANH[3]).map(([x,w,a])=>({x,w,yb:0,Y:a,zb:0,Z:a}))}
  const ky=(c,y)=>c.height*(1-y/TUONG_CAO),kx=(c,x)=>(x+5.3)/10.6*c.width;
  /* thanh hòa nền: mặt trước lấy đúng phần tranh tường phía sau (nhìn chính diện thấy liền mạch như bài của học sinh), mặt trên lấy dải màu sát mép trên */
  function mauHop(b,pS,mS,tc){const k=170,cv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(32,Math.round(w*k));c.height=Math.max(32,Math.round(h*k));return c};
    const fh=b.Y-b.yb,td=b.Z-b.zb;if(!st.thanhNen)return{f:giayThanh(b.w,fh,tc,'tpd'),t:giayThanh(b.w,td,tc,'')};
    const f=cv(b.w,fh),g=f.getContext('2d'),sx=kx(pS,b.x-b.w/2),sw=b.w/10.6*pS.width,sy=ky(pS,b.Y),sh=ky(pS,b.yb)-sy;g.drawImage(pS,sx,sy,sw,sh,0,0,f.width,f.height);
    const sb=g.createLinearGradient(0,0,0,f.height);sb.addColorStop(0,'rgba(255,255,255,.14)');sb.addColorStop(.5,'rgba(0,0,0,0)');sb.addColorStop(1,'rgba(40,30,20,.26)');g.fillStyle=sb;g.fillRect(0,0,f.width,f.height);
    g.fillStyle='rgba(255,252,240,.55)';g.fillRect(0,0,f.width,5);g.strokeStyle='rgba(55,40,25,.6)';g.lineWidth=5;g.strokeRect(2.5,2.5,f.width-5,f.height-5);
    const t=cv(b.w,td),h=t.getContext('2d'),dai=Math.max(4,sh*.18);h.drawImage(pS,sx,sy,sw,dai,0,0,t.width,t.height);h.filter='blur(6px)';h.drawImage(t,0,0);h.filter='none';
    h.fillStyle='rgba(255,250,240,.22)';h.fillRect(0,0,t.width,t.height);
    for(const u of thanh)if(u!==b&&Math.abs(u.yb-b.Y)<.01){const x1=Math.max(u.x-u.w/2,b.x-b.w/2),x2=Math.min(u.x+u.w/2,b.x+b.w/2);if(x2<=x1)continue;
      h.fillStyle='#3a342c';h.fillRect((x1-(b.x-b.w/2))/b.w*t.width,(u.zb-b.zb)/td*t.height,(x2-x1)/b.w*t.width,(u.Z-u.zb)/td*t.height)}
    h.strokeStyle='rgba(60,45,30,.3)';h.lineWidth=3;h.strokeRect(1.5,1.5,t.width-3,t.height-3);
    return{f:tc?apChatLieu(f,'carton-nhe'):f,t:tc?apChatLieu(t,'carton-nhe'):t}}
  /* khoét lỗ (chỗ giấy đã gấp ra thành bậc) trên tường và mặt đế */
  function khoetTuong(src){const c=document.createElement('canvas');c.width=src.width;c.height=src.height;const g=c.getContext('2d');g.drawImage(src,0,0);
    for(const t of thanh){const x=kx(c,t.x-t.w/2),w=t.w/10.6*c.width,y=ky(c,t.Y),h=ky(c,t.yb)-y;const gr=g.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,'#5d554a');gr.addColorStop(1,'#2e2a25');g.fillStyle=gr;g.fillRect(x,y,w,h);g.strokeStyle='rgba(255,255,255,.3)';g.lineWidth=2;g.strokeRect(x,y,w,h)}return c}
  function khoetDe(src,W,D,z0){const c=document.createElement('canvas');c.width=src.width;c.height=src.height;const g=c.getContext('2d');g.drawImage(src,0,0);const sx=c.width/W,sz=c.height/D;
    for(const t of thanh){if(t.yb>.001)continue;const x=(t.x-t.w/2+W/2)*sx,w=t.w*sx,y=(NEP+t.zb-z0)*sz,h=(t.Z-t.zb)*sz;g.fillStyle='#3a342c';g.fillRect(x,Math.max(0,y),w,h+Math.min(0,y))}return c}
  function dungThanh(tc,pS,mS){thanh=dsHop();
    for(const t of thanh){const m=mauHop(t,pS,mS,tc);t.anh=m;const fh=t.Y-t.yb,td=t.Z-t.zb;
      const fg=new THREE.PlaneGeometry(t.w,fh);fg.translate(0,t.yb+fh/2,0);t.mat=new THREE.Group();const f=new THREE.Mesh(fg,new THREE.MeshStandardMaterial({map:tex(m.f),roughness:.95,side:THREE.DoubleSide}));f.castShadow=f.receiveShadow=true;t.mat.add(f);t.mat.position.set(t.x,0,NEP+t.Z);
      const tg=new THREE.PlaneGeometry(t.w,td);tg.rotateX(-Math.PI/2);tg.translate(0,0,t.zb+td/2);t.tren=new THREE.Group();const p=new THREE.Mesh(tg,new THREE.MeshStandardMaterial({map:tex(m.t),roughness:.95,side:THREE.DoubleSide}));p.castShadow=p.receiveShadow=true;t.tren.add(p);
      khung.add(t.mat,t.tren)}}
  function ganThanh(v){v.userData.thanh=null;if(!coThanh())return;const id=v.userData.id,h=timHinh(id);if(TREO[id])return;
    const ung=thanh.filter(t=>Math.abs(v.position.x-t.x)<=t.w/2+.15);if(!ung.length)return;const r=v.position.z-NEP;
    if(laDoNho(id,h)){const t=ung.filter(t=>r>=t.zb-.15&&r<=t.Z+.35).sort((a,b)=>b.Y-a.Y)[0];if(t){v.userData.thanh={t,cho:'tren',zr:THREE.MathUtils.clamp(r,t.zb+.12,t.Z-.12)};return}}
    const ds=[...ung].sort((a,b)=>b.Z-a.Z);if(r>ds[0].Z+1)return;const t=ds.find(t=>r>=t.Z-.25)||ds[ds.length-1];v.userData.thanh={t,cho:'truoc'}}
  function xepLenThanh(){if(!coThanh()||!thanh.length)return 0;let n=0;const ung=vat.filter(v=>!v.userData.an&&laNguoi(v.userData.id,timHinh(v.userData.id))).sort((a,b)=>a.position.x-b.position.x),dung=new Set();
    const ts=[...thanh].sort((a,b)=>b.Y-a.Y);for(const t of ts){let tot=null,bd=1e9;for(const v of ung){if(dung.has(v))continue;const d=Math.abs(v.position.x-t.x);if(d<bd){bd=d;tot=v}}if(!tot)break;dung.add(tot);tot.position.x=t.x+(Math.random()-.5)*t.w*.25;tot.position.z=NEP+t.Z+.03;n++}
    const day=thanh.filter(t=>t.yb<.01).sort((a,b)=>a.Y-b.Y)[0],nho=vat.find(v=>!v.userData.an&&laDoNho(v.userData.id,timHinh(v.userData.id)));if(day&&nho){nho.position.x=day.x+day.w*.3;nho.position.z=NEP+(day.zb+day.Z)/2;n++}
    vat.forEach(ganThanh);apMo();return n}
  async function dungKhung(){if(st.dang==='nen')return dungNen();boNen();khung.clear();phongMesh=null;canhSau=null;const tc=st.vl&&st.vl!=='goc',pT=tex(tc?apChatLieu(await vePhong(st.phong),'carton-nhe'):await vePhong(st.phong)),mT=tex(tc?apChatLieu(veMat(st.mat),'carton-nhe'):veMat(st.mat));const d=st.dang;thanh=[];
    const matDe=new THREE.Mesh(new THREE.PlaneGeometry(10,6),new THREE.MeshStandardMaterial({map:mT,roughness:1}));matDe.rotation.x=-Math.PI/2;matDe.position.y=.006;matDe.receiveShadow=true;
    if(d!=='popup'&&d!=='bac'){const de=new THREE.Mesh(new THREE.BoxGeometry(10.6,.25,6.6),new THREE.MeshStandardMaterial({color:tc?'#b88a55':'#8a5a33',roughness:tc?.95:.7}));de.position.y=-.125;de.castShadow=de.receiveShadow=true;khung.add(de)}
    if(d==='dung'){pT.wrapS=THREE.RepeatWrapping;pT.repeat.x=-1;const geo=new THREE.CylinderGeometry(7.4,7.4,4.6,64,1,true,-Math.PI*.27,Math.PI*.54);phongMesh=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:pT,side:THREE.BackSide}));phongMesh.position.set(0,2.3,4);phongMesh.rotation.y=Math.PI;khung.add(phongMesh);khung.add(matDe)}
    else if(d==='hop'){phongMesh=new THREE.Mesh(new THREE.PlaneGeometry(10.6,4.6),new THREE.MeshBasicMaterial({map:pT}));phongMesh.position.set(0,2.3,-3.3);khung.add(phongMesh);
      [-1,1].forEach(s=>{const v=new THREE.Mesh(new THREE.PlaneGeometry(6.6,4.6),giay('#f1e8d6'));v.position.set(s*5.3,2.3,0);v.rotation.y=Math.PI/2;v.receiveShadow=true;khung.add(v);const n=new THREE.Mesh(new THREE.BoxGeometry(.08,.08,6.6),giay('#cbb894'));n.position.set(s*5.3,4.6,0);khung.add(n)});
      const n=new THREE.Mesh(new THREE.BoxGeometry(10.6,.08,.08),giay('#cbb894'));n.position.set(0,4.6,-3.3);khung.add(n);const lo=new THREE.Mesh(new THREE.BoxGeometry(10.6,.35,.08),giay('#e3d4b8'));lo.position.set(0,.17,3.3);lo.castShadow=true;khung.add(lo);khung.add(matDe)}
    else if(d==='popup'){const the=new THREE.Mesh(new THREE.BoxGeometry(10.6,.04,6.6),giay('#fbf7ee'));the.position.y=-.02;the.receiveShadow=true;khung.add(the);matDe.geometry=new THREE.PlaneGeometry(10.2,6.2);khung.add(matDe);
      canhSau=new THREE.Group();canhSau.position.set(0,0,-3.3);const truoc=new THREE.Mesh(new THREE.PlaneGeometry(10.6,4.6),new THREE.MeshBasicMaterial({map:pT}));truoc.position.y=2.3;truoc.position.z=.01;const sau=new THREE.Mesh(new THREE.PlaneGeometry(10.6,4.6),giay('#fbf7ee'));sau.position.y=2.3;sau.rotation.y=Math.PI;canhSau.add(truoc,sau);khung.add(canhSau);phongMesh=truoc;
      const nep=new THREE.Mesh(new THREE.BoxGeometry(10.6,.02,.02),giay('#bfae8f'));nep.position.set(0,.01,-3.3);khung.add(nep)}
    else if(d==='bac'||d==='tangnoi'){const pS0=tc?apChatLieu(await vePhong(st.phong),'carton-nhe'):await vePhong(st.phong),mS0=tc?apChatLieu(veMat(st.mat),'carton-nhe'):veMat(st.mat);dungThanh(tc,pS0,mS0);const the=new THREE.Mesh(new THREE.BoxGeometry(10.6,.04,6.6),giay('#f6f4ee'));the.position.y=-.02;the.receiveShadow=true;khung.add(the);
      const mDe=mS0;matDe.geometry=new THREE.PlaneGeometry(10.6,6.6);matDe.material.map=tex(khoetDe(mDe,10.6,6.6,-3.3));khung.add(matDe);
      const pS=pS0;
      canhSau=new THREE.Group();canhSau.position.set(0,0,NEP);const truoc=new THREE.Mesh(new THREE.PlaneGeometry(10.6,TUONG_CAO),new THREE.MeshStandardMaterial({map:tex(khoetTuong(pS)),roughness:.95}));truoc.position.y=TUONG_CAO/2;truoc.position.z=.01;truoc.receiveShadow=true;
      const sau=new THREE.Mesh(new THREE.PlaneGeometry(10.6,TUONG_CAO),giay('#f6f4ee'));sau.position.y=TUONG_CAO/2;sau.rotation.y=Math.PI;canhSau.add(truoc,sau);khung.add(canhSau);phongMesh=truoc;
      const nep=new THREE.Mesh(new THREE.BoxGeometry(10.6,.02,.02),giay('#bfae8f'));nep.position.set(0,.01,NEP);khung.add(nep)}
    else if(d==='tang'){phongMesh=new THREE.Mesh(new THREE.PlaneGeometry(10.6,4.6),new THREE.MeshBasicMaterial({map:pT}));phongMesh.position.set(0,2.3,-3.2);khung.add(phongMesh);khung.add(matDe);
      [[-1.6,'#fff3e0'],[0,'#e8f5e9'],[1.6,'#e3f2fd'],[3.2,'#fce4ec']].forEach(([z,m],i)=>{const s=new THREE.Shape();s.moveTo(-5.3,0);s.lineTo(5.3,0);s.lineTo(5.3,4.6);s.lineTo(-5.3,4.6);s.lineTo(-5.3,0);const r=i===3?.75:.45,top=i===3?3.7:4.1;
        const h=new THREE.Path();h.moveTo(-5.3+r,0);h.lineTo(5.3-r,0);h.lineTo(5.3-r,top-1);h.quadraticCurveTo(5.3-r,top,4.3-r,top);h.lineTo(-4.3+r,top);h.quadraticCurveTo(-5.3+r,top,-5.3+r,top-1);h.lineTo(-5.3+r,0);s.holes.push(h);
        const f=new THREE.Mesh(new THREE.ShapeGeometry(s),giay(m));f.position.z=z;f.castShadow=f.receiveShadow=true;khung.add(f)});
      [-1,1].forEach(sx=>{const p=[];for(let i=0;i<=12;i++){const z=-3.2+i*(6.4/12),x=sx*(5.3+(i%2?.18:0));p.push([x,z])}const pos=[];for(let i=0;i<12;i++){const[a,b]=[p[i],p[i+1]];pos.push(a[0],0,a[1],b[0],0,b[1],b[0],4.6,b[1],a[0],0,a[1],b[0],4.6,b[1],a[0],4.6,a[1])}
        const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();const m=new THREE.Mesh(g,giay('#efe3cf'));khung.add(m)})}
    hienNut(d);vat.forEach(ganThanh);vat.forEach(datBong);apMo()}
  function hienNut(d){$('#sbMoWrap').classList.toggle('hide',!laThiep(d));$$('.sbBac').forEach(e=>e.classList.toggle('hide',d!=='bac'));$$('.sbTangNoi').forEach(e=>e.classList.toggle('hide',d!=='tangnoi'));$$('.sbThiep').forEach(e=>e.classList.toggle('hide',!(d==='bac'||d==='tangnoi')));$('#sbThanhMau').textContent=st.thanhNen?'Thanh: hòa nền':'Thanh: giấy trắng';$('#sbThanhMau').classList.toggle('on',st.thanhNen);$$('.sbNen').forEach(e=>e.classList.toggle('hide',d!=='nen'));$('#sbMat').disabled=d==='nen';$('#sbMat').title=d==='nen'?'Nền gấp lấy mặt sàn từ chính tranh nền':''}

  /* ================= NỀN GẤP MỘT TRANH ================= */
  const gapNho=new Map(),PX_NEN=220,KHOA_TRANH='tk23-saban-tranh-';let lanNen=0,vachNen=null;
  const gapMau=id=>macDinh(id,!!PHONG[id]?.url),gapCua=id=>gapNho.get(id)||gapMau(id);
  function boNen(){lanNen++;if(to){to.huy();to=null}}
  async function dungNen(){boNen();const lan=lanNen,tc=st.vl&&st.vl!=='goc';let a=await tranhGap(st.phong);if(tc)a=apChatLieu(a,'carton-nhe');if(lan!==lanNen||st.dang!=='nen')return;
    khung.clear();thanh=[];phongMesh=null;to=taoTo(a);
    const the=new THREE.Mesh(new THREE.BoxGeometry(NEN_RONG,.04,NEN_SAU),giay('#f6f4ee'));the.position.y=-.02;khung.add(the,to.san);
    canhSau=new THREE.Group();canhSau.position.set(0,0,NEP);const sau=new THREE.Mesh(new THREE.PlaneGeometry(NEN_RONG,NEN_CAO),giay('#f6f4ee'));sau.position.set(0,NEN_CAO/2,-.01);sau.rotation.y=Math.PI;canhSau.add(to.tuong,sau);khung.add(canhSau);
    vachNen=new THREE.Mesh(new THREE.BoxGeometry(NEN_RONG,.035,.035),new THREE.MeshBasicMaterial({color:'#e2412b'}));vachNen.position.set(0,.03,NEP+.03);vachNen.visible=false;khung.add(vachNen);
    apGap();hienNut('nen');vat.forEach(ganThanh);vat.forEach(datBong);apMo()}
  /* bóng đổ của tấm giấy xuống sàn: chỉ bật ở dạng nền gấp, các dạng khác giữ như cũ */
  function datBong(v){const bat=st.dang==='nen',u=v.userData,[a]=u.hinhGoc||u.dung.children;a.material.shadowSide=bat?THREE.DoubleSide:null;if(u.hinhDi){u.hinhDi[0].material.shadowSide=bat?THREE.DoubleSide:null;u.hinhDi[0].castShadow=bat}}
  function apGap(){if(!to)return;const g=gapCua(st.phong);to.capNhat(g);$('#sbGapZ').value=g.z;$('#sbGapS').value=g.s;veGap(g)}
  function doiGap(o,xong){if(!to)return;gapNho.set(st.phong,sach({...gapCua(st.phong),...o},gapMau(st.phong)));apGap();if(xong)ghi()}
  /* ô xem tranh phẳng: phần mờ hai bên là phần tranh không dùng tới */
  function veGap(g){const c=$('#sbGapVe'),h=Math.round(c.width/to.ar);if(c.height!==h)c.height=h;const x=c.getContext('2d'),W=c.width,Z=phongTranh(g,to.ar),q=1-g.s*.75;x.drawImage(to.anh,0,0,W,h);
    const nua=W/Z/2,duoi=Math.min(W/2,nua/q),yT=h*(g.f-NEN_CAO*to.ar/(NEN_RONG*Z)),yF=h*g.f,yD=h*g.d;x.fillStyle='rgba(20,22,35,.55)';x.beginPath();x.rect(0,0,W,h);x.moveTo(W/2-nua,yT);x.lineTo(W/2-nua,yF);x.lineTo(W/2-duoi,yD);x.lineTo(W/2+duoi,yD);x.lineTo(W/2+nua,yF);x.lineTo(W/2+nua,yT);x.closePath();x.fill('evenodd');
    x.font="700 24px 'Be Vietnam Pro',sans-serif";x.textAlign='center';x.lineWidth=5;x.strokeStyle='rgba(20,22,35,.75)';x.fillStyle='#fff';for(const[t,y]of[['Hậu cảnh dựng đứng',yF-28],['Mặt sàn nằm ra trước',Math.min(h-10,yF+42)]]){x.strokeText(t,W/2,y);x.fillText(t,W/2,y)}
    const v=$('#sbGapVach');v.style.top=g.f*100+'%';v.setAttribute('aria-valuenow',Math.round(g.f*100))}
  { /* kéo vạch trên tranh phẳng */const o=$('#sbGapTranh');let k=null;
    o.addEventListener('pointerdown',e=>{if(!to||k)return;const r=o.getBoundingClientRect(),g=gapCua(st.phong),y=(e.clientY-r.top)/r.height;k={id:e.pointerId,lech:Math.abs(y-g.f)*r.height<26?g.f-y:0};o.setPointerCapture(e.pointerId);if(vachNen)vachNen.visible=true;doiGap({f:y+k.lech});e.preventDefault()});
    o.addEventListener('pointermove',e=>{if(!k||k.id!==e.pointerId)return;const r=o.getBoundingClientRect();doiGap({f:(e.clientY-r.top)/r.height+k.lech})});
    const xong=e=>{if(!k||k.id!==e.pointerId)return;k=null;if(vachNen)vachNen.visible=false;ghi()};o.addEventListener('pointerup',xong);o.addEventListener('pointercancel',xong);
    $('#sbGapVach').addEventListener('keydown',e=>{const d={ArrowUp:-.005,ArrowDown:.005,PageUp:-.03,PageDown:.03}[e.key];if(!d)return;e.preventDefault();doiGap({f:gapCua(st.phong).f+d},true)})}
  { /* núm đỏ trên sa bàn: kéo cả tranh trượt qua nếp gấp */const n=$('#sbTayGap');let k=null;
    n.addEventListener('pointerdown',e=>{if(!to||k)return;e.preventDefault();e.stopPropagation();const g=gapCua(st.phong),d=cam.position.distanceTo(new THREE.Vector3(0,0,NEP));k={id:e.pointerId,y:e.clientY,f:g.f,dv:2*d*Math.tan(cam.fov*Math.PI/360)/stage.clientHeight};n.setPointerCapture(e.pointerId);vachNen.visible=true});
    n.addEventListener('pointermove',e=>{if(!k||k.id!==e.pointerId||!to)return;const Z=phongTranh(gapCua(st.phong),to.ar);doiGap({f:k.f+(k.y-e.clientY)*k.dv*to.ar/(NEN_RONG*Z)})});
    const xong=e=>{if(!k||k.id!==e.pointerId)return;k=null;if(vachNen)vachNen.visible=false;ghi()};n.addEventListener('pointerup',xong);n.addEventListener('pointercancel',xong);
    n.addEventListener('keydown',e=>{const d={ArrowUp:.005,ArrowDown:-.005}[e.key];if(!d)return;e.preventDefault();doiGap({f:gapCua(st.phong).f+d},true)})}
  /* đặt núm đỏ đúng cao độ nếp gấp, sát mép phải khung nhìn */
  const vA=new THREE.Vector3(),vB=new THREE.Vector3();
  function datTay(){if(st.dang!=='nen'||!to)return;const n=$('#sbTayGap'),W=stage.clientWidth,H=stage.clientHeight;vA.set(-5.3,0,NEP).project(cam);vB.set(5.3,0,NEP).project(cam);let an=rieng||st.mo<.6||cam.position.z<NEP+.5||vA.z>1||vB.z>1,y=0;
    if(!an){const x=1-72/W,t=Math.abs(vB.x-vA.x)<.05?1:kep((x-vA.x)/(vB.x-vA.x),0,1);y=(1-(vA.y+(vB.y-vA.y)*t))/2*H;an=y<20||y>H-20}n.classList.toggle('khuat',!!an);if(!an)n.style.top=y.toFixed(1)+'px'}
  $('#sbGapZ').oninput=e=>doiGap({z:+e.target.value});$('#sbGapS').oninput=e=>doiGap({s:+e.target.value});$('#sbGapZ').onchange=$('#sbGapS').onchange=()=>ghi();
  $('#sbGapLai').onclick=()=>{gapNho.delete(st.phong);apGap();ghi()};
  /* tranh của thầy làm nền: giữ trên máy này, lưu cùng sa bàn khi bấm Lưu */
  const maTranh=()=>'tranh-'+(st.cd?.id||'rieng');
  function ganTranhNhap(id,url){PHONG[id]={ten:'Tranh của thầy',url,nhap:1};boPhong(id);vePhongSel()}
  function napTranhNhap(id){if(!id?.startsWith('tranh-')||PHONG[id])return;let u=null;try{u=localStorage.getItem(KHOA_TRANH+id)}catch(e){}if(u?.startsWith('data:image/'))ganTranhNhap(id,u);else toast('Không còn tranh của thầy trên máy này, em dùng tạm phông Đồng quê.')}
  function luuTranhNhap(id){if(!PHONG[id]?.nhap)return;try{localStorage.setItem(KHOA_TRANH+id,PHONG[id].url)}catch(e){setTimeout(()=>toast('Đã lưu sa bàn, nhưng máy hết chỗ nên chưa lưu được tranh nền.'),50)}}
  $('#sbGapChon').onclick=()=>$('#sbGapTep').click();
  $('#sbGapTep').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const im=await docAnh(f),k=Math.min(1,1800/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);
      const id=maTranh();gapNho.delete(id);ganTranhNhap(id,c.toDataURL('image/jpeg',.85));st.phong=id;$('#sbPhong').value=id;await dungKhung();ghi();toast('Đã lấy tranh của thầy làm nền. Kéo vạch đỏ tới chỗ muốn gấp.')}catch(err){toast('Không đọc được ảnh này.')}};
  /* in cả tờ trên một trang A4 dọc 300 dpi; bộ hình A4 ở dạng này in cùng tỉ lệ */
  $('#sbGapIn').onclick=async()=>{if(!to)return;const W=2480,H=3508,px=PX_NEN,t=traiPhang(to,px),c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),x=Math.round((W-t.width)/2),y=250,yG=y+NEN_CAO*px;g.fillStyle='#fff';g.fillRect(0,0,W,H);g.drawImage(t,x,y);
    g.strokeStyle='#e0262b';g.lineWidth=5;g.strokeRect(x,y,t.width,t.height);g.strokeStyle='#555';g.lineWidth=6;g.setLineDash([34,22]);for(const[a,b]of[[30,x-8],[x+t.width+8,W-30]]){g.beginPath();g.moveTo(a,yG);g.lineTo(b,yG);g.stroke()}g.setLineDash([10,16]);g.lineWidth=3;g.strokeStyle='rgba(255,255,255,.8)';g.beginPath();g.moveTo(x,yG);g.lineTo(x+t.width,yG);g.stroke();g.setLineDash([]);
    g.fillStyle='#1b1d2a';g.font="700 58px 'Be Vietnam Pro',sans-serif";g.fillText('Nền gấp một tranh'+(st.cd?' · '+st.cd.ten+(st.cd.lop?' · Lớp '+st.cd.lop:''):''),x,130);g.font="500 38px 'Be Vietnam Pro',sans-serif";g.fillStyle='#5d6072';g.fillText('In A4 dọc, khổ thật 100%',x,195);
    g.fillStyle='#444';['1. Cắt theo khung đỏ.','2. Gấp ngang theo nét đứt: phần trên dựng lên làm hậu cảnh, phần dưới nằm ra làm mặt sàn.','3. Dán một dải bìa sau lưng hậu cảnh cho đứng vững.','4. Bấm "In bộ hình A4" khi đang ở dạng này để có nhân vật đúng cỡ tờ nền.'].forEach((l,i)=>g.fillText(l,x,y+t.height+75+i*56));
    g.textAlign='right';g.fillText('© TK23KID – TingKim',W-x,H-60);await luuAnh(c,'nen-gap-mot-tranh.png')};

  function apMo(){const gap=laThiep(st.dang),mo=gap?st.mo:1,t=(1-mo)*Math.PI/2*.97;if(canhSau)canhSau.rotation.x=t;
    for(const b of thanh){b.mat.rotation.x=t;b.tren.position.set(b.x,b.Y*Math.cos(t),NEP+b.Y*Math.sin(t))}
    vat.forEach(v=>{const g=v.userData.thanh,c=v.userData.dung.userData.chan;if(c)c.visible=!g;
      if(g&&g.cho==='truoc'){v.position.y=g.t.yb*Math.cos(t)+.003;v.position.z=NEP+g.t.yb*Math.sin(t)+g.t.Z+.03;if(!hoat)v.userData.dung.rotation.x=t}
      else if(g&&g.cho==='tren'){v.position.y=g.t.Y*Math.cos(t)+.005;v.position.z=NEP+g.t.Y*Math.sin(t)+g.zr;if(!hoat)v.userData.dung.rotation.x=0}
      else{if(!v.userData.day)v.position.y=0;if(!hoat)v.userData.dung.rotation.x=gap?(1-mo)*Math.PI/2*.95:0}})}

  /* ================= TẤM GIẤY ================= */
  const vat=[];let chon=null;
  function mask(src){const c=document.createElement('canvas');c.width=src.width;c.height=src.height;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation='destination-out';g.drawImage(src,0,0);
    const d=document.createElement('canvas');d.width=c.width;d.height=c.height;const h=d.getContext('2d');h.fillStyle='#fff';h.fillRect(0,0,d.width,d.height);h.drawImage(c,0,0);return d}
  function tamGiay(src,cao,treo,vl){const w=cao*src.width/src.height;const t=tex(src);const geo=new THREE.PlaneGeometry(w,cao);geo.translate(0,cao/2,0);
    const truoc=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:t,alphaTest:.5,roughness:.85}));truoc.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:t,alphaTest:.5});truoc.castShadow=true;truoc.receiveShadow=true;truoc.userData.cham=1;
    const sau=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:vl==='carton'?'#b68a55':vl==='bao'?'#ddd8c8':vl==='nhua'?'#cfe6f3':'#f3eee3',alphaMap:new THREE.CanvasTexture(mask(src)),alphaTest:.5,roughness:.95,side:THREE.BackSide}));
    const dung=new THREE.Group();dung.add(truoc,sau);
    if(!treo){const chan=new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w*.5,.9),.28),new THREE.MeshStandardMaterial({color:'#ece4d2',roughness:1,side:THREE.DoubleSide}));chan.rotation.x=-Math.PI/2+.06;chan.position.set(0,.01,-.15);chan.receiveShadow=true;dung.add(chan);dung.userData.chan=chan}
    const gr=new THREE.Group();gr.add(dung);let day=null;if(treo){day=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,3),new THREE.MeshBasicMaterial({color:'#777'}));day.position.y=cao+1.5;gr.add(day)}
    gr.userData={dung,w,cao,src,day};return gr}
  /* nhân vật biết đi: chỉ dựng khung xương khi hình cần đi; hình gốc giữ nguyên để in, tải và khi đứng yên */
  const SINH_VAT=new Set(['nguoi-non-la','be-gai','be-trai','con-co']);
  const diBo=u=>u.dong==='di'&&u.sinhVat&&!u.thanh;
  function ganXuong(v){const u=v.userData;if(!u.sinhVat||u.xuong!==undefined)return;u.buoc=taoBuoc();const h=timHinh(u.id),a=h&&DS.find(a=>a.id===(h.ai?h.id.slice(3):h.thayAI));
    let R=null;try{R=dungXuong({ma:a?a.assetId.slice(0,8):'',raw:u.raw,vien:u.vien,vl:u.vl,w:u.w,cao:u.cao,tuTim:u.id!=='ban-nhay-day'&&h?.loai!=='con-vat'&&u.id!=='con-co'})}catch(e){console.warn('Không dựng được khung xương',u.id,e)}u.xuong=R;if(!R||R.dungYen)return;
    const g=tamGiay(R.tam,1,1,u.vl),[truoc,sau]=g.userData.dung.children;truoc.geometry.dispose();for(const m of [truoc.material,sau.material,truoc.customDepthMaterial])m.alphaTest=.85;truoc.geometry=sau.geometry=R.geo;truoc.castShadow=false;truoc.frustumCulled=sau.frustumCulled=false;u.hinhGoc=u.dung.children.slice(0,2);u.hinhDi=[truoc,sau];u.dung.add(truoc,sau)}
  /* nhân vật đang làm việc: chia tấm giấy thành lưới rồi uốn (thân gập ở hông, tay chuyển động, chân đứng yên) */
  function uonVat(v,p){const u=v.userData;if(!p&&!u.luoi)return;const [truoc,sau]=u.hinhGoc||u.dung.children;
    if(!u.luoi){const geo=new THREE.PlaneGeometry(u.w,u.cao,12,18);geo.translate(0,u.cao/2,0);u.luoi={geo,cu:truoc.geometry,goc:Float32Array.from(geo.attributes.position.array),nghi:false};truoc.geometry=sau.geometry=geo;truoc.frustumCulled=sau.frustumCulled=false}
    const L=u.luoi;if(!p&&L.nghi)return;uonLuoi(L.goc,L.geo.attributes.position.array,u.w,u.cao,p);L.geo.attributes.position.needsUpdate=true;L.nghi=!p}
  /* ghi chỗ đang đứng của nhân vật thành chỗ của tấm giấy (khi kéo, khi cho đứng lại) */
  function neo(v){const d=v.userData.dung,x=d.position.x;if(!x||!v.userData.buoc)return;const p=new THREE.Vector3(x,0,0).applyEuler(v.rotation).multiplyScalar(1);v.position.x+=p.x*v.scale.x;v.position.z+=p.z*v.scale.x;v.position.x=THREE.MathUtils.clamp(v.position.x,-4.9,4.9);v.position.z=THREE.MathUtils.clamp(v.position.z,-3,3);d.position.x=0}
  function doiDong(v,k){const u=v.userData;if(k===u.dong)return;if(u.dong==='di')neo(v);u.dong=k;if(k==='di')ganXuong(v);datBong(v)}
  const anhNhap=new Map();let demAnh=0;
  async function themVat(o){const tr=o.id.startsWith('anh')?0:(TREO[o.id]||0);let src,ten,cao,raw=null;const h0=timHinh(o.id);
    if(o.id.startsWith('anh')){const a=anhNhap.get(o.id);if(!a)return null;src=raw=a.src;ten=a.ten;cao=1.5}else{const h=timHinh(o.id);if(!h)return null;raw=await anhHinh(o.id,1.4);src=vienTrang(raw,12);ten=h.ten;cao=(CAO[o.id]||h.cao||1)*HS}
    const vl=o.vl||'goc',dong=o.dong??(o.id==='vit'&&st.mat!=='song'?'di':goiYDong(o.id,h0));src=apChatLieu(src,vl);
    const v=tamGiay(src,cao,tr,vl);v.position.set(o.x,tr,o.z);const k=o.k||1;v.scale.set((o.lat?-1:1)*k,k,k);v.rotation.y=(o.r||0)*Math.PI/180;v.visible=!o.an;Object.assign(v.userData,{id:o.id,ten,an:!!o.an,vl,dong,pha:Math.random(),raw,vien:o.id.startsWith('anh')?0:12,sinhVat:o.id.startsWith('anh')||h0.loai==='nguoi'||h0.loai==='con-vat'||SINH_VAT.has(o.id)});if(dong==='di')ganXuong(v);datBong(v);scene.add(v);vat.push(v);return v}
  const trangThai=()=>({cd:st.cd?.id,dang:st.dang,soThanh:st.soThanh,kieuTang:st.kieuTang,thanhNen:st.thanhNen,phong:st.phong,mat:st.mat,mo:st.mo,vl:st.vl,gap:{phong:st.phong,...gapCua(st.phong)},vat:vat.map(v=>({id:v.userData.id,x:+v.position.x.toFixed(2),z:+v.position.z.toFixed(2),k:+Math.abs(v.scale.y).toFixed(2),r:Math.round(v.rotation.y*180/Math.PI),lat:v.scale.x<0,an:v.userData.an,vl:v.userData.vl,dong:v.userData.dong}))});
  async function apTrangThai(s,dungDan,goc){vat.splice(0).forEach(v=>scene.remove(v));boChon();Object.assign(st,{dang:s.dang||'bac',soThanh:s.soThanh||st.soThanh||3,kieuTang:s.kieuTang||st.kieuTang||'thac',thanhNen:s.thanhNen??st.thanhNen,phong:s.phong,mat:s.mat,mo:s.mo??1,vl:s.vl||'goc'});napTranhNhap(s.phong);if(s.gap&&s.gap.phong)gapNho.set(s.gap.phong,sach(s.gap,gapMau(s.gap.phong)));$('#sbDang').value=st.dang;$('#sbSoThanh').value=st.soThanh;$('#sbKieuTang').value=st.kieuTang;$('#sbPhong').value=st.phong;$('#sbMat').value=st.mat;$('#sbMo').value=st.mo;
    await dungKhung();for(const o of s.vat)await themVat(o);vat.forEach(ganThanh);if(s.xep)xepLenThanh();veLop();if(dungDan)dungLen();else apMo();if(goc)datGoc(st.dang==='tang'?'chinh-dien':st.dang==='bac'||st.dang==='nen'?st.dang:coThanh()?'bac':'mac-dinh',true)}
  /* hoàn tác */
  const lich=[];const ghi=()=>{lich.push(JSON.stringify(trangThai()));if(lich.length>40)lich.shift()};
  $('#sbHoanTac').onclick=async()=>{if(lich.length<2){toast('Chưa có bước nào để hoàn tác.');return}lich.pop();await apTrangThai(JSON.parse(lich[lich.length-1]))};

  /* dựng dần & tách lớp */
  let hoat=null,tach=false;
  function dungLen(){const ds=[...vat].sort((a,b)=>a.position.z-b.position.z);ds.forEach(v=>v.userData.dung.rotation.x=-Math.PI/2);hoat={ds,t:0}}
  const hangLop=v=>v.position.z<-1?-1:v.position.z>1?1:0;
  $('#sbTach').onclick=()=>{tach=!tach;$('#sbTach').classList.toggle('on',tach);$('#sbTach').textContent=tach?'Ghép các lớp':'Tách các lớp';if(tach)toast('Hậu cảnh lùi ra sau, tiền cảnh tiến lên trước để các bé thấy rõ từng lớp.')};
  /* chọn & kéo */
  const vong=new THREE.Mesh(new THREE.RingGeometry(.42,.5,40),new THREE.MeshBasicMaterial({color:'#e2412b'}));vong.rotation.x=-Math.PI/2;vong.position.y=.02;vong.visible=false;scene.add(vong);
  function boChon(){chon=null;vong.visible=false;$('#sbSel').classList.add('hide');veLop()}
  function chonVat(v){chon=v;$('#sbSel').classList.remove('hide');$('#sbSelTen').textContent=v.userData.ten;$('#sbChat').value=v.userData.vl||'goc';$('#sbDongSel').value=v.userData.dong||'';nutDi();$('#sbCo').value=Math.abs(v.scale.y);$('#sbXoay').value=Math.round(((v.rotation.y*180/Math.PI)%360+360)%360);vong.visible=true;capVong();veLop()}
  function nutDi(){const b=$('#sbDi');b.classList.toggle('hide',!chon||!chon.userData.sinhVat);if(chon)b.textContent=chon.userData.dong==='di'?'■ Đứng lại':'▶ Cho đi'}
  function capVong(){if(!chon)return;const ox=chon.userData.buoc?chon.userData.dung.position.x*chon.scale.x:0;vong.position.x=chon.position.x+ox*Math.cos(chon.rotation.y);vong.position.z=chon.position.z-ox*Math.sin(chon.rotation.y)+(tach?hangLop(chon)*.9:0);const s=Math.max(.6,chon.userData.w*Math.abs(chon.scale.y)*.6);vong.scale.set(s,s,1)}
  const ray=new THREE.Raycaster(),p2=new THREE.Vector2(),mp=new THREE.Plane(new THREE.Vector3(0,1,0),0),hit=new THREE.Vector3(),lech=new THREE.Vector3();let keo=null,daKeo=false;
  const tia=e=>{const r=ren.domElement.getBoundingClientRect();p2.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(p2,cam)};
  ren.domElement.addEventListener('pointerdown',e=>{tia(e);const h=ray.intersectObjects(vat.filter(v=>v.visible),true).find(x=>x.object.userData.cham);if(!h)return;
    let o=h.object;while(o.parent&&!o.userData.id)o=o.parent;neo(o);chonVat(o);keo=o;daKeo=false;ctl.enabled=false;ctl.autoRotate=false;$('#sbQuay').classList.remove('on');ray.ray.intersectPlane(mp,hit);lech.set(o.position.x-hit.x,0,o.position.z-hit.z);ren.domElement.setPointerCapture(e.pointerId)});
  ren.domElement.addEventListener('pointermove',e=>{if(!keo)return;tia(e);if(ray.ray.intersectPlane(mp,hit)){daKeo=true;keo.position.x=THREE.MathUtils.clamp(hit.x+lech.x,-4.9,4.9);keo.position.z=THREE.MathUtils.clamp(hit.z+lech.z,-3,3);if(keo.userData.thanh){keo.userData.thanh=null;keo.position.y=0;apMo()}capVong()}});
  const tha=()=>{if(keo&&daKeo){if(coThanh()){ganThanh(keo);apMo();capVong()}ghi()}keo=null;ctl.enabled=true};ren.domElement.addEventListener('pointerup',tha);ren.domElement.addEventListener('pointercancel',tha);

  /* danh sách lớp */
  function veLop(){const box=$('#sbLop');box.textContent='';const ds=[...vat].sort((a,b)=>b.position.z-a.position.z);$('#sbSoLop').textContent=`${ds.length} lớp · trên cùng là lớp gần nhất`;
    ds.forEach(v=>{const r=document.createElement('div');r.className='nlRow'+(v===chon?' on':'');const t=document.createElement('button');t.className='nlTen';t.textContent=v.userData.ten;t.onclick=()=>{if(!v.visible)return;chonVat(v)};
      const a=document.createElement('button');a.className='nlAn';a.textContent=v.userData.an?'Hiện':'Ẩn';a.onclick=()=>{v.userData.an=!v.userData.an;v.visible=!v.userData.an;if(chon===v&&v.userData.an)boChon();ghi();veLop()};r.append(t,a);box.append(r)})}

  /* góc nhìn */
  const GOC={bac:[0,18,11],nen:[0,20,11.5],'chinh-dien':[0,8,11.5],'tu-tren':[0,84,12.5],'mac-dinh':[0,27,10.5]};
  function datCam(az,el,dist){const a=az*Math.PI/180,e=el*Math.PI/180;cam.position.set(ctl.target.x+Math.sin(a)*Math.cos(e)*dist,ctl.target.y+Math.sin(e)*dist,ctl.target.z+Math.cos(a)*Math.cos(e)*dist);cam.lookAt(ctl.target);ctl.update()}
  function datGoc(k,ngay){let[az,el,d]=GOC[k];if(k==='nen')d=Math.min(17.5,Math.max(d,d*1.25/cam.aspect));ctl.target.set(0,1,-.3);$('#sbXoayCanh').value=az;$('#sbGocCao').value=el;$('#sbZoom').value=d;datCam(az,el,d)}
  const tuThanh=()=>datCam(+$('#sbXoayCanh').value,+$('#sbGocCao').value,+$('#sbZoom').value);
  ['#sbXoayCanh','#sbGocCao','#sbZoom'].forEach(s=>$(s).addEventListener('input',tuThanh));
  ctl.addEventListener('change',()=>{const o=cam.position.clone().sub(ctl.target),d=o.length();$('#sbZoom').value=d.toFixed(1);$('#sbGocCao').value=Math.round(Math.asin(o.y/d)*180/Math.PI);$('#sbXoayCanh').value=Math.round(Math.atan2(o.x,o.z)*180/Math.PI)});
  $$('[data-goc]').forEach(b=>b.onclick=()=>datGoc(b.dataset.goc));

  /* mở chủ đề */
  async function moChuDe(cd,daLuu){st.cd=cd;hienKho(false);$('#sbTen').textContent=cd.ten;$('#sbNhan').textContent=`${nhanCD(cd)} · ${cd.bai}`;$('#sbHoi').textContent=cd.hoi;
    const s=daLuu||{dang:cd.dang||st.dang,soThanh:st.soThanh,xep:true,phong:cd.phong,mat:cd.mat,mo:1,vat:cd.vat.map(a=>({id:a[0],x:a[1],z:a[2],k:a[3]||1,lat:!!a[4]}))};lich.length=0;await apTrangThai(s,true,true);ghi();if(!daLuu&&cd.chuyenDong&&!dongBat)$('#sbDongBat').click()}
  $('#sbLapMau').onclick=async()=>{if(!st.cd)return;const cd=st.cd;await apTrangThai({dang:cd.dang||st.dang,soThanh:st.soThanh,xep:true,phong:cd.phong,mat:cd.mat,mo:1,vat:cd.vat.map(a=>({id:a[0],x:a[1],z:a[2],k:a[3]||1,lat:!!a[4]}))},true);ghi()};
  $('#sbDung').onclick=()=>{boChon();dungLen()};

  /* bảng điều khiển */
  $('#sbDang').innerHTML=Object.entries(DANG).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');
  $('#sbDang').onchange=async e=>{st.dang=e.target.value;await dungKhung();if(st.dang==='tang')datGoc('chinh-dien');if(st.dang==='nen')datGoc('nen');if(coThanh()){const n=xepLenThanh();datGoc('bac');if(n)toast('Đã dán nhân vật lên mặt trước các thanh, đồ vật nhỏ lên mặt thanh thấp.')}ghi()};
  $('#sbSoThanh').onchange=async e=>{st.soThanh=+e.target.value;await dungKhung();xepLenThanh();ghi()};
  $('#sbKieuTang').innerHTML=Object.entries(TANG).map(([k,v])=>`<option value="${k}">${v.ten}</option>`).join('');
  $('#sbKieuTang').onchange=async e=>{st.kieuTang=e.target.value;await dungKhung();xepLenThanh();ghi()};
  $('#sbThanhMau').onclick=async()=>{st.thanhNen=!st.thanhNen;await dungKhung();ghi();toast(st.thanhNen?'Các thanh hòa vào nền của chủ đề.':'Các thanh để giấy trắng, các bé tự tô.')};
  $('#sbXepThanh').onclick=()=>{const n=xepLenThanh();ghi();toast(n?'Đã dán lại hình lên các thanh.':'Chưa có nhân vật để dán.')};
  $('#sbKhuon').onclick=()=>inKhuon();
  $('#sbMo').oninput=e=>{st.mo=+e.target.value;apMo()};$('#sbMo').onchange=ghi;
  const vePhongSel=()=>{$('#sbPhong').innerHTML=Object.entries(PHONG).map(([k,v])=>`<option value="${k}">${v.ten}</option>`).join('');if(st.phong)$('#sbPhong').value=st.phong};vePhongSel();
  $('#sbPhong').onchange=async e=>{st.phong=e.target.value;await dungKhung();ghi()};
  $('#sbMat').innerHTML=Object.entries(MAT).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');
  $('#sbMat').onchange=async e=>{st.mat=e.target.value;await dungKhung();ghi()};
  // kho ảnh rời
  $('#sbLoai').innerHTML=`<option value="">Tất cả ảnh</option><option value="ai">★ Ảnh Gemini</option><option value="phong">Phông nền</option>`+Object.entries(TEN_LOAI).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');
  async function veKhoAnh(){const l=$('#sbLoai').value,q=$('#sbTimAnh').value.trim().toLowerCase(),box=$('#sbKhoAnh');box.textContent='';
    const nut=(ten,ve,bam)=>{const b=document.createElement('button');b.className='sbO';const k=document.createElement('canvas');k.width=96;k.height=72;const s=document.createElement('span');s.textContent=ten;b.append(k,s);b.onclick=bam;box.append(b);ve(k.getContext('2d'))};
    if(!l||l==='phong'||l==='ai')for(const[k,v]of Object.entries(PHONG)){if(l==='ai'&&!v.ai)continue;if(q&&!v.ten.toLowerCase().includes(q))continue;nut(v.ten,async g=>{const c=await vePhong(k);g.drawImage(c,0,0,2048,900,0,0,96,72)},async()=>{st.phong=k;$('#sbPhong').value=k;await dungKhung();ghi();toast('Đã đổi phông nền: '+v.ten)})}
    if(l==='phong')return;
    for(const h of HINH){if(h.nhom==='nen'||h.id==='hang-cay-xa'||h.id==='nui-xa')continue;if(l==='ai'?!h.ai:(l&&h.loai!==l))continue;if(q&&!h.ten.toLowerCase().includes(q))continue;
      nut(h.ten,async g=>{const c=await anhHinh(h.id,.5);const k=Math.min(88/c.width,64/c.height);g.drawImage(c,48-c.width*k/2,36-c.height*k/2,c.width*k,c.height*k)},async()=>{const v=await themVat({id:h.id,x:+((Math.random()-.5)*4).toFixed(2),z:+((Math.random()-.5)*2).toFixed(2)});chonVat(v);ghi()})}}
  addEventListener('tk23-anhai',()=>{vePhongSel();veKhoAnh()});
  $('#sbAnhAI').onclick=()=>import('./kho-anh-ai.js').then(m=>m.moKho({toast,lop:ctx.lop},'lenh',st.cd?.id));
  $('#sbLoai').onchange=veKhoAnh;$('#sbTimAnh').oninput=veKhoAnh;
  $('#sbNhap').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const im=await docAnh(f);let c=$('#sbXoaNen').checked?catVua(xoaNen(im)):(()=>{const k=Math.min(1,1200/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c})();
      const id='anh'+(++demAnh);anhNhap.set(id,{src:vienTrang(c,12),ten:f.name.replace(/\.[^.]+$/,'').slice(0,28)||'Hình nhập'});const v=await themVat({id,x:0,z:.8});chonVat(v);ghi();toast('Đã dựng hình của thầy thành tấm giấy đứng.')}catch(err){toast('Không đọc được ảnh này.')}e.target.value=''};
  // hình đang chọn
  $('#sbCo').oninput=e=>{if(!chon)return;const k=+e.target.value;chon.scale.set(Math.sign(chon.scale.x)*k,k,k);capVong()};$('#sbCo').onchange=ghi;
  $('#sbXoay').oninput=e=>{if(chon)chon.rotation.y=+e.target.value*Math.PI/180};$('#sbXoay').onchange=ghi;
  $('#sbLat').onclick=()=>{if(chon){chon.scale.x*=-1;ghi()}};
  let dongBat=true,tDong=0;
  $('#sbChat').innerHTML=Object.entries(CHAT).map(([k,t])=>`<option value="${k}">${t}</option>`).join('');$('#sbDongSel').innerHTML=Object.entries(DONG).map(([k,t])=>`<option value="${k}">${t}</option>`).join('');
  $('#sbChat').onchange=async e=>{if(!chon)return;const i=vat.indexOf(chon),o={...trangThai().vat[i],vl:e.target.value};scene.remove(chon);vat.splice(i,1);const v=await themVat(o);if(tach||st.dang)apMo();chonVat(v);ghi()};
  $('#sbDongSel').onchange=e=>{if(!chon)return;doiDong(chon,e.target.value);nutDi();ghi();if(!dongBat)$('#sbDongBat').click()};
  $('#sbDi').onclick=()=>{if(!chon)return;const di=chon.userData.dong!=='di';doiDong(chon,di?'di':'');$('#sbDongSel').value=chon.userData.dong;nutDi();ghi();if(di&&!dongBat)$('#sbDongBat').click()};
  $('#sbDongBat').onclick=()=>{dongBat=!dongBat;$('#sbDongBat').textContent=dongBat?'Dừng chuyển động':'Cho chuyển động';$('#sbDongBat').classList.toggle('on',dongBat)};
  $('#sbChatCa').onclick=async()=>{const k=$('#sbChatKieu').value,s=trangThai();s.vl=k;s.vat.forEach(o=>{o.vl=k==='taiche'?goiYChat(o.id,'gan',timHinh(o.id)):k});toast('Đang đổi chất liệu…');await apTrangThai(s);ghi();toast(k==='goc'?'Đã trả sa bàn về giấy màu.':'Đã đổi chất liệu cho cả sa bàn.')};
  $('#sbDongCa').onclick=()=>{let n=0;vat.forEach(v=>{const d=goiYDong(v.userData.id,timHinh(v.userData.id));if(d&&!v.userData.dong){doiDong(v,d);n++}});if(!dongBat)$('#sbDongBat').click();nutDi();if(chon)$('#sbDongSel').value=chon.userData.dong||'';ghi();toast(n?`Đã cho ${n} hình chuyển động.`:'Các hình đã có chuyển động sẵn.')};
  $('#sbXoa').onclick=()=>{if(!chon)return;scene.remove(chon);vat.splice(vat.indexOf(chon),1);boChon();ghi()};
  $('#sbDoi').onclick=async()=>{if(!chon)return;const o=trangThai().vat[vat.indexOf(chon)];const v=await themVat({...o,x:THREE.MathUtils.clamp(o.x+.8,-4.9,4.9)});chonVat(v);ghi()};
  const doiZ=d=>{if(!chon)return;chon.position.z=THREE.MathUtils.clamp(chon.position.z+d,-3,3);capVong();ghi();veLop()};
  $('#sbLui').onclick=()=>doiZ(-.6);$('#sbTien').onclick=()=>doiZ(.6);
  let rieng=null;
  $('#sbRieng').onclick=()=>{if(rieng){vat.forEach(v=>v.visible=!v.userData.an);khung.visible=true;ctl.target.copy(rieng);rieng=null;$('#sbRieng').textContent='Xem riêng';ctl.update();return}
    if(!chon)return;neo(chon);rieng=ctl.target.clone();vat.forEach(v=>v.visible=v===chon);khung.visible=false;ctl.target.set(chon.position.x,chon.position.y+chon.userData.cao*Math.abs(chon.scale.y)/2,chon.position.z);datCam(0,10,Math.max(3,chon.userData.cao*Math.abs(chon.scale.y)*2.6));$('#sbRieng').textContent='Thôi xem riêng'};
  $('#sbTaiHinh').onclick=()=>{if(!chon)return;const c=chon.userData.src,o=document.createElement('canvas');o.width=c.width;o.height=c.height;o.getContext('2d').drawImage(c,0,0);luuAnh(o,(chon.userData.ten||'hinh').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/[^a-zA-Z0-9]+/g,'-').toLowerCase()+'.png')};
  /* in bộ hình rời A4 ngang (300 dpi): cắt theo viền trắng, gấp chân theo nét đứt */
  $('#sbIn').onclick=async()=>{const ds=vat.filter(v=>!v.userData.an);if(!ds.length){toast('Sa bàn chưa có hình nào.');return}
    const W=3508,H=2480,LE=120,PX=st.dang==='nen'?PX_NEN:300,trang=[];let c,g,x,y,hang;
    const moi=()=>{c=document.createElement('canvas');c.width=W;c.height=H;g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,W,H);g.fillStyle='#1b1d2a';g.font="700 64px 'Be Vietnam Pro',sans-serif";g.fillText((st.cd?.ten||'Sa bàn giấy')+(st.cd?.lop?` · Lớp ${st.cd.lop}`:''),LE,140);g.font="500 40px 'Be Vietnam Pro',sans-serif";g.fillStyle='#5d6072';g.fillText('Cắt theo viền trắng · gấp chân theo nét đứt · dán chân xuống đế',LE,200);g.textAlign='right';g.fillText('@TK23KID',W-LE,H-60);g.textAlign='left';x=LE;y=280;hang=0;trang.push(c)};moi();
    for(const v of ds){const s=v.userData.src,k=Math.abs(v.scale.y),hh=Math.min(H-460,v.userData.cao*k*PX),ww=hh*s.width/s.height,tab=v.userData.id&&TREO[v.userData.id]?0:110;
      if(x+ww>W-LE){x=LE;y+=hang+60;hang=0}if(y+hh+tab>H-120){moi()}
      g.save();g.shadowColor='rgba(0,0,0,.18)';g.shadowBlur=10;g.drawImage(s,x,y,ww,hh);g.restore();g.strokeStyle='#bbb';g.lineWidth=3;g.strokeRect(x,y,ww,hh);
      if(tab){const tw=Math.min(ww*.5,420);g.fillStyle='#f3ecdd';g.fillRect(x+ww/2-tw/2,y+hh,tw,tab);g.strokeStyle='#999';g.setLineDash([18,12]);g.beginPath();g.moveTo(x+ww/2-tw/2,y+hh);g.lineTo(x+ww/2+tw/2,y+hh);g.stroke();g.setLineDash([]);g.strokeRect(x+ww/2-tw/2,y+hh,tw,tab);g.fillStyle='#888';g.font="500 30px 'Be Vietnam Pro',sans-serif";g.textAlign='center';g.fillText('chân gập',x+ww/2,y+hh+tab/2+10);g.textAlign='left'}
      x+=ww+60;hang=Math.max(hang,hh+tab)}
    for(let i=0;i<trang.length;i++)await luuAnh(trang[i],`bo-hinh-sa-ban-${i+1}.png`);if(trang.length>1)toast(`Đã tạo ${trang.length} trang A4.`)};
  /* khuôn thiệp bậc thang A4 ngang 300 dpi: nét liền = cắt, nét đứt = gấp */
  async function inKhuon(){if(st.dang!=='bac'){toast('Khuôn in hiện có cho "Thiệp nổi bậc thang". Thiệp nhiều tầng: thầy làm theo mẫu 3D, tầng trên cắt từ tầng dưới.');return}
    const W=3508,H=2480,mm=W/297,k=297/10.6*mm,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,W,H);const giua=H/2,cx=W/2;
    if(st.thanhNen){const tc=st.vl&&st.vl!=='goc',pS=tc?apChatLieu(await vePhong(st.phong),'carton-nhe'):await vePhong(st.phong),mS=tc?apChatLieu(veMat(st.mat),'carton-nhe'):veMat(st.mat);
      const ph=W*pS.height/pS.width;g.save();g.beginPath();g.rect(0,0,W,giua);g.clip();g.drawImage(pS,0,giua-ph,W,ph);g.restore();
      const mh=W*6.6/10.6;g.save();g.beginPath();g.rect(0,giua,W,giua);g.clip();g.drawImage(mS,0,giua,W,mh);g.restore();
      for(const t of thanh){if(!t.anh)continue;const x1=cx+(t.x-t.w/2)*k,w=t.w*k,a=t.Y*k;g.drawImage(t.anh.t,x1,giua-a,w,a);g.drawImage(t.anh.f,x1,giua,w,a)}}
    g.strokeStyle='#8a8a8a';g.lineWidth=5;g.setLineDash([34,22]);g.beginPath();g.moveTo(0,giua);g.lineTo(W,giua);g.stroke();
    const nhan=(txt,x,y,font,mau)=>{g.font=font;const w=g.measureText(txt).width;g.fillStyle='rgba(255,255,255,.88)';g.fillRect(x-14,y-parseInt(font.split(' ')[1])-4,w+28,parseInt(font.split(' ')[1])+22);g.fillStyle=mau;g.fillText(txt,x,y)};
    g.setLineDash([]);nhan('Nếp gấp chính (gấp vào trong)',60,giua-24,"600 44px 'Be Vietnam Pro',sans-serif",'#555');
    for(const t of thanh){const x1=cx+(t.x-t.w/2)*k,x2=cx+(t.x+t.w/2)*k,a=t.Y*k;g.setLineDash([]);g.strokeStyle='#e0262b';g.lineWidth=8;g.beginPath();g.moveTo(x1,giua-a);g.lineTo(x1,giua+a);g.moveTo(x2,giua-a);g.lineTo(x2,giua+a);g.stroke();
      g.setLineDash([26,18]);g.strokeStyle='#2f5fc4';g.lineWidth=6;g.beginPath();g.moveTo(x1,giua-a);g.lineTo(x2,giua-a);g.moveTo(x1,giua+a);g.lineTo(x2,giua+a);g.stroke();g.setLineDash([]);
      if(!st.thanhNen){g.fillStyle='rgba(47,95,196,.07)';g.fillRect(x1,giua-a,x2-x1,2*a)}g.textAlign='left';nhan(Math.round(t.Y*297/10.6)+' mm',(x1+x2)/2-70,giua-a-20,"700 40px 'Be Vietnam Pro',sans-serif",'#2f5fc4')}
    nhan('Khuôn thiệp nổi bậc thang · '+thanh.length+' thanh'+(st.cd?' · '+st.cd.ten:''),60,110,"700 64px 'Be Vietnam Pro',sans-serif",'#1b1d2a');
    ['1. Gấp đôi tờ giấy theo nét đứt xám ở giữa.','2. Cắt các nét đỏ (cắt cả hai lớp giấy).','3. Gấp mỗi thanh theo nét đứt xanh, mở thiệp ra, đẩy thanh vào trong.',st.thanhNen?'4. Thanh đã in sẵn màu nền: dán nhân vật lên mặt trước thanh.':'4. Vẽ phông lên tường, tô sàn và thanh, dán nhân vật lên mặt trước thanh.'].forEach((l,i)=>nhan(l,60,H-260+i*58,"500 42px 'Be Vietnam Pro',sans-serif",'#333'));
    g.textAlign='right';g.font="600 42px 'Be Vietnam Pro',sans-serif";g.fillStyle='#333';g.fillText('@TK23KID',W-60,H-60);g.textAlign='left';await luuAnh(c,'khuon-thiep-bac-thang-'+thanh.length+'-thanh'+(st.thanhNen?'-mau-nen':'')+'.png')}
  /* lưu / mở */
  const KHOA='tk23-saban-';
  $('#sbLuu').onclick=()=>{if(!st.cd)return;const s=trangThai();const bo=s.vat.filter(v=>v.id.startsWith('anh')).length;s.vat=s.vat.filter(v=>!v.id.startsWith('anh'));try{localStorage.setItem(KHOA+st.cd.id,JSON.stringify(s));luuTranhNhap(s.phong);toast('Đã lưu sa bàn trên máy này.'+(bo?' (Hình nhập từ ảnh chưa lưu được.)':''))}catch(e){toast('Máy này không cho lưu.')}};
  $('#sbMoLai').onclick=async()=>{if(!st.cd)return;let s=null;try{s=JSON.parse(localStorage.getItem(KHOA+st.cd.id))}catch(e){}if(!s){toast('Chủ đề này chưa có bản lưu.');return}await apTrangThai(s);ghi();toast('Đã mở bản đã lưu.')};
  /* ảnh, xoay, toàn màn hình */
  $('#sbQuay').onclick=()=>{ctl.autoRotate=!ctl.autoRotate;$('#sbQuay').classList.toggle('on',ctl.autoRotate)};
  $('#sbChieu').onclick=()=>{const f=document.fullscreenElement?document.exitFullscreen():stage.requestFullscreen?.();f?.catch?.(()=>toast('Trình duyệt chưa cho toàn màn hình ở đây.'))};
  $('#sbAnh').onclick=()=>{vong.visible=false;ren.render(scene,cam);const c=document.createElement('canvas');c.width=ren.domElement.width;c.height=ren.domElement.height;c.getContext('2d').drawImage(ren.domElement,0,0);if(chon)vong.visible=true;luuAnh(c,'sa-ban-giay.png')};
  $('#sbAi').onclick=async()=>{const s=ctx.sample();if(!s){toast('Trợ lý AI chỉ chạy khi mở trang trong Claude.');return}const o=$('#sbAiOut');o.classList.remove('hide');o.textContent='Đang xem sa bàn…';
    try{vong.visible=false;ren.render(scene,cam);const c=document.createElement('canvas');c.width=900;c.height=Math.round(900*ren.domElement.height/ren.domElement.width);c.getContext('2d').drawImage(ren.domElement,0,0,c.width,c.height);const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.85));
      const ds=vat.filter(v=>!v.userData.an).map(v=>`${v.userData.ten} (${v.position.z<-1?'phía sau':v.position.z>1?'phía trước':'ở giữa'})`).join('; ');const cd=st.cd;
      await s(`${ctx.NEN}\n\nĐây là sa bàn giấy dạng "${DANG[st.dang]}"${cd?` cho chủ đề "${cd.ten}" (${nhanCD(cd)}: ${cd.bai})`:''}. Các hình: ${ds}.\n\nNhận xét ngắn: (1) tiền cảnh – trung cảnh – hậu cảnh đã rõ chưa, hình nào nên dời; (2) 2 câu hỏi thầy hỏi các bé khi quan sát; (3) gợi ý một việc các bé tự làm bằng giấy màu để thêm vào sa bàn. Đánh số, ngắn gọn.`,{images:[blob],onText:({text})=>o.textContent=text})}catch(e){o.textContent=ctx.aiLoi(e)}};

  function coGian(){const w=stage.clientWidth,h=stage.clientHeight;if(!w)return;ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
  new ResizeObserver(coGian).observe(stage);
  /* một khung hình của nhân vật đi bộ; trả về false nếu hình này không đi (dùng chuyển động cũ) */
  function buocDi(v,dt){const u=v.userData,d=u.dung,b=u.buoc;if(!b)return false;const di=diBo(u),R=u.xuong,hien=di&&u.hinhDi;
    if(u.hinhDi){u.hinhDi.forEach(m=>m.visible=!!hien);u.hinhGoc.forEach(m=>m.visible=!hien)}
    if(!di){if(d.userData.chan)d.userData.chan.visible=!u.thanh;return false}
    if(R&&R.dungYen){d.position.set(0,0,d.position.z);d.rotation.z=0;d.scale.x=1;return true}
    /* không ra khỏi mép đế */const k=v.scale.x,cos=Math.cos(v.rotation.y)*k;let tr=-1.1,ph=1.1;if(Math.abs(cos)>.2){const a=(-4.7-v.position.x)/cos,c=(4.7-v.position.x)/cos;tr=Math.min(0,Math.max(tr,Math.min(a,c)));ph=Math.max(0,Math.min(ph,Math.max(a,c)))}
    const r=buoc(b,d.position.x,dt,{R,cao:u.cao,di:dongBat&&keo!==v&&!hoat&&!(laThiep(st.dang)&&st.mo<.98),trai:tr,phai:ph});d.position.x=r.x;d.scale.x=r.quay;
    if(d.userData.chan)d.userData.chan.visible=b.m<.02&&!(R&&R.haNen);
    if(R){d.position.y=0;d.rotation.z=0;dangDi(R,b.ph,b.m)}else{d.position.y=Math.abs(Math.sin(2*Math.PI*b.ph))*u.cao*.05*b.m;d.rotation.z=Math.sin(2*Math.PI*b.ph)*.06*b.m}
    return true}
  let t0=performance.now();
  ren.setAnimationLoop(t=>{const dt=Math.min(.05,(t-t0)/1000);t0=t;if(stage.offsetParent===null&&!document.fullscreenElement)return;
    if(hoat){hoat.t+=dt;const goc=laThiep(st.dang)?(1-st.mo)*Math.PI/2*.95:0;hoat.ds.forEach((v,i)=>{const gg=v.userData.thanh?.cho==='tren'?0:goc;const k=THREE.MathUtils.clamp((hoat.t-i*.16)/.6,0,1),e=1-Math.pow(1-k,3);v.userData.dung.rotation.x=-Math.PI/2*(1-e)+gg*e+Math.sin(k*Math.PI)*.12});if(hoat.t>hoat.ds.length*.16+.8){hoat=null;apMo()}}
    vat.forEach(v=>{const muc=tach&&!v.userData.thanh?hangLop(v)*.9:0;v.userData.dung.position.z+=(muc-v.userData.dung.position.z)*.12});if(phongMesh&&!laThiep(st.dang)){if(phongMesh.userData.z0==null)phongMesh.userData.z0=phongMesh.position.z;const z=phongMesh.userData.z0-(tach?.9:0);phongMesh.position.z+=(z-phongMesh.position.z)*.12}
    tDong+=dt;vat.forEach(v=>{const u=v.userData,d=u.dung;if(!d)return;if(buocDi(v,dt))return;const o=(dongBat&&u.dong&&keo!==v&&!hoat&&!u.thanh)?lechDong(u.dong,tDong,u.pha||0,.0055,1):null;
      uonVat(v,o&&o.lam);const x=o?o.x:0,y=o?-o.y:0,rz=o?-o.rot:0,sx=o&&o.quay?-1:1;d.position.x+=(x-d.position.x)*.5;d.position.y+=(y-d.position.y)*.5;d.rotation.z=rz;d.scale.x=sx;if(u.day)u.day.position.x=d.position.x});
    if(chon)capVong();ctl.update();datTay();ren.render(scene,cam)});
  veKho();veKhoAnh();hienKho(true);
}
