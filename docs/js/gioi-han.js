/* TK23KID Xưởng Mĩ thuật – giới hạn từng phòng của phần miễn phí.
   MUỐN MỞ THÊM HAY KHOÁ BỚT: chỉ sửa bảng MO dưới đây rồi đóng gói lại. Có tên trong bảng là được dùng, còn lại hiện ổ khoá.
   Bài đã lưu từ trước vẫn mở ra bình thường; chỉ việc chọn thêm mới bị giới hạn. */
(function(){
  /* 'dong-phi': đăng ký và đóng phí mới mở (tài khoản còn hạn được đưa sang /pro/, không có tệp này).
     'dang-ky': chỉ cần đăng ký, đăng nhập là mở các giới hạn trong bảng này; 18 chủ đề, in A4 vẫn cần đóng phí. */
  var CACH_MO='dong-phi';
  var HINH=['mat-troi','may','cay-dua','nha-ngoi','be-gai','be-trai','hoa-dai','bui-co'];
  var MO={
    'vat':['antique_ceramic_vase_01','food_apple_01','lemon','cau','hop','tru','non','chen','cam'], /* Bàn tĩnh vật: vật mẫu */
    'bo-vat':['goc','khoi'],                              /* Bàn tĩnh vật: bộ mẫu có sẵn */
    'lo-mau':['0','1','2'],                               /* Phòng màu sắc: lọ đỏ, vàng, lam (3 trắng, 4 đen) */
    'loc-mau':['co-ban','thu-cap','tat'],                 /* Phòng màu sắc: nhóm màu */
    'sap-xep':['tam'],                                    /* Xưởng hoa văn: cách sắp xếp */
    'mau-hoa-van':['hoa-cuc','trong-dong'],               /* Xưởng hoa văn: mẫu */
    'do-vat':['giay','dia'],                              /* Xưởng hoa văn: đồ vật ướm thử */
    'tranh-mau':['xom-ven-song','xom-ven-song-ai','xom-ven-song-tc','trong'], /* Tranh nhiều lớp: tranh mẫu */
    'hinh-tranh':HINH.concat('nen-troi','nen-dong','nen-song','nen-duong'),   /* Tranh nhiều lớp: hình thêm */
    'hinh-sa-ban':HINH,                                   /* Sa bàn giấy: hình rời thêm */
    'dang-sa-ban':['bac','popup','dung']                  /* Sa bàn giấy: dạng sa bàn */
  };
  var SO_TRANH=3; /* Phòng tranh 3D: số tranh được treo */

  /* ô chọn → [mục trong bảng, cách gọi] */
  var CHON={tvMau:['bo-vat','Bộ mẫu'],nlMau:['tranh-mau','Tranh mẫu'],nlHinh:['hinh-tranh','Hình'],hvKieu:['sap-xep','Cách sắp xếp'],hvMauHV:['mau-hoa-van','Mẫu hoa văn'],hvDo:['do-vat','Đồ vật'],sbDang:['dang-sa-ban','Dạng']};
  /* ô nhập tệp bị khoá */
  var TEP={tvNhapGlb:'Nhập mẫu GLB',nlNhap:'Nhập ảnh vào tranh',sbNhap:'Nhập hình vào sa bàn',sbGapTep:'Dùng tranh của thầy cô làm nền gấp'};
  /* nút nằm trong khung → [mục trong bảng, thuộc tính giữ mã, cách gọi] */
  var NUT=[['#tvKho','vat','ma','Vật mẫu'],['#sbKhoAnh','hinh-sa-ban','ma','Hình'],['#palA,#palB','lo-mau','i','Lọ màu'],['#locMau','loc-mau','l','']];

  var moHet=false,coBaiCu=false;
  try{var hv=JSON.parse(localStorage.getItem('tk23-hoa-van')||'null');coBaiCu=!!(hv&&hv.ve&&hv.ve.o&&hv.ve.o.length)}catch(e){}
  var CAN_PHI=['pho-nho']; /* không có trong mã bản miễn phí: luôn cần đóng phí */
  function co(muc,ma){if(CAN_PHI.indexOf(ma)>=0)return false;return moHet||!ma||MO[muc].indexOf(String(ma))>=0||(muc==='sap-xep'&&coBaiCu)}
  function moi(ten,phi){window.tkPro(ten,!phi&&CACH_MO==='dang-ky')}
  function sach(t){return String(t||'').replace(/^🔒\s*/,'').replace(/^★\s*/,'').trim()}
  function goi(loai,ten){return loai?loai+' “'+sach(ten)+'”':'Nhóm “'+sach(ten)+'”'}
  function chan(e){e.preventDefault();e.stopImmediatePropagation()}

  window.tkHan={
    co:co,
    /* nút trong kho: gắn mã, ổ khoá */
    nut:function(b,muc,ma,ten){b.dataset.ma=ma;var k=!co(muc,ma);b.classList.toggle('tkKhoa',k);b.classList.toggle('tkMo',!k);if(k)b.setAttribute('aria-label',ten+' – cần mở khoá')},
    /* phòng tranh: còn chỗ treo không; hết thì mời mở khoá */
    treo:function(n){if(moHet||n<SO_TRANH)return true;moi('Treo quá '+SO_TRANH+' tranh');return false}
  };

  /* thêm ổ khoá vào các ô chọn; riêng ô chọn hình đưa hình dùng được lên đầu */
  function nhan(s){var c=CHON[s.id],ds=[].slice.call(s.options);
    ds.forEach(function(o){var k=!co(c[0],o.value),t=sach(o.textContent);if(k)t='🔒 '+t;else if(o.dataset.k!=='1')return;if(o.textContent!==t)o.textContent=t;o.dataset.k=k?'1':''});
    if(s.id==='nlHinh'&&!moHet&&ds.length&&!s.querySelector('[data-tk]')){var g=document.createElement('optgroup');g.label='Dùng ngay';g.dataset.tk='1';ds.forEach(function(o){if(co(c[0],o.value))g.append(o)});s.prepend(g);
      [].forEach.call(s.querySelectorAll('optgroup'),function(x){if(!x.children.length)x.remove()});s.value=g.firstChild.value}}
  function nhanHet(){Object.keys(CHON).forEach(function(id){var s=document.getElementById(id);if(s)nhan(s)});Object.keys(TEP).forEach(function(id){var i=document.getElementById(id);if(i)i.classList.toggle('tkTepKhoa',!moHet)});
    NUT.forEach(function(n){[].forEach.call(document.querySelectorAll(n[0]),function(h){h.classList.toggle('tkCoKhoa',!moHet)})})}
  addEventListener('DOMContentLoaded',function(){nhanHet();Object.keys(CHON).forEach(function(id){var s=document.getElementById(id);if(s)new MutationObserver(function(){nhan(s)}).observe(s,{childList:true})})});

  /* nhớ lựa chọn đang có để trả lại khi bấm nhầm mục khoá */
  var cu={};
  function nho(e){var s=e.target.closest&&e.target.closest('select');if(s&&CHON[s.id])cu[s.id]=s.value}
  ['focusin','pointerdown','keydown'].forEach(function(k){document.addEventListener(k,nho,true)});
  ['input','change'].forEach(function(k){document.addEventListener(k,function(e){var t=e.target,c=CHON[t.id];
    if(TEP[t.id]&&!moHet){chan(e);t.value='';return}
    if(!c||co(c[0],t.value)){if(c)cu[t.id]=t.value;return}
    var v=t.value,ten=t.options[t.selectedIndex]?t.options[t.selectedIndex].textContent:'';
    if(k==='input'){e.stopImmediatePropagation();return}
    chan(e);t.value=cu[t.id]!=null?cu[t.id]:t.id==='tvMau'||t.id==='hvMauHV'?'':MO[c[0]][0];moi(goi(c[1],ten),CAN_PHI.indexOf(v)>=0)},true)});
  document.addEventListener('drop',function(e){if(e.target&&TEP[e.target.id]&&!moHet){chan(e);moi(TEP[e.target.id])}},true);
  document.addEventListener('click',function(e){var t=e.target;if(moHet||!t.closest)return;
    if(TEP[t.id]){chan(e);moi(TEP[t.id]);return}
    if(t.closest('#nlThem')){var h=document.getElementById('nlHinh');if(!co('hinh-tranh',h.value)){chan(e);moi(goi('Hình',h.options[h.selectedIndex].textContent))}return}
    for(var i=0;i<NUT.length;i++){var n=NUT[i],b=t.closest('button');if(!b||!b.closest(n[0]))continue;var ma=b.dataset[n[2]];if(ma==null||co(n[1],ma))return;chan(e);moi(goi(n[3],(b.querySelector('span')||{}).textContent||(n[2]==='i'?b.getAttribute('aria-label'):b.textContent)));return}},true);

  /* ban.js gọi khi biết máy này đã đăng nhập nhưng chưa có gói */
  window.tkDaDangKy=function(){if(CACH_MO!=='dang-ky')return;moHet=true;nhanHet();[].forEach.call(document.querySelectorAll('.tkKhoa'),function(b){b.classList.remove('tkKhoa');b.removeAttribute('aria-label')})};
})();
