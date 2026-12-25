/* TK23KID · Nhân vật biết đi trong Sa bàn giấy.
   Mỗi nhân vật vẫn là một tấm giấy từ một ảnh. Tệp này tách chân, tay ra khỏi ảnh đó (không tạo ảnh mới) rồi uốn từng mảnh như con rối giấy.
   Bước chân chạy theo quãng đường: bàn chân chống đứng yên trên đế trong lúc thân tiến lên, nên không trượt.
   Thêm nhân vật: thêm một mục vào XUONG theo mã ảnh. Ảnh chưa có trong XUONG thì tuDo() tự tìm chân; không tìm được thì đi nhún. */
import * as THREE from 'three';
import {vienTrang} from './thu-vien-hinh.js';
import {apChatLieu} from './vat-lieu.js';

/* ---------- khung xương ----------
   Toạ độ là phần trăm của ảnh gốc [x, y], y tính từ trên xuống.
   c(pha, [điểm...], [khớp háng x,y], đáy bàn chân, tuỳ chọn): sau=1 khi chân nằm sau váy, áo dài. Hai điểm đầu của tay là đường cắt ở tay áo. */
const c=(p,poly,khop,day,o={})=>({loai:'chan',p,poly,khop,day,...o});
const t=(p,poly,khop,o={})=>({loai:'tay',p,poly,khop,bien:.2,...o});
const NUA=y=>[[-5,y],[105,y],[105,106],[-5,106]];
const XUONG={
 '7ee94230':{ten:'be-gai',manh:[
   c(0,[[31,77.5],[40,78.4],[49,78.4],[53,90],[53,104],[20,104],[20,90]],[40,64],99.5,{sau:1}),c(.5,[[56,78.4],[65,78.4],[74,77],[87,90],[87,104],[53,104],[53,90]],[64,64],97.8,{sau:1}),
   t(.5,[[18,43],[30.5,47.5],[29.5,50],[26.5,55],[24,60],[21,71],[2,71],[2,55]],[25,45]),t(0,[[74.5,47],[87,43],[103,55],[103,71],[88,71],[84,60],[79.5,54],[76.5,50]],[80,45])]},
 'add851f8':{ten:'be-trai',manh:[
   c(0,[[15,63],[48.5,63],[49,70],[49,104],[8,104],[10,72]],[34,63],98.3,{goi:80}),c(.5,[[48.5,63],[80,63],[85,72],[88,104],[49,104],[49,70]],[66,63],99.5,{goi:80}),
   t(.5,[[8,45.5],[21,49],[18.5,55],[15,60],[12,71],[-4,71],[-4,50]],[15,47]),t(0,[[76,49.5],[91,45.5],[104,50],[104,72],[81,72],[80,56]],[83,47])]},
 '67fd757f':{ten:'hoc-sinh',manh:[
   c(0,[[26.8,65],[55,65],[54.3,72],[54,82],[54,104],[20,104],[20,78],[26,74]],[39,65],99.5,{goi:80}),c(.5,[[55,65],[81,65],[88,80],[90,104],[54,104],[54,82],[54.3,72]],[68,65],97.3,{goi:80}),
   t(.5,[[10,46.5],[28,50.5],[26,57],[25.8,62],[26.8,67],[24,74],[5,74],[7,62],[10,55]],[20,48],{bien:.13}),t(0,[[79.5,49.5],[92,45.5],[104,55],[104,72],[88,72],[84,58]],[85,47])]},
 '1a2e70ed':{ten:'ban-doc-sach',manh:[
   c(0,[[21,66],[54.5,66],[54.8,76],[54,104],[12,104],[14,90],[21,80]],[38,66],97.6,{goi:80}),c(.5,[[54.5,66],[88,66],[92,80],[92,104],[54,104],[54.8,76]],[72,66],99.4,{goi:80})]},
 'c52d8aa6':{ten:'me',manh:[
   c(0,[[33.8,70.5],[54.5,70.5],[55.5,90],[55,104],[26,104],[27.5,89],[32.2,82]],[43,70.5],98.6,{goi:85}),c(.5,[[54.5,70.5],[81,70.5],[85,90],[84,104],[55,104],[55.5,90]],[69,70.5],99.8,{goi:85}),
   t(0,[[80.5,52.5],[97,50],[104,60],[104,74],[86,74],[83.5,60]],[88,50])]},
 '8d794f96':{ten:'cha',xoa:[[[49,74],[52,74],[55.5,88],[56,94],[52,100],[45.5,100],[45.5,92.5],[49,88]]],manh:[
   c(0,[[18,69],[50.5,69],[50.5,104],[12,104],[15,88],[19,80]],[35,69],99.4,{goi:85}),c(.5,[[50.5,69],[82.5,69],[85,80],[90,90],[90,104],[50.5,104]],[66,69],98.8,{goi:85}),
   t(.5,[[6,50],[19.5,53.5],[18.5,58],[15.5,64],[13,77],[-4,77],[-4,60]],[14,51]),t(0,[[80.5,50],[92.5,46.5],[104,60],[104,74],[90,74],[86,60]],[86,48])]},
 'fe51ed37':{ten:'ong',nhip:.75,manh:[
   c(0,[[20,74.5],[47.2,74.5],[48,88],[48,104],[14,104],[16,90]],[34,74.5],98,{goi:87}),c(.5,[[47.2,74.5],[73.5,74.5],[76,90],[76,104],[48,104],[48,88]],[60,74.5],97.7,{goi:87}),
   t(.5,[[5,51.5],[21.5,53.5],[17.8,62],[14.5,66],[12,76],[-4,76],[-4,60]],[13,51]),
   c(0,[[82,66.8],[90,66.3],[89,80],[89,104],[76,104],[77.5,80]],[85.5,66],97.3,{gay:1})]},
 'a573907f':{ten:'ba',nhip:.75,manh:[
   c(0,[[17,87],[24,88.2],[47.8,88.6],[49.3,92],[49.3,104],[12,104]],[34,73],97.4,{sau:1}),c(.5,[[47.8,88.6],[74,88.2],[80,86.5],[84,90],[84,104],[49.3,104],[49.3,92]],[62,73],99,{sau:1}),
   t(.5,[[5,50],[24.5,52],[20,60],[16.5,66],[13,75],[-4,75],[-4,60]],[16,50],{bien:.15}),t(0,[[74.5,53],[92,50],[104,66],[104,78],[88,78],[82,66],[78,60]],[82,50],{bien:.15})]},
 '82174b9b':{ten:'co-giao',manh:[
   c(0,[[4,83],[49.5,83],[49.5,104],[2,104]],[28,83],99.3,{goi:91,bien:.32,r:6,nang:.05}),c(.5,[[49.5,83],[95,83],[97,104],[49.5,104]],[70,83],99.6,{goi:91,bien:.32,r:6,nang:.05})]},
 '676732a6':{ten:'be-ao-dai',manh:[
   c(0,[[18,87],[34,88.3],[48.8,89],[48.8,95],[48,104],[14,104]],[34,74],98,{sau:1,bien:.26}),c(.5,[[48.8,89],[70,88.8],[72.5,85],[79,85],[84,95],[82,104],[48,104],[48.8,95]],[62,74],99.7,{sau:1,bien:.26}),
   t(.5,[[7,50],[26,52],[22,57],[17,64],[13,74],[-4,74],[-4,60]],[17,48],{bien:.15}),t(0,[[71.5,52],[87,50],[104,62],[104,76],[82,76],[79.5,62],[76,57]],[79,48],{bien:.15})]},
 'b89bfc65':{ten:'nguoi-ban-hang',manh:[
   c(0,[[37.5,67.5],[53.3,67.5],[54,73],[54,104],[30,104],[32,90],[36.5,84]],[46,67.5],97.6,{goi:86}),c(.5,[[53.3,67.5],[69.8,67.5],[70.2,79],[74,90],[74,104],[54,104],[54,73]],[62,67.5],99.5,{goi:86}),
   {loai:'tay',p:.1,poly:[[12,42.5],[20.5,42.5],[36,68],[36,90],[-4,90],[-4,68]],khop:[16.5,41],bien:.05,r:3}]},
 '27a120c1':{ten:'nguoi-non-la',xoa:[NUA(81)],manh:[
   c(0,[[18,64.5],[46.3,64.5],[47,76],[47.5,80],[43.5,81.5],[42.5,86],[39,87],[22,87.2],[20,85.3],[24.5,80.8],[18,79]],[34,64.5],88,{goi:78}),
   c(.5,[[46.3,64.5],[58,64.5],[60,70.5],[63,72.8],[74,72.3],[77,76],[74,81],[69.5,81.5],[69,86],[66,88.6],[54.5,88.6],[51.8,86.6],[54,81.5],[47.5,80],[47,76]],[59,64.5],89.8,{goi:78}),
   t(.5,[[2,52],[19,55.5],[17,60],[12,63],[-4,63],[-4,55]],[11,52])]},
 'b87df9c5':{ten:'ga-trong',nhip:1.5,chim:1,manh:[
   c(0,[[45,81],[55.5,81],[55.5,88],[60,93.6],[70,94.6],[70,104],[38,104],[38,90],[45,88]],[51,70],98.6,{sau:1,goi:80,co:.56,bien:.27}),c(.5,[[63.5,79],[73.5,79],[73.5,85],[91,86.5],[91,97.5],[72,96],[69,94.4],[60,93.4],[58,88],[65,86]],[68.5,68],95.2,{sau:1,goi:78,co:.54,bien:.27})]},
 '9fc3402a':{ten:'con-co',nhin:-1,nhip:.8,chim:1,xoa:[NUA(85)],manh:[
   c(0,[[46,55.5],[53.4,55.5],[55.5,68],[51.5,86.5],[49,88.3],[45,88.3],[45,85],[49,68]],[50,55.5],88,{goi:68,r:4,bien:.3}),c(.5,[[53.4,56.6],[60.5,56.6],[63.5,68],[61.5,88],[59.5,90.5],[55.6,90.5],[55.6,85],[57,68]],[57,56.6],90.3,{goi:68,r:4,bien:.3})]},
 '17fc1170':{ten:'vit',nhin:-1,nhip:1.5,chim:1,xoa:[NUA(73)],manh:[
   c(0,[[38,69.5],[49,69.5],[49.3,78.5],[45,80],[41.3,82.6],[26,81.2],[22.5,78.3],[25,75.8],[38,74]],[43,60],82.3,{sau:1,goi:68,co:.5,bien:.26}),c(.5,[[59,70],[69,70],[69,82],[67,85.7],[52,85.5],[43.8,81.3],[46,79],[59,76]],[64,60],85.6,{sau:1,goi:69,co:.5,bien:.26})]},
 '269c838c':{ten:'meo',nhip:1.05,manh:[
   c(0,[[-4,70.5],[17.2,70.5],[15,77],[19.5,83],[20,96],[-4,96]],[9,70.5],91,{goi:81,hau:1}),c(.25,[[36.3,73],[56.5,73.5],[53.5,81],[59.3,90],[60,104],[39,104],[39.4,83]],[46,73],99.4,{goi:86}),
   c(.5,[[19.8,71.5],[33.5,72.5],[33.5,77.5],[39.3,81],[39,91],[20,91]],[27,71.5],87,{goi:80,hau:1,xa:1}),c(.75,[[56.5,73.5],[71.5,73],[73,84],[78,88],[78,99],[59.5,99],[58,86]],[64,73.5],94.8,{goi:84,xa:1})]},
 '41adeaae':{ten:'cho',nhin:-1,nhip:1.1,manh:[
   c(0,[[79.8,68.5],[104,68.5],[104,95],[79.5,95],[81,85],[86,80],[85.5,74]],[92,68.5],90,{goi:80,hau:1}),c(.25,[[42.5,72.5],[60.3,71.5],[60.3,104],[37.8,104],[38.5,90],[44,86]],[52,72],99,{goi:86}),
   c(.5,[[65.5,70],[79.5,68.5],[79,80],[77,90],[60.4,90],[60.4,80],[66.5,76]],[72,69.5],85.6,{goi:78,hau:1,xa:1}),c(.75,[[20,71],[38,71.5],[38,99],[14,99],[16,86],[21.5,84]],[29,71],94.4,{goi:84,xa:1})]},
 '1d22a998':{ten:'trau',nhip:.62,manh:[
   c(0,[[12,62],[26,62],[24.5,70],[29.8,85],[29.8,95],[12,95]],[19,62],89.6,{goi:77,hau:1}),c(.25,[[47,66],[58.5,66],[59,80],[62.5,95],[62,104],[44,104],[46,80]],[53,66],98.8,{goi:84}),
   c(.5,[[27.5,62],[38,64.5],[39,72],[45,81],[45,90],[30,90],[30,75]],[33,62],85,{goi:74,hau:1,xa:1}),c(.75,[[62.8,67.5],[74,66],[74,80],[79,90],[79,99],[62.8,99]],[68,66.5],94.3,{goi:82,xa:1})]},
 'ba672b3a':{ten:'trau-that',nhin:-1,nhip:.62,manh:[
   c(0,[[86.3,60],[95.6,62],[95.6,80],[99,90],[99,100],[82,100],[83,90],[90,80],[89.5,70]],[92,61],96.3,{goi:80,hau:1}),c(.25,[[39.8,65.5],[51,65],[51,80],[51,104],[36.8,104],[37.2,95],[39.8,85]],[45,65.5],99.7,{goi:80}),
   c(.5,[[75.5,60],[85.8,58],[88.5,68],[81.8,92],[80,99],[67,99],[68,90],[76,80]],[81,59],93.7,{goi:75,hau:1,xa:1}),c(.75,[[28,66],[38.2,66],[37.2,95],[36,101],[22,101],[25,88],[30,80]],[34,66],97,{goi:79,xa:1})]},
 '250028c2':{ten:'heo-an',dungYen:1},
};

