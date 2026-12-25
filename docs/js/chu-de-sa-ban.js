/* TK23KID · Kho chủ đề sa bàn giấy theo chương trình Mĩ thuật lớp 1–5 (theo danh sách trên web 3D Studio của thầy).
   Thêm chủ đề mới: thêm một mục vào CHU_DE.
   phong: phông nền phía sau · mat: mặt đế (co, san, go, dat, song, pho) · vat: [id hình, x (-5..5), z (-3 sau .. 3 trước), cỡ, lật]
   x, z tính theo đế sa bàn; hình trời (mây, mặt trời, bướm, diều, chim) được treo dây. */
import {anhHinh} from './thu-vien-hinh.js';

export const CHU_DE=[
 {id:'vuon-hoa-qua',lop:1,cd:7,tuan:'22–25',ten:'Vườn hoa, quả',bai:'Hoa, quả',phong:'vuon',mat:'co',hoi:'Em đặt giỏ trái cây ở đâu để mọi người dễ nhìn thấy nhất?',vat:[['cay-xoai',-3,-2.2],['cay-xanh',3.2,-2.3],['hoa-dai',-1.2,-1],['hoa-dai',1.8,-.6,1,1],['gio-trai-cay',0,1],['be-gai',-2.2,1.4],['buom',1.4,-1.4],['bui-co',3.4,2.2],['mat-troi',3,-2.9]]},
 {id:'nguoi-than',lop:1,cd:8,tuan:'26–29',ten:'Người thân của em',bai:'Người thân của em',phong:'gian-nha',mat:'go',hoi:'Ai là người cao nhất trong gia đình em? Em đứng cạnh ai?',vat:[['ong',-3,-1.2],['ba',-1.6,-1.4],['cha',.6,-1.3],['me',2,-1.2],['be-gai',-.6,.8],['be-trai',1.2,1],['meo',3.4,1.6]]},
 {id:'em-den-truong',lop:1,cd:9,tuan:'30–33',ten:'Em đến trường',bai:'Em là học sinh lớp 1',phong:'san-truong',mat:'san',hoi:'Em sẽ đặt bạn nhỏ ở đâu để tạo cảnh đến trường?',vat:[['co-giao',-1.6,-.6],['hoc-sinh',.2,.4],['be-gai',-3,1],['be-trai',1.8,.6],['hoa-dai',3.4,1.6],['co-viet-nam',4,-2.4]]},
 {id:'sac-mau-vuon-que',lop:2,cd:6,tuan:'13–16',ten:'Sắc màu vườn quê',bai:'Sắc màu thiên nhiên',phong:'vuon',mat:'co',hoi:'Màu nào làm khu vườn của em rực rỡ nhất? Em đặt màu đó ở đâu?',vat:[['cay-phuong',-3.4,-2.1],['cay-xoai',2.6,-2.2],['hoa-dai',-1.4,.2],['hoa-dai',1.2,.6,1,1],['ga-trong',-.2,1.4],['buom',.4,-1],['bui-co',-3.2,2.2],['bui-co',3.4,2.2],['may',-2.4,-2.8],['mat-troi',3,-2.9]]},
 {id:'bua-com',lop:2,cd:8,tuan:'22–25',ten:'Bữa cơm gia đình',bai:'Bữa cơm gia đình',phong:'gian-nha',mat:'go',hoi:'Mâm cơm đặt ở giữa hay bên cạnh? Mọi người ngồi quanh mâm thế nào?',vat:[['mam-com',0,.2],['ong',-2.8,-1],['ba',-1.4,-1.3],['cha',1.4,-1.3],['me',2.8,-1],['be-trai',-1.2,1.6],['be-gai',1.4,1.6]]},
 {id:'san-vuon-con-vat',lop:2,cd:10,tuan:'30–33',ten:'Sân vườn của những con vật',bai:'Đồ chơi từ tạo hình con vật',phong:'vuon',mat:'co',hoi:'Con vật nào to nhất, con nào nhỏ nhất? Em xếp chúng từ gần đến xa thế nào?',vat:[['hang-rao',-2.6,-1.8],['hang-rao',1.8,-1.9],['trau',-2,-.2],['ga-trong',1.2,.4],['cho',2.8,1.2],['meo',-.4,1.6],['vit',-3,1.8],['cay-xanh',3.8,-2.4]]},
 {id:'ven-song',lop:3,cd:7,tuan:'18–21',ten:'Cảnh vật ven sông',bai:'Cảnh vật quanh em',phong:'ven-song',mat:'song',hoi:'Hình nào ở tiền cảnh, trung cảnh, hậu cảnh? Nếu đưa ngôi nhà ra phía trước, cảnh thay đổi thế nào?',vat:[['cay-dua',-3.9,-2.2],['nha-ngoi',-1.7,-2],['cay-xanh',.9,-2.3],['cay-dua',3.7,-2.1,1,1],['cau',2.3,.15],['ghe',-.6,.35],['nguoi-non-la',-2.5,1.5],['con-co',3.6,1.7],['lua',-3.7,2.3],['hoa-dai',1.4,2.3],['may',-2.6,-2.7],['mat-troi',3,-2.9],['chim',.3,-2.6]]},
 {id:'di-cho',lop:3,cd:9,tuan:'26–29',ten:'Đi chợ cùng gia đình',bai:'Những sinh hoạt hằng ngày trong gia đình',phong:'cho',mat:'dat',hoi:'Người mua và người bán đứng ở đâu? Em sắp xếp sạp hàng thế nào cho đẹp?',vat:[['sap-hang',-1.6,-1.4],['nguoi-ban-hang',-1.6,-.4],['me',1.2,.4],['be-gai',2.1,.9],['gio-trai-cay',.2,1.6],['xe-dap',3.4,-1.4],['cay-xanh',4,-2.4]]},
 {id:'di-bo-an-toan',lop:3,cd:10,tuan:'30–33',ten:'Em đi bộ an toàn',bai:'An toàn giao thông',phong:'pho',mat:'pho',hoi:'Bạn nhỏ nên đứng ở đâu khi chờ qua đường? Đèn màu gì thì được đi?',vat:[['den-giao-thong',-3.4,-.9],['o-to',1.6,.3],['xe-dap',-1.2,.5,.9],['hoc-sinh',-2.4,1.6],['be-gai',-1.2,1.7],['cay-xanh',3.8,-1.8],['thung-rac',4,1.6]]},
 {id:'canh-dep-que-huong',lop:4,cd:3,tuan:'9–12',ten:'Cảnh đẹp quê hương',bai:'Cảnh đẹp quê hương',phong:'que',mat:'song',hoi:'Cảnh quê em có những gì? Hình nào nên đặt xa để cảnh có chiều sâu?',vat:[['bui-tre',-4,-2.2],['nha-ngoi',-1.6,-2.1],['cay-dua',1.6,-2.3],['cau',2.6,.2],['ghe',-.4,.3],['trau',-2.4,1.6],['con-co',2.6,1.8],['hoa-sen',.6,2.2],['may',-2.4,-2.8],['chim',1,-2.6]]},
 {id:'khu-pho',lop:4,cd:4,tuan:'13–16',ten:'Khu phố nhỏ của em',bai:'Vẻ đẹp trong cuộc sống',phong:'pho',mat:'pho',hoi:'Ngôi nhà nào ở gần, ngôi nhà nào ở xa? Em sẽ thêm gì để khu phố đẹp hơn?',vat:[['nha-pho',-3.6,-2.1],['nha-pho',-2,-2.2,1,1],['cay-xanh',.2,-2.3],['nha-ngoi',2.4,-2],['cay-phuong',4.1,-1.7],['be-gai',-.9,1.7],['be-trai',.5,1.9],['hoa-dai',-3.6,2.4],['dieu',.9,-1.2],['may',-2.8,-2.8],['mat-troi',3.2,-2.9]]},
 {id:'mai-truong',lop:4,cd:6,tuan:'22–25',ten:'Mái trường yêu dấu',bai:'Mái trường yêu dấu',phong:'san-truong',mat:'san',hoi:'Góc nào ở trường em thích nhất? Em đặt các bạn ở đâu để kể chuyện về góc đó?',vat:[['cay-phuong',-3.8,-1.6],['cay-phuong',3.8,-1.6,1,1],['co-giao',-.6,-.6],['ban-doc-sach',1.2,.4],['be-gai',-1.8,.8],['ghe-da',2.6,1.6],['hoa-dai',-3,2.2]]},
 {id:'cong-vien',lop:4,cd:7,tuan:'26–29',ten:'Công viên xanh',bai:'Môi trường xanh – sạch – đẹp',phong:'cong-vien',mat:'co',hoi:'Thùng rác nên đặt ở đâu? Em làm gì để công viên luôn xanh, sạch, đẹp?',vat:[['cay-xanh',-3.6,-2.2],['cay-phuong',3.4,-2.1],['ghe-da',-1.2,-.8],['thung-rac',1.4,-.6],['be-trai',.4,1.2],['be-gai',-2.2,1.4],['hoa-dai',2.8,1.8],['buom',-.6,-1.6],['chim',1.6,-2.6]]},
 {id:'gia-dinh-sum-hop',lop:5,cd:3,tuan:'9–12',ten:'Gia đình sum họp',bai:'Gia đình',phong:'gian-nha',mat:'go',hoi:'Cách sắp xếp nhân vật nào cho thấy cả nhà đang vui vẻ bên nhau?',vat:[['ong',-2.6,-1.2],['ba',-1.2,-1.4],['cha',1.2,-1.4],['me',2.6,-1.2],['be-trai',-.6,.6],['be-gai',.8,.7],['mam-com',0,1.8],['meo',3.4,1.8]]},
 {id:'gio-ra-choi',lop:5,cd:4,tuan:'13–16',ten:'Giờ ra chơi',bai:'Những hoạt động yêu thích ở trường em',phong:'san-truong',mat:'san',hoi:'Mỗi nhóm bạn đang chơi trò gì? Em xếp các nhóm sao cho sân trường không bị chật?',vat:[['cay-phuong',-3.8,-1.8],['ban-nhay-day',-1.8,.2],['ban-doc-sach',2.6,-.6],['be-trai',.6,.8],['qua-bong',1.4,1.8],['hoc-sinh',-.4,1.8],['ghe-da',3,1.4]]},
 {id:'canh-sac-que-huong',lop:5,cd:6,tuan:'22–25',ten:'Cảnh sắc quê hương',bai:'Cảnh sắc quê hương',phong:'que',mat:'co',hoi:'Màu sắc nào gợi nét riêng của quê em? Em sắp xếp xa – gần thế nào?',vat:[['bui-tre',-4,-2.1],['cay-dua',3.8,-2.2],['lua',-1.6,-1.4],['lua',1.6,-1.3,1,1],['nguoi-non-la',-.6,.2],['trau',2,.8],['hoa-sen',-2.4,1.8],['con-co',3.2,2],['dieu',.4,-1.8]]},
 {id:'viet-nam-men-yeu',lop:5,cd:7,tuan:'26–29',ten:'Việt Nam mến yêu',bai:'Việt Nam đất nước, con người',phong:'viet-nam',mat:'co',hoi:'Những hình ảnh nào giúp người xem nhận ra đất nước Việt Nam?',vat:[['co-viet-nam',0,-2],['bui-tre',-3.8,-2.1],['cay-dua',3.8,-2.1],['be-ao-dai',-1.4,.4],['nguoi-non-la',1.4,.2],['trau',-3,1.6],['hoa-sen',2.6,2],['chim',.8,-2.6]]},
 {id:'ve-dep-cuoc-song',lop:0,cd:0,tuan:'',dang:'dung',chuyenDong:1,ten:'Vẻ đẹp của cuộc sống',bai:'Người lao động quanh em',phong:'san-nha',mat:'dat',hoi:'Mỗi người đang làm việc gì? Em đặt ai ở gần, ai ở xa để cảnh thêm sinh động?',vat:[['me-nau-an',-3.2,-1.3],['chi-vat-do',1,-1.5],['ong-tuoi-cay',3.1,-.7],['cay-xanh',3.9,-2.4],['nguoi-ganh-hang',1.6,.2],['ba-nhat-rau',-1.3,.5],['be-quet-san',.4,1.5],['ba-cho-ga-an',-3.3,1.5],['ga-trong',-2,2.3]]},
];

