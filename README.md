# TK23KID Xưởng Mĩ thuật

Bàn tĩnh vật 3D, phòng màu sắc, xưởng hoa văn, tranh nhiều lớp, sa bàn giấy và phòng tranh 3D cho tiết Mĩ thuật tiểu học. © 2026 TK23KID – TingKim, giữ mọi quyền.

- `docs/`: bản web chạy độc lập (cài được trên máy tính, điện thoại), cũng là nơi app Android tự tải bản mới. Có sẵn 75 ảnh Gemini của Kho ảnh.
- `android/`: mã app Android (gói `vn.tk23kid.xuongmithuat`), mở Xưởng từ bản đóng sẵn trong app, tự tải phần đổi khi có mạng.
- `cong-cu/dong-goi.py`: đóng gói lại `docs/` từ tệp của bản Claude và kho ảnh Gemini.
- `cong-cu/goi.sh`: gói thành `nhap/goi.zip.*` để tải lên GitHub bằng trình duyệt.

Bản gốc có Trợ lý AI vẫn là artifact trong Claude: https://claude.ai/artifact/Hp566nbPLMsMQqw2eqA8uT

## Cập nhật bản mới

1. `python3 cong-cu/dong-goi.py <thư mục tệp của Xưởng> <thư mục kho ảnh>`
2. `sh cong-cu/goi.sh`, rồi tải các tệp trong `nhap/` lên thư mục `nhap/` của kho (Add file → Upload files).
3. Việc "Nhan ban moi va dua len trang" tự mở gói, kiểm từng tệp, ghi vào kho và cập nhật trang. Ai đã cài app sẽ thấy nút "Có bản Xưởng mới". Không cần nộp lại CH Play.

Khi đổi mã trong `android/`, việc "Dung app Android" dựng AAB và APK chưa ký, đặt ở nhánh `ket-qua`.

## Lên CH Play (làm sau)

- Ký AAB bằng tệp khoá riêng trên máy thầy. Không đưa tệp khoá (`*.jks`, `*.keystore`) lên GitHub.
- Mỗi lần nộp bản app mới: tăng `versionCode` trong `android/app/build.gradle`.
- Trang chính sách quyền riêng tư: `https://tingkim.github.io/tk23kid-xuong-mi-thuat/rieng-tu.html`.
- Bản Android chưa có Trợ lý AI (chỉ có ở bản Claude); nút "Bản có AI" mở trình duyệt.

## Không đưa lên đây

- `tranh-hoso.json` và mọi tranh, tên học sinh: chỉ dùng trong bản Claude riêng của thầy.
- Tệp khoá ký app và thông tin khoá.

Mô hình 3D lấy từ Poly Haven (CC0), tải trực tuyến. three.js theo giấy phép MIT (`cong-cu/khuon/vendor/LICENSE-three.txt`).
