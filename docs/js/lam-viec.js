/* TK23KID · Nhân vật đang làm việc (chủ đề "Vẻ đẹp của cuộc sống").
   Mỗi nhân vật vẫn là một tấm giấy từ một ảnh Gemini. Tấm giấy được chia lưới rồi uốn như con rối giấy có ghim:
   thân gập ở hông, vùng hai bàn tay (phía trước, bên PHẢI ảnh) chuyển động theo việc đang làm, chân đứng yên trên đế.
   Ảnh phải vẽ nhân vật quay mặt sang PHẢI, dụng cụ cầm phía trước bên phải (lệnh Gemini ở TO_LAM đã ghi sẵn).
   Thêm việc mới: thêm một mục vào LAM, một nhánh trong tuThe(), và từ khoá trong goiYLam(). */
import {HINH,timHinh} from './thu-vien-hinh.js';
import './hinh-them.js';

export const LAM={khom:'Cúi làm (nhặt rau, cấy, nhổ cỏ)',khuay:'Nấu ăn, khuấy nồi',vat:'Vắt, xoắn đồ',quet:'Quét sân',tuoi:'Tưới cây',go:'Cuốc, băm, giã',phoi:'Với tay phơi đồ',rac:'Rắc thóc, gieo hạt',cha:'Giặt, chà, lau',ganh:'Gánh, bưng bê đi lại'};
const DI_CHUYEN=new Set(['ganh']);

/* nhân vật làm việc có sẵn trong thư viện: [mã, tên, hình vẽ dự phòng, việc] */
export const NGUOI_LAM=[
 ['me-nau-an','Mẹ nấu ăn','me','khuay'],['ba-nhat-rau','Bà nhặt rau','ba','khom'],['chi-vat-do','Chị vắt quần áo','me','vat'],['be-quet-san','Bé quét sân','be-gai','quet'],
 ['ong-tuoi-cay','Ông tưới cây','ong','tuoi'],['cha-cuoc-dat','Cha cuốc đất','cha','go'],['me-phoi-do','Mẹ phơi đồ','me','phoi'],['nguoi-ganh-hang','Người gánh hàng','nguoi-ban-hang','ganh'],
 ['be-bung-mam','Bé bưng mâm cơm','be-trai','ganh'],['nguoi-cay-lua','Người cấy lúa','nguoi-non-la','khom'],['ba-cho-ga-an','Bà cho gà ăn','ba','rac'],['chi-giat-do','Chị giặt đồ','me','cha']];
for(const [id,ten,goc,lam] of NGUOI_LAM){if(timHinh(id))continue;const g=timHinh(goc);if(!g)continue;HINH.push({id,ten,nhom:'gan',loai:'nguoi',w:g.w,h:g.h,svg:g.svg,lam})}
const LAM_MA=Object.fromEntries(NGUOI_LAM.map(x=>[x[0],x[3]]));

/* gợi ý việc theo mã hoặc theo tên ảnh Gemini */
export function goiYLam(id,ten){if(LAM_MA[id])return LAM_MA[id];const t=(ten||'').toLowerCase();
  if(/nấu|khuấy|chiên|xào|đảo chảo|bếp/.test(t))return 'khuay';if(/nhặt rau|cấy|nhổ cỏ|cúi|hái|bắt ốc|mò/.test(t))return 'khom';if(/vắt|xoắn/.test(t))return 'vat';
  if(/quét/.test(t))return 'quet';if(/tưới/.test(t))return 'tuoi';if(/cuốc|băm|giã|chặt|bổ củi|đập|xới/.test(t))return 'go';if(/phơi|với/.test(t))return 'phoi';
  if(/cho gà|rắc|gieo|vãi/.test(t))return 'rac';if(/giặt|chà|lau|rửa|kỳ cọ/.test(t))return 'cha';if(/gánh|bưng|bê|xách|khiêng|đẩy xe/.test(t))return 'ganh';return ''}

/* tư thế tại thời điểm s (giây, đã cộng pha). Đơn vị: góc theo radian (dương = gập về phía trước), độ dời theo chiều cao hình.
   g: gập thân quanh hông · hip: độ cao hông · hx,hy,hr: tâm và bán kính vùng tay · dx,dy: dời vùng tay · sy: vươn người · chan: bước chân kéo cắt · nhun: nhún cả người */