/* ---------- tự tìm chân trong một ảnh nền trong: từ dưới lên, tìm chỗ hình tách thành 2 khúc (dáng người, đứng thẳng); con vật bốn chân thì thêm vào XUONG ---------- */
export function tuDo(raw){const h=180,w=Math.max(20,Math.round(raw.width*h/raw.height)),cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d',{willReadFrequently:true});g.drawImage(raw,0,0,w,h);
  const d=g.getImageData(0,0,w,h).data,min=Math.max(2,w*.035),khe=Math.max(1,w*.015);
  const khuc=y=>{const r=[];let a=-1;for(let x=0;x<=w;x++){const s=x<w&&d[(y*w+x)*4+3]>110;if(s&&a<0)a=x;if(!s&&a>=0){if(r.length&&a-r[r.length-1][1]<=khe)r[r.length-1][1]=x;else r.push([a,x]);a=-1}}return r.filter(k=>k[1]-k[0]>=min)};
  let day=h-1;while(day>h*.7&&!khuc(day).length)day--;
  let dau=null;for(let y=day;y>day-h*.12;y--){const k=khuc(y);if((k.length===2||k.length===3)&&(!dau||k.length<dau.length))dau=k}if(!dau)return null;
  const n=dau.length===3?2:dau.length,chan=(dau.length===3?[...dau].sort((a,b)=>Math.abs(a[0]+a[1]-w)-Math.abs(b[0]+b[1]-w)).slice(0,2).sort((a,b)=>a[0]-b[0]):dau);
  /* đi lên theo khe giữa hai chân tới chỗ khe khép lại */
  const giua=[];for(let i=0;i<n-1;i++){let x=(chan[i][1]+chan[i+1][0])/2,y=day,duong=[];for(;y>h*.4;y--){let x0=Math.round(x);if(d[(y*w+x0)*4+3]>110){let tim=-1;for(let e=1;e<w*.05;e++){if(d[(y*w+x0-e)*4+3]<=110){tim=x0-e;break}if(d[(y*w+x0+e)*4+3]<=110){tim=x0+e;break}}if(tim<0){if(y>day-h*.06)continue;break}x0=tim}
      let a=x0,b=x0;while(a>0&&d[(y*w+a-1)*4+3]<=110)a--;while(b<w-1&&d[(y*w+b+1)*4+3]<=110)b++;x=a===0||b===w-1||b-a>w*.3?x0:(a+b)/2;duong.push([x,y])}giua.push({y,duong})}
  const dinh=Math.max(...giua.map(k=>k.y));if(day-dinh<h*.09||day-dinh>h*.42)return null;
  const PX=x=>x/w*100,PY=y=>y/h*100,cat=PY(dinh)+.5,manh=[];
  {const k=khuc(Math.min(h-1,dinh+3)),x=giua[0].duong.at(-1)[0],tr=k.filter(q=>q[0]<x),ph=k.filter(q=>q[1]>x);if(!tr.length||!ph.length)return null;const a=x-tr.at(-1)[0],b=ph[0][1]-x;if(a/b>1.7||b/a>1.7)return null}
  for(let i=0;i<n;i++){const tr=giua[i-1],ph=giua[i],ten=khuc(Math.min(h-1,dinh+2)).filter(k=>(!tr||k[1]>tr.duong[tr.duong.length-1][0])&&(!ph||k[0]<ph.duong[ph.duong.length-1][0]));
    const k0=ten.length?(tr?ten[0]:ten[ten.length-1]):chan[i];const L=tr?tr.duong.filter(q=>q[1]>=dinh).filter((_,j)=>j%2===0).map(q=>[PX(q[0]),PY(q[1])]):[[PX(Math.min(k0[0],chan[i][0]))-6,104]];const R=ph?ph.duong.filter(q=>q[1]>=dinh).filter((_,j)=>j%2===0).reverse().map(q=>[PX(q[0]),PY(q[1])]):[[PX(Math.max(k0[1],chan[i][1]))+6,104]];
    const xt=tr?L[L.length-1][0]:PX(k0[0])-3,xp=ph?R[0][0]:PX(k0[1])+3;const poly=[[xt,cat],[xp,cat],...R,[R[R.length-1][0],104],[L[0][0],104],...L];
    let dc=day;for(let y=day;y>dinh;y--){if(khuc(y).some(k=>k[1]>chan[i][0]&&k[0]<chan[i][1])){dc=y;break}}
    manh.push(c(n===4?[0,.5,.75,.25][i]:i*.5,poly,[PX((chan[i][0]+chan[i][1])/2)*.5+(xt+xp)*.25,cat],PY(dc+1),{}))}
  return {ten:'tu-do',manh}}

