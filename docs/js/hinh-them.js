/* TK23KID · Hình bổ sung cho kho sa bàn: người thân, cô giáo, học sinh, con vật, đồ vật, giao thông.
   Nạp tệp này là các hình tự thêm vào HINH của thu-vien-hinh.js. */
import {HINH} from './thu-vien-hinh.js';

const tron=(x,y,r,m)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${m}"/>`;
const DA='#f1c27d',TOC='#2b1d14';

/* ---------- máy vẽ người: cùng một khuôn để cả bộ nhân vật đồng bộ ---------- */
function nguoi(o){
  const L=o.lon,cx=L?100:90,hy=L?58:62,hr=L?27:33,t0=L?94:100,t1=L?232:222,l1=L?370:318,da=o.da||DA,mt=o.mauToc||TOC;
  let s='';
  // tóc phía sau
  if(o.toc==='dai')s+=`<path d="M${cx-hr-2},${hy} Q${cx-hr-8},${hy+80} ${cx-hr+6},${t0+70} L${cx+hr-6},${t0+70} Q${cx+hr+8},${hy+80} ${cx+hr+2},${hy}Z" fill="${mt}"/>`;
  // chân / quần
  const q=o.quan||da;
  if(o.kieu==='ao-dai'){s+=`<rect x="${cx-22}" y="${t1}" width="17" height="${l1-t1}" fill="${o.quanAoDai||'#fff'}"/><rect x="${cx+5}" y="${t1}" width="17" height="${l1-t1}" fill="${o.quanAoDai||'#fff'}"/>`}
  else if(o.quanDai){s+=`<rect x="${cx-22}" y="${t1-10}" width="19" height="${l1-t1+10}" fill="${q}"/><rect x="${cx+3}" y="${t1-10}" width="19" height="${l1-t1+10}" fill="${q}"/>`}
  else{s+=`<rect x="${cx-22}" y="${t1}" width="16" height="${l1-t1}" fill="${da}"/><rect x="${cx+6}" y="${t1}" width="16" height="${l1-t1}" fill="${da}"/>`;if(o.kieu==='ao')s+=`<rect x="${cx-32}" y="${t1-26}" width="64" height="${L?54:46}" rx="6" fill="${q}"/>`}
  s+=`<ellipse cx="${cx-15}" cy="${l1+4}" rx="16" ry="8" fill="${o.giay||'#37474f'}"/><ellipse cx="${cx+15}" cy="${l1+4}" rx="16" ry="8" fill="${o.giay||'#37474f'}"/>`;
  // tay (vẽ trước thân với tay xuôi)
  const tayX=(dx,dy)=>`stroke="${o.tayAo?o.ao:da}" stroke-width="13" stroke-linecap="round"`;
  const tayT=o.tay==='vay'?`<path d="M${cx-30},${t0+10} L${cx-58},${t0-40}" ${tayX()}/>`:`<path d="M${cx-30},${t0+10} L${cx-44},${t0+(L?100:84)}" ${tayX()}/>`;
  const tayP=o.tay==='cam'?`<path d="M${cx+30},${t0+10} L${cx+26},${t0+60} L${cx+6},${t0+70}" stroke="${da}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`:`<path d="M${cx+30},${t0+10} L${cx+44},${t0+(L?100:84)}" ${tayX()}/>`;
  // thân
  const ao=o.ao;
  if(o.kieu==='vay')s+=`<path d="M${cx-28},${t0} L${cx+28},${t0} L${cx+52},${t1+12} L${cx-52},${t1+12}Z" fill="${ao}"/>`;
  else if(o.kieu==='ao-dai')s+=`<path d="M${cx-27},${t0} L${cx+27},${t0} L${cx+30},${t1+6} L${cx+34},${l1-40} L${cx+4},${l1-40} L${cx},${t1+10} L${cx-4},${l1-40} L${cx-34},${l1-40} L${cx-30},${t1+6}Z" fill="${ao}"/><path d="M${cx-10},${t0} L${cx+10},${t0} L${cx+6},${t0+14} L${cx-6},${t0+14}Z" fill="${ao}" stroke="#fff" stroke-width="2"/>`;
  else{s+=`<path d="M${cx-32},${t0} L${cx+32},${t0} L${cx+34},${t1+(o.kieu==='ba-ba'?14:-4)} L${cx-34},${t1+(o.kieu==='ba-ba'?14:-4)}Z" fill="${ao}"/>`;if(o.kieu==='ba-ba')s+=[0,1,2].map(i=>tron(cx+12,t0+26+i*30,3,'#fff')).join('');else s+=`<path d="M${cx-12},${t0} L${cx},${t0+16} L${cx+12},${t0}Z" fill="#fff"/>`}
  s+=tayT+tayP;
  s+=tron(cx-44,t0+(L?104:88),8,da);if(o.tay!=='cam')s+=tron(cx+44,t0+(L?104:88),8,da);
  if(o.khan)s+=`<path d="M${cx-14},${t0+2} L${cx+14},${t0+2} L${cx},${t0+20}Z" fill="#e53935"/><path d="M${cx-2},${t0+16} L${cx-8},${t0+40} L${cx+2},${t0+38}Z" fill="#e53935"/>`;
  // đầu
  if(o.toc==='buoi')s+=tron(cx-hr-6,hy-4,15,mt)+tron(cx+hr+6,hy-4,15,mt);
  s+=tron(cx,hy,hr,da);
  if(o.toc==='bui'||o.toc==='bac-bui')s+=tron(cx,hy-hr-4,13,mt);
  s+=`<path d="M${cx-hr},${hy-2} a${hr},${hr} 0 0 1 ${hr*2},0 q${-hr},${-hr*.45} ${-hr*2},0Z" fill="${mt}"/>`;
  s+=tron(cx-hr*.36,hy+4,3.6,'#2b1d14')+tron(cx+hr*.36,hy+4,3.6,'#2b1d14')+`<path d="M${cx-8},${hy+hr*.45} q8,7 16,0" stroke="#b55" stroke-width="3" fill="none"/>`+tron(cx-hr*.62,hy+hr*.35,4,'#f7a8a8')+tron(cx+hr*.62,hy+hr*.35,4,'#f7a8a8');
  if(o.kinh)s+=`<g stroke="#333" stroke-width="2.5" fill="none"><circle cx="${cx-hr*.36}" cy="${hy+4}" r="7"/><circle cx="${cx+hr*.36}" cy="${hy+4}" r="7"/><line x1="${cx-hr*.36+7}" y1="${hy+4}" x2="${cx+hr*.36-7}" y2="${hy+4}"/></g>`;
  if(o.toc==='buoi')s+=tron(cx-hr-6,hy-4,5,'#e53935')+tron(cx+hr+6,hy-4,5,'#e53935');
  if(o.nonLa)s+=`<polygon points="${cx-hr*2.2},${hy-hr*.4} ${cx},${hy-hr*2.2} ${cx+hr*2.2},${hy-hr*.4}" fill="#ead9a0" stroke="#c9b277" stroke-width="3"/>`;
  // phụ kiện
  if(o.gay)s+=`<path d="M${cx+46},${t0+90} L${cx+52},${l1+8}" stroke="#7a5130" stroke-width="7" stroke-linecap="round"/>`;
  if(o.sach)s+=`<rect x="${cx-6}" y="${t0+52}" width="38" height="28" rx="3" fill="#1e88e5" stroke="#fff" stroke-width="3"/><line x1="${cx+13}" y1="${t0+52}" x2="${cx+13}" y2="${t0+80}" stroke="#fff" stroke-width="2"/>`;
  if(o.day)s+=`<path d="M${cx-46},${t0-36} Q${cx},${l1+60} ${cx+46},${t0+86}" stroke="#ef6c00" stroke-width="4" fill="none"/>`;
  if(o.cap)s+=`<rect x="${cx+22}" y="${t0+12}" width="20" height="56" rx="6" fill="#1565c0"/>`;
  return s}