export function tuThe(loai,s){const sin=Math.sin,cos=Math.cos,nua=a=>.5-.5*cos(a),duong=a=>Math.max(0,sin(a));
  switch(loai){
    case 'khom':{const k=nua(s*1.5);return {g:.04+.07*k,hip:.42,hx:.78,hy:.28,hr:.24,dx:.01*sin(s*3),dy:-.02*k+.012*sin(s*3)}}
    case 'khuay':return {g:.015*sin(s*3.4),hip:.45,hx:.78,hy:.55,hr:.21,dx:.022*cos(s*3.4),dy:.012*sin(s*3.4)};
    case 'vat':return {g:.02*sin(s*2.4),hip:.46,hx:.62,hy:.52,hr:.22,dx:.013*sin(s*5),dy:.008*sin(s*2.5),sy:1+.008*sin(s*5)};
    case 'quet':return {g:.035*sin(s*2.8),hip:.45,hx:.72,hy:.24,hr:.3,dx:.05*sin(s*2.8),dy:.008*duong(s*5.6)};
    case 'tuoi':{const k=nua(s*1.1);return {g:.03+.06*k,hip:.45,hx:.82,hy:.55,hr:.22,dx:.006*k,dy:-.022*k}}
    case 'go':{const k=duong(s*2.6),p=k*k;return {g:.05*(1-p)-.02*p,hip:.45,hx:.7,hy:.68,hr:.3,dx:-.01*p,dy:.05*p}}
    case 'phoi':{const k=nua(s*1.3);return {g:-.025*k,hip:.45,hx:.62,hy:.84,hr:.26,dx:.006*k,dy:.032*k,sy:1+.012*k}}
    case 'rac':{const k=duong(s*2.2);return {g:.025*sin(s*2.2),hip:.45,hx:.76,hy:.55,hr:.22,dx:.04*k,dy:-.016*k}}
    case 'cha':return {g:.025*sin(s*4),hip:.38,hx:.7,hy:.32,hr:.26,dx:.03*sin(s*4),dy:.004*sin(s*8)};
    case 'ganh':return {g:0,hip:.45,chan:.03*sin(s*6),nhun:.012*Math.abs(sin(s*6)),hx:.5,hy:.75,hr:.35,dy:-.006*Math.abs(sin(s*6+.6))};
    default:return null}}

/* độ lệch kiểu vat-lieu.lech(): việc đi lại (gánh, bưng) thì tấm giấy cũng đi qua lại; còn lại đứng tại chỗ */
export function lechLam(loai,s,k,tam){const p=tuThe(loai,s);if(!DI_CHUYEN.has(loai))return {x:0,y:0,rot:0,quay:false,sy:1,lam:p};
  return {x:Math.sin(s*.3)*150*tam*k,y:0,rot:0,quay:Math.cos(s*.3)<0,sy:1,lam:p}}

const muot=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
/* uốn một lưới: o = toạ độ gốc [x,y,z,...] với x trong [-w/2, w/2], y từ 0 (chân) đến h (đỉnh); a = mảng nhận kết quả */
export function uonLuoi(o,a,w,h,p){const n=o.length;
  if(!p){for(let i=0;i<n;i++)a[i]=o[i];return}
  const py=p.hip*h,hr2=(p.hr||.2)**2;
  for(let i=0;i<n;i+=3){let x=o[i],y=o[i+1];const u=x/w+.5,v=y/h;
    if(p.chan){const lw=Math.max(0,1-v/.3);x+=p.chan*h*lw*lw*(u<.5?1:-1)}
    if(p.hr&&(p.dx||p.dy)){const du=(u-p.hx)*w/h,dv=v-p.hy,d=(du*du+dv*dv)/hr2;if(d<1){const t=(1-d)*(1-d);x+=(p.dx||0)*h*t;y+=(p.dy||0)*h*t}}
    if(p.sy&&p.sy!==1)y+=(p.sy-1)*h*muot(p.hip,1,v)*v;
    if(p.g){const ang=p.g*muot(p.hip-.1,p.hip+.18,v);if(ang){const c=Math.cos(ang),s=Math.sin(ang),dx=x,dy=y-py;x=dx*c+dy*s;y=py-dx*s+dy*c}}
    if(p.nhun)y+=p.nhun*h*muot(0,.3,v);
    a[i]=x;a[i+1]=y;a[i+2]=o[i+2]}}

