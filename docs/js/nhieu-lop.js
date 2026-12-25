/* TK23KID · Phòng "Tranh nhiều lớp": dựng tranh từ các lớp giấy cắt, ẩn lớp để đoán, xem chiều sâu xa–gần. */
import {HINH,TEN_NHOM,timHinh,anhHinh,xoaNen,catVua,docAnh} from './thu-vien-hinh.js';
import './hinh-them.js';
import {PHONG} from './chu-de-sa-ban.js';
import {CHAT,DONG,apChatLieu,goiYChat,goiYDong,lech} from './vat-lieu.js';
import {veUon,KHUNG} from './lam-viec.js';

const W=1600,H=1000;
const SAU={nen:0,troi:.12,xa:.28,giua:.6,gan:1};
const MAU={
  'xom-ven-song':{ten:'Xóm ven sông',lop:[['nen-troi'],['mat-troi',1280,170,.8],['may',330,150,.9,{troi:14}],['may',960,110,.65,{troi:9}],['chim',700,220,.8,{troi:26}],['hang-cay-xa',800,480,1.08],['nen-dong'],['nen-song'],['nen-duong'],['cay-dua',250,470,.85],['nha-ngoi',560,540,.62],['cay-dua',1380,470,.78],['cau',1160,660,.55],['ghe',880,745,.62,{troi:16}],['nguoi-non-la',640,820,.55],['con-co',1420,850,.55],['lua',190,905,.8],['hoa-dai',1330,930,.75],['bui-co',90,955,.8]]},
  'pho-nho':{ten:'Phố nhỏ của em',lop:[['nen-troi'],['mat-troi',1350,160,.7],['may',380,140,.8,{troi:12}],['dieu',1040,250,.6],['hang-cay-xa',800,500,1.08],['nen-dong'],['nen-duong'],['nha-pho',260,520,.85],['nha-pho',500,545,.75,{lat:1}],['cay-xanh',880,560,.75],['nha-ngoi',1240,580,.7],['cay-phuong',1470,610,.6],['be-gai',690,850,.65],['be-trai',860,860,.65],['hoa-dai',1300,935,.75],['bui-co',120,955,.8]]},
  'san-truong':{ten:'Sân trường em',lop:[['nen-troi'],['mat-troi',180,150,.7],['may',1250,130,.8,{troi:10}],['dieu',1100,260,.55],['hang-cay-xa',800,470,1.08],['nen-dong'],['truong-hoc',800,470,.95],['cay-phuong',230,560,.85],['cay-phuong',1380,560,.85,{lat:1}],['be-trai',640,850,.65],['be-gai',960,850,.65],['hoa-dai',330,930,.7],['hoa-dai',1280,930,.7],['bui-co',800,960,.8]]},
  'trong':{ten:'Tranh trống',lop:[['nen-troi']]}
};

