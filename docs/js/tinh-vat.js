/* TK23KID · Bàn tĩnh vật: mô hình 3D thật (Poly Haven, CC0) + khối cơ bản, đèn chiếu, đậm nhạt, nét viền, khối,
   khung ngắm, 4 góc nhìn, tách rời / ghép lại, tải GLB, nhập mẫu GLB và ảnh quan sát. */
import * as THREE from 'three';
import {TN} from './thien-nhien.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

const M=6; // 1 mét ngoài đời = 6 đơn vị trên bàn
const PH=id=>'https://polyhaven.com/a/'+id;
/* mô hình GLB lưu ở kho tệp của trang (/_blob/…) */
const GLB={"calathea_orbifolia_01":"c719a817e0172f98c63464684f9aabb1","dandelion_01":"af5d129e3518d35105eb8e8d3e67714a","single_root":"d2c38b6e9506b56544b5861b7efd250d","Camera_01":"776ff06fe2a498adcf8c570d37c1e0bb","Tinh-vat":"8abc0832e3a036dc552d3acbfeb684b7","Ukulele_01":"f660cf813f6f70f0d5bceaf392e80198","alarm_clock_01":"7e37a26020d1e1b204a6bff8402d459f","anthurium_botany_01":"5b4543f4d386028c77fb81ef48cda7e5","antique_ceramic_vase_01":"7ed46050db68bba3137a01a23e80c026","bananas":"93e8ef0d35c4d632914f6520898a84dd","brass_vase_01":"a018e15a6e0692ffbd6044b28c450af6","brass_vase_02":"b84905ee104fbcc76831ab27175b6d38","bronze_whale_statue":"4a14f8af9df97d6d12d0c54c812a4ff9","carved_wooden_elephant":"632aabd55480bdd70ba730a14366ff5e","ceramic_vase_01":"0f88a01f0f5c06c4fcd263d67639ce56","ceramic_vase_02":"44b6ed6d1e4b47e970c64c6b8e728cc4","ceramic_vase_04":"49ff4354b71217a125f98d4156a5bced","flower_gazania":"04ab7bf88fdfd3627a047cf1c28390e0","food_apple_01":"1ea55b2883ca055ecae6a8a605dc6855","food_avocado_01":"ffb7515eebd0a99057e79458fc0b2ffe","food_ginger_01":"8eb743333d53d8dafcca7cf38764d206","food_kiwi_01":"e687f5c776d7298077e47d8978058900","food_lime_01":"72158ca519e31aedc65e7e10fe43d6d5","food_lychee_01":"d474a7600a19ced26ddb37baddff3172","food_pears_asian_01":"d1234d919314548ea2689de92276107a","food_pomegranate_01":"ec1bb734e7f005d83504236ea89f00b1","football":"2844a7ceb6549b021c4e4f14c18899b2","horse_statue_01":"9cad7c83c414691e482cae6d1782abf9","jug_01":"5ffe5d350dcbc568f77abc32c260d343","lambis_shell":"48df11a1e71ce038e03248cff0f27142","lemon":"7895c65cc83053271612952e31732666","marble_bust_01":"63e3d833af3c66cd9ecd4998b428f871","rubber_duck_toy":"2e3532f5bd667d53f2ed0142284298f3","stationery_supplies":"ad87c924dec19b5b202fb0289dc06cdf","sweet_potato":"26943c99caed2c7b5033d9a305a57031","tea_set_01":"1d114c7f575961b2da2c6900db3e11a1","vintage_oil_lamp":"d52865aeeb0df8b4bf444d2ac8c0c4ab","vintage_pocket_watch":"032b03dadac336cce7b89e58d6e507fa","wicker_basket_01":"4b4dec78e7fa27757ef1f97edf7fe4ea","wooden_bowl_01":"775f9b4ed8d69f11a94d327100fe39e1","yellow_onion":"57efac65b610e80d90caf296c19473d2"};
/* kho vật mẫu thật — m: cỡ lớn nhất ngoài đời (mét); khoi: khối cơ bản gần giống; mot: chỉ lấy một cụm đại diện */
const MAU=[
 ['antique_ceramic_vase_01','Bình gốm cổ điển','binh',.36,'tru'],['ceramic_vase_01','Bình gốm 01','binh',.3,'tru'],['ceramic_vase_02','Bình gốm 02','binh',.25,'tru'],['ceramic_vase_04','Bình gốm 04','binh',.28,'tru'],
 ['brass_vase_01','Bình đồng thau','binh',.4,'tru'],['brass_vase_02','Bình đồng 02','binh',.35,'tru'],['jug_01','Bình có quai','binh',.24,'tru'],['tea_set_01','Ấm trà','binh',.2,'cau',1],
 ['wooden_bowl_01','Bát gỗ','binh',.26,'tru'],['wicker_basket_01','Giỏ đan','binh',.34,'hop'],
 ['food_apple_01','Quả táo','qua',.09,'cau'],['lemon','Chanh vàng','qua',.09,'cau'],['food_avocado_01','Quả bơ','qua',.11,'cau'],['food_pears_asian_01','Lê châu Á','qua',.18,'cau'],
 ['bananas','Nải chuối','qua',.24,'tru',1],['yellow_onion','Củ hành','qua',.08,'cau'],['food_ginger_01','Củ gừng','qua',.12,'hop'],['food_kiwi_01','Quả kiwi','qua',.075,'cau'],
 ['food_lime_01','Chanh xanh','qua',.065,'cau'],['food_lychee_01','Quả vải','qua',.045,'cau'],['food_pomegranate_01','Quả lựu','qua',.1,'cau'],['sweet_potato','Khoai lang','qua',.18,'cau'],
 ['carved_wooden_elephant','Voi gỗ chạm khắc','tuong',.2,'hop'],['horse_statue_01','Tượng ngựa','tuong',.24,'hop'],['marble_bust_01','Tượng chân dung','tuong',.34,'tru'],['bronze_whale_statue','Tượng cá voi','tuong',.3,'non'],
 ['rubber_duck_toy','Vịt đồ chơi','tuong',.14,'cau'],['football','Quả bóng','tuong',.22,'cau',1],['Ukulele_01','Đàn ukulele','tuong',.53,'hop'],
 ['Camera_01','Máy ảnh','do',.14,'hop'],['alarm_clock_01','Đồng hồ báo thức','do',.17,'tru'],['vintage_oil_lamp','Đèn dầu','do',.4,'tru'],['vintage_pocket_watch','Đồng hồ quả quýt','do',.07,'tru'],['stationery_supplies','Văn phòng phẩm','do',.3,'hop'],
 ['flower_gazania','Hoa Gazania','hoa',.3,'cau',1],['anthurium_botany_01','Hồng môn','hoa',.5,'cau',1],['lambis_shell','Vỏ ốc biển','hoa',.16,'non'],
 ['Tinh-vat','Bộ tĩnh vật (tách được)','bo',.42,'hop']
].map(([id,ten,nhom,m,khoi,mot])=>({id,ten,nhom,m,khoi,mot:!!mot,glb:(id==='Tinh-vat'?'mau/Tinh-vat.glb':'ph:'+id),anh:'mau/anh/'+id+'.webp',nguon:id==='Tinh-vat'?'':PH(id)}));
/* Kho thiên nhiên: 110 mẫu theo danh mục của thầy (97 mẫu mới + 13 mẫu đã có ở trên). Mẫu chưa có trong trang này mở ở bản cài đặt. */
const TN_CO=['calathea_orbifolia_01','dandelion_01','single_root'];
const BAN_CAI='https://tk23kid-xuong.kimtinh2017.workers.dev/';
const PH_DUOC=true; /* bản cài đặt: true (tải được thẳng từ Poly Haven) */
TN.forEach(([id,ten,nhom])=>MAU.push({id,ten,nhom,m:nhom==='cay'?.36:nhom==='tv'?.18:.3,khoi:nhom==='cay'?'non':'cau',mot:true,tn:1,glb:'ph:'+id,anh:TN_CO.includes(id)?'mau/anh/'+id+'.webp':'https://cdn.polyhaven.com/asset_img/thumbs/'+id+'.png?width=160&height=120',nguon:PH(id)}));
const NHOM={cay:'Thiên nhiên · cây lá & rễ',da:'Thiên nhiên · đá & bờ biển',tv:'Thiên nhiên · đá Mặt Trăng',binh:'Bình & đồ dùng',qua:'Quả & củ',tuong:'Tượng & đồ chơi',do:'Đồ vật xưa',hoa:'Hoa & vỏ ốc',bo:'Bộ mẫu',khoi:'Khối & mẫu đơn giản'};