/* ---------- dáng đi ---------- */
const S=x=>x<=0?0:x>=1?1:x*x*(3-2*x),MAU=48;
/* góc của mảnh tại quãng s kể từ khớp */
function goc(m,s,a,b){const g=m.sau||m.gay?a:a*S(s/m.R);if(m.gay)return g;return g+b*S((s-m.K+m.R*.5)/m.R)-Math.max(-.6,Math.min(.6,(a+b)*.8))*S(m.co?(s-m.L*m.co)/(m.L*.14):(s-m.L*.56)/(m.L*.32))}
function ban(m,a,b){let x=0,y=0;const n=24,ds=m.L/n;for(let i=0;i<n;i++){const f=goc(m,(i+.5)*ds,a,b);x+=Math.sin(f)*ds;y-=Math.cos(f)*ds}return [x,y]}
function tinhDang(R){const f=R.nhin,ch=R.manh.filter(m=>m.loai==='chan'),bon=ch.filter(m=>!m.gay).length>2,duty=R.duty=bon?.66:.58;
  const A=Math.min(...ch.filter(m=>!m.gay).map(m=>m.L*(m.bien||(m.sau?.3:bon?.34:.4))));R.buoc=2*A/duty; // quãng đường của một chu kì
  for(const m of ch)m.bang=[];R.ha=[];
  const X=(m,ph)=>{const q=((ph+m.p)%1+1)%1;if(q<duty)return {x:f*A*(1-2*q/duty),tru:1,len:0};const u=(q-duty)/(1-duty);return {x:f*A*(-1+2*(u-Math.sin(2*Math.PI*u)/(2*Math.PI)*.6)),tru:0,len:Math.sin(Math.PI*u)}};
  const truoc=new Map();
  for(let i=0;i<MAU;i++){const ph=i/MAU;let ha=0;
    for(const m of ch){if(m.gay)continue;const e=X(m,ph);if(!e.tru)continue;let a0=-1.2,a1=1.2;for(let k=0;k<26;k++){const a=(a0+a1)/2;if(ban(m,a,0)[0]<e.x)a0=a;else a1=a}ha=Math.max(ha,m.L+ban(m,a0,0)[1])}
    R.ha.push(ha);
    for(const m of ch){const e=X(m,ph);if(m.gay){m.bang.push([Math.asin(Math.max(-.9,Math.min(.9,e.x/m.L))),0]);continue}
      const ty=-(m.L-ha)+e.len*m.L*(m.nang||(bon?.09:R.chim?.15:.1)),dau=(R.chim||m.hau?1:-1)*f;let [a,b]=truoc.get(m)||[e.x/m.L,dau*.5];if(Math.abs(b)<.12||b*dau<0)b=dau*.25;
      for(let k=0;k<30;k++){const [x,y]=ban(m,a,b),ex=e.x-x,ey=ty-y;if(Math.abs(ex)+Math.abs(ey)<m.L*1e-4)break;const h=1e-3,[xa,ya]=ban(m,a+h,b),[xb,yb]=ban(m,a,b+h);const j11=(xa-x)/h,j12=(xb-x)/h,j21=(ya-y)/h,j22=(yb-y)/h;
        /* bình phương tối thiểu có giảm chấn: không nổ khi chân gần duỗi thẳng */
        const l=(m.L*.02)**2,p=j11*j11+j21*j21+l,q=j11*j12+j21*j22,r=j12*j12+j22*j22+l,u=j11*ex+j21*ey,v=j12*ex+j22*ey,D=p*r-q*q;let da=(u*r-v*q)/D,dbb=(v*p-u*q)/D;const lon=Math.max(Math.abs(da),Math.abs(dbb),.25)/.25;a+=da/lon;b+=dbb/lon}
      m.bang.push([a,b]);truoc.set(m,[a,b])}}}
