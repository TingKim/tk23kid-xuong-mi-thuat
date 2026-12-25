/* TK23KID · Kho ảnh Gemini: thầy tạo ảnh chân thật bằng Gemini theo lệnh mẫu, rồi đưa vào kho của web.
   Ảnh "hình rời" được tách nền (màu nền lấy từ viền ảnh) thành tấm giấy cắt; ảnh "phông nền" dùng làm cảnh phía sau.
   Ảnh lưu trong kho tệp của trang (assets) + danh sách trong db 'anhai'; mọi phòng dùng chung qua HINH và PHONG. */
import {HINH,timHinh,catVua,docAnh,boCache} from './thu-vien-hinh.js';
import {TEN_LOAI} from './hinh-them.js';
import {CHU_DE,PHONG,boPhong} from './chu-de-sa-ban.js';
import {TO_LAM} from './lam-viec.js';

export const DS=[];             // danh sách ảnh Gemini hiện có
let napP=null,db=null,assets=null;
const CAO_LOAI={nguoi:1.05,'con-vat':.8,'thien-nhien':2,'do-vat':.7,'nha-cua':1.6};
const NHOM_LOAI={nguoi:'gan','con-vat':'gan','thien-nhien':'giua','do-vat':'gan','nha-cua':'xa'};
const urlCua=a=>__blobURL(a.assetId);

/* ---------- Ảnh Gemini thay hình vẽ bằng code (toàn web) ----------
   Ảnh trong kho có trường "thay" = mã hình vẽ (vd 'ong', 'cay-xoai') hoặc mã phông ('que', 'pho'...).
   Khi bật, mọi phòng (Sa bàn, Tranh nhiều lớp, phông nền) vẽ ảnh Gemini thay cho hình vẽ đó, giữ nguyên chiều cao. */
const GOC_H=new Map(),GOC_P=new Map();
/* bốn lớp nền rời của Tranh nhiều lớp, ghép từ phông Gemini vật liệu tái chế */
const NEN_ANH={'nen-troi':'mau/nen/troi.webp','nen-dong':'mau/nen/dong.webp','nen-song':'mau/nen/song.webp','nen-duong':'mau/nen/duong.webp'};
export const coAnhThay=()=>dungAnhAI()&&DS.some(a=>a.thay);
export const dungAnhAI=()=>{try{return localStorage.getItem('tk23-hinh-ve')!=='1'}catch(e){return true}};
function apThay(){
  for(const [id,g] of GOC_H){const h=timHinh(id);if(h){Object.assign(h,g);delete h.thayAI;boCache(id)}}GOC_H.clear();
  for(const [id,g] of GOC_P){const p=PHONG[id];if(p){Object.assign(p,g);delete p.thayAI;boPhong(id)}}GOC_P.clear();
  if(!coAnhThay())return;
  for(const [id,u] of Object.entries(NEN_ANH)){const h=timHinh(id);if(!h)continue;GOC_H.set(id,{url:h.url,w:h.w,h:h.h,fit:h.fit});h.url=u;h.thayAI='nen';boCache(id)}
  for(const a of DS){if(!a.thay)continue;
    if(a.loai==='phong'){const p=PHONG[a.thay];if(!p||p.ai)continue;if(!GOC_P.has(a.thay))GOC_P.set(a.thay,{url:p.url,ve:p.ve});p.url=urlCua(a);p.ve=[];p.thayAI=a.id;boPhong(a.thay)}
    else{const h=timHinh(a.thay);if(!h||h.ai)continue;if(!GOC_H.has(a.thay))GOC_H.set(a.thay,{url:h.url,w:h.w,h:h.h,fit:h.fit});const H0=GOC_H.get(a.thay).h;
      h.url=urlCua(a);h.fit=undefined;h.h=H0;h.w=Math.max(20,Math.round(H0*(a.w||1)/(a.h||1)));h.thayAI=a.id;boCache(a.thay)}}}
const boDau=t=>(t||'').toLowerCase().normalize('NFC');
const BO_CHAT=/★|tái chế|đất nặn|đất sét|giấy báo|que kem|vé số|chai nhựa|lá cây|nhánh cây|bìa|carton|phông/g;
const KHOA_PHONG=[['ven-song',/ven sông|bờ sông/],['que',/đồng quê|đồng lúa|cánh đồng/],['vuon',/vườn/],['san-truong',/sân trường|trường/],['pho',/đường phố|phố/],['cong-vien',/công viên/],['cho',/chợ/],['viet-nam',/non sông|việt nam|ruộng bậc thang/],['gian-nha',/gian nhà|phòng khách|trong nhà/]];
export function doanThay(ten,loai){const t=boDau(ten);
  if(loai==='phong'){for(const [id,re] of KHOA_PHONG)if(re.test(t))return id;return ''}
  const goc=t.replace(BO_CHAT,' ').replace(/\s+/g,' ').trim();let tot='',dai=0;
  for(const h of HINH){if(h.ai||h.nhom==='nen')continue;const n=boDau(h.ten);for(const k of [n,n.replace(/^(con|cây|cái|người|bạn) /,'')]){if(k.length>=2&&(' '+goc+' ').includes(' '+k+' ')&&k.length>dai){tot=h.id;dai=k.length}}}
  return tot}
export function luaChonThay(loai){return loai==='phong'?Object.entries(PHONG).filter(([k,p])=>!p.ai).map(([k,p])=>[k,p.ten]):HINH.filter(h=>!h.ai&&h.nhom!=='nen').map(h=>[h.id,h.ten]).sort((a,b)=>a[1].localeCompare(b[1],'vi'))}
const docCua=a=>{const {id,...r}=a;return r};

