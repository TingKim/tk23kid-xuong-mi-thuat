#!/usr/bin/env python3
"""Đóng gói TK23KID Xưởng Mĩ thuật để chạy độc lập (trang web cài được + app Android).

Cách dùng:
    python3 cong-cu/dong-goi.py <thư mục tệp của Xưởng> <thư mục kho ảnh Gemini>

- <thư mục tệp của Xưởng>: các tệp của artifact Claude (index.html, js/, mau/anh, mau/mat, mau/nen, mau/Tinh-vat.glb).
- <thư mục kho ảnh Gemini>: kho.json (danh sách ảnh xuất từ mục "anhai") và ảnh gốc đặt tên theo assetId.

Kết quả nằm ở docs/. Số bản trong docs/ban.txt chỉ tăng khi có tệp đổi; app Android tự tải phần đổi.
Không đưa vào: tranh-hoso.json (tranh và tên học sinh), mô hình GLB tải về (dùng Poly Haven trực tuyến).
"""
import hashlib, io, json, os, re, shutil, sys, time
from PIL import Image

KHO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VAO, ANH = sys.argv[1], sys.argv[2]
RA, KHUON = os.path.join(KHO, 'docs'), os.path.join(KHO, 'cong-cu', 'khuon')
APP_TOI_THIEU = 1
TEN_GOC = 'https://claude.ai/artifact/Hp566nbPLMsMQqw2eqA8uT'
tep = {}  # đường dẫn trong docs -> bytes


def thay(s, cu, moi, n=1):
    c = s.count(cu)
    assert c >= 1 and (n == 0 or c == n), f'không thấy đúng chỗ: {cu[:70]!r} ({c})'
    return s.replace(cu, moi)


def doc(p):
    return open(p, encoding='utf-8').read()


# ---------- trang chính ----------
s = doc(os.path.join(VAO, 'index.html'))
s = thay(s, "'/_blob/'+encodeURIComponent(", "__blobURL(", 0)
s = re.sub(r'\{"imports":\{"three":"https://cdn\.jsdelivr\.net/npm/three@[0-9.]+/build/three\.module\.js","three/addons/":"https://cdn\.jsdelivr\.net/npm/three@[0-9.]+/examples/jsm/"\}\}',
           '{"imports":{"three":"./vendor/three.module.js","three/addons/":"./vendor/addons/"}}', s)
assert './vendor/three.module.js' in s, 'không đổi được importmap'
dau = '''<link rel="manifest" href="manifest.webmanifest">
<meta name="theme-color" content="#2340c8">
<link rel="icon" href="icons/icon-192.png">
<link rel="apple-touch-icon" href="icons/apple-180.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Xưởng Mĩ thuật">
<script src="js/may-nha.js"></script>
'''
s = thay(s, '<title>TK23KID Xưởng Mĩ thuật</title>', '<title>TK23KID Xưởng Mĩ thuật</title>\n' + dau)
s = re.sub(r'<meta name="claude:[^"]*"[^>]*>\n?', '', s)
s = thay(s, '<button class="ai2" id="moAnhAI"',
         '<button class="ai2 hide" id="nutCai" title="Cài Xưởng Mĩ thuật như một ứng dụng">⤓ Cài ứng dụng</button>'
         '<button class="ai2" id="nutOffline" title="Tải sẵn mô hình 3D để dùng khi không có mạng">Dùng không mạng</button>'
         f'<a class="ai2" id="banClaude" href="{TEN_GOC}" target="_blank" rel="noopener" title="Mở bản trong Claude để dùng Trợ lý AI và đồng bộ Hồ sơ học tập">Bản có AI ↗</a>'
         '<button class="ai2" id="moAnhAI"')
if 'header a.ai2{' not in s:
    s = thay(s, 'header .ai2{', 'header a.ai2{display:inline-flex;align-items:center;text-decoration:none;font-weight:600;font-size:14px;padding:8px 12px;border-radius:12px;border:1px solid #fff}\nheader .ai2{')
tep['index.html'] = s.encode()