const tra=(B,ph,k)=>{const x=((ph%1)+1)%1*MAU,i=Math.floor(x)%MAU,j=(i+1)%MAU,u=x-Math.floor(x);return k==null?B[i]+(B[j]-B[i])*u:B[i][k]+(B[j][k]-B[i][k])*u};

/* ---------- cắt ảnh thành mảnh, xếp vào một tấm chung (một lưới, một chất liệu cho mỗi nhân vật) ---------- */
const moi=(w,h)=>{const k=document.createElement('canvas');k.width=Math.max(1,Math.ceil(w));k.height=Math.max(1,Math.ceil(h));return k};
export function dungXuong({ma,raw,vien,vl,w,cao,tuTim}){
  const mau=XUONG[ma]||(tuTim?tuDo(raw):null);if(!mau)return null;if(mau.dungYen)return {dungYen:1};
  const W=raw.width,H=raw.height,SW=W+2*vien,SH=H+2*vien,X=p=>p/100*W+vien,Y=p=>p/100*H+vien,wx=px=>(px/SW-.5)*w,wy=py=>(1-py/SH)*cao,dvi=cao/SH;
  const ve=(g,poly,dy=0)=>{g.beginPath();poly.forEach((q,i)=>g[i?'lineTo':'moveTo'](q[0]/100*W,q[1]/100*H+dy));g.closePath()};
  const vien1=k=>vien?vienTrang(k,vien):k;
  /* thân */
  const goc0=moi(W,H),g0=goc0.getContext('2d');g0.drawImage(raw,0,0);g0.globalCompositeOperation='destination-out';for(const x of mau.xoa||[]){ve(g0,x);g0.fill()}for(const m of mau.manh){ve(g0,m.poly);g0.fill()}
  let than=vien1(goc0);if(than===goc0){than=moi(W,H);than.getContext('2d').drawImage(goc0,0,0)}
  {const g=than.getContext('2d');g.save();g.translate(vien,vien);g.globalCompositeOperation='destination-out';for(const m of mau.manh)if(m.loai==='chan'&&!m.sau){ve(g,m.poly);g.fill()}g.restore()}
  const cac=[{loai:'than',cv:than,x0:0,y0:0}];
  for(const m0 of mau.manh){const m={...m0},k=moi(W,H),g=k.getContext('2d');const net=H*.035;
    g.save();ve(g,m.poly);if(m.loai==='chan'&&!m.sau){g.clip();g.drawImage(raw,0,0);g.restore();g.save();ve(g,m.poly,-net);g.clip();g.drawImage(raw,0,0);g.restore()}else{g.clip();g.drawImage(raw,0,0);g.restore();if(m.loai==='tay'){g.save();ve(g,m.poly,-4);g.clip();g.drawImage(raw,0,0);g.restore()}}
    if(m.sau){/* kéo dài ống chân lên sau váy, thân */const yc=Math.max(m.poly[0][1],m.poly[1][1])/100*H+H*.012,yt=m.khop[1]/100*H,b=moi(W,H*.012);b.getContext('2d').drawImage(k,0,yc,W,H*.012,0,0,W,H*.012);g.drawImage(b,0,yt,W,yc-yt+1)}
    const xs=m.poly.map(q=>q[0]/100*W),ys=m.poly.map(q=>q[1]/100*H),x0=Math.max(0,Math.min(...xs)),x1=Math.min(W,Math.max(...xs)),y0=Math.max(0,Math.min(m.sau?m.khop[1]/100*H:1e9,Math.min(...ys)-(m.loai==='chan'?net:4))),y1=Math.min(H,Math.max(...ys));
    const ng=moi(x1-x0,y1-y0);ng.getContext('2d').drawImage(k,-x0,-y0);const cv=vien1(ng);
    if(m.loai==='tay'){/* bỏ viền trắng ở đường cắt tay áo */const [a,b]=m.poly.map(q=>[q[0]/100*W-x0+vien,q[1]/100*H-y0+vien-3]),k2=(b[1]-a[1])/((b[0]-a[0])||1),z=cv.getContext('2d');z.globalCompositeOperation='destination-out';z.beginPath();z.moveTo(-9,a[1]+k2*(-9-a[0]));z.lineTo(cv.width+9,a[1]+k2*(cv.width+9-a[0]));z.lineTo(cv.width+9,-99);z.lineTo(-9,-99);z.fill();z.globalCompositeOperation='source-over'}
    m.cv=cv;m.x0=x0;m.y0=y0;m.px=wx(X(m.khop[0]));m.py=wy(Y(m.khop[1]));m.L=(m.day?m.day-m.khop[1]:60)/100*H*dvi;m.R=(m.r?m.r/100*H*dvi:m.loai==='tay'?.05*H*dvi:m.L*.34);m.K=m.goi?(m.goi-m.khop[1])/100*H*dvi:m.L*.5;cac.push(m)}
  const L=16;let cx=SW+L,cy=0,rong=0;for(const m of cac.slice(1)){if(cy+m.cv.height>SH&&cy){cx+=rong+L;cy=0;rong=0}m.ax=cx;m.ay=cy;cy+=m.cv.height+L;rong=Math.max(rong,m.cv.width)}
  cac[0].ax=cac[0].ay=0;const AW=Math.ceil(cx+rong),AH=Math.ceil(Math.max(SH,...cac.map(m=>m.ay+m.cv.height))),tam=moi(AW,AH),gt=tam.getContext('2d');for(const m of cac)gt.drawImage(apChatLieu(m.cv,vl),m.ax,m.ay);
  /* lưới: mỗi mảnh là một dải nhiều hàng */
  const goc_=[],uv=[],idx=[],hang=[];let n=0;
  const thuTu=m=>m.loai==='than'?0:m.loai==='tay'?.012:m.gay?-.005:m.xa?-.024:-.012-(m.p===.5&&!m.hau?.006:0);
  for(const m of cac){const N=m.loai==='than'?12:20,z=thuTu(m);for(let i=0;i<=N;i++){const py=m.cv.height*i/N,yv=1-(m.ay+py)/AH;for(const e of [0,1]){const px=m.cv.width*e;goc_.push(wx(m.x0+px),wy(m.y0+py),z);uv.push((m.ax+px)/AW,yv)}hang.push({m,i:n});if(i<N)idx.push(n,n+2,n+1,n+1,n+2,n+3);n+=2}}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(goc_,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setAttribute('normal',new THREE.Float32BufferAttribute(goc_.map((_,i)=>i%3===2?1:0),3));geo.setIndex(idx);geo.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,cao/2,0),Math.hypot(w,cao)*.75);
  const R={ten:mau.ten,nhin:mau.nhin||1,nhip:mau.nhip||1,chim:mau.chim,manh:cac.slice(1),tam,geo,goc:Float32Array.from(goc_),hang,cao};
  tinhDang(R);const dat=Math.max(...R.manh.filter(m=>m.day).map(m=>m.day));R.haNen=(100-dat)/100*H*dvi; /* hình đứng trên nắp chai: bỏ nắp, đặt chân xuống đất */
  if(R.haNen<cao*.02)R.haNen=0;R.xanh=.5;dangDi(R,0,0);return R}

