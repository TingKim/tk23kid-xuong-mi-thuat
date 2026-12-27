package vn.tk23kid.xuongmithuat;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ContentValues;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.widget.Toast;
import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.util.Log;
import android.view.DisplayCutout;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.window.OnBackInvokedDispatcher;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Collections;
import java.util.HashMap;
import java.util.Map;

/** Màn hình duy nhất: mở Xưởng Mĩ thuật từ kho trong máy, tự hỏi bản mới mỗi lần mở app.
 *  Chỉ cho ra mạng tới Poly Haven (mô hình 3D CC0) và Google Fonts; liên kết khác mở bằng trình duyệt. */
public final class ManChinh extends Activity {
    private static final String TRANG = "https://tingkim.github.io/tk23kid-xuong-mi-thuat/";
    private static final String CHU = "appassets.androidplatform.net", NHA = "https://" + CHU + "/index.html", NHAN = "Xuong";
    private static KhoTro kho; private static boolean dangHoi; private static long lanHoi;
    private WebView web; private FrameLayout nen; private ValueCallback<Uri[]> chonTep; private static final int CHON_TEP = 7;
    private static final Map<String, String> LOAI = new HashMap<>();
    static { String[] l = {"html", "text/html", "js", "text/javascript", "json", "application/json", "css", "text/css", "txt", "text/plain", "webp", "image/webp", "png", "image/png", "jpg", "image/jpeg", "svg", "image/svg+xml", "mp3", "audio/mpeg", "woff2", "font/woff2", "glb", "model/gltf-binary", "webmanifest", "application/manifest+json"}; for (int i = 0; i < l.length; i += 2) LOAI.put(l[i], l[i + 1]); }

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        try {
            synchronized (ManChinh.class) { if (kho == null) kho = new KhoTro(getFilesDir(), d -> getApplicationContext().getAssets().open("web/" + d), ManChinh::quaMang); }
        } catch (IOException e) { throw new IllegalStateException(e); }
        if (Build.VERSION.SDK_INT >= 28) { WindowManager.LayoutParams p = getWindow().getAttributes(); p.layoutInDisplayCutoutMode = Build.VERSION.SDK_INT >= 30 ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS : WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES; getWindow().setAttributes(p); }
        nen = new FrameLayout(this); nen.setBackgroundColor(Color.parseColor("#232845")); setContentView(nen);
        nen.setOnApplyWindowInsetsListener((v, w) -> { // chừa phần tai thỏ, còn lại dùng trọn màn hình
            int t = 0, r = 0, d = 0, l = 0;
            if (Build.VERSION.SDK_INT >= 30) { Insets i = w.getInsets(WindowInsets.Type.displayCutout()); t = i.top; r = i.right; d = i.bottom; l = i.left; }
            else if (Build.VERSION.SDK_INT >= 28 && w.getDisplayCutout() != null) { DisplayCutout c = w.getDisplayCutout(); t = c.getSafeInsetTop(); r = c.getSafeInsetRight(); d = c.getSafeInsetBottom(); l = c.getSafeInsetLeft(); }
            v.setPadding(l, t, r, d); return w; });
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::lui);
        dungWeb();
    }

    @SuppressLint("SetJavaScriptEnabled") private void dungWeb() {
        web = new WebView(this); nen.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        web.setBackgroundColor(getColor(R.color.nen)); web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings s = web.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setMediaPlaybackRequiresUserGesture(false); s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setSupportZoom(false); s.setTextZoom(100); s.setCacheMode(WebSettings.LOAD_NO_CACHE);
        web.addJavascriptInterface(new Luu(), "TKApp");
        web.setWebViewClient(new Khach());
        web.setWebChromeClient(new WebChromeClient() { // nút "Chọn ảnh từ máy", "Tranh của thầy…"
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (chonTep != null) chonTep.onReceiveValue(null);
                chonTep = cb;
                try { startActivityForResult(p.createIntent(), CHON_TEP); } catch (Exception e) { chonTep = null; cb.onReceiveValue(null); return false; }
                return true; } });
        web.loadUrl(NHA);
    }

    private final class Khach extends WebViewClient {
        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest q) {
            Uri u = q.getUrl(); String d = u.getPath() == null ? "" : u.getPath().replaceFirst("^/+", "");
            if (d.isEmpty()) d = "index.html";
            if (!CHU.equals(u.getHost())) return choRa(u.getHost()) ? null : tra(403, "Chặn", "text/plain", new ByteArrayInputStream(new byte[0]));
            if (q.isForMainFrame() && d.equals("index.html") && kho.apDung()) Log.i(NHAN, "Dùng bản " + kho.soBan());
            try {
                InputStream i = kho.mo(d); if (i == null) return tra(404, "Khong co", "text/plain", new ByteArrayInputStream(new byte[0]));
                String l = LOAI.get(d.substring(d.lastIndexOf('.') + 1)); return tra(200, "OK", l == null ? "application/octet-stream" : l, i);
            } catch (IOException e) { Log.w(NHAN, "Không mở được " + d, e); return tra(404, "Khong co", "text/plain", new ByteArrayInputStream(new byte[0])); }
        }
        @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest q) {
            if (CHU.equals(q.getUrl().getHost())) return false;
            String s = q.getUrl().getScheme();
            if ("https".equals(s) || "http".equals(s)) { try { startActivity(new Intent(Intent.ACTION_VIEW, q.getUrl())); } catch (Exception e) { Log.w(NHAN, "Không mở được liên kết", e); } }
            return true; }
        @Override public void onPageFinished(WebView v, String url) {
            if (!trangChinh(url)) return;
            v.evaluateJavascript("typeof window.tkLui", k -> {
                if (!"\"function\"".equals(k)) { if (kho.quayLai()) { Log.w(NHAN, "Bản tải về hỏng, quay lại bản đóng sẵn"); v.loadUrl(NHA); } return; }
                Log.i(NHAN, "Đã mở, bản " + kho.soBan()); hoiBanMoi(); });
        }
        @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { nen.removeAllViews(); v.destroy(); if (v == web) dungWeb(); return true; }
    }
    /** Trang gọi TKApp.luu(...) khi bấm Tải ảnh, In khuôn: ghi tệp vào thư mục Tải xuống/Xưởng Mĩ thuật. */
    private final class Luu {
        @JavascriptInterface public boolean luu(String b64, String ten, String loai) {
            try {
                byte[] b = Base64.decode(b64, Base64.DEFAULT);
                String t = ten.replaceAll("[\\\\/:*?\"<>|]", "_");
                if (Build.VERSION.SDK_INT >= 29) {
                    ContentValues v = new ContentValues();
                    v.put(MediaStore.Downloads.DISPLAY_NAME, t); v.put(MediaStore.Downloads.MIME_TYPE, loai);
                    v.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/Xuong Mi thuat");
                    Uri u = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
                    if (u == null) return false;
                    try (OutputStream o = getContentResolver().openOutputStream(u)) { o.write(b); }
                } else {
                    File d = new File(getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS), t);
                    try (OutputStream o = new FileOutputStream(d)) { o.write(b); }
                }
                runOnUiThread(() -> Toast.makeText(ManChinh.this, "Đã lưu vào Tải xuống: " + t, Toast.LENGTH_SHORT).show());
                return true;
            } catch (Exception e) { Log.w(NHAN, "Không lưu được " + ten, e); return false; }
        }
    }

    /** Máy chủ được phép tải trực tiếp: mô hình 3D Poly Haven và phông chữ Google. */
    private static boolean choRa(String h) { return h != null && (h.equals("api.polyhaven.com") || h.endsWith(".polyhaven.org") || h.equals("fonts.googleapis.com") || h.equals("fonts.gstatic.com")); }
    private static boolean trangChinh(String url) { return url != null && url.split("[#?]", 2)[0].equals(NHA); }
    private static WebResourceResponse tra(int ma, String chu, String loai, InputStream i) { return new WebResourceResponse(loai, loai.startsWith("text/") || loai.endsWith("json") ? "utf-8" : null, ma, ma == 403 ? "Forbidden" : ma == 404 ? "Not Found" : chu, Collections.singletonMap("Cache-Control", "no-store"), i); }

    /** Hỏi trò mới ở luồng riêng; xong thì báo cho trang hiện nút, không ngắt trò đang chơi. */
    private void hoiBanMoi() {
        synchronized (ManChinh.class) { long n = System.currentTimeMillis(); if (dangHoi || n - lanHoi < 60_000) return; dangHoi = true; lanHoi = n; }
        new Thread(() -> {
            boolean moi = false;
            try { moi = kho.capNhat(); Log.i(NHAN, moi ? "Có bản mới đã tải xong" : "Đang là bản mới nhất"); } catch (Exception e) { Log.i(NHAN, "Chưa hỏi được bản mới: " + e); }
            synchronized (ManChinh.class) { dangHoi = false; }
            if (moi) runOnUiThread(() -> { if (web != null) web.evaluateJavascript("window.tkBanMoi && window.tkBanMoi()", null); });
        }, "hoi-ban-moi").start();
    }
    private static InputStream quaMang(String d) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(TRANG + d).openConnection(); c.setConnectTimeout(15000); c.setReadTimeout(30000); c.setUseCaches(false);
        if (c.getResponseCode() != 200) { c.disconnect(); throw new IOException("HTTP " + c.getResponseCode()); } return c.getInputStream();
    }

    private void lui() { web.evaluateJavascript("window.tkLui ? window.tkLui() : 0", k -> { if ("1".equals(k)) return; if (!trangChinh(web.getUrl())) web.loadUrl(NHA); else moveTaskToBack(true); }); }
    @SuppressLint("GestureBackNavigation") @SuppressWarnings("deprecation") @Override public void onBackPressed() { lui(); }

    @SuppressWarnings("deprecation") private void kinMan() {
        if (Build.VERSION.SDK_INT >= 30) { getWindow().setDecorFitsSystemWindows(false); WindowInsetsController c = getWindow().getInsetsController(); if (c != null) { c.hide(WindowInsets.Type.systemBars()); c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE); } }
        else getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }
    @Override public void onWindowFocusChanged(boolean co) { super.onWindowFocusChanged(co); if (co) kinMan(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); web.resumeTimers(); if (trangChinh(web.getUrl()) && web.getProgress() == 100) hoiBanMoi(); }
    @Override protected void onActivityResult(int ma, int kq, Intent d) {
        if (ma == CHON_TEP && chonTep != null) { chonTep.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(kq, d)); chonTep = null; return; }
        super.onActivityResult(ma, kq, d);
    }
    @Override protected void onPause() { web.onPause(); web.pauseTimers(); super.onPause(); }
    @Override protected void onDestroy() { nen.removeAllViews(); web.destroy(); super.onDestroy(); }
}
