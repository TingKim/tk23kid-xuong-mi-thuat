/* TK23KID Xưởng Mĩ thuật – phần miễn phí: nút tài khoản và hộp mở khoá.
   Trong ứng dụng Android không hiện giá, nút đóng phí hay mã QR (quy định thanh toán của Google Play). */
(function(){
  var TRANG='https://tk23kid-xuong.kimtinh2017.workers.dev/',app=!!window.TKApp,cungNha=location.origin===new URL(TRANG).origin||location.hostname==='localhost',TK=(cungNha?'/':TRANG)+'tai-khoan';
  /* link cũ trên GitHub: đưa về trang chính, giữ nguyên phòng đang mở */
  if(!app&&location.hostname==='tingkim.github.io'&&navigator.onLine){location.replace(TRANG+location.hash);return}
  var toi={vao:false};
  function lay(v){return fetch('/api/'+v,{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).catch(function(){return null})}
  var t1=cungNha&&!app?lay('toi').then(function(v){if(v)toi=v;if(toi.du)location.replace('/pro/'+location.hash);else if(toi.vao&&window.tkDaDangKy)tkDaDangKy()}):Promise.resolve();
  function tien(n){return n.toLocaleString('vi-VN')+'đ'}
  window.tkPro=function(ten,chiDangKy){var o=document.createElement('div');o.className='tkPro modal';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
    o.innerHTML=app?'<div><h2>Không có trong ứng dụng này</h2><p class="ten"></p><div class="nut"><button class="dong">Đóng</button></div></div>'
      :'<div><h2>Mở khoá đầy đủ</h2><p class="ten"></p><ul><li><b>Đủ vật mẫu, hình, tranh mẫu, hoa văn</b> ở mọi phòng, nhập được ảnh của mình</li><li><b>Đủ 18 chủ đề</b> sa bàn, lớp 1–5</li><li><b>In A4</b>: bộ hình rời, khuôn thiệp nổi, tờ nền gấp</li><li><b>Kho 75 ảnh</b> vật liệu tái chế và nhân vật đang làm việc</li><li>Tự thêm ảnh vào kho của mình</li></ul><p class="gia"></p>'
      +'<div class="nut"><a class="chinh"></a><a class="phu dn">Đăng nhập</a><button class="dong">Đóng</button></div></div>';
    o.querySelector('.ten').textContent=ten?ten+(app?' chưa có ở đây.':' nằm trong phần mở khoá.'):'Đăng ký bằng số điện thoại hoặc email, đóng phí theo tuần, tháng hoặc năm.';
    if(!app){var a=o.querySelector('.chinh');a.href=TK;a.textContent=toi.vao?'Chọn gói':'Đăng ký';var d=o.querySelector('.dn');if(toi.vao)d.remove();else d.href=TK+'#dang-nhap';
      if(chiDangKy){o.querySelector('h2').textContent='Đăng ký để dùng thêm';o.querySelector('ul').remove();o.querySelector('.ten').textContent=ten+' dùng được ngay khi đăng ký tài khoản và đăng nhập, chưa cần đóng phí.'}
      else if(cungNha)lay('goi').then(function(g){if(g)o.querySelector('.gia').innerHTML='<b>'+tien(g.tuan)+'</b> một tuần · <b>'+tien(g.thang)+'</b> một tháng · <b>'+tien(g.nam)+'</b> một năm'})}
    var truoc=document.activeElement,dong=function(){o.remove();removeEventListener('keydown',phim);truoc&&truoc.focus&&truoc.focus()},phim=function(e){if(e.key==='Escape')dong()};
    o.onclick=function(e){if(e.target===o||e.target.className==='dong')dong()};addEventListener('keydown',phim);document.body.appendChild(o);o.querySelector('.dong').focus()};
  addEventListener('DOMContentLoaded',function(){var b=document.getElementById('nangCap');if(!b)return;if(app){b.remove();return}
    b.onclick=function(){if(toi.vao)location.href=TK;else tkPro()};t1.then(function(){if(toi.vao){b.textContent='⭐ Mở khoá';b.title='Đang đăng nhập: '+toi.ten}})});
})();
