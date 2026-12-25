/* TK23KID · Chất liệu tái chế và chuyển động dùng chung cho Tranh nhiều lớp và Sa bàn giấy.
   apChatLieu(canvas, loai) giữ nguyên hình (kênh alpha), phủ lên vân vật liệu: bìa carton, giấy báo, đất nặn, chai nhựa, vải vụn. */
import {LAM,goiYLam,lechLam} from './lam-viec.js';
export const CHAT={goc:'Giấy màu (gốc)',carton:'Bìa carton',bao:'Giấy báo',dat:'Đất nặn',nhua:'Chai nhựa',vai:'Vải vụn'};
export const DONG={'':'Đứng yên',troi:'Trôi ngang',bay:'Bay lượn',di:'Đi qua lại',boi:'Bập bềnh',nhun:'Nhún nhảy',lac:'Lắc lư',...LAM};

/* gợi ý chất liệu và chuyển động theo hình của thư viện */
const NGUOI=new Set(['nguoi-non-la','be-gai','be-trai','hoc-sinh','co-giao','ban-doc-sach','ban-nhay-day','me','cha','ong','ba','nguoi-ban-hang','be-ao-dai']);
const CONVAT=new Set(['trau','ga-trong','cho','meo','con-co','vit']);
const CO=(id,...ks)=>ks.some(k=>id.includes(k));
export function goiYChat(id,nhom,h){id=id||'';
  if(h&&(h.ai||h.thayAI))return 'goc';
  if(NGUOI.has(id)||CONVAT.has(id)&&id!=='vit'||CO(id,'buom','qua-bong'))return 'dat';
  if(id==='ghe'||CO(id,'nen-song','xuong','thuyen')||id==='vit')return 'nhua';
  if(CO(id,'nen-troi','may','mat-troi','chim','dieu','hang-cay-xa','nui'))return 'bao';
  if(CO(id,'nha','cau','truong','sap','hang-rao','ghe-da','cot','den-','thung','xe-','o-to','mam','gio-','nen-'))return 'carton';
  if(CO(id,'cay','lua','hoa','co','tre','sen'))return 'bao';
  return nhom==='nen'?'carton':nhom==='gan'?'dat':'bao'}
export function goiYDong(id,h){id=id||'';{const l=goiYLam(id,h&&h.ai?h.ten:'');if(l&&(!h||!h.ai||h.loai==='nguoi'))return l}
  if(h&&h.ai){const t=(h.ten||'').toLowerCase();if(/chim|bướm|diều|cò bay/.test(t))return 'bay';if(/xuồng|thuyền|ghe|vịt|thuyen/.test(t))return 'boi';if(/mây/.test(t))return 'troi';if(/nhảy/.test(t))return 'nhun';
    if(h.loai==='nguoi'||h.loai==='con-vat')return 'di';if(h.loai==='thien-nhien')return 'lac';return ''}
  if(CO(id,'chim','buom','dieu'))return 'bay';if(id==='may')return 'troi';if(id==='ghe'||CO(id,'xuong','thuyen')||id==='vit'||id==='hoa-sen')return 'boi';
  if(id==='ban-nhay-day'||id==='qua-bong')return 'nhun';
  if(NGUOI.has(id)||CONVAT.has(id)||CO(id,'xe-dap','o-to'))return 'di';
  if(CO(id,'cay-','lua','hoa-dai','khom-hoa','bui-co','bui-tre'))return 'lac';return ''}

/* độ lệch của một hình đang chuyển động tại thời điểm t (giây); k = thang đo (px của tranh hoặc đơn vị sa bàn) */
export function lech(loai,t,pha,k=1,tam=1){const s=t+pha*7;if(LAM[loai])return lechLam(loai,s,k,tam);
  switch(loai){
    case 'bay':{const x=Math.sin(s*.35)*260*tam*k;return {x,y:Math.sin(s*2.1)*16*k,rot:Math.sin(s*2.1)*.05,quay:Math.cos(s*.35)<0,sy:1+Math.sin(s*9)*.06}}
    case 'di':{const x=Math.sin(s*.45)*200*tam*k;return {x,y:-Math.abs(Math.sin(s*5))*8*k,rot:Math.sin(s*5)*.035,quay:Math.cos(s*.45)<0,sy:1}}
    case 'boi':return {x:Math.sin(s*.4)*60*tam*k,y:Math.sin(s*1.6)*6*k,rot:Math.sin(s*1.3)*.05,quay:false,sy:1};
    case 'nhun':return {x:0,y:-Math.abs(Math.sin(s*3.2))*26*k,rot:0,quay:false,sy:1-Math.max(0,Math.sin(s*3.2+1.6))*.04};
    case 'troi':return {x:Math.sin(s*.12)*300*tam*k,y:0,rot:0,quay:false,sy:1};
    case 'lac':return {x:0,y:0,rot:Math.sin(s*1.1)*.035,quay:false,sy:1};
    default:return {x:0,y:0,rot:0,quay:false,sy:1}}}