/* ---------- Tờ 4 hình: một lần tạo ra 4 hình cùng phong cách, web tự cắt rời (đỡ tốn lượt Gemini) ---------- */
export const TO_HINH=[
 {id:'gia-dinh',ten:'Gia đình (Ông, Bà, Cha, Mẹ)',nen:'xanh',loai:'nguoi',ds:[['ong','Ông','người ông Việt Nam tóc bạc, nặn bằng đất sét; áo bà ba màu nâu làm từ lá cây khô ép phẳng ghép lại, tay chống gậy là một nhánh cây khô nhỏ'],['ba','Bà','người bà búi tóc, nặn bằng đất sét; áo dài tím ghép từ những mảnh vé số cũ màu tím hồng, khăn vấn quấn bằng giấy báo'],['cha','Cha','người cha nặn bằng đất sét; áo sơ mi xanh ghép từ vé số cũ màu xanh, quần làm từ bìa carton sơn xám'],['me','Mẹ','người mẹ tóc dài nặn bằng đất sét; áo bà ba hoa ghép giấy báo tô màu nước, tay xách giỏ đan từ lá cây khô']]},
 {id:'tre-em',ten:'Trẻ em (Bé gái, Bé trai, Học sinh, Bé áo dài)',nen:'xanh',loai:'nguoi',ds:[['be-gai','Bé gái','bé gái tóc hai bím nặn bằng đất sét; váy hồng ghép từ vé số cũ màu hồng; dép là hai nắp chai nhỏ'],['be-trai','Bé trai','bé trai nặn bằng đất sét; áo thun ghép từ lá cây xanh thật ép phẳng, quần short làm từ bìa carton'],['hoc-sinh','Học sinh','học sinh tiểu học nặn bằng đất sét; áo sơ mi trắng làm từ giấy trắng, khăn quàng đỏ cắt từ vé số đỏ, cặp sách bằng bìa carton'],['be-ao-dai','Bé mặc áo dài','bé gái mặc áo dài trắng làm từ giấy báo tẩy trắng cắt dán, đội nón lá làm từ bìa carton, thân nặn đất sét']]},
 {id:'nguoi-khac',ten:'Cô giáo, bạn đọc sách, bạn nhảy dây, người bán hàng',nen:'xanh',loai:'nguoi',ds:[['co-giao','Cô giáo','cô giáo mặc áo dài xanh ghép từ vé số màu xanh, tay ôm quyển sách bằng bìa carton, thân nặn đất sét'],['ban-doc-sach','Bạn đọc sách','bạn nhỏ nặn đất sét đứng đọc sách, quyển sách gấp từ giấy báo'],['ban-nhay-day','Bạn nhảy dây','bạn nhỏ nặn đất sét đang nhảy dây, dây nhảy là sợi dây gai, tay cầm hai đoạn nhánh cây nhỏ'],['nguoi-ban-hang','Người bán hàng','người bán hàng đội nón lá bìa carton, thân nặn đất sét, gánh hai chiếc thúng đan từ lá cây khô']]},
 {id:'vat-nuoi',ten:'Vật nuôi (Gà trống, Chó, Mèo, Vịt)',nen:'xanh',loai:'con-vat',ds:[['ga-trong','Gà trống','gà trống thân nặn đất sét nâu đỏ, đuôi cắm lá cây khô và lá tươi nhiều màu, mào cắt từ vé số đỏ, chân là nhánh cây nhỏ'],['cho','Chó','chú chó vàng nặn bằng đất sét, hai tai là hai chiếc lá khô nhỏ'],['meo','Mèo','chú mèo mướp nặn đất sét xám trắng, ria là sợi nhánh cây mảnh'],['vit','Con vịt','con vịt trắng nặn đất sét, mỏ và chân màu cam, đứng trên một nắp chai']]},
 {id:'dong-que',ten:'Đồng quê (Con trâu, Bướm, Đầm sen, Cánh diều)',nen:'trang',loai:'con-vat',ds:[['trau','Con trâu','con trâu nặn đất sét xám đen, hai sừng làm từ nhánh cây cong, đuôi sợi dây gai','con-vat'],['buom','Bướm','con bướm xòe cánh, hai cánh ghép từ vé số và lá cây ép nhiều màu, thân là một nhánh cây nhỏ','con-vat'],['hoa-sen','Đầm sen','một khóm sen: lá sen là lá cây tròn thật, hoa sen gấp từ vé số hồng, đặt trong nửa đáy chai nhựa xanh làm mặt nước','thien-nhien'],['dieu','Cánh diều','cánh diều làm từ giấy báo và que tre, đuôi là dải vé số nhiều màu','do-vat']]},
 {id:'cay-to',ten:'Cây (Xoài, Cây xanh, Phượng, Bụi tre)',nen:'trang',loai:'thien-nhien',ds:[['cay-xoai','Cây xoài','cây xoài: thân và cành là nhánh cây khô thật, tán ghép lá cây xanh thật, quả xoài nặn đất sét vàng xanh, gốc cắm trên đế bìa carton tròn'],['cay-xanh','Cây xanh','cây bàng: thân là nhánh cây thật có vỏ sần, tán ghép nhiều lớp lá cây xanh thật, gốc trên đế bìa carton'],['cay-phuong','Cây phượng','cây phượng vĩ: thân nhánh cây thật, tán lá bằng giấy báo tô xanh, chùm hoa đỏ cắt từ vé số đỏ, gốc trên đế bìa carton'],['bui-tre','Bụi tre','bụi tre: thân tre là những que tre nhỏ thật, lá tre cắt từ lá cây xanh thật hẹp dài, gốc phủ đất sét nâu']]},
 {id:'troi-dat',ten:'Mây, Mặt trời, Bụi cỏ, Khóm hoa',nen:'xanh',loai:'thien-nhien',ds:[['may','Đám mây','đám mây làm từ bông gòn trắng và giấy báo xé, dán trên bìa carton cắt hình mây','thien-nhien'],['mat-troi','Mặt trời','mặt trời: lõi là nắp chai vàng và đất sét vàng, tia nắng cắt từ vé số vàng cam','thien-nhien'],['bui-co','Bụi cỏ','bụi cỏ làm từ lá cây xanh thật cắt sợi và giấy báo tô xanh, gốc đất sét nâu','thien-nhien'],['hoa-dai','Khóm hoa','khóm hoa: bông hoa cắt từ vé số nhiều màu và nắp chai, lá là lá cây thật nhỏ, cắm trên đất sét nâu','thien-nhien']]},
 {id:'do-dung',ten:'Giỏ trái cây, Mâm cơm, Quả bóng, Thùng rác',nen:'trang',loai:'do-vat',ds:[['gio-trai-cay','Giỏ trái cây','giỏ đan từ lá cây khô, bên trong là trái cây nặn đất sét (cam, chuối, xoài)'],['mam-com','Mâm cơm','mâm cơm: mâm là nắp hộp bìa carton tròn, bát đĩa nắp chai, cơm và thức ăn nặn đất sét'],['qua-bong','Quả bóng','quả bóng làm từ giấy báo vo tròn, dán các múi vé số nhiều màu'],['thung-rac','Thùng rác','thùng rác làm từ chai nhựa lớn cắt đôi, sơn xanh lá, nắp là bìa carton']]},
 {id:'giao-thong',ten:'Xe đạp, Ô tô, Đèn giao thông, Cột cờ',nen:'trang',loai:'do-vat',ds:[['xe-dap','Xe đạp','chiếc xe đạp: bánh xe là nắp chai lớn và vòng bìa carton, khung làm từ ống hút và que kem'],['o-to','Ô tô','chiếc ô tô làm từ hộp sữa giấy và bìa carton sơn đỏ, bánh xe là bốn nắp chai đen'],['den-giao-thong','Đèn giao thông','cột đèn giao thông: thân làm từ lõi giấy cuộn, hộp đèn bìa carton, ba đèn là nắp chai đỏ, vàng, xanh'],['co-viet-nam','Cột cờ Tổ quốc','cột cờ: cột là que tre dài cắm trên đế đất sét, lá cờ đỏ sao vàng cắt từ vé số đỏ và giấy màu vàng']]},
 {id:'cong-trinh',ten:'Hàng rào, Sạp hàng, Ghế đá, Nhà phố',nen:'trang',loai:'nha-cua',ds:[['hang-rao','Hàng rào','hàng rào làm từ que kem và nhánh cây nhỏ buộc dây gai','nha-cua'],['sap-hang','Sạp hàng','sạp hàng chợ quê: mặt sạp que kem, mái che lợp lá cây khô, trên sạp có rau quả nặn đất sét','nha-cua'],['ghe-da','Ghế đá công viên','ghế đá công viên nặn bằng đất sét xám, chân ghế bìa carton','do-vat'],['nha-pho','Nhà phố','ngôi nhà phố hai tầng làm từ hộp bìa carton sơn vàng, cửa sổ giấy màu, ban công que kem','nha-cua']]},
 {id:'canh-xa',ten:'Dãy núi xa, Rặng cây xa (xếp trên – dưới)',nen:'xanh',loai:'thien-nhien',cot:1,ds:[['nui-xa','Dãy núi xa','dải dãy núi xa nằm ngang cắt từ bìa carton và giấy báo xé tô xanh lá, tím nhạt','thien-nhien'],['hang-cay-xa','Rặng cây xa','dải rặng cây xa nằm ngang ghép lá cây khô và lá xanh thật trên dải bìa carton','thien-nhien']]},
];
TO_HINH.push(...TO_LAM);
const CHAT_THAT='Chất liệu phải trông như thật khi phóng to: đất sét nặn tay có mặt mờ, không bóng, thấy rõ dấu vân tay, vết dao tre khắc, mép nối hơi lệch, vài vết nứt nhỏ và màu hơi loang không đều; lá cây và nhánh cây là đồ thật, thấy gân lá, mép lá hơi quăn, vỏ cây sần; bìa carton cũ lộ lớp sóng ở mép cắt; giấy báo cũ ngả vàng, chữ in mờ không đọc được, mép xé xơ; vé số cũ màu hồng, xanh, vàng với dãy số in mờ không đọc rõ; chai nhựa trong có vòng gân, vết xước nhỏ và phản quang tự nhiên; thấy vết keo sữa khô.';
const PHONG_CACH='Ảnh chụp thật bằng máy ảnh như chụp sản phẩm thủ công của học sinh tiểu học Việt Nam để trưng bày: thô mộc, đáng yêu, tỉ lệ hơi vụng; mắt là hạt đất nhỏ hoặc hạt đậu đen ấn vào; màu tươi nhưng tự nhiên.';
const TRANH='nhựa vinyl, đồ chơi Pop Mart, mô hình in 3D, nhân vật 3D kiểu Pixar hay Disney, bề mặt bóng mịn hoàn hảo, da người thật, ảnh render máy tính, ánh sáng studio quá bóng; bóng đổ trên nền; vật bị cắt mất phần';
export function lenhTo(t){const nen=t.nen==='xanh'?'xanh dương vừa (#7FB8F0)':'trắng tinh (#FFFFFF)';
  if(t.cot===1)return `[GOAL] Một tấm ảnh gồm ${t.ds.length} dải cảnh xa cắt rời làm bằng vật liệu tái chế, để web tự cắt thành hình rời cho sa bàn giấy nhiều lớp – Mĩ thuật tiểu học.
[LAYOUT] Các dải nằm ngang xếp chồng từ trên xuống, cách nhau rộng, không chạm; mỗi dải rộng gần hết chiều ngang, không bị cắt hai đầu.
[SUBJECT] ${t.ds.map((x,i)=>`${i+1}) ${x[2]}`).join('; ')}.
[MATERIAL & PROCESS] ${CHAT_THAT}
[STYLE] ${PHONG_CACH}
[TEXT] Không chữ, không logo.
[OUTPUT] Nền ${nen} trơn, đồng màu tuyệt đối, không bóng đổ. Khung vuông 1:1.
[AVOID] ${TRANH}; hai dải dính nhau.`;
  return `[GOAL] Một tấm ảnh gồm 4 mô hình thủ công rời nhau làm bằng vật liệu tái chế, để web tự cắt thành 4 hình rời dựng sa bàn giấy và tranh nhiều lớp – Mĩ thuật tiểu học.
[LAYOUT] Lưới 2×2 vô hình (không kẻ đường chia): mỗi ô đúng một mô hình đứng giữa ô; 4 mô hình cách nhau rộng, không chạm, không che nhau; thấy trọn từ đầu đến chân hoặc từ ngọn đến gốc. Thứ tự: 1 trên-trái, 2 trên-phải, 3 dưới-trái, 4 dưới-phải. Cùng tỉ lệ, cùng ánh sáng, cùng phong cách.
[SUBJECT] ${t.ds.map((x,i)=>`${i+1}) ${x[2]}`).join('; ')}.
[MATERIAL & PROCESS] ${CHAT_THAT}
[STYLE] ${PHONG_CACH}
[LENS & LIGHT] Máy ảnh ngang tầm, nhìn chính diện hơi chéo; ánh sáng cửa sổ mềm, đều, từ phía trên bên trái.
[TEXT] Không chữ, không số đọc được, không logo, không watermark.
[OUTPUT] Nền ${nen} trơn, đồng màu tuyệt đối, không bóng đổ, không mặt bàn, không vật nào khác. Khung vuông 1:1.
[AVOID] ${TRANH}; hai mô hình dính nhau; thêm mô hình thứ năm.`}
/* cắt một ảnh đã tách nền thành các mảnh rời theo cụm điểm (giữ "so" cụm lớn nhất, cụm vụn nhập vào cụm gần nhất) */
export function tachManh(c,so,hang=2){const W=c.width,H=c.height,k=Math.min(1,260/Math.max(W,H)),w=Math.max(1,Math.round(W*k)),h=Math.max(1,Math.round(H*k));
  const t=document.createElement('canvas');t.width=w;t.height=h;const g=t.getContext('2d');g.drawImage(c,0,0,w,h);const d=g.getImageData(0,0,w,h).data;
  let m=new Uint8Array(w*h);for(let i=0;i<w*h;i++)m[i]=d[i*4+3]>40?1:0;
  for(let r=0;r<2;r++){const n=m.slice();for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(m[i])continue;if((x>0&&m[i-1])||(x<w-1&&m[i+1])||(y>0&&m[i-w])||(y<h-1&&m[i+w]))n[i]=1}m=n}
  const nhan=new Int32Array(w*h).fill(-1),cum=[];
  for(let i=0;i<w*h;i++){if(!m[i]||nhan[i]>=0)continue;const id=cum.length,st=[i];let n=0,x0=w,y0=h,x1=0,y1=0,sx=0,sy=0,sb=0,nb=0;nhan[i]=id;
    while(st.length){const p=st.pop(),x=p%w,y=(p/w)|0;n++;sx+=x;sy+=y;if(d[p*4+3]>40){sb+=d[p*4]+d[p*4+1]+d[p*4+2];nb++}if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;
      for(const q of [x>0?p-1:-1,x<w-1?p+1:-1,y>0?p-w:-1,y<h-1?p+w:-1])if(q>=0&&m[q]&&nhan[q]<0){nhan[q]=id;st.push(q)}}
    cum.push({id,n,x0,y0,x1,y1,cx:sx/n,cy:sy/n,sang:nb?sb/nb:0})}
  const lon=[...cum].sort((a,b)=>b.n-a.n).slice(0,so),chu=new Map(lon.map(c=>[c.id,c.id]));
  const tong=cum.reduce((s,c)=>s+c.n,0),xa=(c,L)=>Math.hypot(Math.max(0,L.x0-c.x1,c.x0-L.x1),Math.max(0,L.y0-c.y1,c.y0-L.y1));
  for(const c of cum){if(chu.has(c.id))continue;
    if(c.n<tong*.01&&((c.cx>w*.86&&c.cy>h*.86)||(c.cx>w*.68&&c.cy>h*.68&&c.sang>540)))continue; // dấu ✦ của Gemini ở góc dưới phải
    let tot=null,bd=1e9;for(const L of lon){const dd=xa(c,L);if(dd<bd){bd=dd;tot=L}}if(bd>Math.max(w,h)*.04)continue;
    if(tot){chu.set(c.id,tot.id);tot.x0=Math.min(tot.x0,c.x0);tot.y0=Math.min(tot.y0,c.y0);tot.x1=Math.max(tot.x1,c.x1);tot.y1=Math.max(tot.y1,c.y1)}}
  const ymin=Math.min(...lon.map(L=>L.y0)),ymax=Math.max(...lon.map(L=>L.y1)),hg=Math.max(1,ymax-ymin);
  lon.sort((a,b)=>{const ra=Math.min(hang-1,Math.floor((a.cy-ymin)/hg*hang)),rb=Math.min(hang-1,Math.floor((b.cy-ymin)/hg*hang));return ra-rb||a.cx-b.cx});
  return lon.map(L=>{const mk=document.createElement('canvas');mk.width=w;mk.height=h;const mg=mk.getContext('2d'),md=mg.createImageData(w,h);
    for(let i=0;i<w*h;i++)if(nhan[i]>=0&&chu.get(nhan[i])===L.id)md.data[i*4+3]=255;mg.putImageData(md,0,0);
    const X0=Math.max(0,(L.x0-1)/k),Y0=Math.max(0,(L.y0-1)/k),X1=Math.min(W,(L.x1+2)/k),Y1=Math.min(H,(L.y1+2)/k);
    const o=document.createElement('canvas');o.width=Math.max(1,Math.round(X1-X0));o.height=Math.max(1,Math.round(Y1-Y0));const og=o.getContext('2d');
    og.drawImage(mk,X0*k,Y0*k,(X1-X0)*k,(Y1-Y0)*k,0,0,o.width,o.height);og.globalCompositeOperation='source-in';og.drawImage(c,X0,Y0,X1-X0,Y1-Y0,0,0,o.width,o.height);return catVua(o)})}