export async function khoiDong(ctx){
  const {$,$$,toast,luuAnh}=ctx;
  const stage=$('#tvStage');
  const ren=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
  ren.setPixelRatio(Math.min(devicePixelRatio,2));ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;ren.outputColorSpace=THREE.SRGBColorSpace;ren.toneMapping=THREE.ACESFilmicToneMapping;stage.prepend(ren.domElement);
  const scene=new THREE.Scene();scene.background=new THREE.Color('#e9e2d2');
  {const pm=new THREE.PMREMGenerator(ren);scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;pm.dispose()}
  const cam=new THREE.PerspectiveCamera(36,1,.05,100);cam.position.set(0,2.8,6.4);
  const ctl=new OrbitControls(cam,ren.domElement);ctl.target.set(0,.7,0);ctl.enableDamping=true;ctl.maxPolarAngle=Math.PI*.49;ctl.minDistance=1.2;ctl.maxDistance=13;ctl.enablePan=false;
  // nền + bàn
  const nenMat={that:new THREE.MeshStandardMaterial({color:'#e9e2d2',roughness:1}),net:new THREE.MeshBasicMaterial({color:'#ffffff'})};
  const banMat={that:new THREE.MeshStandardMaterial({color:'#c9b48e',roughness:.9}),net:new THREE.MeshBasicMaterial({color:'#ffffff'})};
  const san=new THREE.Mesh(new THREE.PlaneGeometry(40,40),nenMat.that);san.rotation.x=-Math.PI/2;san.position.y=-.9;san.receiveShadow=true;scene.add(san);
  const tuong=new THREE.Mesh(new THREE.PlaneGeometry(40,20),nenMat.that);tuong.position.set(0,6,-5);tuong.receiveShadow=true;scene.add(tuong);
  [nenMat.that,banMat.that].forEach(m=>m.envMapIntensity=.15);
  const ban=new THREE.Mesh(new THREE.BoxGeometry(8,.9,5.2),banMat.that);ban.position.y=-.45;ban.receiveShadow=true;scene.add(ban);
  // đèn
  const hemi=new THREE.HemisphereLight('#ffffff','#9a8f7a',.25);scene.add(hemi);
  const den=new THREE.DirectionalLight('#ffe2bd',2.6);den.castShadow=true;den.shadow.mapSize.set(2048,2048);Object.assign(den.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:1,far:30});den.shadow.bias=-.0003;den.shadow.normalBias=.015;scene.add(den);scene.add(den.target);
  const bong=new THREE.Mesh(new THREE.SphereGeometry(.12,16,12),new THREE.MeshBasicMaterial({color:'#ffd54a'}));scene.add(bong);
  const MAU_DEN={am:'#ffe2bd',trang:'#ffffff',lanh:'#d6e6ff'};
  function datDen(){const az=+$('#lAz').value*Math.PI/180,el=+$('#lEl').value*Math.PI/180,r=8;den.position.set(Math.sin(az)*Math.cos(el)*r,Math.sin(el)*r,Math.cos(az)*Math.cos(el)*r);bong.position.copy(den.position).multiplyScalar(.4);hemi.intensity=+$('#lAmb').value/100*.7}
  ['#lAz','#lEl','#lAmb'].forEach(s=>$(s).addEventListener('input',datDen));
  $('#lMau').onclick=e=>{const b=e.target.closest('button');if(!b)return;$$('#lMau button').forEach(x=>x.classList.toggle('on',x===b));if(cheDo!=='dam')den.color.set(MAU_DEN[b.dataset.c])};

  /* ---------- khối & mẫu đơn giản vẽ bằng code ---------- */
  const STD=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.55,...o});
  const lathe=(pts,seg=64)=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg);
  function Me(geo,color,o={}){const m=new THREE.Mesh(geo,STD(color,o.mat||{}));if(o.y!=null)m.position.y=o.y;m.userData.base=color;m.userData.paint=!!o.paint;return m}
  const DON={
    cau:{ten:'Khối cầu',khoi:'cau',make:()=>[Me(new THREE.SphereGeometry(.5,48,32),'#efe9dc',{y:.5,paint:1})]},
    hop:{ten:'Khối hộp',khoi:'hop',make:()=>[Me(new THREE.BoxGeometry(.9,.9,.9),'#efe9dc',{y:.45,paint:1})]},
    tru:{ten:'Khối trụ',khoi:'tru',make:()=>[Me(new THREE.CylinderGeometry(.4,.4,1.1,48),'#efe9dc',{y:.55,paint:1})]},
    non:{ten:'Khối nón',khoi:'non',make:()=>[Me(new THREE.ConeGeometry(.45,1.1,48),'#efe9dc',{y:.55,paint:1})]},
    chen:{ten:'Cái chén (đơn giản)',khoi:'tru',make:()=>[Me(lathe([[0,0],[.16,0],[.18,.02],[.25,.24],[.29,.32],[.27,.33],[.23,.26],[0,.05]]),'#f4f1ea',{paint:1,mat:{side:THREE.DoubleSide,roughness:.3}})]},
    cam:{ten:'Quả cam (đơn giản)',khoi:'cau',make:()=>[Me(new THREE.SphereGeometry(.36,40,28),'#f08a1c',{y:.36,paint:1,mat:{roughness:.75}})]},
  };
  const timMau=id=>MAU.find(m=>m.id===id);
  const tenVat=id=>DON[id]?.ten||timMau(id)?.ten||nhap.get(id)?.ten||id;
  const khoiCua=id=>DON[id]?.khoi||timMau(id)?.khoi||nhap.get(id)?.khoi||'hop';

  /* ---------- nạp mô hình GLB ---------- */
  const loader=new GLTFLoader();const cacheGlb=new Map();const nhap=new Map();
  function giuMotCum(root){const ms=[];root.updateMatrixWorld(true);root.traverse(o=>{if(o.isMesh)ms.push(o)});if(ms.length<2)return;
    const info=ms.map(m=>{const b=new THREE.Box3().setFromObject(m),s=b.getSize(new THREE.Vector3());return{m,c:b.getCenter(new THREE.Vector3()),v:s.x*s.y*s.z,r:Math.max(s.x,s.z)}});const lon=info.reduce((a,b)=>b.v>a.v?b:a);
    info.forEach(i=>{if(Math.hypot(i.c.x-lon.c.x,i.c.z-lon.c.z)>lon.r*.9)i.m.visible=false,i.m.userData.bo=1});const bo=[];root.traverse(o=>{if(o.userData.bo)bo.push(o)});bo.forEach(o=>o.parent.remove(o))}
  async function napGlb(id){if(cacheGlb.has(id))return cacheGlb.get(id);const m=timMau(id);const p=(nhap.has(id)?Promise.resolve(nhap.get(id).gltf):(m.glb.startsWith('ph:')?taiPH(id):loader.loadAsync(m.glb))).then(g=>{const s=g.scene;if(m?.mot)giuMotCum(s);return s});cacheGlb.set(id,p);p.catch(()=>cacheGlb.delete(id));return p}
  /* mô hình Poly Haven (CC0) tải trực tiếp, bản 1k; service worker lưu lại để dùng không mạng */
  async function taiPH(id){const j=await (await fetch('https://api.polyhaven.com/files/'+encodeURIComponent(id))).json();const g=(j.gltf['1k']||j.gltf['2k']).gltf;const inc=g.include||{};const base=g.url.slice(0,g.url.lastIndexOf('/')+1);
    const mg=new THREE.LoadingManager();mg.setURLModifier(u=>{if(u.startsWith(base)){const r=decodeURIComponent(u.slice(base.length));if(inc[r])return inc[r].url}return u});return new GLTFLoader(mg).loadAsync(g.url)}
  const daiDien=root=>{const b=new THREE.Box3().setFromObject(root);return{b,s:b.getSize(new THREE.Vector3()),c:b.getCenter(new THREE.Vector3())}};

  /* ---------- vật liệu cho chế độ nhìn ---------- */
  function vienMat(day){const m=new THREE.MeshBasicMaterial({color:'#20222c',side:THREE.BackSide});m.onBeforeCompile=sh=>{sh.uniforms.day={value:day};sh.vertexShader='uniform float day;\n'+sh.vertexShader.replace('#include <begin_vertex>','vec3 transformed = position + normal * day;')};m.customProgramCacheKey=()=>'vien'+day.toFixed(5);return m}
  const trangMat=new THREE.MeshBasicMaterial({color:'#ffffff'});
  const khoiMat=new THREE.MeshBasicMaterial({color:'#2340c8',transparent:true,opacity:.18,depthWrite:false}),khoiLine=new THREE.LineBasicMaterial({color:'#2340c8'});
  const KHOI_GEO={cau:new THREE.SphereGeometry(.5,16,10),hop:new THREE.BoxGeometry(1,1,1),tru:new THREE.CylinderGeometry(.5,.5,1,24),non:new THREE.ConeGeometry(.5,1,24)};
  function gradMap(n){const d=new Uint8Array(n*4);for(let i=0;i<n;i++){const v=Math.round(25+225*i/(n-1));d.set([v,v,v,255],i*4)}const t=new THREE.DataTexture(d,n,1,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t}
  function toonXam(std,gm){const t=new THREE.MeshToonMaterial({color:std.color?.clone()||new THREE.Color('#ccc'),map:std.map||null,gradientMap:gm});t.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb=vec3(dot(diffuseColor.rgb,vec3(.299,.587,.114))*1.15+.06);')};return t}

  /* ---------- tạo vật trên bàn ---------- */
  const vat=[];let chon=null;
  const vong=new THREE.Mesh(new THREE.RingGeometry(.55,.62,48),new THREE.MeshBasicMaterial({color:'#e2412b'}));vong.rotation.x=-Math.PI/2;vong.position.y=.005;vong.visible=false;scene.add(vong);
  async function taoVat(id,x=0,z=0,k=1,r=0){
    const g=new THREE.Group();g.userData={k:id};const than=new THREE.Group();g.add(than);
    if(DON[id]){DON[id].make().forEach(m=>than.add(m))}
    else{const src=await napGlb(id);const o=src.clone(true);const{s,c,b}=daiDien(o);const m=timMau(id)?.m||nhap.get(id)?.m||.3;const sc=m*M/Math.max(s.x,s.y,s.z);o.scale.setScalar(sc);o.position.set(-c.x*sc,-b.min.y*sc,-c.z*sc);than.add(o);g.userData.glb=1;g.userData.sc=sc}
    // bóng, viền nét, lưu vật liệu gốc
    const meshes=[];than.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true;const mt=m.material;if(mt.transmission>0||/glass/i.test(mt.name)){mt.transmission=0;mt.transparent=true;mt.opacity=.18;mt.color?.set('#ffffff');mt.map=null;mt.roughness=.05;mt.metalness=0;mt.depthWrite=false;m.castShadow=false}if(mt.envMapIntensity!=null&&mt.userData.env==null){mt.userData.env=1;mt.envMapIntensity=mt.metalness>.5?.9:.3}if(mt.userData.tr0==null){mt.userData.tr0=mt.transparent;mt.userData.op0=mt.opacity}m.userData.std=mt;meshes.push(m)}});
    const dayV=.02/(g.userData.sc||1);const vm=vienMat(dayV);
    meshes.forEach(m=>{const v=new THREE.Mesh(m.geometry,vm);v.visible=false;v.userData.vien=1;v.raycast=()=>{};m.add(v);m.userData.vienMesh=v});
    g.userData.meshes=meshes;
    // khung khối cơ bản
    than.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(than),sz=bb.getSize(new THREE.Vector3()),ct=bb.getCenter(new THREE.Vector3());
    const kg=new THREE.Group();const kk=khoiCua(id);kg.add(new THREE.Mesh(KHOI_GEO[kk],khoiMat));
    if(kk==='cau'){[[0,0],[Math.PI/2,0],[0,Math.PI/2]].forEach(([rx,ry])=>{const l=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(new THREE.EllipseCurve(0,0,.5,.5).getPoints(48).map(q=>new THREE.Vector3(q.x,q.y,0))),khoiLine);l.rotation.set(rx,ry,0);kg.add(l)})}else kg.add(new THREE.LineSegments(new THREE.EdgesGeometry(KHOI_GEO[kk],20),khoiLine));
    kg.scale.copy(sz).max(new THREE.Vector3(.05,.05,.05));kg.position.copy(ct);kg.visible=false;kg.traverse(o=>o.raycast=()=>{});g.add(kg);g.userData.khoiG=kg;g.userData.r0=Math.max(sz.x,sz.z)/2;g.userData.cao=sz.y;
    // vị trí gốc từng phần (để tách rời)
    meshes.forEach(m=>{m.userData.p0=m.position.clone()});
    g.position.set(x,0,z);g.scale.setScalar(k);g.rotation.y=r;scene.add(g);vat.push(g);apMau();apCheDo();return g}
  function boChon(){chon=null;vong.visible=false;$('#tvSel').classList.add('hide')}
  function chonVat(g){chon=g;$('#tvSel').classList.remove('hide');$('#tvSelTen').textContent=tenVat(g.userData.k);$('#tvSize').value=g.scale.x;$('#tvRot').value=Math.round((g.rotation.y*180/Math.PI+360)%360);
    const m=timMau(g.userData.k);const a=$('#tvNguon');a.classList.toggle('hide',!m?.nguon);if(m?.nguon){a.href=m.nguon}
    $('#tvTaiGlb').classList.toggle('hide',!g.userData.glb);$('#tvTach').classList.toggle('hide',(g.userData.meshes||[]).length<2);$('#tvTach').textContent=g.userData.tach?'Ghép lại':'Tách rời';capVong()}
  function capVong(){if(!chon)return;vong.visible=true;vong.position.x=chon.position.x;vong.position.z=chon.position.z;const s=chon.userData.r0*chon.scale.x/.55+.1;vong.scale.set(s,s,1)}
  function xoaHet(){vat.splice(0).forEach(g=>scene.remove(g));boChon()}
  const BO={goc:[['antique_ceramic_vase_01',-.35,-.35,1,0],['food_apple_01',.55,.25,1,.6],['lemon',-.85,.45,1,1.2]],
    khoi:[['hop',-1.1,-.3,1,.5],['cau',0,.4,1,0],['tru',1,-.4,1,0],['non',.2,-1.1,1,0]],
    am:[['jug_01',-.4,-.3,1,.4],['wooden_bowl_01',.7,.35,1,0],['food_pomegranate_01',.75,.3,1,0],['lemon',-1.1,.5,1,.8]],
    qua:[['food_apple_01',-.6,0,1,0],['food_pears_asian_01',.35,-.4,1,.3],['lemon',.75,.45,1,.5],['yellow_onion',-.1,.55,1,0],['food_avocado_01',-1.1,.4,1,.8]],
    tuong:[['marble_bust_01',-.5,-.4,1,.3],['horse_statue_01',.8,.1,1,-.5],['lambis_shell',-.1,.7,1,.4]],
    xua:[['vintage_oil_lamp',-.7,-.5,1,0],['alarm_clock_01',.5,-.2,1,-.3],['vintage_pocket_watch',.3,.6,1,.4],['Camera_01',-.6,.55,1,.9]]};
  let dangNap=0;
  async function napBo(arr){const my=++dangNap;xoaHet();$('#tvChip').textContent='Đang bày mẫu…';for(const a of arr){if(my!==dangNap)return;try{await taoVat(...a)}catch(e){toast('Chưa tải được '+tenVat(a[0]))}}$('#tvChip').textContent='Kéo vật để sắp xếp · Kéo nền để đổi góc nhìn'}
  const serialize=()=>vat.filter(g=>!nhap.has(g.userData.k)).map(g=>[g.userData.k,+g.position.x.toFixed(2),+g.position.z.toFixed(2),+g.scale.x.toFixed(2),+g.rotation.y.toFixed(2)]);

  /* ---------- gam màu (đổi màu khối & mẫu đơn giản; vật mẫu thật giữ màu thật) ---------- */
  const GAM={nong:['#e53935','#fb8c00','#fdd835','#d84315','#ec407a'],lanh:['#1e88e5','#26a69a','#5e35b1','#43a047','#4fc3f7'],ai:null};let gam='tu-nhien';
  function apMau(){let i=0;vat.forEach(g=>(g.userData.meshes||[]).forEach(m=>{if(!m.userData.paint)return;const pal=GAM[gam];const c=pal?pal[i++%pal.length]:m.userData.base;m.userData.cur=c;m.userData.std.color.set(c)}));apCheDo()}
  $('#gam').onclick=e=>{const b=e.target.closest('button');if(!b)return;gam=b.dataset.g;$$('#gam button').forEach(x=>x.classList.toggle('on',x===b));apMau()};
  /* ---------- chế độ nhìn ---------- */
  let cheDo='that';
  function apCheDo(){const gm=gradMap(+$('#tvBac').value);
    vat.forEach(g=>{g.userData.khoiG.visible=cheDo==='khoi';(g.userData.meshes||[]).forEach(m=>{m.userData.vienMesh.visible=cheDo==='net';const std=m.userData.std;
      if(cheDo==='dam')m.material=toonXam(std,gm);else if(cheDo==='net')m.material=trangMat;else{m.material=std;std.transparent=cheDo==='khoi'||std.userData.tr0;std.opacity=cheDo==='khoi'?Math.min(.55,std.userData.op0):std.userData.op0;std.needsUpdate=true}})});
    const dmNen=new THREE.MeshToonMaterial({color:'#bdbdbd',gradientMap:gm}),dmBan=new THREE.MeshToonMaterial({color:'#9e9e9e',gradientMap:gm});
    san.material=tuong.material=cheDo==='net'?nenMat.net:cheDo==='dam'?dmNen:nenMat.that;ban.material=cheDo==='net'?banMat.net:cheDo==='dam'?dmBan:banMat.that;
    bong.visible=cheDo!=='net';den.color.set(cheDo==='dam'?'#ffffff':MAU_DEN[$('#lMau .on')?.dataset.c||'am'])}
  $('#tvModes').addEventListener('click',e=>{const b=e.target.closest('button[data-m]');if(!b)return;cheDo=b.dataset.m;$$('#tvModes [data-m]').forEach(x=>x.classList.toggle('on',x===b));apCheDo();
    $('#tvHoi').textContent={that:'Nếu đưa đèn sang bên phải, bóng đổ của quả táo sẽ nằm ở đâu?',dam:'Chỗ nào trên mẫu đậm nhất? Chỗ nào sáng nhất? Bóng đổ đậm hay nhạt hơn phần tối của vật?',net:'Mỗi vật mẫu giống hình gì: tròn, vuông, chữ nhật hay tam giác?',khoi:'Bình gốm gần giống khối nào? Quả táo gần giống khối nào?'}[cheDo]});
  $('#tvBac').onchange=apCheDo;

  /* ---------- khung ngắm & xuất ảnh ---------- */
  let khung=false;
  function veKhung(){const b=$('#vfBox'),W=stage.clientWidth,H=stage.clientHeight,r=$('#vfHuong').value==='ngang'?297/210:210/297;let w=W*.86,h=w/r;if(h>H*.86){h=H*.86;w=h*r}b.style.width=w+'px';b.style.height=h+'px';b.classList.toggle('luoi',$('#vfLuoi').checked)}
  $('#tvKhung').onclick=()=>{khung=!khung;$('#vf').classList.toggle('hide',!khung);$('#tvKhung').classList.toggle('on',khung);veKhung()};
  $('#vfHuong').onchange=()=>{if(!khung)$('#tvKhung').click();else veKhung()};$('#vfLuoi').onchange=veKhung;
  function chupKhung(luoi=true){vong.visible=false;const bv=bong.visible;bong.visible=false;ren.render(scene,cam);bong.visible=bv;const src=ren.domElement,cr=src.getBoundingClientRect(),k=src.width/cr.width;
    let x=0,y=0,w=src.width,h=src.height;if(khung){const r=$('#vfBox').getBoundingClientRect();x=(r.left-cr.left)*k;y=(r.top-cr.top)*k;w=r.width*k;h=r.height*k}
    const c=document.createElement('canvas');c.width=Math.round(w);c.height=Math.round(h);const g=c.getContext('2d');g.drawImage(src,x,y,w,h,0,0,c.width,c.height);
    if(khung&&luoi&&$('#vfLuoi').checked){g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=Math.max(2,c.width/500);g.beginPath();[1,2].forEach(i=>{g.moveTo(c.width*i/3,0);g.lineTo(c.width*i/3,c.height);g.moveTo(0,c.height*i/3);g.lineTo(c.width,c.height*i/3)});g.stroke()}
    g.font=`600 ${Math.round(c.width/45)}px 'Be Vietnam Pro',sans-serif`;g.fillStyle='rgba(30,30,40,.55)';g.textAlign='right';g.fillText('@TK23KID',c.width-12,c.height-12);capVong();return c}
  $('#tvAnh').onclick=()=>luuAnh(chupKhung(),'mau-ve-tinh-vat.png');

  /* ---------- Đưa vào Tranh nhiều lớp: chụp vật đang chọn (hoặc cả bàn) theo góc máy hiện tại, nền trong suốt ---------- */
  function catNen(){const doi=chon?[chon]:vat;if(!doi.length)return null;const an=vat.filter(v=>!doi.includes(v)&&v.visible);an.forEach(v=>v.visible=false);const vv=vong.visible,bv=bong.visible,tv=tuong.visible,sv=san.visible,bnv=ban.visible,bg0=scene.background;vong.visible=bong.visible=tuong.visible=san.visible=ban.visible=false;
    const pr0=ren.getPixelRatio();ren.setPixelRatio(Math.max(2,pr0));
    const src=ren.domElement,w=src.width,h=src.height,doc=bg=>{scene.background=new THREE.Color(bg);ren.render(scene,cam);const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(src,0,0);return c.getContext('2d').getImageData(0,0,w,h)};
    let A,B;try{A=doc('#ffffff');B=doc('#000000')}finally{scene.background=bg0;an.forEach(v=>v.visible=true);vong.visible=vv;bong.visible=bv;tuong.visible=tv;san.visible=sv;ban.visible=bnv;ren.setPixelRatio(pr0);ren.render(scene,cam)}
    const o=new ImageData(w,h),a=A.data,b=B.data,d=o.data;let x0=w,y0=h,x1=-1,y1=-1;
    for(let i=0,p=0;i<a.length;i+=4,p++){const al=Math.max(0,Math.min(255,255-((a[i]-b[i])+(a[i+1]-b[i+1])+(a[i+2]-b[i+2]))/3));if(al<8)continue;const k=255/al;d[i]=Math.min(255,b[i]*k);d[i+1]=Math.min(255,b[i+1]*k);d[i+2]=Math.min(255,b[i+2]*k);d[i+3]=al;const x=p%w,y=(p/w)|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
    if(x1<0)return null;const t=document.createElement('canvas');t.width=w;t.height=h;t.getContext('2d').putImageData(o,0,0);const cw=x1-x0+1,ch=y1-y0+1,k=Math.min(1,900/Math.max(cw,ch));
    const c=document.createElement('canvas');c.width=Math.round(cw*k);c.height=Math.round(ch*k);c.getContext('2d').drawImage(t,x0,y0,cw,ch,0,0,c.width,c.height);return c}
  $('#tvVaoTranh').onclick=()=>{const c=catNen();if(!c){toast('Bàn chưa có vật mẫu nào.');return}const ten=chon?tenVat(chon.userData.k):'Bàn tĩnh vật';
    (window.__tk23VaoTranh||=[]).push({ten:'3D · '+ten,src:c});dispatchEvent(new CustomEvent('tk23-vaotranh'));toast('Đã đưa "'+ten+'" sang Tranh nhiều lớp.');location.hash='nhieu-lop'};
  /* ---------- 4 góc nhìn: trước · phải · sau · trên (vật đang chọn, hoặc cả bàn) ---------- */
  $('#tvGoc4').onclick=()=>{const doi=chon?[chon]:vat;if(!doi.length)return;const an=vat.filter(v=>!doi.includes(v));an.forEach(v=>v.visible=false);vong.visible=false;const bv=bong.visible;bong.visible=false;tuong.visible=san.visible=false;const bg0=scene.background;scene.background=new THREE.Color('#f4f1ea');
    const b=new THREE.Box3();doi.forEach(v=>b.expandByObject(v.children[0]));const c=b.getCenter(new THREE.Vector3()),s=b.getSize(new THREE.Vector3()),r=Math.max(s.x,s.y,s.z)*1.25+.2;
    const T=600,cv=document.createElement('canvas');cv.width=T*2;cv.height=T*2+90;const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,cv.width,cv.height);
    const rr=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});rr.setSize(T,T);rr.outputColorSpace=THREE.SRGBColorSpace;rr.toneMapping=THREE.ACESFilmicToneMapping;rr.shadowMap.enabled=true;
    const cc=new THREE.PerspectiveCamera(30,1,.05,100);const HU=[['Trước',[0,.25,1]],['Phải',[1,.25,0]],['Sau',[0,.25,-1]],['Trên',[0,1,.001]]];
    HU.forEach(([ten,d],i)=>{const v=new THREE.Vector3(...d).normalize().multiplyScalar(r*2.1);cc.position.copy(c).add(v);cc.lookAt(c);rr.render(scene,cc);g.drawImage(rr.domElement,(i%2)*T,90+Math.floor(i/2)*T);const x0=(i%2)*T,y0=90+Math.floor(i/2)*T;g.fillStyle='rgba(255,255,255,.85)';g.fillRect(x0+12,y0+12,ten.length*20+40,50);g.fillStyle='#1b1d2a';g.font="700 34px 'Be Vietnam Pro',sans-serif";g.fillText(ten,x0+28,y0+48)});
    g.strokeStyle='#ddd';g.lineWidth=3;g.beginPath();g.moveTo(T,90);g.lineTo(T,cv.height);g.moveTo(0,90+T);g.lineTo(cv.width,90+T);g.stroke();
    g.fillStyle='#1b1d2a';g.font="800 44px 'Baloo 2',sans-serif";g.fillText('4 góc nhìn · '+(chon?tenVat(chon.userData.k):'Bàn tĩnh vật'),20,60);g.font="600 24px 'Be Vietnam Pro',sans-serif";g.fillStyle='#777';g.textAlign='right';g.fillText('@TK23KID',cv.width-20,60);
    rr.dispose();an.forEach(v=>v.visible=true);bong.visible=bv;tuong.visible=san.visible=true;scene.background=bg0;capVong();luuAnh(cv,'4-goc-nhin.png')};

  /* ---------- tách rời / ghép lại ---------- */
  let hoatTach=[];
  $('#tvTach').onclick=()=>{if(!chon)return;const g=chon,ms=g.userData.meshes;g.userData.tach=!g.userData.tach;$('#tvTach').textContent=g.userData.tach?'Ghép lại':'Tách rời';
    const than=g.children[0];than.updateMatrixWorld(true);const tam=new THREE.Box3().setFromObject(than).getCenter(new THREE.Vector3());
    ms.forEach(m=>{const c=new THREE.Box3().setFromObject(m).getCenter(new THREE.Vector3());const d=c.sub(tam);d.y=Math.max(d.y,0)*.6;if(d.lengthSq()<1e-6)d.set(Math.random()-.5,.2,Math.random()-.5);d.normalize().multiplyScalar(.9);
      const inv=new THREE.Matrix4().copy(m.parent.matrixWorld).invert();const p=m.parent.worldToLocal(m.getWorldPosition(new THREE.Vector3()).add(g.userData.tach?d:new THREE.Vector3()));
      m.userData.dich=g.userData.tach?p:m.userData.p0.clone()});hoatTach=ms;if(g.userData.tach)toast('Bấm vào từng phần để xem tên.')};
  /* ---------- tải GLB ---------- */
  $('#tvTaiGlb').onclick=async()=>{if(!chon)return;const m=timMau(chon.userData.k);if(!m){toast('Mẫu tự nhập: thầy đã có tệp gốc trên máy.');return}
    if(m.glb.startsWith('ph:')){open(m.nguon,'_blank','noopener');toast('Tải GLB trên trang Poly Haven (miễn phí, CC0).');return}
    try{const blob=await (await fetch(m.glb)).blob();const dl=await window.claude?.use?.('downloads');if(dl){await dl.save({filename:m.id+'.glb',data:blob});toast('Đã lưu '+m.id+'.glb')}else toast('Trang này chưa được phép tải tệp xuống.')}catch(e){toast('Chưa tải được mô hình.')}};

  /* ---------- kéo thả & chọn ---------- */
  const ray=new THREE.Raycaster(),ptr=new THREE.Vector2(),matBan=new THREE.Plane(new THREE.Vector3(0,1,0),0),hit=new THREE.Vector3(),lech=new THREE.Vector3();let keo=null;
  const toaDo=e=>{const r=ren.domElement.getBoundingClientRect();ptr.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(ptr,cam)};
  ren.domElement.addEventListener('pointerdown',e=>{toaDo(e);const ds=ray.intersectObjects(vat,true).filter(h=>h.object.visible&&h.object.isMesh&&!h.object.userData.vien);
    if(ds.length){let o=ds[0].object;const phan=o;while(o.parent&&!o.userData.k)o=o.parent;chonVat(o);if(o.userData.tach){toast('Phần: '+(phan.name||'không tên').replace(/_/g,' '));return}keo=o;ctl.enabled=false;ray.ray.intersectPlane(matBan,hit);lech.copy(o.position).sub(hit);ren.domElement.setPointerCapture(e.pointerId)}});
  ren.domElement.addEventListener('pointermove',e=>{if(!keo)return;toaDo(e);if(ray.ray.intersectPlane(matBan,hit)){keo.position.x=THREE.MathUtils.clamp(hit.x+lech.x,-3.6,3.6);keo.position.z=THREE.MathUtils.clamp(hit.z+lech.z,-2.3,2.3);capVong()}});
  const tha=()=>{keo=null;ctl.enabled=true};ren.domElement.addEventListener('pointerup',tha);ren.domElement.addEventListener('pointercancel',tha);
  $('#tvSize').oninput=e=>{if(chon){chon.scale.setScalar(+e.target.value);capVong()}};
  $('#tvRot').oninput=e=>{if(chon)chon.rotation.y=+e.target.value*Math.PI/180};
  $('#tvBo').onclick=()=>{if(!chon)return;scene.remove(chon);vat.splice(vat.indexOf(chon),1);boChon()};
  $('#tvDup').onclick=async()=>{if(!chon)return;const g=await taoVat(chon.userData.k,THREE.MathUtils.clamp(chon.position.x+.6,-3.6,3.6),chon.position.z,chon.scale.x,chon.rotation.y);chonVat(g)};
  $('#tvMau').onchange=e=>{if(BO[e.target.value])napBo(BO[e.target.value]);e.target.value=''};
  const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}};
  $('#tvLuu').onclick=()=>toast(store.set('tk23-tinhvat2',serialize())?'Đã lưu bố cục trên máy này.':'Máy này không cho lưu.');
  $('#tvMo').onclick=()=>{const s=store.get('tk23-tinhvat2');if(s?.length){napBo(s);toast('Đã mở bố cục đã lưu.')}else toast('Chưa có bố cục nào được lưu.')};

  /* ---------- kho vật mẫu ---------- */
  $('#tvNhom').innerHTML='<option value="">Tất cả vật mẫu</option>'+Object.entries(NHOM).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');
  function iconDon(id){const c=document.createElement('canvas');c.width=120;c.height=90;const g=c.getContext('2d');g.fillStyle='#efe9dc';g.strokeStyle='#b9ad93';g.lineWidth=3;g.beginPath();
    if(id==='cau'||id==='cam'){g.fillStyle=id==='cam'?'#f08a1c':'#efe9dc';g.arc(60,46,30,0,7)}else if(id==='hop'){g.rect(34,22,52,52)}else if(id==='tru'){g.ellipse(60,24,26,8,0,0,7);g.rect(34,24,52,46);g.ellipse(60,70,26,8,0,0,7)}else if(id==='non'){g.moveTo(60,14);g.lineTo(88,72);g.lineTo(32,72);g.closePath()}else{g.moveTo(30,40);g.lineTo(90,40);g.lineTo(80,72);g.lineTo(40,72);g.closePath()}g.fill();g.stroke();return c}
  function iconTN(n){const c=document.createElement('canvas');c.width=160;c.height=120;const g=c.getContext('2d');g.fillStyle='#eef2e6';g.fillRect(0,0,160,120);
    if(n==='cay'){g.fillStyle='#5b8c3a';for(let i=0;i<5;i++){g.save();g.translate(80,96);g.rotate((i-2)*.42);g.beginPath();g.ellipse(0,-34,11,30,0,0,7);g.fill();g.restore()}g.fillStyle='#8a5a32';g.fillRect(76,84,8,22)}
    else{g.fillStyle=n==='tv'?'#9c9ca4':'#8f8676';g.beginPath();g.moveTo(32,96);g.lineTo(52,50);g.lineTo(86,38);g.lineTo(122,58);g.lineTo(132,96);g.closePath();g.fill();g.fillStyle='rgba(255,255,255,.25)';g.beginPath();g.moveTo(52,50);g.lineTo(86,38);g.lineTo(80,70);g.closePath();g.fill();if(n==='tv'){g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.arc(96,72,7,0,7);g.arc(66,82,5,0,7);g.fill()}}
    return c.toDataURL()}
  function veKho(){const n=$('#tvNhom').value,q=$('#tvTim').value.trim().toLowerCase(),box=$('#tvKho');box.textContent='';
    const them=(ten,hinh,bam,ma)=>{const b=document.createElement('button');b.className='sbO';b.append(hinh);const s=document.createElement('span');s.textContent=ten;b.append(s);b.onclick=bam;if(ma)tkHan.nut(b,'vat',ma,ten);box.append(b)};
    for(const m of MAU){if(n&&m.nhom!==n)continue;if(q&&!m.ten.toLowerCase().includes(q))continue;const im=new Image();im.alt='';im.loading='lazy';im.style.cssText='width:80px;height:60px;object-fit:contain';im.onerror=()=>{im.onerror=null;im.src=iconTN(m.nhom)};im.src=m.anh;them(m.ten+(m.glb.startsWith('ph:')&&!PH_DUOC?' ↗':''),im,async()=>{toast('Đang tải '+m.ten+'…');try{const g=await taoVat(m.id,(Math.random()-.5)*2,(Math.random()-.5)*1.2);chonVat(g)}catch(e){if(e?.message==='ph'){toast('Mẫu này mở ở bản cài đặt (tải trực tiếp từ Poly Haven).');open(BAN_CAI+'?mau='+encodeURIComponent(m.id)+'#tinh-vat','_blank','noopener')}else toast('Chưa tải được mô hình này.')}},m.id)}
    for(const[id,v]of nhap){if(n&&n!=='bo')continue;if(q&&!v.ten.toLowerCase().includes(q))continue;const c=document.createElement('canvas');c.width=80;c.height=60;them(v.ten+' (nhập)',c,async()=>{const g=await taoVat(id,0,.3);chonVat(g)})}
    if(!n||n==='khoi')for(const[id,v]of Object.entries(DON)){if(q&&!v.ten.toLowerCase().includes(q))continue;const c=iconDon(id);c.style.cssText='width:80px;height:60px';them(v.ten,c,async()=>{const g=await taoVat(id,(Math.random()-.5)*2,(Math.random()-.5)*1.2);chonVat(g)},id)}}
  $('#tvNhom').onchange=veKho;$('#tvTim').oninput=veKho;
  /* ---------- nhập mẫu GLB & ảnh quan sát ---------- */
  let demNhap=0;
  $('#tvNhapGlb').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const buf=await f.arrayBuffer();const gltf=await new Promise((ok,no)=>loader.parse(buf,'',ok,no));const id='nhap'+(++demNhap);
      nhap.set(id,{ten:f.name.replace(/\.[^.]+$/,'').slice(0,30),gltf,m:.3,khoi:'hop'});const g=await taoVat(id,0,.3);chonVat(g);veKho();toast('Đã đưa mẫu lên bàn. Mẫu nhập chỉ có trong lần mở này.')}catch(err){toast('Không đọc được tệp này. Dùng GLB 2.0, không nén Draco.')}e.target.value=''};
  const anhQS=[];
  $('#tvAnhQS').onchange=e=>{[...e.target.files].slice(0,8).forEach(f=>anhQS.push({ten:f.name,url:URL.createObjectURL(f)}));e.target.value='';if(anhQS.length)moAnhQS(anhQS.length-1)};
  function moAnhQS(i){let o=$('#tvQS');if(!o){o=document.createElement('div');o.id='tvQS';o.className='modal';o.innerHTML='<div><div class="row"><h3 style="font-size:22px">Ảnh quan sát</h3><button style="flex:0 0 auto" data-q="dong">Đóng ✕</button></div><img alt="Ảnh quan sát vật mẫu"><div class="row"><button data-q="truoc">‹ Ảnh trước</button><span class="note" style="text-align:center"></span><button data-q="sau">Ảnh sau ›</button></div></div>';document.body.append(o);
      o.addEventListener('click',ev=>{const q=ev.target.dataset.q;if(ev.target===o||q==='dong')o.classList.add('hide');if(q==='truoc')hien(o.dataset.i-1);if(q==='sau')hien(+o.dataset.i+1)})}
    const hien=k=>{if(!anhQS.length)return;k=(k+anhQS.length)%anhQS.length;o.dataset.i=k;o.querySelector('img').src=anhQS[k].url;o.querySelector('.note').textContent=`${k+1} / ${anhQS.length} · ${anhQS[k].ten}`};hien(i);o.classList.remove('hide')}
  $('#tvXemQS').onclick=()=>{if(!anhQS.length){toast('Chưa có ảnh quan sát. Bấm "Ảnh quan sát" để chọn tối đa 8 ảnh.');return}moAnhQS(0)};

  /* ---------- vòng vẽ ---------- */
  function coGian(){const w=stage.clientWidth,h=stage.clientHeight;if(!w)return;ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();if(khung)veKhung()}
  new ResizeObserver(coGian).observe(stage);datDen();
  ren.setAnimationLoop(()=>{if(stage.offsetParent===null)return;hoatTach.forEach(m=>{if(m.userData.dich)m.position.lerp(m.userData.dich,.12)});ctl.update();ren.render(scene,cam)});
  veKho();
  {const qm=new URLSearchParams(location.search).get('mau');if(qm&&timMau(qm)&&tkHan.co('vat',qm))setTimeout(()=>taoVat(qm,0,.3).then(g=>{chonVat(g);toast('Đã đặt mẫu '+timMau(qm).ten+' lên bàn.')}).catch(()=>toast('Chưa tải được mẫu này.')),400)}
  const h=window.claude?.hot?.data;await napBo(h?.scene?.length?h.scene:BO.goc);
  window.claude?.hot?.snapshot?.(()=>({scene:serialize()}));

  /* ---------- AI ---------- */
  function moTa(){const az=+$('#lAz').value,el=+$('#lEl').value;const vt=g=>`${g.position.x<-.8?'bên trái':g.position.x>.8?'bên phải':'ở giữa'}, ${g.position.z<-.5?'phía sau':g.position.z>.5?'phía trước':'hàng giữa'}`;
    return `Vật mẫu: ${vat.map(g=>tenVat(g.userData.k)+' ('+vt(g)+')').join('; ')||'chưa có'}. Đèn chiếu từ ${az<-30?'bên trái':az>30?'bên phải':'chính diện'}${Math.abs(az)>120?' (phía sau)':''}, ${el>60?'cao':el<25?'thấp':'vừa'}. Chế độ đang xem: ${cheDo}.`}
  $('#aiHoi').onclick=async()=>{const s=ctx.sample();if(!s){toast('Trợ lý AI chỉ chạy khi mở trang trong Claude.');return}const o=$('#aiTvOut');o.classList.remove('hide');o.textContent='Đang nghĩ…';
    try{await s(`${ctx.NEN}\n\nTiết học lớp ${ctx.lop()}, các bé quan sát bàn tĩnh vật 3D trên màn hình. ${moTa()}\n\nHãy viết 4 câu hỏi quan sát ngắn, đi từ dễ đến khó (hình dáng, vị trí trước sau, sáng tối – bóng đổ, màu sắc), hợp lứa tuổi lớp ${ctx.lop()}. Sau đó 1 dòng "Gợi ý cho thầy:" nêu một thay đổi nên thử trên bàn mẫu (dời đèn hoặc vật) để các bé thấy rõ hơn. Chỉ trả về nội dung, đánh số câu hỏi.`,{onText:({text})=>o.textContent=text})}catch(e){o.textContent=ctx.aiLoi(e)}};
  $('#aiBoCuc').onclick=async()=>{const s=ctx.sample();if(!s){toast('Trợ lý AI chỉ chạy khi mở trang trong Claude.');return}const o=$('#aiTvOut');o.classList.remove('hide');o.textContent='Đang xem bố cục…';
    try{const c=chupKhung(false);const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.85));
      await s(`${ctx.NEN}\n\nĐây là ảnh chụp bố cục tĩnh vật thầy bày cho các bé lớp ${ctx.lop()} vẽ${khung?' (đã cắt theo khung giấy A4)':''}. ${moTa()}\n\nNhận xét bố cục trong 4–6 dòng: mảng chính – phụ, khoảng cách các vật, vật che nhau trước sau, cân bằng trái phải, chỗ trống. Kết thúc bằng 1–2 việc cụ thể nên chỉnh.`,{images:[blob],onText:({text})=>o.textContent=text})}catch(e){o.textContent=ctx.aiLoi(e)}};
  return {moTa,chupKhung,datGamAI(pal){GAM.ai=pal;$('#gamAi').classList.remove('hide');$('#gamAi').click();toast('Bảng màu AI áp cho khối và mẫu đơn giản; vật mẫu thật giữ màu thật.')}};
}