# ---------- mã ----------
SUA = {
    'nhieu-lop.js': [("const urlAsset=id=>'/_blob/'+encodeURIComponent(id);", "const urlAsset=id=>__blobURL(id);")],
    'kho-anh-ai.js': [("const urlCua=a=>'/_blob/'+encodeURIComponent(a.assetId);", "const urlCua=a=>__blobURL(a.assetId);")],
    'tinh-vat.js': [
        ("const PH_DUOC=false;", "const PH_DUOC=true;"),
        ("glb:GLB[id]?'/_blob/'+GLB[id]:'ph:'+id", "glb:'ph:'+id"),
        ("glb:'/_blob/'+GLB[id]", "glb:(id==='Tinh-vat'?'mau/Tinh-vat.glb':'ph:'+id)"),
        ("(m.glb.startsWith('ph:')?Promise.reject(new Error('ph')):loader.loadAsync(m.glb))", "(m.glb.startsWith('ph:')?taiPH(id):loader.loadAsync(m.glb))"),
        ("const daiDien=root=>",
         "/* mô hình Poly Haven (CC0) tải trực tiếp, bản 1k; service worker lưu lại để dùng không mạng */\n"
         "  async function taiPH(id){const j=await (await fetch('https://api.polyhaven.com/files/'+encodeURIComponent(id))).json();const g=(j.gltf['1k']||j.gltf['2k']).gltf;const inc=g.include||{};const base=g.url.slice(0,g.url.lastIndexOf('/')+1);\n"
         "    const mg=new THREE.LoadingManager();mg.setURLModifier(u=>{if(u.startsWith(base)){const r=decodeURIComponent(u.slice(base.length));if(inc[r])return inc[r].url}return u});return new GLTFLoader(mg).loadAsync(g.url)}\n"
         "  const daiDien=root=>"),
    ],
}
for f in sorted(os.listdir(os.path.join(VAO, 'js'))):
    if not f.endswith('.js'):
        continue
    s = doc(os.path.join(VAO, 'js', f))
    for cu, moi in SUA.get(f, []):
        s = thay(s, cu, moi)
    assert '/_blob/' not in re.sub(r'/\*.*?\*/', '', s, flags=re.S) or f == 'tinh-vat.js', f'{f} còn gọi /_blob/'
    tep['js/' + f] = s.encode()
ids = [i for i in re.findall(r"\['([A-Za-z_0-9-]+)','", tep['js/tinh-vat.js'].decode()) if i != 'Tinh-vat']
tep['mau/ds.json'] = json.dumps(ids).encode()

# ---------- ảnh, mô hình mẫu ----------
for thu in ('mau/anh', 'mau/mat', 'mau/nen'):
    for f in sorted(os.listdir(os.path.join(VAO, thu))):
        tep[f'{thu}/{f}'] = open(os.path.join(VAO, thu, f), 'rb').read()
tep['mau/Tinh-vat.glb'] = open(os.path.join(VAO, 'mau', 'Tinh-vat.glb'), 'rb').read()

# ---------- kho ảnh Gemini ----------
kho = json.load(open(os.path.join(ANH, 'kho.json'), encoding='utf-8'))
ds = []
for d in kho:
    a = d['data']['assetId']
    goc = os.path.join(ANH, a)
    if not os.path.exists(goc):
        print('thiếu ảnh', a, d['data'].get('ten')); continue
    im = Image.open(goc); im.load()
    nen = d['data'].get('loai') == 'phong'
    gioi = 1800 if nen else 1200
    if max(im.size) > gioi:
        k = gioi / max(im.size); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    im = im.convert('RGB' if nen and im.mode != 'RGBA' else 'RGBA')
    b = io.BytesIO(); im.save(b, 'WEBP', quality=82 if nen else 86, method=6)
    tep[f'mau/kho/{a}.webp'] = b.getvalue()
    dd = {k: v for k, v in d['data'].items() if k != 'assetCu'}
    ds.append({'id': d['id'], 'data': dd})
