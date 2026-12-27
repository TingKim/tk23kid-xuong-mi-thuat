/* TK23KID · Kho chủ đề sa bàn giấy theo chương trình Mĩ thuật lớp 1–5 (theo danh sách trên web 3D Studio của thầy).
   Thêm chủ đề mới: thêm một mục vào CHU_DE.
   phong: phông nền phía sau · mat: mặt đế (co, san, go, dat, song, pho) · vat: [id hình, x (-5..5), z (-3 sau .. 3 trước), cỡ, lật]
   x, z tính theo đế sa bàn; hình trời (mây, mặt trời, bướm, diều, chim) được treo dây. */
import {anhHinh} from './thu-vien-hinh.js';

export const CHU_DE=[
 
 
 {id:'em-den-truong',lop:1,cd:9,tuan:'30–33',ten:'Em đến trường',bai:'Em là học sinh lớp 1',phong:'san-truong',mat:'san',hoi:'Em sẽ đặt bạn nhỏ ở đâu để tạo cảnh đến trường?',vat:[['co-giao',-1.6,-.6],['hoc-sinh',.2,.4],['be-gai',-3,1],['be-trai',1.8,.6],['hoa-dai',3.4,1.6],['co-viet-nam',4,-2.4]]},
 {id:'sac-mau-vuon-que',lop:2,cd:6,tuan:'13–16',ten:'Sắc màu vườn quê',bai:'Sắc màu thiên nhiên',phong:'vuon',mat:'co',hoi:'Màu nào làm khu vườn của em rực rỡ nhất? Em đặt màu đó ở đâu?',vat:[['cay-phuong',-3.4,-2.1],['cay-xoai',2.6,-2.2],['hoa-dai',-1.4,.2],['hoa-dai',1.2,.6,1,1],['ga-trong',-.2,1.4],['buom',.4,-1],['bui-co',-3.2,2.2],['bui-co',3.4,2.2],['may',-2.4,-2.8],['mat-troi',3,-2.9]]},
 
 
 {id:'ven-song',lop:3,cd:7,tuan:'18–21',ten:'Cảnh vật ven sông',bai:'Cảnh vật quanh em',phong:'ven-song',mat:'song',hoi:'Hình nào ở tiền cảnh, trung cảnh, hậu cảnh? Nếu đưa ngôi nhà ra phía trước, cảnh thay đổi thế nào?',vat:[['cay-dua',-3.9,-2.2],['nha-ngoi',-1.7,-2],['cay-xanh',.9,-2.3],['cay-dua',3.7,-2.1,1,1],['cau',2.3,.15],['ghe',-.6,.35],['nguoi-non-la',-2.5,1.5],['con-co',3.6,1.7],['lua',-3.7,2.3],['hoa-dai',1.4,2.3],['may',-2.6,-2.7],['mat-troi',3,-2.9],['chim',.3,-2.6]]},
 
 
 
 
 
 {id:'cong-vien',lop:4,cd:7,tuan:'26–29',ten:'Công viên xanh',bai:'Môi trường xanh – sạch – đẹp',phong:'cong-vien',mat:'co',hoi:'Thùng rác nên đặt ở đâu? Em làm gì để công viên luôn xanh, sạch, đẹp?',vat:[['cay-xanh',-3.6,-2.2],['cay-phuong',3.4,-2.1],['ghe-da',-1.2,-.8],['thung-rac',1.4,-.6],['be-trai',.4,1.2],['be-gai',-2.2,1.4],['hoa-dai',2.8,1.8],['buom',-.6,-1.6],['chim',1.6,-2.6]]},
 
 
 
 
 
];

/* ---------- phông nền (vẽ lên canvas 2048×900, dựng từ chính các hình trong thư viện) ---------- */
const DAT='#7fb85a';
/* nhãn lớp, chủ đề, tuần; chủ đề mở rộng (lop 0) chưa gắn vào chương trình lớp nào */
export const nhanCD=cd=>cd.lop?`Lớp ${cd.lop} · Chủ đề ${cd.cd} · Tuần ${cd.tuan}`:'Chủ đề mở rộng';
export const PHONG={
 
 'ven-song':{ten:'Phong cảnh ven sông',ve:[['troi'],['dat',DAT,660],['hinh','hang-cay-xa',1024,720,230,2048],['hinh','nha-ngoi',520,740,190],['hinh','cay-dua',1600,760,360]]},
 'vuon':{ten:'Vườn cây',ve:[['troi'],['dat',DAT,640],['hinh','hang-cay-xa',1024,700,220,2048],['hinh','cay-xoai',380,770,400],['hinh','cay-xanh',1680,770,380],['hinh','hang-rao',1024,800,150,900]]},
 'san-truong':{ten:'Sân trường',ve:[['troi'],['dat','#d9826b',700],['hinh','cay-phuong',260,780,420],['hinh','truong-hoc',1024,800,520],['hinh','cay-phuong',1790,780,420]]},
 
 'cong-vien':{ten:'Công viên',ve:[['troi'],['dat',DAT,640],['hinh','hang-cay-xa',1024,700,240,2048],['hinh','cay-xanh',300,780,400],['hinh','cay-phuong',1000,780,360],['hinh','cay-xanh',1750,780,420],['hinh','hoa-dai',650,800,120],['hinh','hoa-dai',1400,800,120]]},
 
 
 
 
};
const anh={};
export function boPhong(id){delete anh[id];delete anh[id+'|gap']}
/* tranh đủ khổ, không cắt trên dưới, không ghi chữ: dùng cho nền gấp một tranh */
export async function tranhGap(id){if(!PHONG[id])id='vuon';const k=id+'|gap';if(anh[k])return anh[k];if(!PHONG[id].url)return anh[k]=await vePhong(id,true);
  const im=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=PHONG[id].url}),s=Math.min(1,2048/im.width),c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);return anh[k]=c}