/* ---------- vân vật liệu ---------- */
function ngauNhien(seed){let a=seed>>>0||1;return()=>{a^=a<<13;a^=a>>>17;a^=a<<5;return (a>>>0)/4294967296}}
const BO=new WeakMap();
function vanCarton(w,h){const c=moi(w,h),g=c.getContext('2d');g.fillStyle='#c79a63';g.fillRect(0,0,w,h);
  const r=ngauNhien(7);const buoc=Math.max(6,Math.round(Math.min(w,h)/48));
  for(let x=0;x<w;x+=buoc){const gr=g.createLinearGradient(x,0,x+buoc,0);gr.addColorStop(0,'rgba(90,55,20,.16)');gr.addColorStop(.5,'rgba(255,235,200,.12)');gr.addColorStop(1,'rgba(90,55,20,.16)');g.fillStyle=gr;g.fillRect(x,0,buoc,h)}
  for(let i=0;i<w*h/90;i++){g.fillStyle=r()<.5?'rgba(80,50,20,.18)':'rgba(255,240,210,.16)';g.fillRect(r()*w,r()*h,1+r()*2.5,1)}
  return c}
function vanBao(w,h){const c=moi(w,h),g=c.getContext('2d');g.fillStyle='#e9e4d6';g.fillRect(0,0,w,h);const r=ngauNhien(11);
  const cot=Math.max(60,Math.min(w/4,260)),dong=Math.max(6,Math.round(Math.min(w,h)/110));g.fillStyle='rgba(40,40,40,.3)';
  for(let x0=8;x0<w;x0+=cot){for(let y=10+r()*6;y<h;y+=dong){if(r()<.04){g.fillStyle='rgba(40,40,40,.4)';g.fillRect(x0,y,cot*.85,dong*1.3);g.fillStyle='rgba(40,40,40,.3)';y+=dong*1.2;continue}let x=x0;while(x<x0+cot*.86){const l=4+r()*22;g.fillRect(x,y,Math.min(l,x0+cot*.86-x),dong*.42);x+=l+3+r()*2}}}
  g.fillStyle='rgba(120,100,60,.08)';for(let i=0;i<40;i++){g.beginPath();g.arc(r()*w,r()*h,20+r()*80,0,7);g.fill()}
  return c}
function vanDat(w,h){const c=moi(w,h),g=c.getContext('2d');const r=ngauNhien(5);g.clearRect(0,0,w,h);
  for(let i=0;i<w*h/220;i++){const x=r()*w,y=r()*h,rr=2+r()*7;g.strokeStyle=r()<.5?'rgba(0,0,0,.07)':'rgba(255,255,255,.09)';g.lineWidth=1;g.beginPath();g.arc(x,y,rr,r()*6,r()*6+2.5);g.stroke()}
  return c}
function vanNhua(w,h){const c=moi(w,h),g=c.getContext('2d');g.clearRect(0,0,w,h);const buoc=Math.max(10,Math.round(h/16));
  for(let y=0;y<h;y+=buoc){const gr=g.createLinearGradient(0,y,0,y+buoc);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.5,'rgba(255,255,255,.22)');gr.addColorStop(1,'rgba(0,40,80,.08)');g.fillStyle=gr;g.fillRect(0,y,w,buoc)}
  for(const [p,a] of [[.18,.45],[.26,.2],[.72,.25]]){const gr=g.createLinearGradient(w*p-w*.04,0,w*p+w*.04,0);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.5,`rgba(255,255,255,${a})`);gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(w*p-w*.04,0,w*.08,h)}
  return c}
function vanVai(w,h){const c=moi(w,h),g=c.getContext('2d');g.clearRect(0,0,w,h);const b=Math.max(3,Math.round(Math.min(w,h)/150));
  for(let y=0;y<h;y+=b*2){g.fillStyle='rgba(255,255,255,.10)';g.fillRect(0,y,w,b)}for(let x=0;x<w;x+=b*2){g.fillStyle='rgba(0,0,0,.08)';g.fillRect(x,0,b,h)}
  return c}
function moi(w,h){const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c}

