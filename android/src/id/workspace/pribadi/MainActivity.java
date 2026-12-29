package id.workspace.pribadi;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.res.Configuration;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.IOException;

/** Menampilkan index.html dari dalam aplikasi. Tanpa izin internet: semua data tetap di HP. */
public class MainActivity extends Activity {
    // Alamat ini tidak pernah dibuka lewat jaringan. Jangan diubah: data tersimpan atas nama alamat ini.
    private static final String HOST = "workspace.localhost";
    private WebView web;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        int green = Color.rgb(15, 59, 43);
        getWindow().setStatusBarColor(green);
        getWindow().setNavigationBarColor(green);
        web = new WebView(this);
        web.setBackgroundColor(green);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setAllowFileAccess(false);
        web.addJavascriptInterface(new Bridge(), "AndroidApp");
        web.setWebViewClient(new Client());
        setContentView(web);
        web.loadUrl("https://" + HOST + "/index.html");
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("window.appBack?appBack():false", new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String handled) {
                if (!"true".equals(handled)) finish();
            }
        });
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }

    private class Bridge {
        @JavascriptInterface
        public boolean dark() {
            int mode = getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK;
            return mode == Configuration.UI_MODE_NIGHT_YES;
        }
    }

    private class Client extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            String name = null, type = null;
            if ("fonts.googleapis.com".equals(uri.getHost())) {
                name = "fonts.css";
                type = "text/css";
            } else if (HOST.equals(uri.getHost())) {
                String last = uri.getLastPathSegment();
                if ("index.html".equals(last)) {
                    name = last;
                    type = "text/html";
                } else if (last != null && last.endsWith(".woff2")) {
                    name = last;
                    type = "font/woff2";
                }
            }
            if (name != null) {
                try {
                    WebResourceResponse r = new WebResourceResponse(type, "UTF-8", getAssets().open(name));
                    r.setResponseHeaders(java.util.Collections.singletonMap("Access-Control-Allow-Origin", "*"));
                    return r;
                } catch (IOException e) {
                    // jatuh ke jawaban 404 di bawah
                }
            }
            return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", null, new ByteArrayInputStream(new byte[0]));
        }

        @Override
        @SuppressWarnings("deprecation")
        public boolean shouldOverrideUrlLoading(WebView view, String url) {
            Uri uri = Uri.parse(url);
            if (HOST.equals(uri.getHost())) return false;
            if ("https".equals(uri.getScheme()) || "http".equals(uri.getScheme())) {
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, uri));
                } catch (ActivityNotFoundException e) {
                    // tidak ada browser
                }
            }
            return true;
        }
    }
}