export async function vePhong(id,khongChu){if(!khongChu&&anh[id])return anh[id];const c=document.createElement('canvas');c.width=2048;c.height=900;const g=c.getContext('2d');
  if(!PHONG[id])id='vuon';
  if(PHONG[id].url){const im=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=PHONG[id].url});const s=Math.max(2048/im.width,900/im.height);g.drawImage(im,(2048-im.width*s)/2,(900-im.height*s)*.6,im.width*s,im.height*s)}
  for(const op of (PHONG[id].ve||[])){
    if(op[0]==='troi'){const t=await anhHinh('nen-troi',1);g.drawImage(t,0,0,1600,1000,0,0,2048,1280)}
    else if(op[0]==='dat'){g.fillStyle=op[1];g.fillRect(0,op[2],2048,900-op[2]);g.fillStyle='rgba(0,0,0,.06)';g.fillRect(0,op[2],2048,10)}
    else if(op[0]==='hinh'){const[,hid,cx,day,cao,rong]=op;const im=await anhHinh(hid,1);const h=cao,w=rong||h*im.width/im.height;g.drawImage(im,cx-w/2,day-h,w,h)}
    else if(op[0]==='bacthang'){for(let i=0;i<6;i++){g.fillStyle=i%2?'#9ccc65':'#7cb342';g.beginPath();g.moveTo(0,640+i*45);g.bezierCurveTo(600,610+i*45,1400,680+i*45,2048,630+i*45);g.lineTo(2048,900);g.lineTo(0,900);g.fill()}}}
  if(khongChu)return c;
  g.font="600 26px 'Be Vietnam Pro',sans-serif";g.fillStyle='rgba(30,40,30,.45)';g.textAlign='right';g.fillText('@TK23KID',2030,890);
  anh[id]=c;return c}

/* ---------- mặt đế sa bàn (canvas 1024×614 phủ cả đế 10×6) ---------- */
export const MAT={co:'Cỏ xanh',san:'Sân gạch',song:'Cỏ và dòng sông',};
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

/* tên các chủ đề có ở bản Pro (chỉ tên, không có nội dung) */
export const KHOA_PRO=[{"lop":1,"cd":7,"tuan":"22–25","ten":"Vườn hoa, quả","bai":"Hoa, quả"},{"lop":1,"cd":8,"tuan":"26–29","ten":"Người thân của em","bai":"Người thân của em"},{"lop":2,"cd":8,"tuan":"22–25","ten":"Bữa cơm gia đình","bai":"Bữa cơm gia đình"},{"lop":2,"cd":10,"tuan":"30–33","ten":"Sân vườn của những con vật","bai":"Đồ chơi từ tạo hình con vật"},{"lop":3,"cd":9,"tuan":"26–29","ten":"Đi chợ cùng gia đình","bai":"Những sinh hoạt hằng ngày trong gia đình"},{"lop":3,"cd":10,"tuan":"30–33","ten":"Em đi bộ an toàn","bai":"An toàn giao thông"},{"lop":4,"cd":3,"tuan":"9–12","ten":"Cảnh đẹp quê hương","bai":"Cảnh đẹp quê hương"},{"lop":4,"cd":4,"tuan":"13–16","ten":"Khu phố nhỏ của em","bai":"Vẻ đẹp trong cuộc sống"},{"lop":4,"cd":6,"tuan":"22–25","ten":"Mái trường yêu dấu","bai":"Mái trường yêu dấu"},{"lop":5,"cd":3,"tuan":"9–12","ten":"Gia đình sum họp","bai":"Gia đình"},{"lop":5,"cd":4,"tuan":"13–16","ten":"Giờ ra chơi","bai":"Những hoạt động yêu thích ở trường em"},{"lop":5,"cd":6,"tuan":"22–25","ten":"Cảnh sắc quê hương","bai":"Cảnh sắc quê hương"},{"lop":5,"cd":7,"tuan":"26–29","ten":"Việt Nam mến yêu","bai":"Việt Nam đất nước, con người"},{"lop":0,"cd":0,"tuan":"","ten":"Vẻ đẹp của cuộc sống","bai":"Người lao động quanh em"}];