/* ---------- phông nền (vẽ lên canvas 2048×900, dựng từ chính các hình trong thư viện) ---------- */
const DAT='#7fb85a';
/* nhãn lớp, chủ đề, tuần; chủ đề mở rộng (lop 0) chưa gắn vào chương trình lớp nào */
export const nhanCD=cd=>cd.lop?`Lớp ${cd.lop} · Chủ đề ${cd.cd} · Tuần ${cd.tuan}`:'Chủ đề mở rộng';
export const PHONG={
 'que':{ten:'Đồng quê',ve:[['troi'],['hinh','nui-xa',1024,640,320,2048],['dat','#86c55a',640],['hinh','hang-cay-xa',1024,700,170,2048],['hinh','cay-dua',260,760,380],['hinh','cay-dua',1800,760,350]]},
 'ven-song':{ten:'Phong cảnh ven sông',ve:[['troi'],['dat',DAT,660],['hinh','hang-cay-xa',1024,720,230,2048],['hinh','nha-ngoi',520,740,190],['hinh','cay-dua',1600,760,360]]},
 'vuon':{ten:'Vườn cây',ve:[['troi'],['dat',DAT,640],['hinh','hang-cay-xa',1024,700,220,2048],['hinh','cay-xoai',380,770,400],['hinh','cay-xanh',1680,770,380],['hinh','hang-rao',1024,800,150,900]]},
 'san-truong':{ten:'Sân trường',ve:[['troi'],['dat','#d9826b',700],['hinh','cay-phuong',260,780,420],['hinh','truong-hoc',1024,800,520],['hinh','cay-phuong',1790,780,420]]},
 'pho':{ten:'Đường phố',ve:[['troi'],['dat','#bdbdbd',700],['hinh','nha-pho',220,820,560],['hinh','nha-pho',560,820,520],['hinh','nha-ngoi',980,810,300],['hinh','nha-pho',1400,820,540],['hinh','cay-xanh',1180,820,360],['hinh','nha-pho',1780,820,560]]},
 'cong-vien':{ten:'Công viên',ve:[['troi'],['dat',DAT,640],['hinh','hang-cay-xa',1024,700,240,2048],['hinh','cay-xanh',300,780,400],['hinh','cay-phuong',1000,780,360],['hinh','cay-xanh',1750,780,420],['hinh','hoa-dai',650,800,120],['hinh','hoa-dai',1400,800,120]]},
 'cho':{ten:'Chợ quê',ve:[['troi'],['dat','#d6b98a',680],['hinh','hang-cay-xa',1024,710,200,2048],['hinh','sap-hang',520,800,330],['hinh','sap-hang',1500,800,330],['hinh','cay-xanh',1020,790,380]]},
 'viet-nam':{ten:'Non sông Việt Nam',ve:[['troi'],['hinh','nui-xa',1024,620,380,2048],['dat','#8bc34a',620],['bacthang'],['hinh','cay-dua',230,780,380],['hinh','bui-tre',1820,790,420]]},
 'gian-nha':{ten:'Gian nhà',ve:[['nha']]},
 'san-nha':{ten:'Sân nhà quê',ve:[['troi'],['dat','#cfae79',660],['hinh','hang-cay-xa',1024,720,210,2048],['hinh','nha-ngoi',700,770,360],['hinh','cay-dua',1750,780,380],['hinh','cay-xanh',230,780,340],['hinh','hang-rao',1250,810,140,700]]},
};
const anh={};
export function boPhong(id){delete anh[id];delete anh[id+'|gap']}
/* tranh đủ khổ, không cắt trên dưới, không ghi chữ: dùng cho nền gấp một tranh */
export async function tranhGap(id){if(!PHONG[id])id='que';const k=id+'|gap';if(anh[k])return anh[k];if(!PHONG[id].url)return anh[k]=await vePhong(id,true);
  const im=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=PHONG[id].url}),s=Math.min(1,2048/im.width),c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);return anh[k]=c}