/* bản vẽ canvas cho Tranh nhiều lớp: trả về tấm đã uốn, rộng 1.3 lần và cao 1.12 lần ảnh, chân đặt giữa mép dưới */
export const KHUNG={rong:1.3,cao:1.12};
const BAN=new WeakMap();
function banNho(src){let b=BAN.get(src);if(b)return b;const k=Math.min(1,420/src.height),c=document.createElement('canvas');c.width=Math.max(2,Math.round(src.width*k));c.height=Math.max(2,Math.round(src.height*k));c.getContext('2d').drawImage(src,0,0,c.width,c.height);
  const NX=8,NY=12,o=[];for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++)o.push((i/NX-.5)*c.width,(j/NY)*c.height,0);
  const out=document.createElement('canvas');out.width=Math.round(c.width*KHUNG.rong);out.height=Math.round(c.height*KHUNG.cao);
  b={c,NX,NY,o:Float32Array.from(o),a:new Float32Array(o.length),out};BAN.set(src,b);return b}
function tamGiac(g,img,s0,s1,s2,d0,d1,d2){
  const cx=(d0[0]+d1[0]+d2[0])/3,cy=(d0[1]+d1[1]+d2[1])/3,no=p=>{const dx=p[0]-cx,dy=p[1]-cy,l=Math.hypot(dx,dy)||1;return [p[0]+dx/l*1.2,p[1]+dy/l*1.2]};
  const [e0,e1,e2]=[no(d0),no(d1),no(d2)];g.save();g.beginPath();g.moveTo(e0[0],e0[1]);g.lineTo(e1[0],e1[1]);g.lineTo(e2[0],e2[1]);g.closePath();g.clip();
  const x1=s1[0]-s0[0],y1=s1[1]-s0[1],x2=s2[0]-s0[0],y2=s2[1]-s0[1],D=x1*y2-x2*y1;if(Math.abs(D)<1e-6){g.restore();return}
  const u1=d1[0]-d0[0],v1=d1[1]-d0[1],u2=d2[0]-d0[0],v2=d2[1]-d0[1];
  const A=(u1*y2-u2*y1)/D,B=(v1*y2-v2*y1)/D,C=(u2*x1-u1*x2)/D,Dd=(v2*x1-v1*x2)/D;
  g.transform(A,B,C,Dd,d0[0]-A*s0[0]-C*s0[1],d0[1]-B*s0[0]-Dd*s0[1]);g.drawImage(img,0,0);g.restore()}
export function veUon(src,p){const b=banNho(src),{c,NX,NY,o,a,out}=b;uonLuoi(o,a,c.width,c.height,p);
  const g=out.getContext('2d'),W=out.width,H=out.height;g.clearRect(0,0,W,H);
  const S=i=>[(o[i*3]/c.width+.5)*c.width,c.height-o[i*3+1]],Dm=i=>[W/2+a[i*3],H-a[i*3+1]];
  for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const q=j*(NX+1)+i,r=q+1,t=q+NX+1,u=t+1;tamGiac(g,c,S(q),S(r),S(u),Dm(q),Dm(r),Dm(u));tamGiac(g,c,S(q),S(u),S(t),Dm(q),Dm(u),Dm(t))}
  return out}