const N=(id,ten,o)=>({id,ten,nhom:'gan',loai:'nguoi',w:o.lon?200:180,h:o.lon?385:330,svg:()=>nguoi(o)});

const THEM=[
  N('co-giao','Cô giáo',{lon:1,kieu:'ao-dai',ao:'#3a7bd5',toc:'dai',giay:'#5d4037',sach:1,tay:'cam'}),
  
  
  
  
  N('hoc-sinh','Học sinh',{kieu:'ao',ao:'#ffffff',quan:'#1e3a8a',toc:'ngan',khan:1,cap:1,giay:'#212121'}),
  
  
  
  
  /* ---------- con vật ---------- */
  {id:'ga-trong',ten:'Gà trống',nhom:'gan',loai:'con-vat',w:240,h:250,svg:()=>`<g stroke="#f9a825" stroke-width="6" stroke-linecap="round"><path d="M110,190 L104,240 M104,240 l-14,4 M104,240 l12,4"/><path d="M140,190 L146,240 M146,240 l-12,4 M146,240 l14,4"/></g><path d="M170,120 C220,60 240,120 210,170 C230,120 200,90 180,140Z" fill="#1b5e20"/><path d="M175,130 C230,100 230,170 190,185Z" fill="#2e7d32"/><ellipse cx="130" cy="150" rx="62" ry="48" fill="#e8662b"/><ellipse cx="120" cy="160" rx="38" ry="26" fill="#bf4a1a"/><path d="M80,130 C70,90 80,60 100,50 L118,60 C110,90 112,110 110,130Z" fill="#f08c2e"/>${tron(100,58,24,'#f4a340')}<path d="M88,34 q6,-16 12,0 q6,-16 12,0 q6,-14 10,2 L90,44Z" fill="#e53935"/><path d="M76,58 L58,64 L76,70Z" fill="#fbc02d"/><path d="M90,76 q-4,16 6,20 q6,-10 0,-20Z" fill="#e53935"/>${tron(96,54,4,'#222')}`},
  
  
  
  
  {id:'buom',ten:'Bướm',nhom:'troi',loai:'con-vat',w:180,h:140,svg:()=>`<ellipse cx="55" cy="50" rx="42" ry="34" fill="#ff7043"/><ellipse cx="125" cy="50" rx="42" ry="34" fill="#ff7043"/><ellipse cx="62" cy="100" rx="28" ry="24" fill="#ffca28"/><ellipse cx="118" cy="100" rx="28" ry="24" fill="#ffca28"/>${tron(55,48,10,'#fff3e0')}${tron(125,48,10,'#fff3e0')}<rect x="84" y="36" width="12" height="80" rx="6" fill="#4e342e"/><path d="M88,36 q-10,-24 -22,-28 M92,36 q10,-24 22,-28" stroke="#4e342e" stroke-width="3" fill="none"/>`},
  /* ---------- đồ vật, nhà cửa, thiên nhiên ---------- */
  
  
  
  
  
  {id:'thung-rac',ten:'Thùng rác',nhom:'gan',loai:'do-vat',w:150,h:200,svg:()=>`<path d="M24,50 L126,50 L114,192 L36,192Z" fill="#2e7d32"/><rect x="14" y="34" width="122" height="20" rx="6" fill="#1b5e20"/><rect x="58" y="22" width="34" height="14" rx="5" fill="#1b5e20"/><g fill="none" stroke="#c8e6c9" stroke-width="6" stroke-linecap="round"><path d="M60,100 l15,-24 l15,24"/><path d="M92,112 l-10,22 h-30"/><path d="M52,128 l-6,-16"/></g>`},
  
  {id:'hang-rao',ten:'Hàng rào',nhom:'gan',loai:'nha-cua',w:440,h:170,svg:()=>`<rect x="10" y="70" width="420" height="16" fill="#c8a06a"/><rect x="10" y="120" width="420" height="16" fill="#c8a06a"/>${[0,1,2,3,4,5,6,7,8].map(i=>`<path d="M${20+i*46},170 L${20+i*46},40 L${38+i*46},20 L${56+i*46},40 L${56+i*46},170Z" fill="#e3c08a" stroke="#b58b52" stroke-width="3"/>`).join('')}`},
  {id:'ghe-da',ten:'Ghế đá công viên',nhom:'gan',loai:'do-vat',w:320,h:170,svg:()=>`<rect x="40" y="100" width="22" height="66" fill="#78909c"/><rect x="258" y="100" width="22" height="66" fill="#78909c"/><rect x="16" y="86" width="288" height="26" rx="6" fill="#90a4ae"/><rect x="16" y="30" width="288" height="22" rx="6" fill="#90a4ae"/><rect x="40" y="52" width="16" height="36" fill="#78909c"/><rect x="264" y="52" width="16" height="36" fill="#78909c"/>`},
  {id:'cay-xoai',ten:'Cây xoài',nhom:'giua',loai:'thien-nhien',w:380,h:440,svg:()=>`<path d="M175,440 L180,260 L120,210 L132,202 L184,242 L190,180 L204,180 L202,244 L262,200 L272,210 L208,264 L210,440Z" fill="#6b4423"/><ellipse cx="190" cy="150" rx="170" ry="120" fill="#2f7d32"/><ellipse cx="175" cy="125" rx="130" ry="90" fill="#43a047"/>${[[110,170],[160,200],[230,180],[270,140],[90,120],[200,120],[150,90]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="12" ry="18" fill="#fdd835" stroke="#c0ca33" stroke-width="3"/>`).join('')}`},
  
  
  {id:'co-viet-nam',ten:'Cột cờ Tổ quốc',nhom:'giua',loai:'do-vat',w:180,h:470,svg:()=>`<rect x="30" y="20" width="9" height="440" fill="#9e9e9e"/><rect x="14" y="452" width="42" height="14" rx="4" fill="#757575"/><path d="M39,28 L170,28 Q160,62 170,96 L39,96Z" fill="#da251d"/><polygon points="100,40 106,56 123,56 109,66 114,83 100,73 86,83 91,66 77,56 94,56" fill="#ffde00"/>${tron(34,18,7,'#fdd835')}`},
  
];
THEM.forEach(h=>{if(!HINH.some(x=>x.id===h.id))HINH.push(h)});

/* phân loại cho kho ảnh rời */
const LOAI={'nen-troi':'phong','nen-dong':'phong','nen-song':'phong','nen-duong':'phong','mat-troi':'thien-nhien','may':'thien-nhien','chim':'con-vat','dieu':'do-vat','hang-cay-xa':'thien-nhien','nui-xa':'thien-nhien','nha-ngoi':'nha-cua','nha-pho':'nha-cua','truong-hoc':'nha-cua','cau':'nha-cua','cay-dua':'thien-nhien','cay-xanh':'thien-nhien','cay-phuong':'thien-nhien','lua':'thien-nhien','ghe':'do-vat','nguoi-non-la':'nguoi','be-gai':'nguoi','be-trai':'nguoi','con-co':'con-vat','hoa-dai':'thien-nhien','bui-co':'thien-nhien'};
HINH.forEach(h=>{if(!h.loai)h.loai=LOAI[h.id]||'do-vat'});
export const TEN_LOAI={nguoi:'Nhân vật','con-vat':'Con vật','thien-nhien':'Thiên nhiên','do-vat':'Đồ vật','nha-cua':'Nhà cửa'};