/* Đặt tư thế: ph = pha bước (0..1), m = độ bước (0 đứng yên, 1 đi) */
export function dangDi(R,ph,m){const P=R.geo.attributes.position,a=P.array,o=R.goc,ha=tra(R.ha,ph)*m+R.haNen,yb=R.cao*.4,lac=Math.sin(2*Math.PI*ph)*R.cao*.012*m,goc2=new Map();
  for(const q of R.manh)goc2.set(q,q.loai==='chan'?[tra(q.bang,ph,0)*m,tra(q.bang,ph,1)*m]:[Math.sin(2*Math.PI*(ph+q.p)+Math.PI/2)*q.bien*R.nhin*m,0]);
  let mt=null,s=0,x=0,y=0;
  for(const {m:q,i} of R.hang){const j=i*3,x0=o[j],x1=o[j+3],yy=o[j+1];
    if(q.loai==='than'){a[j]=x0;a[j+3]=x1;a[j+1]=a[j+4]=yy}
    else{if(mt!==q){mt=q;s=0;x=0;y=0}const [ga,gb]=goc2.get(q),ss=q.py-yy;let f;
      if(ss<=0){f=q.sau||q.gay?ga:0;x=-Math.sin(f)*-ss;y=Math.cos(f)*-ss;const cs=Math.cos(f),sn=Math.sin(f);a[j]=q.px+x+(x0-q.px)*cs;a[j+3]=q.px+x+(x1-q.px)*cs;a[j+1]=q.py+y+(x0-q.px)*sn;a[j+4]=q.py+y+(x1-q.px)*sn;s=0;x=y=0}
      else{const n=6,ds=(ss-s)/n,G=q.loai==='chan'?u=>goc(q,u,ga,gb):u=>ga*S(u/q.R);for(let k=0;k<n;k++){const e=G(s+(k+.5)*ds);x+=Math.sin(e)*ds;y-=Math.cos(e)*ds}s=ss;f=G(ss);const cs=Math.cos(f),sn=Math.sin(f);
        a[j]=q.px+x+(x0-q.px)*cs;a[j+3]=q.px+x+(x1-q.px)*cs;a[j+1]=q.py+y+(x0-q.px)*sn;a[j+4]=q.py+y+(x1-q.px)*sn}}
    if(q.loai!=='chan'||q.gay)for(const k of [j,j+3]){const v=Math.max(0,(a[k+1]-yb)/(R.cao-yb));a[k]+=lac*v*v}
    a[j+1]-=ha;a[j+4]-=ha}
  P.needsUpdate=true}

