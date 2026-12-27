/* TK23KID · Ảnh Gemini đóng sẵn của Xưởng (bản miễn phí). Kho ảnh đầy đủ, lệnh Gemini và tách nền chỉ có khi mở khoá. */
import {HINH,timHinh,boCache} from './thu-vien-hinh.js';
import {PHONG,boPhong} from './chu-de-sa-ban.js';
export const DS=[];
let napP=null,db=null,assets=null;
const CAO_LOAI={nguoi:1.05,'con-vat':.8,'thien-nhien':2,'do-vat':.7,'nha-cua':1.6};
const NHOM_LOAI={nguoi:'gan','con-vat':'gan','thien-nhien':'giua','do-vat':'gan','nha-cua':'xa'};
const urlCua=a=>__blobURL(a.assetId);
const GOC_H=new Map(),GOC_P=new Map();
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
function dangKy(list){
  for(let i=HINH.length-1;i>=0;i--)if(HINH[i].ai)HINH.splice(i,1);
  for(const k of Object.keys(PHONG))if(PHONG[k].ai)delete PHONG[k];
  DS.length=0;list.filter(a=>a.assetId&&a.loai).sort((a,b)=>a.luc-b.luc).forEach(a=>{DS.push(a);const id='ai-'+a.id,ten=a.ten||'Ảnh Gemini';
    if(a.loai==='phong'){PHONG[id]={ten:'★ '+ten,ai:1,url:urlCua(a),chuDe:a.chuDe||''};HINH.push({id:id+'-nen',ten:'★ '+ten,nhom:'nen',w:1600,h:1000,url:urlCua(a),fit:'cover',ai:1,chuDe:a.chuDe||''})}
    else{const k=500/Math.max(a.w||500,a.h||500);HINH.push({id,ten:'★ '+ten,nhom:NHOM_LOAI[a.nhom]||'giua',loai:a.nhom||'do-vat',w:Math.round((a.w||500)*k),h:Math.round((a.h||500)*k),url:urlCua(a),ai:1,cao:CAO_LOAI[a.nhom]||1,chuDe:a.chuDe||''})}});
  apThay();dispatchEvent(new CustomEvent('tk23-anhai',{detail:DS}))}
export function napKhoAI(){if(napP)return napP;napP=(async()=>{try{db=await window.claude?.use?.('db');assets=await window.claude?.use?.('assets')}catch(e){}
  if(!db)return DS;await new Promise(ok=>{let xong=false;const t=setTimeout(()=>{if(!xong){xong=true;ok()}},5000);
    try{db.collection('anhai').onSnapshot(s=>{dangKy(s.docs.map(d=>({...d.data(),id:d.id})));if(!xong){xong=true;clearTimeout(t);ok()}},()=>{if(!xong){xong=true;clearTimeout(t);ok()}})}catch(e){xong=true;clearTimeout(t);ok()}});return DS})();return napP}
export const hinhAI=(chuDe)=>HINH.filter(h=>h.ai&&h.nhom!=='nen'&&(!chuDe||h.chuDe===chuDe));
export const phongAI=(chuDe)=>Object.entries(PHONG).filter(([k,v])=>v.ai&&(!chuDe||v.chuDe===chuDe)).map(([k])=>k);
