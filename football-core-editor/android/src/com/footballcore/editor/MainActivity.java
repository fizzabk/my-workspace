package com.footballcore.editor;

import android.app.Activity;
import android.content.ClipData;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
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
import android.widget.Toast;

import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;

/** Pembungkus Football Core Editor: semua halaman dibaca dari dalam APK, tanpa internet. */
public class MainActivity extends Activity {
    static final String HOST = "appassets.androidplatform.net";
    static final String HOME = "https://" + HOST + "/index.html";
    static final int REQ_FILES = 1;

    private FrameLayout root;
    private WebView web;
    private View fullView;
    private WebChromeClient.CustomViewCallback fullCb;
    private ValueCallback<Uri[]> fileCb;
    private long lastBack = 0;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        root = new FrameLayout(this);
        root.setBackgroundColor(0xff0f1217);
        setContentView(root);
        openWeb();
        if (Build.VERSION.SDK_INT < 29 && checkSelfPermission("android.permission.WRITE_EXTERNAL_STORAGE") != 0)
            requestPermissions(new String[] { "android.permission.WRITE_EXTERNAL_STORAGE" }, 2);
    }

    private void openWeb() {
        web = new WebView(this);
        web.setBackgroundColor(0xff0f1217);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setTextZoom(100);
        web.addJavascriptInterface(new Saver(getApplicationContext()), "FCSaver");
        web.setWebViewClient(new Client());
        web.setWebChromeClient(new Chrome());
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));
        web.loadUrl(HOME);
    }

    private static final Map<String, String> TYPES = new HashMap<String, String>();
    static {
        TYPES.put("html", "text/html"); TYPES.put("js", "text/javascript"); TYPES.put("css", "text/css");
        TYPES.put("mp3", "audio/mpeg"); TYPES.put("ttf", "font/ttf"); TYPES.put("png", "image/png");
    }

    private class Client extends WebViewClient {
        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if (!"https".equals(u.getScheme()) && !"http".equals(u.getScheme())) return null; // blob:, data:
            if (HOST.equals(u.getHost()) && u.getPath() != null) {
                String p = u.getPath().substring(1);
                try {
                    InputStream in = getAssets().open("www/" + p);
                    String type = TYPES.get(p.substring(p.lastIndexOf('.') + 1));
                    boolean text = type != null && type.startsWith("text/");
                    return new WebResourceResponse(type == null ? "application/octet-stream" : type, text ? "utf-8" : null, in);
                } catch (Exception e) { /* tidak ada: 404 */ }
            }
            return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null, new ByteArrayInputStream(new byte[0]));
        }
        @Override public boolean shouldOverrideUrlLoading(WebView v, String url) { return !url.startsWith("https://" + HOST + "/"); }
        // Dipanggil Android 8+ saat mesin web kehabisan memori: muat ulang, bukan menutup aplikasi.
        public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
            if (v == web) {
                hideFull();
                root.removeView(web);
                web.destroy();
                openWeb();
                Toast.makeText(MainActivity.this, "Memori HP penuh, editor dimuat ulang. Lanjutkan dari Draft.", Toast.LENGTH_LONG).show();
            }
            return true;
        }
    }

    private class Chrome extends WebChromeClient {
        @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
            if (fileCb != null) fileCb.onReceiveValue(null);
            fileCb = cb;
            String type = "*/*";
            for (String a : p.getAcceptTypes()) {
                if (a.startsWith("video/")) type = "video/*";
                else if (a.startsWith("audio/")) type = "audio/*";
            }
            Intent i = new Intent(Intent.ACTION_GET_CONTENT);
            i.addCategory(Intent.CATEGORY_OPENABLE);
            i.setType(type);
            i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE);
            try { startActivityForResult(Intent.createChooser(i, null), REQ_FILES); }
            catch (Exception e) {
                fileCb = null;
                Toast.makeText(MainActivity.this, "Tidak ada aplikasi pemilih file", Toast.LENGTH_LONG).show();
                return false;
            }
            return true;
        }
        @Override public void onShowCustomView(View v, CustomViewCallback cb) {
            if (fullView != null) { cb.onCustomViewHidden(); return; }
            fullView = v; fullCb = cb;
            v.setBackgroundColor(0xff000000);
            root.addView(v, new FrameLayout.LayoutParams(-1, -1));
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
        }
        @Override public void onHideCustomView() { hideFull(); }
    }

    private void hideFull() {
        if (fullView == null) return;
        root.removeView(fullView);
        fullView = null;
        getWindow().getDecorView().setSystemUiVisibility(0);
        WebChromeClient.CustomViewCallback cb = fullCb;
        fullCb = null;
        if (cb != null) cb.onCustomViewHidden();
    }

    @Override protected void onActivityResult(int req, int res, Intent d) {
        if (req != REQ_FILES || fileCb == null) return;
        Uri[] out = null;
        if (res == RESULT_OK && d != null) {
            ClipData c = d.getClipData();
            if (c != null && c.getItemCount() > 0) {
                out = new Uri[c.getItemCount()];
                for (int i = 0; i < out.length; i++) out[i] = c.getItemAt(i).getUri();
            } else if (d.getData() != null) out = new Uri[] { d.getData() };
        }
        fileCb.onReceiveValue(out);
        fileCb = null;
    }

    @Override public void onBackPressed() {
        web.evaluateJavascript("window.__fcBack ? window.__fcBack() : false", new ValueCallback<String>() {
            @Override public void onReceiveValue(String v) {
                if ("true".equals(v)) return;
                if (fullView != null) { hideFull(); return; }
                long now = System.currentTimeMillis();
                if (now - lastBack < 2500) { moveTaskToBack(true); return; } // editan tetap terbuka
                lastBack = now;
                Toast.makeText(MainActivity.this, "Tekan sekali lagi untuk keluar", Toast.LENGTH_SHORT).show();
            }
        });
    }

    @Override protected void onDestroy() {
        if (web != null) { root.removeView(web); web.destroy(); }
        super.onDestroy();
    }
}
