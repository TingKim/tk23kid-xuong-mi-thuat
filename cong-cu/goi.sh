#!/bin/sh
# Gói docs/, android/, cong-cu/ thành nhap/goi.zip.* (mỗi phần dưới 3,5 MB) để tải lên GitHub bằng trình duyệt.
set -e
cd "$(dirname "$0")/.."
rm -rf nhap /tmp/goi.zip && mkdir nhap
zip -qr -X /tmp/goi.zip README.md .gitignore docs android cong-cu -x '*/build/*' '*.jks' '*.keystore'
split -b 3500000 -d -a 2 /tmp/goi.zip nhap/goi.zip.
ls -l nhap