/* đổ khối: sáng trên-trái, tối dưới-phải, theo viền hình (dùng mặt nạ làm mờ) */
function doKhoi(g,src,w,h,manh){const m=moi(w,h),x=m.getContext('2d');x.drawImage(src,0,0,w,h);x.globalCompositeOperation='source-in';x.fillStyle='#000';x.fillRect(0,0,w,h);
  const b=Math.max(2,Math.min(w,h)*.035*manh),o=b*.8;
  const toi=moi(w,h),t=toi.getContext('2d');t.fillStyle='#000';t.fillRect(0,0,w,h);t.globalCompositeOperation='destination-out';t.filter=`blur(${b}px)`;t.drawImage(m,-o,-o);t.filter='none';
  t.globalCompositeOperation='destination-in';t.drawImage(m,0,0);
  const sang=moi(w,h),s=sang.getContext('2d');s.fillStyle='#fff';s.fillRect(0,0,w,h);s.globalCompositeOperation='destination-out';s.filter=`blur(${b}px)`;s.drawImage(m,o,o);s.filter='none';
  s.globalCompositeOperation='destination-in';s.drawImage(m,0,0);
  g.save();g.globalCompositeOperation='source-atop';g.globalAlpha=.34*manh;g.drawImage(toi,0,0);g.globalAlpha=.42*manh;g.drawImage(sang,0,0);g.restore()}

/* mép cắt: vẽ viền đậm ở mép hình (bìa carton lộ lớp sóng, giấy báo xé) */
function mepCat(g,src,w,h,mau,day){const m=moi(w,h),x=m.getContext('2d');x.drawImage(src,0,0,w,h);x.globalCompositeOperation='source-in';x.fillStyle=mau;x.fillRect(0,0,w,h);
  const t=moi(w,h),y=t.getContext('2d');y.drawImage(m,0,0);y.globalCompositeOperation='destination-out';
  for(let a=0;a<8;a++){y.drawImage(src,Math.cos(a*Math.PI/4)*day,Math.sin(a*Math.PI/4)*day,w,h)}
  g.save();g.globalCompositeOperation='source-atop';g.drawImage(t,0,0);g.restore()}

export function apChatLieu(src,loai){if(!src||!loai||loai==='goc')return src;
  const key=src;let bo=BO.get(key);if(!bo){bo={};BO.set(key,bo)}if(bo[loai])return bo[loai];
  const w=src.width,h=src.height,c=moi(w,h),g=c.getContext('2d');
  if(loai==='carton'||loai==='carton-nhe'){const nhe=loai==='carton-nhe';g.drawImage(src,0,0);g.globalCompositeOperation='multiply';g.globalAlpha=nhe?.28:.55;g.drawImage(vanCarton(w,h),0,0);g.globalAlpha=1;g.globalCompositeOperation='destination-in';g.drawImage(src,0,0);g.globalCompositeOperation='source-over';
    g.save();g.globalCompositeOperation='source-atop';g.globalAlpha=nhe?.08:.25;g.fillStyle='#c79a63';g.fillRect(0,0,w,h);g.restore();
    mepCat(g,src,w,h,'#9b7040',Math.max(2,Math.min(w,h)*.012));doKhoi(g,src,w,h,.6)}
  else if(loai==='bao'){g.drawImage(vanBao(w,h),0,0);g.globalCompositeOperation='destination-in';g.drawImage(src,0,0);g.globalCompositeOperation='multiply';g.globalAlpha=.88;g.drawImage(src,0,0);g.globalAlpha=1;
    g.globalCompositeOperation='destination-in';g.drawImage(src,0,0);g.globalCompositeOperation='source-over';mepCat(g,src,w,h,'rgba(250,246,236,.95)',Math.max(2,Math.min(w,h)*.01));doKhoi(g,src,w,h,.35)}
  else if(loai==='dat'){g.filter=`saturate(1.25) blur(${Math.max(.6,Math.min(w,h)*.002)}px)`;g.drawImage(src,0,0);g.filter='none';doKhoi(g,src,w,h,1.25);
    g.save();g.globalCompositeOperation='source-atop';g.drawImage(vanDat(w,h),0,0);g.restore()}
  else if(loai==='nhua'){g.globalAlpha=.8;g.drawImage(src,0,0);g.globalAlpha=1;g.save();g.globalCompositeOperation='source-atop';g.fillStyle='rgba(120,190,235,.28)';g.fillRect(0,0,w,h);g.drawImage(vanNhua(w,h),0,0);g.restore();
    mepCat(g,src,w,h,'rgba(255,255,255,.7)',Math.max(2,Math.min(w,h)*.008))}
  else if(loai==='vai'){g.drawImage(src,0,0);g.save();g.globalCompositeOperation='source-atop';g.drawImage(vanVai(w,h),0,0);g.restore();
    mepCat(g,src,w,h,'rgba(0,0,0,.18)',Math.max(2,Math.min(w,h)*.012));doKhoi(g,src,w,h,.5)}
  bo[loai]=c;return c}