export async function khoiDong(ctx){
  const {$,$$,toast,luuAnh}=ctx;
  await (await import('./kho-anh-ai.js')).napKhoAI();
  const cv=$('#nlCanvas'),g=cv.getContext('2d');cv.width=W;cv.height=H;
  let lop=[],chon=null,demId=0,troi=true,chieuSau=false,doan=null;const lich=[];
  const chuot={x:.5,y:.5};

  async function taoLop(id,x,y,s=1,ex={}){const h=timHinh(id);const src=await anhHinh(id,h.nhom==='nen'?1:2);
    const dong=ex.dong??(goiYDong(id,h)||(ex.troi?'troi':''));
    return {uid:++demId,id,ten:h.ten,nhom:h.nhom,src,w0:h.w,h0:h.h,x:x??W/2,y:y??H/2,s:h.nhom==='nen'?1:s,lat:!!ex.lat,an:false,khoa:h.nhom==='nen',troi:ex.troi||(dong==='troi'?12:0),dong,vl:ex.vl||'goc',pha:Math.random(),sau:SAU[h.nhom]}}
  /* "ảnh Gemini tái chế": thay hình vẽ bằng ảnh Gemini cùng tên trong kho (mới nhất trước), giữ bố cục của tranh mẫu */
  const KHOP={'cay-dua':/dừa/i,'nha-ngoi':/nhà/i,'ghe':/xuồng|thuyền|ghe/i,'nguoi-non-la':/nón lá|người/i,'con-co':/\bcò\b|con cò/i,'cau':/cầu/i,'lua':/lúa/i,'chim':/chim/i,'cay-xanh':/cây xanh|cây bàng/i,'cay-phuong':/phượng/i,'be-gai':/bé gái/i,'be-trai':/bé trai/i,'hoa-dai':/hoa/i,'nha-pho':/nhà phố/i,'truong-hoc':/trường/i};
  const MAU_PHONG={'xom-ven-song':'ven-song','pho-nho':'pho','san-truong':'san-truong'};
  /* phông Gemini đã vẽ sẵn những hình này, dựng thêm sẽ bị trùng và lơ lửng */
  const TRUNG={'san-truong':['truong-hoc'],'pho-nho':['nha-ngoi']};
  const TEN_PHONG={'xom-ven-song':/ven sông|sông/i,'pho-nho':/phố/i,'san-truong':/trường/i};
  function anhAI(re,nen){const ds=HINH.filter(h=>h.ai&&(nen?h.nhom==='nen':h.nhom!=='nen')&&re.test(h.ten.replace(/^★\s*/,'')));ds.sort((a,b)=>/tái chế|đất nặn|giấy báo|que kem|carton/i.test(b.ten)-/tái chế|đất nặn|giấy báo|que kem|carton/i.test(a.ten));return ds[0]}
  async function napMau(k){const tc=k.endsWith('-tc'),ai=k.endsWith('-ai'),goc=tc||ai?k.slice(0,-3):k,m=MAU[goc];lop=[];chon=null;
    const pid=MAU_PHONG[goc],phong=ai?((PHONG[pid]?.thayAI&&timHinh('ai-'+PHONG[pid].thayAI+'-nen'))||anhAI(TEN_PHONG[goc]||/./,true)):null;let daPhong=false,thay=0;
    for(const a of m.lop){const h0=timHinh(a[0]);
      if(phong&&TRUNG[goc]?.includes(a[0]))continue;
      if(phong&&(h0?.nhom==='nen'||a[0]==='hang-cay-xa')){if(!daPhong){lop.push(await taoLop(phong.id));daPhong=true;thay++}continue}
      const h=ai&&KHOP[a[0]]&&!h0?.thayAI?anhAI(KHOP[a[0]]):null;if(h0?.thayAI)thay++;
      if(h){const s=(a[3]||1)*(h0?.h||h.h)/h.h;const l=await taoLop(h.id,a[1],a[2],s,{lat:a[4]?.lat,dong:goiYDong(a[0])||undefined});lop.push(l);thay++;continue}
      const ha=phong&&goc!=='xom-ven-song'&&h0?.nhom==='giua'?50:0; /* hạ chân nhà, cây xuống mặt đất của phông Gemini */
      const l=await taoLop(a[0],a[1],ha?a[2]+ha:a[2],a[3],a[4]||{});if(tc||ai)l.vl=goiYChat(l.id,l.nhom,timHinh(l.id));lop.push(l)}
    lich.length=0;ghi();veDs();if(ai)toast(thay?`Đã thay ${thay} hình bằng ảnh Gemini trong kho; hình còn lại đổi sang chất liệu tái chế.`:'Kho chưa có ảnh Gemini hợp với tranh này; đã dùng chất liệu tái chế.')}
  const chup=()=>lop.map(l=>({...l}));
  function ghi(){lich.push(chup());if(lich.length>40)lich.shift()}
  function hoanTac(){if(lich.length<2){toast('Chưa có bước nào để hoàn tác.');return}lich.pop();lop=lich[lich.length-1].map(l=>({...l}));chon=lop.find(l=>l.uid===chon?.uid)||null;veDs()}

  // vẽ
  let t0=performance.now(),tg=0;
  const KHONG={x:0,y:0,rot:0,quay:false,sy:1};
  const dongCua=l=>(troi&&l.dong&&l.dong!=='troi'&&l._o&&keo?.l!==l)?l._o:KHONG;
  const anhCua=l=>apChatLieu(l.src,l.vl);
  function viTri(l){const o=dongCua(l);let x=l.x+o.x,y=l.y+o.y;if(chieuSau){const k=l.sau*60;x+=(chuot.x-.5)*k*2;y+=(chuot.y-.5)*k*.6}return[x,y]}
  function ve(xuat=false){g.clearRect(0,0,W,H);g.fillStyle='#fff';g.fillRect(0,0,W,H);
    for(const l of lop){if(l.an&&!xuat&&l!==doan?.l)continue;if(l.an)continue;const[x,y]=viTri(l),w=l.w0*l.s,h=l.h0*l.s;
      const o=dongCua(l);g.save();g.translate(x,y+h/2);g.rotate(o.rot);g.scale((l.lat?-1:1)*(o.quay?-1:1),o.sy);
      if(l.nhom!=='nen'){g.shadowColor='rgba(40,30,20,.28)';g.shadowBlur=14;g.shadowOffsetX=5;g.shadowOffsetY=7}
      if(o.lam&&!xuat)g.drawImage(veUon(anhCua(l),o.lam),-w*KHUNG.rong/2,-h*KHUNG.cao,w*KHUNG.rong,h*KHUNG.cao);else g.drawImage(anhCua(l),-w/2,-h,w,h);g.restore()}
    if(doan&&!xuat){const l=doan.l,w=l.w0*l.s,h=l.h0*l.s;const[x,y]=viTri(l);g.save();g.setLineDash([18,12]);g.lineWidth=6;g.strokeStyle='#e2412b';g.strokeRect(x-w/2,y-h/2,w,h);g.fillStyle='rgba(255,255,255,.55)';g.fillRect(x-w/2,y-h/2,w,h);g.fillStyle='#e2412b';g.font="800 140px 'Baloo 2',sans-serif";g.textAlign='center';g.textBaseline='middle';g.fillText('?',x,y);g.restore()}
    if(chon&&!xuat&&!chon.an){const l=chon,[x,y]=viTri(l),w=l.w0*l.s,h=l.h0*l.s;g.save();g.lineWidth=4;g.strokeStyle='#2340c8';g.setLineDash([14,8]);g.strokeRect(x-w/2,y-h/2,w,h);g.setLineDash([]);g.fillStyle='#fff';g.strokeStyle='#2340c8';
      if(!l.khoa){g.beginPath();g.arc(x+w/2,y+h/2,18,0,7);g.fill();g.stroke()}g.restore()}
    if(xuat){g.font="600 22px 'Be Vietnam Pro',sans-serif";g.fillStyle='rgba(40,40,50,.55)';g.textAlign='right';g.fillText('@TK23KID',W-18,H-16)}}
  function vong(t){const dt=Math.min(.05,(t-t0)/1000);t0=t;tg+=dt;
    if(cv.offsetParent!==null){if(troi)for(const l of lop){if(l.dong&&l.dong!=='troi'){l._o=lech(l.dong,tg,l.pha||0,.55+(l.sau??.6)*.55,1);continue}if(!l.troi)continue;l.x+=l.troi*dt;const w=l.w0*l.s;if(l.x-w/2>W)l.x=-w/2}
      if(chieuSau&&!keo&&Date.now()-diChuot>2500){chuot.x=.5+Math.sin(tg*.6)*.45;chuot.y=.5+Math.cos(tg*.4)*.2}ve()}
    requestAnimationFrame(vong)}
  requestAnimationFrame(vong);

  // danh sách lớp
  function veDs(){const box=$('#nlDs');box.textContent='';$('#nlSoLop').textContent=`${lop.length} lớp · trên cùng là lớp gần nhất`;
    [...lop].reverse().forEach(l=>{const r=document.createElement('div');r.className='nlRow'+(l===chon?' on':'');
      const ten=document.createElement('button');ten.className='nlTen';ten.textContent=(l.khoa?'🔒 ':'')+l.ten;ten.title=TEN_NHOM[l.nhom]||'';ten.onclick=()=>{chon=l;veDs();capNhatSel()};
      const an=document.createElement('button');an.className='nlAn';an.textContent=l.an?'Hiện':'Ẩn';an.setAttribute('aria-label',(l.an?'Hiện ':'Ẩn ')+l.ten);an.onclick=()=>{l.an=!l.an;ghi();veDs()};
      const k=document.createElement('button');k.className='nlAn';k.textContent=l.khoa?'Mở khóa':'Khóa';k.onclick=()=>{l.khoa=!l.khoa;ghi();veDs()};
      r.append(ten,an,k);box.append(r)});capNhatSel()}
  function capNhatSel(){const c=chon&&!chon.khoa;$('#nlSel').classList.toggle('hide',!c);if(c){$('#nlCo').value=chon.s;$('#nlSelTen').textContent=chon.ten;$('#nlChat').value=chon.vl||'goc';$('#nlDongSel').value=chon.dong||''}}

  // tương tác chuột / chạm
  const toaDo=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]};
  function trungLop(px,py){for(let i=lop.length-1;i>=0;i--){const l=lop[i];if(l.an||l.khoa)continue;const[x,y]=viTri(l),w=l.w0*l.s,h=l.h0*l.s;
      if(px<x-w/2||px>x+w/2||py<y-h/2||py>y+h/2)continue;let u=(px-(x-w/2))/w;if(l.lat)u=1-u;const v=(py-(y-h/2))/h;
      try{const a=l.src.getContext('2d').getImageData(Math.floor(u*l.src.width),Math.floor(v*l.src.height),1,1).data[3];if(a>20)return l}catch(e){return l}}return null}
  let keo=null,diChuot=0;
  cv.addEventListener('pointerdown',e=>{const[px,py]=toaDo(e);
    if(chon&&!chon.khoa){const[x,y]=viTri(chon),w=chon.w0*chon.s,h=chon.h0*chon.s;if(Math.hypot(px-(x+w/2),py-(y+h/2))<34){keo={loai:'co',l:chon,d0:Math.hypot(px-x,py-y),s0:chon.s};cv.setPointerCapture(e.pointerId);return}}
    const l=trungLop(px,py);chon=l;veDs();if(l){keo={loai:'di',l,dx:l.x-px,dy:l.y-py};cv.setPointerCapture(e.pointerId)}});
  cv.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();chuot.x=(e.clientX-r.left)/r.width;chuot.y=(e.clientY-r.top)/r.height;diChuot=Date.now();if(!keo)return;const[px,py]=toaDo(e);
    if(keo.loai==='di'){keo.l.x=px+keo.dx;keo.l.y=py+keo.dy}else{const[x,y]=viTri(keo.l);keo.l.s=Math.max(.08,Math.min(4,keo.s0*Math.hypot(px-x,py-y)/keo.d0)); $('#nlCo').value=keo.l.s}});
  const tha=()=>{if(keo){ghi();keo=null}};cv.addEventListener('pointerup',tha);cv.addEventListener('pointercancel',tha);

  // nút
  $('#nlMau').onchange=e=>{const v=e.target.value;if(MAU[v.replace(/-(tc|ai)$/,'')])napMau(v)};
  const veDsHinh=()=>{const ai=HINH.filter(h=>h.ai);$('#nlHinh').innerHTML=(ai.length?`<optgroup label="★ Ảnh Gemini">${ai.map(h=>`<option value="${h.id}">${h.ten}</option>`).join('')}</optgroup>`:'')+['troi','xa','giua','gan','nen'].map(n=>`<optgroup label="${TEN_NHOM[n]}">${HINH.filter(h=>h.nhom===n&&!h.ai).map(h=>`<option value="${h.id}">${h.ten}</option>`).join('')}</optgroup>`).join('')};veDsHinh();addEventListener('tk23-anhai',veDsHinh);
  $('#nlThem').onclick=async()=>{const id=$('#nlHinh').value,h=timHinh(id);const l=await taoLop(id,W/2+(Math.random()-.5)*300,h.nhom==='troi'?220:h.nhom==='gan'?820:620,h.nhom==='gan'?.65:h.nhom==='giua'?.7:.8);
    if(h.nhom==='nen'){let i=0;while(i<lop.length&&lop[i].nhom==='nen')i++;lop.splice(i,0,l)}else lop.push(l);chon=l;ghi();veDs()};
  $('#nlNhap').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const im=await docAnh(f);let c=$('#nlXoaNen').checked?catVua(xoaNen(im)):(()=>{const k=Math.min(1,1400/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c})();
      const k=480/Math.max(c.width,c.height);const l={uid:++demId,id:'anh',ten:f.name.replace(/\.[^.]+$/,'').slice(0,28)||'Ảnh nhập',nhom:'gan',src:c,w0:c.width*k,h0:c.height*k,x:W/2,y:H*.62,s:1,lat:false,an:false,khoa:false,troi:0,sau:.8};lop.push(l);chon=l;ghi();veDs();toast('Đã thêm ảnh thành một lớp mới.')}catch(err){toast('Không đọc được ảnh này.')}e.target.value=''};
  const doiLop=d=>{if(!chon)return;const i=lop.indexOf(chon),j=i+d;if(j<0||j>=lop.length)return;[lop[i],lop[j]]=[lop[j],lop[i]];ghi();veDs()};
  $('#nlLui').onclick=()=>doiLop(-1);$('#nlTien').onclick=()=>doiLop(1);
  $('#nlDoi').onclick=()=>{if(!chon)return;const l={...chon,uid:++demId,x:chon.x+60,y:chon.y+20,khoa:false,pha:Math.random()};lop.splice(lop.indexOf(chon)+1,0,l);chon=l;ghi();veDs()};
  $('#nlLat').onclick=()=>{if(!chon)return;chon.lat=!chon.lat;ghi()};
  $('#nlXoa').onclick=()=>{if(!chon)return;lop.splice(lop.indexOf(chon),1);chon=null;ghi();veDs()};
  $('#nlCo').oninput=e=>{if(chon)chon.s=+e.target.value};
  $('#nlChat').innerHTML=Object.entries(CHAT).map(([k,t])=>`<option value="${k}">${t}</option>`).join('');$('#nlDongSel').innerHTML=Object.entries(DONG).map(([k,t])=>`<option value="${k}">${t}</option>`).join('');
  $('#nlChat').onchange=e=>{if(!chon)return;chon.vl=e.target.value;ghi()};
  $('#nlDongSel').onchange=e=>{if(!chon)return;chon.dong=e.target.value;if(chon.dong==='troi'&&!chon.troi)chon.troi=14;chon.pha=chon.pha??Math.random();ghi();if(!troi)$('#nlTroi').click()};
  $('#nlChatCa').onclick=()=>{const k=$('#nlChatKieu').value;for(const l of lop)l.vl=k==='taiche'?goiYChat(l.id,l.nhom,timHinh(l.id)):k;ghi();capNhatSel();toast(k==='goc'?'Đã trả cả tranh về giấy màu.':'Đã đổi chất liệu cho cả tranh.')};
  $('#nlDongCa').onclick=()=>{let n=0;for(const l of lop){const d=goiYDong(l.id,timHinh(l.id));if(d&&!l.dong){l.dong=d;l.pha=Math.random();if(d==='troi'&&!l.troi)l.troi=12;n++}}ghi();capNhatSel();if(!troi)$('#nlTroi').click();toast(n?`Đã cho ${n} hình chuyển động.`:'Các hình đã có chuyển động sẵn.')};$('#nlCo').onchange=ghi;
  $('#nlHoanTac').onclick=hoanTac;
  $('#nlTroi').onclick=()=>{troi=!troi;$('#nlTroi').textContent=troi?'Dừng chuyển động':'Cho chuyển động';$('#nlTroi').classList.toggle('on',!troi)};
  $('#nlSau').onclick=()=>{chieuSau=!chieuSau;$('#nlSau').classList.toggle('on',chieuSau);toast(chieuSau?'Di chuột qua tranh: lớp gần dịch nhiều, lớp xa dịch ít.':'Đã tắt xem chiều sâu.')};
  $('#nlDoan').onclick=()=>{if(doan){doan.l.an=false;toast('Lớp vừa ẩn là: '+doan.l.ten);doan=null;$('#nlDoan').textContent='Đoán lớp ẩn';veDs();return}
    const c=lop.filter(l=>l.nhom!=='nen'&&!l.an);if(!c.length)return;const l=c[Math.floor(Math.random()*c.length)];l.an=true;doan={l};chon=null;$('#nlDoan').textContent='Lật đáp án';veDs();toast('Một lớp vừa bị ẩn. Các bé đoán xem đó là hình gì?')};
  $('#nlPng').onclick=()=>{ve(true);const c=document.createElement('canvas');c.width=W;c.height=H;c.getContext('2d').drawImage(cv,0,0);ve();luuAnh(c,'tranh-nhieu-lop.png')};
  $('#nlFull').onclick=()=>{const s=$('#nlStage');(document.fullscreenElement?document.exitFullscreen():s.requestFullscreen?.())?.catch?.(()=>toast('Trình duyệt chưa cho toàn màn hình ở đây.'))};
  addEventListener('keydown',e=>{if(cv.offsetParent===null||/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName))return;if((e.ctrlKey||e.metaKey)&&e.key==='z'){e.preventDefault();hoanTac()}if(e.key==='Delete'&&chon&&!chon.khoa){$('#nlXoa').click()}});
  // AI
  $('#nlAi').onclick=async()=>{const s=ctx.sample();if(!s){toast('Trợ lý AI chỉ chạy khi mở trang trong Claude.');return}const o=$('#nlAiOut');o.classList.remove('hide');o.textContent='Đang xem tranh…';
    const ds=[...lop].reverse().filter(l=>!l.an).map(l=>`${l.ten} (${TEN_NHOM[l.nhom]||'ảnh nhập'})`).join('; ');
    try{ve(true);const c=document.createElement('canvas');c.width=800;c.height=500;c.getContext('2d').drawImage(cv,0,0,800,500);ve();const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.85));
      await s(`${ctx.NEN}\n\nĐây là bức tranh ghép nhiều lớp giấy cắt cho các bé lớp ${ctx.lop()}. Các lớp từ gần ra xa: ${ds}.\n\nViết: (1) 3 câu hỏi giúp các bé nhận ra tiền cảnh, trung cảnh, hậu cảnh và vì sao hình ở xa nhỏ hơn; (2) 1 trò "ẩn lớp – đoán hình" thầy tổ chức trong 2 phút; (3) 1 gợi ý sắp xếp lại để bố cục cân đối hơn. Ngắn gọn, đánh số.`,{images:[blob],onText:({text})=>o.textContent=text})}catch(e){o.textContent=ctx.aiLoi(e)}};
  /* ---------- Lưu / mở tranh: giữ nguyên từng lớp để mở ra sửa tiếp ---------- */
  let db=null,assets=null;try{db=await window.claude?.use?.('db')}catch(e){}try{assets=await window.claude?.use?.('assets')}catch(e){}
  const urlAsset=id=>__blobURL(id);
  const THUOC=['x','y','s','lat','an','khoa','troi','dong','vl'];
  const taiAnh=u=>new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=no;im.src=u});
  const thanhCanvas=src=>{if(src instanceof HTMLCanvasElement)return src;const c=document.createElement('canvas');c.width=src.naturalWidth||src.width;c.height=src.naturalHeight||src.height;c.getContext('2d').drawImage(src,0,0);return c};
  const laAnh=l=>l.id==='anh'||!timHinh(l.id);
  async function goiLop(l,cach){const o={id:l.id};THUOC.forEach(k=>o[k]=l[k]);
    if(laAnh(l)){Object.assign(o,{id:'anh',ten:l.ten,nhom:l.nhom,w0:l.w0,h0:l.h0,sau:l.sau});
      if(cach==='db'){if(!l.asset){const blob=await new Promise(r=>thanhCanvas(l.src).toBlob(r,'image/png'));l.asset=(await assets.upload(blob)).id}o.asset=l.asset}
      else o.data=thanhCanvas(l.src).toDataURL('image/png')}
    return o}
  async function moLop(o){if(o.id!=='anh'){if(!timHinh(o.id))return null;const l=await taoLop(o.id,o.x,o.y,o.s,{lat:o.lat,troi:o.troi,dong:o.dong??'',vl:o.vl});l.an=!!o.an;l.khoa=!!o.khoa;return l}
    const src=await taiAnh(o.data||urlAsset(o.asset));return {uid:++demId,id:'anh',ten:o.ten||'Ảnh',nhom:o.nhom||'gan',src,w0:o.w0||src.width,h0:o.h0||src.height,x:o.x,y:o.y,s:o.s||1,lat:!!o.lat,an:!!o.an,khoa:!!o.khoa,troi:o.troi||0,dong:o.dong||'',vl:o.vl||'goc',pha:Math.random(),sau:o.sau??.8,asset:o.asset}}
  async function moTranh(t){const moi=[];let thieu=0;for(const o of t.lop||[]){try{const l=await moLop(o);if(l)moi.push(l);else thieu++}catch(e){thieu++}}
    lop=moi;chon=null;lich.length=0;ghi();veDs();$('#nlTen').value=t.ten||'';toast('Đã mở "'+(t.ten||'tranh')+'"'+(thieu?` (thiếu ${thieu} lớp)`:'')+'.')}
  let dsLuu=[];
  const veDsLuu=()=>{const sel=$('#nlDsLuu'),cu=sel.value;sel.innerHTML=dsLuu.length?dsLuu.map(t=>`<option value="${t.id}">${t.ten.replace(/</g,'&lt;')} · ${new Date(t.luc).toLocaleDateString('vi-VN')}</option>`).join(''):'<option value="">Chưa có tranh nào được lưu</option>';if(dsLuu.some(t=>t.id===cu))sel.value=cu};
  veDsLuu();
  try{db?.collection('tranhnl').onSnapshot(sn=>{dsLuu=sn.docs.map(d=>({...d.data(),id:d.id})).sort((a,b)=>b.luc-a.luc);veDsLuu()},()=>{})}catch(e){}
  $('#nlLuu').onclick=async e=>{if(!lop.length){toast('Tranh chưa có lớp nào.');return}if(!db||!assets){toast('Chỗ lưu chưa sẵn sàng. Thầy dùng "Tải tệp tranh" nhé.');return}
    const ten=$('#nlTen').value.trim()||('Tranh '+new Date().toLocaleString('vi-VN',{hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit'}));const b=e.target;b.disabled=true;b.textContent='Đang lưu…';
    try{const ds=[];for(const l of lop)ds.push(await goiLop(l,'db'));const cung=dsLuu.find(t=>t.ten===ten);const id=cung?cung.id:'t'+Date.now();
      await db.doc('tranhnl/'+id).set({ten,luc:Date.now(),lop:ds});$('#nlTen').value=ten;toast((cung?'Đã lưu đè ':'Đã lưu ')+'"'+ten+'" ('+ds.length+' lớp).')}
    catch(err){toast(/permission|quyền|denied|admin/i.test(err?.message||'')?'Chỉ chủ trang lưu được tranh. Các em bấm "Tải tệp tranh" để giữ bài.':'Chưa lưu được: '+(err?.message||err))}
    finally{b.disabled=false;b.textContent='Lưu'}};
  $('#nlMo').onclick=async()=>{const t=dsLuu.find(t=>t.id===$('#nlDsLuu').value);if(!t){toast('Chưa chọn tranh đã lưu.');return}toast('Đang mở…');await moTranh(t)};
  $('#nlXoaLuu').onclick=async e=>{const t=dsLuu.find(t=>t.id===$('#nlDsLuu').value);if(!t)return;const b=e.target;if(b.dataset.hoi!=='1'){b.dataset.hoi='1';b.textContent='Bấm lần nữa';setTimeout(()=>{b.dataset.hoi='';b.textContent='Xóa'},3000);return}
    b.dataset.hoi='';b.textContent='Xóa';try{await db.doc('tranhnl/'+t.id).delete();toast('Đã xóa "'+t.ten+'".')}catch(err){toast('Chưa xóa được.')}};
  $('#nlTaiTep').onclick=async()=>{if(!lop.length){toast('Tranh chưa có lớp nào.');return}try{const ten=$('#nlTen').value.trim()||'tranh-nhieu-lop';const ds=[];for(const l of lop)ds.push(await goiLop(l,'tep'));
      const blob=new Blob([JSON.stringify({loai:'tk23-tranh-nhieu-lop',phienBan:1,ten,luc:Date.now(),lop:ds})],{type:'application/json'});const tep=ten.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').replace(/[^\w-]+/g,'-').replace(/^-+|-+$/g,'').toLowerCase().slice(0,40)+'.tk23';
      const dl=await window.claude?.use?.('downloads');if(dl){await dl.save({filename:tep,data:blob});toast('Đã lưu '+tep)}else{const u=URL.createObjectURL(blob),x=document.createElement('a');x.href=u;x.download=tep;document.body.append(x);x.click();x.remove();toast('Đang tải '+tep)}}
    catch(err){toast('Chưa tạo được tệp: '+(err?.message||err))}};
  $('#nlMoTepNut').onclick=()=>$('#nlMoTep').click();
  $('#nlMoTep').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const t=JSON.parse(await f.text());if(t.loai!=='tk23-tranh-nhieu-lop')throw 0;await moTranh(t)}catch(err){toast('Tệp này không phải tệp tranh nhiều lớp (.tk23).')}};
  /* ---------- nhận vật mẫu 3D từ Bàn tĩnh vật ---------- */
  function nhanVaoTranh(){const q=window.__tk23VaoTranh;if(!q?.length)return;while(q.length){const v=q.shift(),c=v.src,k=420/Math.max(c.width,c.height);
      const l={uid:++demId,id:'anh',ten:String(v.ten).slice(0,30),nhom:'gan',src:c,w0:c.width*k,h0:c.height*k,x:W/2+(Math.random()-.5)*200,y:H*.64,s:1,lat:false,an:false,khoa:false,troi:0,sau:.85};lop.push(l);chon=l}
    ghi();veDs();toast('Vật mẫu 3D đã thành một lớp giấy. Kéo để đặt vào tranh.')}
  addEventListener('tk23-vaotranh',()=>setTimeout(nhanVaoTranh,50));
  await napMau(Object.values(PHONG).some(p=>p.thayAI)?'xom-ven-song-ai':'xom-ven-song');
  if($('#nlMau').value!=='xom-ven-song-ai'&&Object.values(PHONG).some(p=>p.thayAI))$('#nlMau').value='xom-ven-song-ai';
  nhanVaoTranh();
}