function dangKy(list){
  for(let i=HINH.length-1;i>=0;i--)if(HINH[i].ai)HINH.splice(i,1);
  for(const k of Object.keys(PHONG))if(PHONG[k].ai)delete PHONG[k];
  DS.length=0;list.filter(a=>a.assetId&&a.loai).sort((a,b)=>a.luc-b.luc).forEach(a=>{DS.push(a);const id='ai-'+a.id,ten=a.ten||'Ảnh Gemini';
    if(a.loai==='phong'){PHONG[id]={ten:'★ '+ten,ai:1,url:urlCua(a),chuDe:a.chuDe||''};HINH.push({id:id+'-nen',ten:'★ '+ten,nhom:'nen',w:1600,h:1000,url:urlCua(a),fit:'cover',ai:1,chuDe:a.chuDe||''})}
    else{const k=500/Math.max(a.w||500,a.h||500);HINH.push({id,ten:'★ '+ten,nhom:NHOM_LOAI[a.nhom]||'giua',loai:a.nhom||'do-vat',w:Math.round((a.w||500)*k),h:Math.round((a.h||500)*k),url:urlCua(a),ai:1,cao:CAO_LOAI[a.nhom]||1,chuDe:a.chuDe||''})}});
  apThay();dispatchEvent(new CustomEvent('tk23-anhai',{detail:DS}))}