/* ---------- người dẫn: đi một đoạn, dừng, quay người, đi về ---------- */
const TAM=1.1;
export function taoBuoc(){return {ph:Math.random(),m:0,huong:0,quay:1,tt:'nghi',cho:.2+Math.random()*1.2,trai:-TAM,phai:TAM}}
/* trả về {x, quay}; x theo toạ độ riêng của hình, quay = tỉ lệ lật ngang (1 là như ảnh gốc) */
export function buoc(b,x,dt,{R,cao,di,trai,phai}){const nhin=R?R.nhin:1,dai=R?R.buoc:cao*.3,nhip=R?R.nhip:1,v=dai*nhip,ham=v*.17;if(!b.huong)b.huong=nhin;
  const toiMep=()=>b.huong>0?x>=phai-ham*1.2:x<=trai+ham*1.2;
  if(!di){b.tt='nghi';b.cho=.15}
  else if(b.tt==='nghi'){b.cho-=dt;if(b.cho<=0&&b.m<=0){if(toiMep())b.huong*=-1;b.tt='quay'}}
  else if(b.tt==='di'&&toiMep()){b.tt='nghi';b.cho=.9+Math.random()*1.4}
  const dich=b.huong===nhin?1:-1;b.quay+=Math.sign(dich-b.quay)*Math.min(Math.abs(dich-b.quay),dt*5);if(b.tt==='quay'&&b.quay===dich)b.tt='di';
  const muon=b.tt==='di'?1:0;b.m+=Math.sign(muon-b.m)*Math.min(Math.abs(muon-b.m),dt/.32);
  if(b.m>0){x+=b.huong*v*b.m*dt;b.ph=(b.ph+nhip*dt)%1}
  return {x,quay:Math.abs(b.quay)<.06?.06*(Math.sign(b.quay)||1):b.quay}}