export async function vePhong(id,khongChu){if(!khongChu&&anh[id])return anh[id];const c=document.createElement('canvas');c.width=2048;c.height=900;const g=c.getContext('2d');
  if(!PHONG[id])id='que';
  if(PHONG[id].url){const im=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=PHONG[id].url});const s=Math.max(2048/im.width,900/im.height);g.drawImage(im,(2048-im.width*s)/2,(900-im.height*s)*.6,im.width*s,im.height*s)}
  for(const op of (PHONG[id].ve||[])){
    if(op[0]==='troi'){const t=await anhHinh('nen-troi',1);g.drawImage(t,0,0,1600,1000,0,0,2048,1280)}
    else if(op[0]==='dat'){g.fillStyle=op[1];g.fillRect(0,op[2],2048,900-op[2]);g.fillStyle='rgba(0,0,0,.06)';g.fillRect(0,op[2],2048,10)}
    else if(op[0]==='hinh'){const[,hid,cx,day,cao,rong]=op;const im=await anhHinh(hid,1);const h=cao,w=rong||h*im.width/im.height;g.drawImage(im,cx-w/2,day-h,w,h)}
    else if(op[0]==='bacthang'){for(let i=0;i<6;i++){g.fillStyle=i%2?'#9ccc65':'#7cb342';g.beginPath();g.moveTo(0,640+i*45);g.bezierCurveTo(600,610+i*45,1400,680+i*45,2048,630+i*45);g.lineTo(2048,900);g.lineTo(0,900);g.fill()}}
    else if(op[0]==='nha'){g.fillStyle='#f6e3c4';g.fillRect(0,0,2048,900);g.fillStyle='#e9cfa3';g.fillRect(0,0,2048,60);g.fillStyle='#c99b63';g.fillRect(0,690,2048,210);g.fillStyle='#b5854f';g.fillRect(0,680,2048,16);
      const sky=g.createLinearGradient(0,170,0,520);sky.addColorStop(0,'#7cc6ee');sky.addColorStop(1,'#d7f0fb');g.fillStyle='#8a5a2b';g.fillRect(250,150,460,390);g.fillStyle=sky;g.fillRect(270,170,420,350);g.fillStyle='#8a5a2b';g.fillRect(474,170,12,350);g.fillRect(270,340,420,12);
      g.fillStyle='#ec6f9a';g.beginPath();g.moveTo(220,130);g.quadraticCurveTo(300,350,230,560);g.lineTo(200,560);g.lineTo(200,130);g.fill();g.beginPath();g.moveTo(740,130);g.quadraticCurveTo(660,350,730,560);g.lineTo(760,560);g.lineTo(760,130);g.fill();
      g.fillStyle='#6d4c41';g.fillRect(1180,200,300,220);g.fillStyle='#fff8e1';g.fillRect(1196,216,268,188);const ht=await anhHinh('nha-ngoi',1);g.drawImage(ht,1250,240,160,137);
      g.fillStyle='#5d4037';g.beginPath();g.arc(1750,260,70,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(1750,260,58,0,7);g.fill();g.strokeStyle='#333';g.lineWidth=7;g.beginPath();g.moveTo(1750,260);g.lineTo(1750,218);g.moveTo(1750,260);g.lineTo(1780,276);g.stroke();
      const cay=await anhHinh('cay-xanh',1);g.drawImage(cay,880,420,190,266)}}
  if(khongChu)return c;
  g.font="600 26px 'Be Vietnam Pro',sans-serif";g.fillStyle='rgba(30,40,30,.45)';g.textAlign='right';g.fillText('@TK23KID',2030,890);
  anh[id]=c;return c}