/* Đọc kho một lần (các phòng gọi trước khi vẽ danh sách); sau đó tự cập nhật khi kho thay đổi. */
export function napKhoAI(){if(napP)return napP;napP=(async()=>{try{db=await window.claude?.use?.('db');assets=await window.claude?.use?.('assets')}catch(e){}
  if(!db)return DS;await new Promise(ok=>{let xong=false;const t=setTimeout(()=>{if(!xong){xong=true;ok()}},5000);
    try{db.collection('anhai').onSnapshot(s=>{dangKy(s.docs.map(d=>({...d.data(),id:d.id})));if(!xong){xong=true;clearTimeout(t);ok()}},()=>{if(!xong){xong=true;clearTimeout(t);ok()}})}catch(e){xong=true;clearTimeout(t);ok()}});return DS})();return napP}
export const hinhAI=(chuDe)=>HINH.filter(h=>h.ai&&h.nhom!=='nen'&&(!chuDe||h.chuDe===chuDe));
export const phongAI=(chuDe)=>Object.entries(PHONG).filter(([k,v])=>v.ai&&(!chuDe||v.chuDe===chuDe)).map(([k])=>k);

/* ---------- tách nền theo màu viền ảnh ---------- */
function mauVien(d,w,h){const m=[];const lay=(x,y)=>{const i=(y*w+x)*4;m.push([d[i],d[i+1],d[i+2],d[i+3]])};for(let x=0;x<w;x+=4){lay(x,0);lay(x,h-1)}for(let y=0;y<h;y+=4){lay(0,y);lay(w-1,y)}
  const tb=k=>{const a=m.map(p=>p[k]).sort((p,q)=>p-q);return a[a.length>>1]};return [tb(0),tb(1),tb(2),tb(3)]}
export function tachNen(img,nguong=42,toiDa=1200,tuy={}){const k=Math.min(1,toiDa/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);
  const g=c.getContext('2d');g.drawImage(img,0,0,c.width,c.height);const w=c.width,h=c.height,id=g.getImageData(0,0,w,h),d=id.data;const [r0,g0,b0,a0]=mauVien(d,w,h);
  if(a0<40)return tuy.cat===false?c:catVua(c); // ảnh đã trong suốt sẵn
  const n2=nguong*nguong*3,seen=new Uint8Array(w*h),st=[];const s0=r0+g0+b0+1,c0=[r0/s0,g0/s0,b0/s0];
  /* bong: coi cả bóng đổ (cùng sắc với nền nhưng tối hơn) là nền */
  const giong=i=>{const p=i*4,dr=d[p]-r0,dg=d[p+1]-g0,db=d[p+2]-b0;if(dr*dr+dg*dg+db*db<=n2)return true;if(!tuy.bong)return false;
    const t=d[p]+d[p+1]+d[p+2]+1,k=t/s0;if(k<.42||k>.95)return false;const a=d[p]/t-c0[0],b=d[p+1]/t-c0[1],e=d[p+2]/t-c0[2];return a*a+b*b+e*e<.0011};
  for(let x=0;x<w;x++){st.push(x,(h-1)*w+x)}for(let y=0;y<h;y++){st.push(y*w,y*w+w-1)}
  while(st.length){const i=st.pop();if(seen[i])continue;seen[i]=1;if(!giong(i))continue;d[i*4+3]=0;const x=i%w,y=(i/w)|0;if(x>0)st.push(i-1);if(x<w-1)st.push(i+1);if(y>0)st.push(i-w);if(y<h-1)st.push(i+w)}
  /* lo: xóa các khoảng nền bị bao kín (trong vòng dây nhảy, giữa quang gánh…) – chỉ vùng đúng màu nền và đủ lớn */
  if(tuy.lo){const s2=Math.max(26,nguong*1.2)**2*3,min=w*h*.00008,dung=i=>{const p=i*4,dr=d[p]-r0,dg=d[p+1]-g0,db=d[p+2]-b0;return d[p+3]&&dr*dr+dg*dg+db*db<=s2},xet=new Uint8Array(w*h);
    for(let i0=0;i0<w*h;i0++){if(xet[i0]||!dung(i0))continue;const vung=[],q2=[i0];xet[i0]=1;while(q2.length){const i=q2.pop();vung.push(i);const x=i%w,y=(i/w)|0;for(const j of [x>0?i-1:-1,x<w-1?i+1:-1,y>0?i-w:-1,y<h-1?i+w:-1])if(j>=0&&!xet[j]&&dung(j)){xet[j]=1;q2.push(j)}}
      if(vung.length>=min)for(const i of vung)d[i*4+3]=0}}
  // làm mềm mép: điểm còn lại sát nền và gần màu nền thì mờ bớt
  for(let i=0;i<w*h;i++){const p=i*4;if(!d[p+3])continue;const x=i%w,y=(i/w)|0;let ke=0;if(x>0&&!d[p-1])ke++;if(x<w-1&&!d[p+7])ke++;if(y>0&&!d[p-w*4+3])ke++;if(y<h-1&&!d[p+w*4+3])ke++;if(ke&&giong(i))d[p+3]=110}
  if(b0>r0+25&&b0>g0)khuVienXanh(d,w,h);
  g.putImageData(id,0,0);return tuy.cat===false?c:catVua(c)}