/* ---------- Tờ 4 hình cho Gemini: nhân vật đang làm việc ---------- */
const QUAY='quay người sang bên PHẢI ảnh (nhìn nghiêng ba phần tư), dụng cụ và hai bàn tay ở phía trước bên phải, đang làm việc thật sự chứ không đứng yên cầm đồ';
export const TO_LAM=[
 {id:'lam-viec-nha',ten:'Việc nhà (nấu ăn, nhặt rau, vắt đồ, quét sân)',nen:'xanh',loai:'nguoi',ds:[
   ['me-nau-an','Mẹ nấu ăn',`người mẹ nặn đất sét, áo bà ba ghép từ vé số cũ màu hồng cam, ${QUAY}: hơi cúi về phía trước, hai tay cầm đôi đũa cả bằng que kem đang khuấy nồi đất nặn đặt trên bếp lò bằng đất sét có than hồng, khói làm từ bông gòn`],
   ['ba-nhat-rau','Bà nhặt rau',`người bà búi tóc nặn đất sét, áo nâu ghép lá cây khô ép phẳng, ngồi trên ghế đẩu thấp bằng nắp chai và que kem, ${QUAY}: cúi lưng nhặt rau, một tay cầm cọng rau làm từ lá cây xanh thật, rổ tre đan bằng lá khô đặt trước mặt`],
   ['chi-vat-do','Chị vắt quần áo',`cô gái nặn đất sét, áo bà ba ghép từ giấy báo cũ, ${QUAY}: hai tay xoắn vặn chiếc áo ướt bằng vải vụn đang nhỏ nước (giọt nước bằng nhựa trong), chậu giặt làm từ nửa chai nhựa cắt đặt dưới chân`],
   ['be-quet-san','Bé quét sân',`bé gái nặn đất sét, váy ghép vé số cũ màu vàng, ${QUAY}: khom người, hai tay cầm chổi rơm làm từ nhánh cây khô và rơm thật đang quét, vài chiếc lá khô thật dưới chân`]]},
 {id:'lam-vuon',ten:'Làm vườn (tưới cây, cuốc đất, phơi đồ, gánh hàng)',nen:'xanh',loai:'nguoi',ds:[
   ['ong-tuoi-cay','Ông tưới cây',`người ông tóc bạc nặn đất sét, áo bà ba trắng ngà ghép giấy báo, ${QUAY}: nghiêng bình tưới làm từ chai nhựa có vòi ống hút, tia nước bằng sợi nhựa trong rơi xuống khóm rau nhỏ bằng lá cây thật`],
   ['cha-cuoc-dat','Cha cuốc đất',`người cha nặn đất sét, áo ghép lá cây xanh thật ép phẳng, quần bìa carton, ${QUAY}: hai tay giơ cao chiếc cuốc (cán nhánh cây, lưỡi bìa carton) chuẩn bị bổ xuống, chân trước khuỵu, cục đất nặn tơi dưới chân`],
   ['me-phoi-do','Mẹ phơi đồ',`người mẹ nặn đất sét, áo ghép vé số màu tím hồng, ${QUAY}: kiễng chân vươn hai tay lên cao vắt chiếc áo bằng vải vụn lên sợi dây gai, rổ đồ đan lá khô đặt cạnh chân`],
   ['nguoi-ganh-hang','Người gánh hàng',`người phụ nữ nặn đất sét đội nón lá bằng bìa carton, ${QUAY}: đang bước đi, vai gánh đòn gánh bằng nhánh cây thẳng, hai đầu là hai thúng tre đan lá khô đựng rau quả nặn đất sét, đòn gánh hơi cong`]]},
 {id:'lam-dong',ten:'Bưng mâm, cấy lúa, cho gà ăn, giặt đồ',nen:'xanh',loai:'nguoi',ds:[
   ['be-bung-mam','Bé bưng mâm cơm',`bé trai nặn đất sét, áo ghép giấy báo, ${QUAY}: đang bước đi cẩn thận, hai tay bưng mâm cơm bằng nắp hộp bìa carton có bát cơm nắp chai và đĩa rau nặn đất sét`],
   ['nguoi-cay-lua','Người cấy lúa',`người nông dân nặn đất sét đội nón lá bìa carton, quần xắn gối, ${QUAY}: khom lưng thấp, một tay cắm mạ (cây mạ là lá cây xanh thật cắt nhỏ) xuống đất bùn nặn, tay kia cầm bó mạ`],
   ['ba-cho-ga-an','Bà cho gà ăn',`người bà nặn đất sét, áo bà ba ghép lá khô, ${QUAY}: một tay ôm rá tre đan lá khô, tay kia vung ra phía trước rắc những hạt thóc thật`],
   ['chi-giat-do','Chị giặt đồ',`cô gái nặn đất sét, áo ghép vé số màu cam, ngồi trên ghế đẩu thấp bằng nắp chai, ${QUAY}: cúi người hai tay chà áo vải vụn trên tấm ván giặt bằng que kem trong chậu nửa chai nhựa có bọt xà phòng bằng bông gòn`]]}];