/* ---------- mặt đế sa bàn (canvas 1024×614 phủ cả đế 10×6) ---------- */
export const MAT={co:'Cỏ xanh',san:'Sân gạch',go:'Sàn nhà',dat:'Đất nện',song:'Cỏ và dòng sông',pho:'Đường phố'};
const anhMat={},MAT_ANH={};
/* mặt đế ghép từ ảnh Gemini vật liệu tái chế (mau/mat/*.webp); tắt "Dùng ảnh Gemini thay hình vẽ" thì quay về mặt vẽ bằng code */
export async function napMatAnh(bat){for(const k in anhMat)delete anhMat[k];for(const k in MAT_ANH)delete MAT_ANH[k];if(!bat)return;
  await Promise.all(Object.keys(MAT).map(k=>new Promise(ok=>{const i=new Image();i.onload=()=>{MAT_ANH[k]=i;ok()};i.onerror=()=>ok();i.src='mau/mat/'+k+'.webp'})))}
export function veMat(id){if(anhMat[id])return anhMat[id];const c=document.createElement('canvas');c.width=1024;c.height=614;const g=c.getContext('2d');if(MAT_ANH[id]){g.drawImage(MAT_ANH[id],0,0,1024,614);anhMat[id]=c;return c}const nhieu=(cs,n,w,h)=>{for(let i=0;i<n;i++){g.fillStyle=cs[i%cs.length];g.fillRect(Math.random()*1024,Math.random()*614,w,h)}};
  if(id==='san'){g.fillStyle='#d9826b';g.fillRect(0,0,1024,614);g.strokeStyle='#c46c56';g.lineWidth=3;for(let y=0;y<614;y+=40){g.beginPath();g.moveTo(0,y);g.lineTo(1024,y);g.stroke();for(let x=(y/40%2)*40;x<1024;x+=80){g.beginPath();g.moveTo(x,y);g.lineTo(x,y+40);g.stroke()}}}
  else if(id==='go'){for(let y=0;y<614;y+=44){g.fillStyle=['#c99b63','#bd8f58','#d2a56d'][(y/44)%3];g.fillRect(0,y,1024,44);g.fillStyle='rgba(0,0,0,.18)';g.fillRect(0,y,1024,2);for(let x=(y*7)%260;x<1024;x+=260)g.fillRect(x,y,2,44)}}
  else if(id==='dat'){g.fillStyle='#d6b98a';g.fillRect(0,0,1024,614);nhieu(['#c9aa78','#e2c89c','#bfa06e'],2500,3,3)}
  else{g.fillStyle='#8cc063';g.fillRect(0,0,1024,614);nhieu(['#7db357','#9bcd6f','#86ba5c'],5000,2,5);
    if(id==='song'){g.fillStyle='#d6bd84';g.beginPath();g.moveTo(0,300);g.bezierCurveTo(300,270,650,340,1024,290);g.lineTo(1024,420);g.bezierCurveTo(650,460,300,390,0,440);g.fill();g.fillStyle='#3e9fd0';g.beginPath();g.moveTo(0,310);g.bezierCurveTo(300,282,650,352,1024,302);g.lineTo(1024,408);g.bezierCurveTo(650,448,300,378,0,428);g.fill();g.strokeStyle='#a7e0f3';g.lineWidth=5;g.lineCap='round';for(let i=0;i<10;i++){const x=40+i*100,y=360+Math.sin(i)*20;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+25,y-8,x+50,y);g.stroke()}}
    if(id==='pho'){g.fillStyle='#d9d4c7';g.fillRect(0,250,1024,190);g.fillStyle='#8b8f94';g.fillRect(0,264,1024,162);g.fillStyle='#fff';for(let x=20;x<1024;x+=90)g.fillRect(x,340,50,8);for(let i=0;i<7;i++)g.fillRect(120+i*26,270,14,150)}}
  anhMat[id]=c;return c}