/* khử viền xanh: điểm sát mép (≤2px) còn ám màu nền xanh thì lấy màu của điểm gần nhất nằm sâu bên trong hình */
function khuVienXanh(d,w,h){const s=new Uint8Array(w*h);for(let i=0;i<w*h;i++)s[i]=d[i*4+3]?9:0;
  for(let v=1;v<=2;v++)for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(s[i]!==9)continue;const t=v-1;if((x>0&&s[i-1]===t)||(x<w-1&&s[i+1]===t)||(y>0&&s[i-w]===t)||(y<h-1&&s[i+w]===t))s[i]=v}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,p=i*4;if(s[i]<1||s[i]>2||d[p+2]<=(d[p]+d[p+1])/2+4)continue;let tot=-1,xa=99;
    for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++){const X=x+b,Y=y+a;if(X<0||Y<0||X>=w||Y>=h)continue;const j=Y*w+X;if(s[j]===9&&a*a+b*b<xa){xa=a*a+b*b;tot=j}}
    if(tot>=0){d[p]=d[tot*4];d[p+1]=d[tot*4+1];d[p+2]=d[tot*4+2]}else d[p+2]=(d[p]+d[p+1])/2}}
function phongTu(img){const W=2048,H=Math.round(2048*img.height/img.width);const c=document.createElement('canvas');c.width=W;c.height=Math.min(H,1400);const g=c.getContext('2d');const k=W/img.width;g.drawImage(img,0,(c.height-img.height*k)*.6,W,img.height*k);return c}

/* ---------- mẫu lệnh cho Gemini (khung [GOAL]…[AVOID] của skill build-tk23kid-art-visuals) ---------- */
const NEN_XANH=new Set(['con-co','may','be-ao-dai','hoc-sinh','vit','ban-doc-sach','ban-nhay-day','co-giao','meo','ga-trong']);
const CANH={'san-nha':['sân nhà ở nông thôn Việt Nam: nhà ngói nhỏ có hiên, góc bếp củi, giếng nước, luống rau xanh, dây phơi đồ, hàng rào tre, cây dừa','một viên gạch thềm nhà'],que:['cánh đồng lúa xanh mướt, lũy tre làng, vài mái nhà ngói đỏ ở xa, dãy núi mờ phía chân trời','một hòn đá nhỏ ven bờ ruộng'],
  'ven-song':['bờ sông miền Tây Nam Bộ, hàng dừa nghiêng, nhà ngói nhỏ, mặt sông phẳng lặng phản chiếu bầu trời','một cột mốc gỗ sát mép nước'],
  vuon:['khu vườn cây ăn trái Việt Nam, cây xoài sai quả, hàng rào tre thấp, nền đất có cỏ','một tấm ván của hàng rào'],
  'san-truong':['sân trường tiểu học Việt Nam, dãy lớp học mái ngói đỏ, cột cờ, hai cây phượng vĩ nở hoa đỏ, sân gạch rộng','bậc thềm xi măng'],
  pho:['con phố nhỏ ở thị trấn Việt Nam, dãy nhà phố thấp tầng nhiều màu, vỉa hè, hàng cây xanh, không biển hiệu chữ','một viên gạch vỉa hè'],
  'cong-vien':['công viên xanh, bãi cỏ rộng, cây bóng mát, lối đi lát gạch, ghế đá','chân một ghế đá'],
  cho:['chợ quê Việt Nam buổi sáng, mái lá, các sạp gỗ trống, cây đa lớn','mép một tấm gỗ sạp hàng'],
  'viet-nam':['ruộng bậc thang vàng xanh, núi non trùng điệp, dòng sông uốn khúc, trời xanh','một tảng đá ven đường'],
  'gian-nha':['gian phòng khách gia đình Việt Nam, tường vàng nhạt, cửa sổ gỗ mở ra vườn, tủ gỗ, sàn gạch hoa, góc phòng gọn gàng','chân tủ gỗ']};
const MOTA={nguoi:t=>`${t} – người Việt Nam, đứng thẳng toàn thân, nét mặt tươi vui, trang phục giản dị gọn gàng, mang dép hoặc giày`,
  'con-vat':t=>`${t} – đứng toàn thân, nhìn nghiêng hơi chéo, thấy rõ đầu, chân và đuôi`,
  'thien-nhien':t=>`${t} – nguyên cây hoặc nguyên khóm từ gốc đến ngọn, có một ít đất ở gốc`,
  'do-vat':t=>`${t} – nguyên vẹn, đặt thẳng, nhìn hơi chéo từ trên xuống`,
  'nha-cua':t=>`${t} – kiểu nhà Việt Nam, nhìn chính diện hơi chéo, thấy trọn mái, tường và nền`};
const TI={nguoi:'3:4','thien-nhien':'3:4','nha-cua':'4:3'};
export /* Kiểu "mô hình vật liệu tái chế": ảnh chụp thật mô hình thủ công làm từ bìa carton, giấy báo, đất nặn, chai nhựa */
const TC_LOAI={nguoi:t=>`${t} – nhân vật người Việt Nam nặn bằng đất sét, quần áo ghép từ lá cây khô ép phẳng, vé số cũ hoặc giấy báo tô màu, nón hoặc mũ bằng bìa carton; đứng thẳng toàn thân trên một đế tròn nhỏ bằng nắp chai`,
  'con-vat':t=>`${t} – con vật nặn bằng đất sét, ghép thêm lá cây khô, nhánh cây nhỏ hoặc vé số cắt; đứng toàn thân, thấy rõ đầu, chân và đuôi`,
  'thien-nhien':t=>`${t} – thân và cành là nhánh cây khô thật, lá là lá cây thật hoặc giấy báo xé tô màu, hoa cắt từ vé số; nguyên cây hoặc nguyên khóm từ gốc đến ngọn, gắn trên đế bìa carton nhỏ phủ đất sét`,
  'do-vat':t=>`${t} – làm từ chai nhựa, nắp chai, que kem, ống hút, bìa carton cắt dán và vé số; nguyên vẹn, nhìn hơi chéo từ trên xuống`,
  'nha-cua':t=>`${t} – kiểu nhà Việt Nam làm từ hộp bìa carton cũ cắt dán, mái lợp bìa carton gợn sóng sơn màu hoặc lợp lá cây khô, cửa sổ vé số và giấy màu; nhìn chính diện hơi chéo, thấy trọn mái, tường và nền`};
const TC_ID={ghe:'xuồng ba lá làm từ nửa chai nhựa cắt dọc sơn nâu, người chèo nặn bằng đất nặn đội nón bìa','con-co':'con cò nặn bằng đất nặn trắng, cánh giấy báo xếp, chân que tre mảnh',
  'cay-dua':'cây dừa thân lõi giấy cuộn bìa carton, tàu lá cắt từ giấy báo tô xanh lá','cau':'cây cầu cong làm từ que kem và bìa carton','lua':'khóm lúa làm từ giấy báo cắt sợi tô xanh và vàng',
  'chim':'đàn chim cắt từ giấy báo gấp, treo bằng sợi chỉ','hang-rao':'hàng rào làm từ que kem và ống hút','den-giao-thong':'đèn giao thông làm từ hộp sữa giấy và nắp chai đỏ, vàng, xanh'};