tep['mau/kho/kho.json'] = json.dumps({'anhai': ds}, ensure_ascii=False, separators=(',', ':')).encode()
print(len(ds), 'ảnh Gemini đóng sẵn')

# ---------- phần cài đặt ----------
tep['js/may-nha.js'] = open(os.path.join(KHUON, 'may-nha.js'), 'rb').read()
tep['rieng-tu.html'] = open(os.path.join(KHUON, 'rieng-tu.html'), 'rb').read()
for r, _, fs in os.walk(os.path.join(KHUON, 'vendor')):
    for f in fs:
        p = os.path.relpath(os.path.join(r, f), KHUON).replace(os.sep, '/')
        tep[p] = open(os.path.join(r, f), 'rb').read()
for f in os.listdir(os.path.join(KHUON, 'icons')):
    tep['icons/' + f] = open(os.path.join(KHUON, 'icons', f), 'rb').read()
man = {"name": "TK23KID Xưởng Mĩ thuật", "short_name": "Xưởng Mĩ thuật",
       "description": "Bàn tĩnh vật 3D, phòng màu sắc, xưởng hoa văn, tranh nhiều lớp, sa bàn giấy và phòng tranh 3D cho tiết Mĩ thuật tiểu học.",
       "lang": "vi", "start_url": "./", "scope": "./", "display": "standalone", "orientation": "any",
       "background_color": "#fbf7ef", "theme_color": "#2340c8",
       "icons": [{"src": "icons/icon-192.png", "sizes": "192x192", "type": "image/png"},
                 {"src": "icons/icon-512.png", "sizes": "512x512", "type": "image/png"},
                 {"src": "icons/maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}]}
tep['manifest.webmanifest'] = json.dumps(man, ensure_ascii=False, indent=1).encode()
vo = ['./', 'index.html', 'manifest.webmanifest', 'mau/ds.json', 'mau/kho/kho.json'] + sorted(
    p for p in tep if p.startswith(('js/', 'vendor/', 'icons/', 'mau/anh/', 'mau/mat/', 'mau/nen/')))
h = hashlib.sha1()
for p in vo[1:]:
    h.update(tep[p])
tep['sw.js'] = doc(os.path.join(KHUON, 'sw.js')).replace('__PHIENBAN__', h.hexdigest()[:10]).replace('__SHELL__', json.dumps(vo)).encode()

for p in tep:
    assert re.fullmatch(r'[A-Za-z0-9][A-Za-z0-9._/-]*', p) and '..' not in p, p
assert 'tranh-hoso.json' not in tep

# ---------- ghi ra docs/ ----------
dong = [f'{hashlib.sha256(b).hexdigest()} {len(b)} {p}' for p, b in sorted(tep.items())]
cu = os.path.join(RA, 'ban.txt')
truoc = open(cu, encoding='utf8').read().splitlines() if os.path.exists(cu) else []
if truoc[3:] == dong:
    print('Không có gì đổi, giữ', truoc[1]); sys.exit()
ban = max(int(time.strftime('%Y%m%d%H%M', time.gmtime(time.time() + 7 * 3600))), int(truoc[1].split()[1]) + 1 if truoc else 0)
if os.path.isdir(RA):
    for r, _, fs in os.walk(RA):
        for f in fs:
            p = os.path.relpath(os.path.join(r, f), RA).replace(os.sep, '/')
            if p not in tep and p not in ('ban.txt', '.nojekyll', '404.html'):
                os.remove(os.path.join(r, f))
for p, b in tep.items():
    d = os.path.join(RA, p); os.makedirs(os.path.dirname(d), exist_ok=True); open(d, 'wb').write(b)
open(os.path.join(RA, '.nojekyll'), 'w').close()
open(cu, 'w', encoding='utf8', newline='\n').write('\n'.join(['TK-XUONG 1', f'ban {ban}', f'app {APP_TOI_THIEU}'] + dong) + '\n')
print(f'Bản {ban}: {len(tep)} tệp, {sum(map(len, tep.values())) / 1e6:.1f} MB')
