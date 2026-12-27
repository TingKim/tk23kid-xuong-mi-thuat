/* TK23KID · Nền gấp một tranh: MỘT tranh vừa là hậu cảnh (trên đường gấp, dựng đứng) vừa là mặt sàn (dưới đường gấp, nằm ra trước).
   Hai mặt lấy chung một ảnh, chung một vật liệu nên màu và hình liền nhau đúng ngay chỗ gấp.
   g = {f: đường gấp tính từ mép trên tranh (0..1), z: phóng tranh, s: trải sàn (0..1), d: mép dưới dùng tới (bỏ rìa thừa của ảnh)} */
import * as THREE from 'three';
export const RONG=10.6,CAO_TUONG=4.6,SAU=6.6,NEP=-3.3,F_MIN=.4,F_MAX=.93;
/* đường gấp đặt sẵn theo từng phông: a = ảnh Gemini, v = hình vẽ bằng code */
const DAT_SAN={
  'ven-song':{a:[.615,1,.5],v:[.85,1,.2]},'que':{a:[.635,1.1,.3],v:[.86,1,.2]},'vuon':{a:[.79,1.1,.2],v:[.9,1,.2]},'san-truong':{a:[.8,1.1,.2],v:[.89,1,.2]},'pho':{a:[.785,1.1,.2],v:[.92,1,.2]},
  'cong-vien':{a:[.62,1.1,.3],v:[.88,1,.2]},'cho':{a:[.73,1.1,.3],v:[.89,1,.2]},'viet-nam':{a:[.75,1.1,.2],v:[.88,1,.2]},'gian-nha':{a:[.705,1.75,.55,.955],v:[.765,1,.2]}};
export function macDinh(id,laAnh){const [f,z,s,d=1]=DAT_SAN[id]?.[laAnh?'a':'v']||[.72,1.1,.2];return{f,z,s,d}}
export const kep=(x,a,b)=>Math.min(b,Math.max(a,x));
export const sach=(g,md)=>({f:kep(+g?.f||md.f,F_MIN,F_MAX),z:kep(+g?.z||md.z,1,2.5),s:kep(g?.s==null?md.s:+g.s||0,0,1),d:md.d||1});
/* tranh phải đủ cao để kín tường, nếu thiếu thì tự phóng thêm */
export const phong=(g,ar)=>Math.max(g.z,CAO_TUONG*ar/(g.f*RONG)*1.002);
export function uvTuong(g,ar,x,y){const Z=phong(g,ar);return[.5+x/(RONG*Z),g.f-y*ar/(RONG*Z)]}
/* mặt sàn: phép chiếu phối cảnh nên đường thẳng trong tranh vẫn thẳng trên sàn */
export function uvSan(g,ar,x,u){const Z=phong(g,ar),q=g.s*.75,d=1-q*u;return[.5+x/(RONG*Z)/d,g.f+(g.d-g.f)*u*(1-q)/d]}

export function taoTo(anh){
  const ar=anh.width/anh.height,t=new THREE.CanvasTexture(anh);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.MirroredRepeatWrapping;t.anisotropy=8;
  const vl=new THREE.MeshBasicMaterial({map:t});
  const gT=new THREE.PlaneGeometry(RONG,CAO_TUONG,1,1),gS=new THREE.PlaneGeometry(RONG,SAU,40,60);gT.translate(0,CAO_TUONG/2,0);
  const san=new THREE.Group(),tuong=new THREE.Group();
  const mS=new THREE.Mesh(gS,vl);mS.rotation.x=-Math.PI/2;mS.position.y=.004;san.add(mS);
  const bong=(geo,o)=>{const m=new THREE.Mesh(geo,new THREE.ShadowMaterial({opacity:o,color:'#2b2114'}));m.receiveShadow=true;return m};
  const bS=bong(new THREE.PlaneGeometry(RONG,SAU),.34);bS.rotation.x=-Math.PI/2;bS.position.y=.008;san.add(bS);
  tuong.add(new THREE.Mesh(gT,vl));const bT=bong(gT,.16);bT.position.z=.006;tuong.add(bT);
  function capNhat(g){const pT=gT.attributes.position,aT=gT.attributes.uv,pS=gS.attributes.position,aS=gS.attributes.uv;
    for(let i=0;i<pT.count;i++){const[a,b]=uvTuong(g,ar,pT.getX(i),pT.getY(i));aT.setXY(i,a,1-b)}
    for(let i=0;i<pS.count;i++){const[a,b]=uvSan(g,ar,pS.getX(i),.5-pS.getY(i)/SAU);aS.setXY(i,a,1-b)}
    aT.needsUpdate=aS.needsUpdate=true}
  return{san,tuong,capNhat,ar,anh,gT,gS,vl,huy(){t.dispose();vl.dispose();gT.dispose();gS.dispose()}}}

/* trải phẳng cả tờ (tường trên, sàn dưới) ra canvas để in */
export function traiPhang(to,px){const w=Math.round(RONG*px),h=Math.round((CAO_TUONG+SAU)*px),r=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(w,h,false);r.outputColorSpace=THREE.SRGBColorSpace;
  const s=new THREE.Scene(),c=new THREE.OrthographicCamera(-RONG/2,RONG/2,CAO_TUONG,-SAU,.1,10);c.position.z=5;const t=to.vl.map.clone();t.needsUpdate=true;const m=new THREE.MeshBasicMaterial({map:t});
  s.add(new THREE.Mesh(to.gT.clone(),m));const b=new THREE.Mesh(to.gS.clone(),m);b.position.y=-SAU/2;s.add(b);r.render(s,c);
  const o=document.createElement('canvas');o.width=w;o.height=h;o.getContext('2d').drawImage(r.domElement,0,0);t.dispose();r.dispose();r.forceContextLoss();return o}