export function lenhHinh(ten,loai,lop,cd,idHinh,kieu='that'){const nen=NEN_XANH.has(idHinh)?'xanh dương vừa (#7FB8F0)':'trắng tinh (#FFFFFF)';const tc=kieu==='taiche';
  const mt=tc?(TC_ID[idHinh]?`${ten} – ${TC_ID[idHinh]}`:(TC_LOAI[loai]||TC_LOAI['do-vat'])(ten)):(MOTA[loai]||MOTA['do-vat'])(ten);
  return `[GOAL] Ảnh hình rời ${tc?'mô hình thủ công bằng vật liệu tái chế':'chân thật'} để in, cắt và dựng sa bàn giấy – Mĩ thuật ${lop?"lớp "+lop:"tiểu học"}${cd?`, chủ đề "${cd.ten}"`:''}.
[SUBJECT] ${mt}. Chỉ một đối tượng duy nhất, trọn vẹn, không bị cắt.
[SCENE] Đặt ở giữa khung, chừa khoảng trống rộng quanh hình (khoảng 10% mỗi cạnh).
[STYLE] ${tc?PHONG_CACH:'Ảnh chụp chân thật, màu tự nhiên tươi sáng, chi tiết rõ, gần gũi đời sống Việt Nam, hợp với học sinh tiểu học.'}
[MATERIAL & PROCESS] ${tc?'Chỉ dùng vật liệu tái chế và vật liệu tự nhiên: đất sét, lá cây, nhánh cây, bìa carton, giấy báo, vé số cũ, chai nhựa, nắp chai, que kem, keo sữa, màu nước. '+CHAT_THAT:'Không áp dụng.'}
[LENS & LIGHT] Máy ảnh ngang tầm, nhìn chính diện hơi chéo; ánh sáng mềm, đều, từ phía trên bên trái.
[TEXT] Không chữ, không logo, không watermark${tc?'; chữ trên giấy báo chỉ là vân mờ, không đọc được':''}.
[OUTPUT] Nền ${nen} trơn, đồng màu tuyệt đối, không bóng đổ, không mặt bàn, không vật nào khác. Khung ${TI[loai]||'1:1'}.
[AVOID] Mất chân, đầu, ngọn hoặc gốc; bóng đổ trên nền; nền loang hay có vân; viền sáng quanh hình; nhiều đối tượng; ${tc?TRANH:'phong cách hoạt hình'}.`}
export function lenhPhong(idPhong,lop,cd,kieu='that'){const [canh,be]=CANH[idPhong]||['phong cảnh Việt Nam tươi sáng','một hòn đá nhỏ'];const tc=kieu==='taiche';
  return `[GOAL] Phông nền ${tc?'sa bàn thủ công bằng vật liệu tái chế':'chân thật'} cho sa bàn giấy và tranh nhiều lớp – Mĩ thuật ${lop?"lớp "+lop:"tiểu học"}${cd?`, chủ đề "${cd.ten}"`:''}.
[SCENE] ${canh}${tc?'. Toàn bộ cảnh là một tấm phông sa bàn thủ công dựng thật: bầu trời vẽ màu nước trên tấm bìa carton cũ, mây xé từ giấy báo và bông gòn, núi đồi cắt từ bìa carton và giấy báo tô màu, cây ở xa ghép lá cây khô thật và nhánh cây nhỏ, mái nhà xa cắt từ vé số và bìa carton; mặt đất trải giấy báo xé dán, lá khô vụn và đất sét':''}. Đường chân trời ở khoảng 55–60% chiều cao tính từ trên xuống; phần dưới là mặt đất hoặc sân trống, phẳng, ít chi tiết để đặt hình rời phía trước.
[SUBJECT] Không có người, không có con vật lớn ở tiền cảnh.
[STYLE] ${tc?'Ảnh chụp thật tấm phông thủ công học sinh làm, thấy rõ vân sóng bìa carton, chữ mờ không đọc được của giấy báo và vé số, gân lá khô, mép giấy xé xơ, vết keo; màu tươi sáng tự nhiên, đặc trưng Việt Nam; không bóng loáng như ảnh render.':'Ảnh phong cảnh chân thật, trời trong, màu tươi sáng, đặc trưng Việt Nam.'}
[LENS & LIGHT] Góc ngang tầm mắt, ống kính góc rộng vừa phải, ${tc?'ánh sáng phòng học dịu, đều':'nắng sáng dịu'}.
[TEXT] Không chữ nội dung, không biển hiệu. Chữ @TK23KID nhỏ, khắc chìm đúng một lần trên ${be} ở góc dưới bên phải.
[OUTPUT] Khung ngang 21:9 (nếu không có thì 16:9).
[AVOID] Người, xe che cảnh, chữ biển hiệu, logo, chân trời quá thấp, tiền cảnh rậm rạp${tc?', mép khung bìa lộ ra ngoài ảnh, tay người':''}.`}

/* ---------- hộp Kho ảnh Gemini ---------- */
let hop=null;
export async function moKho(ctx,tab='lenh',cdId){const {toast,lop}=ctx;await napKhoAI();
  if(!hop){hop=document.createElement('div');hop.className='modal akHop hide';hop.setAttribute('role','dialog');hop.setAttribute('aria-label','Kho ảnh Gemini');
    hop.innerHTML=`<div class="akKhung"><div class="row" style="flex-wrap:nowrap"><h3 style="font-size:24px;flex:1 1 auto">Ảnh Gemini · chân thật</h3><button data-ak="dong" style="flex:0 0 auto">Đóng ✕</button></div>
      <div class="akTab" role="tablist"><button data-tab="lenh">1. Lệnh cho Gemini</button><button data-tab="them">2. Đưa ảnh vào kho</button><button data-tab="kho">Kho ảnh (<span class="akDem">0</span>)</button></div>
      <div data-p="lenh"><p class="note">Chọn chủ đề, bấm "Chép" từng lệnh rồi dán vào Gemini để tạo ảnh. Tải ảnh về máy, sau đó sang bước 2.</p>
        <div class="row"><select class="akKieu" aria-label="Kiểu ảnh" style="flex:1 1 100%"><option value="that">Kiểu ảnh: chụp thật</option><option value="taiche">Kiểu ảnh: mô hình vật liệu tái chế (bìa carton, giấy báo, đất nặn, chai nhựa)</option></select></div><div class="row"><select class="akCd" aria-label="Chủ đề"></select><a class="akGem" href="https://gemini.google.com/app" target="_blank" rel="noopener" style="flex:0 0 auto">Mở Gemini ↗</a></div>
        <div class="row"><input type="text" class="akTu" placeholder="Hình khác: ví dụ con trâu kéo cày" aria-label="Tên hình khác"><select class="akTuLoai" aria-label="Nhóm hình khác">${Object.entries(TEN_LOAI).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select><button class="akTuNut" style="flex:0 0 auto">Tạo lệnh</button></div>
        <div class="akLenh"></div>
        <details class="akToBox"><summary><b>Tờ 4 hình</b> – một lần tạo ra 4 hình cùng phong cách (đỡ tốn lượt Gemini)</summary><p class="note">Chép lệnh một tờ, dán vào Gemini. Ở bước 2 chọn đúng tờ đó trong ô "Ảnh dán vào là", web tự cắt thành 4 hình và gắn sẵn tên, nhóm, hình vẽ được thay.</p><div class="akLenhTo"></div></details></div>
      <div data-p="them" class="hide"><p class="note">Chọn một hoặc nhiều ảnh đã tải từ Gemini. Hình rời được tự tách nền theo màu nền của ảnh; kéo thanh "Độ tách" nếu còn sót nền hoặc bị ăn vào hình.</p>
        <div class="row"><label class="nutFile">+ Chọn ảnh từ máy<input type="file" class="anFile akTep" accept="image/*" multiple></label><button class="akDan">Dán ảnh đã chép (Ctrl+V)</button></div><p class="note" style="margin:0">Trong Gemini: bấm ⋯ trên ảnh → "Sao chép", rồi quay lại đây bấm Ctrl+V (hoặc nút "Dán ảnh đã chép").</p><div class="row"><select class="akToChon" aria-label="Ảnh dán vào là"><option value="">Ảnh dán vào là: một hình (hoặc phông nền)</option>${TO_HINH.map(t=>`<option value="${t.id}">Ảnh dán vào là: tờ 4 hình · ${t.ten}</option>`).join('')}</select><button class="pri akLuuHet hide" style="flex:0 0 auto">Lưu tất cả</button></div><label class="akNguong">Độ tách nền của tờ 4 hình (nền nhạt: để thấp để giữ phần trắng) <input type="range" class="akToNguong" min="8" max="80" value="22"></label><div class="akHang"></div></div>
      <div data-p="kho" class="hide"><p class="note">Ảnh trong kho hiện ở: Sa bàn giấy (kho ảnh rời, phông nền), Tranh nhiều lớp (danh sách hình). Dấu ★ đánh dấu ảnh Gemini. Ô "Thay cho" chọn hình vẽ mà ảnh này thay thế trên toàn web.</p><label class="row" style="gap:8px;align-items:center;justify-content:flex-start"><input type="checkbox" class="akDungAI" style="width:auto;flex:0 0 auto"> Dùng ảnh Gemini thay hình vẽ bằng code trên toàn web</label><div class="akLuoi"></div></div></div>`;
    document.body.append(hop);const q=s=>hop.querySelector(s);
    hop.addEventListener('click',e=>{if(e.target===hop||e.target.dataset.ak==='dong')hop.classList.add('hide');const t=e.target.closest('[data-tab]');if(t)chonTab(t.dataset.tab)});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!hop.classList.contains('hide'))hop.classList.add('hide')});
    const cdSel=q('.akCd');cdSel.innerHTML=[1,2,3,4,5].map(L=>`<optgroup label="Lớp ${L}">${CHU_DE.filter(c=>c.lop===L).map(c=>`<option value="${c.id}">CĐ${c.cd} · ${c.ten}</option>`).join('')}</optgroup>`).join('');
    cdSel.onchange=veLenh;q('.akKieu').onchange=veLenh;
    TO_HINH.forEach(t=>the(q('.akLenhTo'),'Tờ 4 hình · '+t.ten,lenhTo(t)));
    q('.akLuuHet').onclick=async e=>{const ds=[...hop.querySelectorAll('.akHang .akLuu:not([disabled])')];if(!ds.length){toast('Không còn ảnh nào chờ lưu.');return}e.target.disabled=true;for(const b of ds.reverse()){b.click();await new Promise(r=>setTimeout(r,900))}e.target.disabled=false;e.target.classList.add('hide')};
    q('.akDungAI').checked=dungAnhAI();q('.akDungAI').onchange=e=>{try{localStorage.setItem('tk23-hinh-ve',e.target.checked?'0':'1')}catch(x){}toast(e.target.checked?'Đã bật ảnh Gemini thay hình vẽ. Đang tải lại…':'Đã quay về hình vẽ bằng code. Đang tải lại…');setTimeout(()=>location.reload(),700)};
    q('.akTuNut').onclick=()=>{const t=q('.akTu').value.trim();if(!t){toast('Thầy gõ tên hình cần tạo.');return}const cd=CHU_DE.find(c=>c.id===cdSel.value);the(q('.akLenh'),'★ '+t,lenhHinh(t,q('.akTuLoai').value,lop(),cd,'',q('.akKieu').value),true)};
    q('.akTep').onchange=async e=>{for(const f of [...e.target.files].slice(0,12))await nhanAnh(f);e.target.value=''};
    document.addEventListener('paste',e=>{if(hop.classList.contains('hide'))return;const fs=[...(e.clipboardData?.items||[])].filter(i=>i.type.startsWith('image/')).map(i=>i.getAsFile()).filter(Boolean);if(!fs.length)return;e.preventDefault();chonTab('them');fs.forEach(f=>nhanAnh(f))});
    q('.akDan').onclick=async()=>{try{const its=await navigator.clipboard.read();let n=0;for(const it of its){const t=it.types.find(x=>x.startsWith('image/'));if(t){const b=await it.getType(t);await nhanAnh(new File([b],'anh-gemini-'+Date.now()+'.'+(t.split('/')[1]||'png'),{type:t}));n++}}if(!n)toast('Chưa có ảnh trong bộ nhớ tạm. Thầy bấm "Sao chép" trên ảnh Gemini trước.')}catch(e){toast('Trình duyệt chưa cho đọc bộ nhớ tạm. Thầy bấm Ctrl+V ngay trong hộp này nhé.')}};
    addEventListener('tk23-anhai',veKho)}
  const q=s=>hop.querySelector(s);
  function chonTab(t){hop.querySelectorAll('[data-p]').forEach(p=>p.classList.toggle('hide',p.dataset.p!==t));hop.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('on',b.dataset.tab===t))}
  function chep(txt,nut){const xong=()=>{nut.textContent='Đã chép ✓';setTimeout(()=>nut.textContent='Chép',1500)};
    (navigator.clipboard?.writeText(txt)||Promise.reject()).then(xong).catch(()=>{const t=document.createElement('textarea');t.value=txt;document.body.append(t);t.select();try{document.execCommand('copy');xong()}catch(e){toast('Thầy bôi đen lệnh rồi chép giúp em.')}t.remove()})}
  function the(box,ten,txt,dau){const d=document.createElement('div');d.className='akThe';d.innerHTML='<div class="row" style="flex-wrap:nowrap"><b style="flex:1 1 auto"></b><button style="flex:0 0 auto">Chép</button></div><pre></pre>';d.querySelector('b').textContent=ten;d.querySelector('pre').textContent=txt;d.querySelector('button').onclick=e=>chep(txt,e.target);dau?box.prepend(d):box.append(d)}
  function veLenh(){const cd=CHU_DE.find(c=>c.id===q('.akCd').value);const box=q('.akLenh');box.textContent='';if(!cd)return;
    const kieu=q('.akKieu').value;the(box,'Phông nền · '+(PHONG[cd.phong]?.ten||''),lenhPhong(cd.phong,cd.lop,cd,kieu));
    [...new Set(cd.vat.map(v=>v[0]))].forEach(id=>{const h=timHinh(id);if(!h||['mat-troi','may'].includes(id))return;the(box,'Hình rời · '+h.ten,lenhHinh(h.ten.toLowerCase(),h.loai||'do-vat',cd.lop,cd,id,kieu))})}
  const optThay=loai=>'<option value="">Không thay hình vẽ</option>'+luaChonThay(loai).map(([k,t])=>`<option value="${k}">Thay cho: ${t}</option>`).join('');
  async function themHang(f,pre={}){const box=q('.akHang');let im=pre.canvas;if(!im){try{im=await docAnh(f)}catch(e){toast('Không đọc được '+(f?.name||'ảnh'));return}}
    const d=document.createElement('div');d.className='akDong';const ngang=!pre.canvas&&im.width/im.height>1.6;
    d.innerHTML=`<canvas class="akXem" width="200" height="150"></canvas><div class="akForm"><input type="text" class="akTen" aria-label="Tên ảnh"><div class="row"><select class="akLoai" aria-label="Loại ảnh"><option value="hinh">Hình rời (tách nền)</option><option value="phong">Phông nền</option></select><select class="akNhom" aria-label="Nhóm hình">${Object.entries(TEN_LOAI).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></div>
      <div class="row"><select class="akCdAnh" aria-label="Chủ đề của ảnh"><option value="">Dùng chung mọi chủ đề</option>${CHU_DE.map(c=>`<option value="${c.id}">${c.lop?'L'+c.lop:'Mở rộng'} · ${c.ten}</option>`).join('')}</select></div>
      <div class="row"><select class="akThay" aria-label="Ảnh này thay cho hình vẽ nào"></select></div>
      <label class="akNguong">Độ tách nền <input type="range" min="10" max="110" value="42"></label><div class="row"><button class="pri akLuu">Lưu vào kho</button><button class="akBo">Bỏ</button></div></div>`;
    box.prepend(d);const $d=s=>d.querySelector(s);$d('.akTen').value=(pre.ten||(f?.name||'Ảnh Gemini').replace(/\.[^.]+$/,'').replace(/[_-]+/g,' ')).slice(0,40);$d('.akLoai').value=ngang?'phong':'hinh';$d('.akCdAnh').value=pre.canvas?'':(q('.akCd').value||'');
    if(pre.nhom)$d('.akNhom').value=pre.nhom;let tuChon=false;
    const veThay=()=>{const loai=$d('.akLoai').value,cu=$d('.akThay').value;$d('.akThay').innerHTML=optThay(loai);$d('.akThay').value=tuChon?cu:(pre.thay??doanThay($d('.akTen').value,loai));if($d('.akThay').selectedIndex<0)$d('.akThay').value=''};
    $d('.akThay').onchange=()=>{tuChon=true};$d('.akTen').oninput=()=>{if(!tuChon&&pre.thay==null)veThay()};
    let ket=null;const ve=()=>{const loai=$d('.akLoai').value;$d('.akNhom').classList.toggle('hide',loai!=='hinh');$d('.akNguong').classList.toggle('hide',loai!=='hinh'||!!pre.canvas);
      ket=loai==='hinh'?(pre.canvas||tachNen(im,+$d('.akNguong input').value)):phongTu(im);const v=$d('.akXem'),g=v.getContext('2d');g.clearRect(0,0,200,150);
      for(let y=0;y<150;y+=10)for(let x=0;x<200;x+=10){g.fillStyle=((x+y)/10)%2?'#ddd':'#fff';g.fillRect(x,y,10,10)}const k=Math.min(200/ket.width,150/ket.height);g.drawImage(ket,(200-ket.width*k)/2,(150-ket.height*k)/2,ket.width*k,ket.height*k);veThay()};
    ve();$d('.akLoai').onchange=()=>{tuChon=false;ve()};$d('.akNguong input').onchange=ve;$d('.akBo').onclick=()=>d.remove();
    $d('.akLuu').onclick=async e=>{if(!db||!assets){toast('Kho ảnh chỉ lưu được khi mở trang trong Claude.');return}e.target.disabled=true;e.target.textContent='Đang lưu…';
      try{const loai=$d('.akLoai').value;const blob=await new Promise(r=>ket.toBlob(r,loai==='hinh'?'image/png':'image/jpeg',.88));const a=await assets.upload(blob);const luc=Date.now()+Math.floor(Math.random()*999);
        await db.doc('anhai/a'+luc).set({ten:$d('.akTen').value.trim()||'Ảnh Gemini',loai,nhom:$d('.akNhom').value,chuDe:$d('.akCdAnh').value,thay:$d('.akThay').value||'',assetId:a.id,w:ket.width,h:ket.height,luc});
        d.remove();toast('Đã đưa vào kho: '+($d('.akTen').value||'ảnh'))}catch(err){e.target.disabled=false;e.target.textContent='Lưu vào kho';toast('Chưa lưu được: '+(err?.message||err))}}}
  async function tachTo(f,t){let im;try{im=await docAnh(f)}catch(e){toast('Không đọc được ảnh.');return}
    const c=tachNen(im,+(q('.akToNguong')?.value||22),2048,{bong:true,cat:false,lo:true}),cot=t.cot||2,hang=Math.ceil(t.ds.length/cot),W=c.width/cot,H=c.height/hang,manh=[];
    for(let i=0;i<t.ds.length;i++){const o=document.createElement('canvas');o.width=Math.round(W);o.height=Math.round(H);o.getContext('2d').drawImage(c,(i%cot)*W,Math.floor(i/cot)*H,W,H,0,0,o.width,o.height);const m=tachManh(o,1,1)[0];if(m&&m.width>8)manh.push(m)}
    if(manh.length<t.ds.length)toast(`Chỉ tách được ${manh.length}/${t.ds.length} hình. Thầy kiểm tra từng dòng trước khi lưu.`);
    for(let i=manh.length-1;i>=0;i--){const x=t.ds[i];await themHang(null,{canvas:manh[i],ten:x[1]+' tái chế',nhom:x[3]||t.loai,thay:x[0]})}
    q('.akLuuHet').classList.remove('hide');toast(`Đã tách tờ "${t.ten}" thành ${manh.length} hình. Kiểm tra rồi bấm "Lưu tất cả".`)}
  function nhanAnh(f){const t=TO_HINH.find(x=>x.id===q('.akToChon').value);return t?tachTo(f,t):themHang(f)}

  function veKho(){if(!hop)return;q('.akDem').textContent=DS.length;const box=q('.akLuoi');box.textContent='';if(!DS.length){box.innerHTML='<p class="note">Kho chưa có ảnh nào.</p>';return}
    [...DS].reverse().forEach(a=>{const d=document.createElement('div');d.className='akO';const im=new Image();im.src=urlCua(a);im.alt='';im.loading='lazy';const s=document.createElement('span');s.textContent=(a.loai==='phong'?'Phông · ':'')+a.ten+(a.chuDe?' · '+(CHU_DE.find(c=>c.id===a.chuDe)?.ten||''):'');
      const th=document.createElement('select');th.className='akThayO';th.setAttribute('aria-label','Thay cho hình vẽ');th.innerHTML=optThay(a.loai);th.value=a.thay||'';
      th.onchange=async()=>{try{await db.doc('anhai/'+a.id).set({...docCua(a),thay:th.value});toast(th.value?'Đã đặt ảnh thay cho hình vẽ.':'Ảnh không thay hình vẽ nào nữa.')}catch(e){toast('Chưa đổi được.')}};
      const x=document.createElement('button');x.textContent='Xóa';x.onclick=async()=>{if(x.dataset.hoi!=='1'){x.dataset.hoi='1';x.textContent='Bấm lần nữa để xóa';setTimeout(()=>{x.dataset.hoi='';x.textContent='Xóa'},3000);return}try{await db.doc('anhai/'+a.id).delete();toast('Đã xóa.')}catch(e){toast('Chưa xóa được.')}};d.append(im,s,th,x);box.append(d)})}
  if(cdId)q('.akCd').value=cdId;else{const L=+lop();const c=CHU_DE.find(c=>c.lop===L);if(c&&!q('.akCd').dataset.da){q('.akCd').value=c.id}}q('.akCd').dataset.da=1;
  veLenh();veKho();chonTab(tab);hop.classList.remove('hide')}
