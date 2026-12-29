package id.workspace.pribadi;

import android.Manifest;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.graphics.Color;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.provider.AlarmClock;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Calendar;
import java.util.List;

/** Menampilkan index.html dari dalam aplikasi. Tanpa izin internet: semua data, termasuk lokasi, tetap di HP. */
public class MainActivity extends Activity {
    // Alamat ini tidak pernah dibuka lewat jaringan. Jangan diubah: data tersimpan atas nama alamat ini.
    private static final String HOST = "workspace.localhost";
    private static final int ASK_NOTIF = 1, ASK_LOCATION = 2;
    private static final long FRESH = 30 * 60 * 1000L;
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
        web.loadUrl("https://" + HOST + "/index.html" + hash(getIntent()));
    }

    /** Menu yang dituju notifikasi, sebagai "#nama", atau kosong. */
    private static String hash(Intent intent) {
        String go = intent == null ? null : intent.getStringExtra("go");
        return go != null && go.matches("[a-z]+") ? "#" + go : "";
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        String to = hash(intent);
        if (!to.isEmpty()) js("location.hash='" + to + "'");
    }

    @Override
    protected void onResume() {
        super.onResume();
        js("window.onPerm&&onPerm()"); // izin bisa berubah di Setelan
    }

    private void js(String code) {
        if (web != null) web.evaluateJavascript(code, null);
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] names, int[] results) {
        boolean ok = false;
        for (int r : results) ok |= r == PackageManager.PERMISSION_GRANTED;
        if (code == ASK_LOCATION) {
            if (ok) findLocation();
            else js("onLocErr('Izin lokasi ditolak. Pilih kota di bawah, atau izinkan lokasi di Setelan HP.')");
        } else if (code == ASK_NOTIF) {
            if (!ok) openNotificationSettings();
            js("window.onPerm&&onPerm()");
        }
    }

    private void openNotificationSettings() {
        launch(new Intent("android.settings.APP_NOTIFICATION_SETTINGS")
                .putExtra("android.provider.extra.APP_PACKAGE", getPackageName()));
    }

    private boolean launch(Intent intent) {
        try {
            startActivity(intent);
            return true;
        } catch (ActivityNotFoundException | SecurityException e) {
            return false;
        }
    }

    private boolean hasLocation() {
        return checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED;
    }

    private void found(Location l) {
        js("onLoc(" + l.getLatitude() + "," + l.getLongitude() + ")");
    }

    /** Memakai lokasi terakhir bila masih baru; kalau tidak, minta satu kali lalu menyerah setelah 20 detik. */
    private void findLocation() {
        final LocationManager lm = (LocationManager) getSystemService(LOCATION_SERVICE);
        List<String> have = lm.getAllProviders(), use = new ArrayList<>();
        for (String p : Arrays.asList("fused", LocationManager.NETWORK_PROVIDER, LocationManager.GPS_PROVIDER, LocationManager.PASSIVE_PROVIDER))
            if (have.contains(p)) use.add(p);
        Location best = null;
        for (String p : use) {
            try {
                Location l = lm.getLastKnownLocation(p);
                if (l != null && (best == null || l.getTime() > best.getTime())) best = l;
            } catch (SecurityException e) {
                // penyedia ini butuh lokasi tepat
            }
        }
        if (best != null && System.currentTimeMillis() - best.getTime() < FRESH) {
            found(best);
            return;
        }
        final Location old = best;
        final boolean[] over = {false};
        final LocationListener listener = new LocationListener() {
            @Override
            public void onLocationChanged(Location l) {
                if (over[0]) return;
                over[0] = true;
                lm.removeUpdates(this);
                found(l);
            }

            @Override
            public void onStatusChanged(String provider, int status, Bundle extras) {}

            @Override
            public void onProviderEnabled(String provider) {}

            @Override
            public void onProviderDisabled(String provider) {}
        };
        boolean asked = false;
        for (String p : use) {
            try {
                if (!lm.isProviderEnabled(p) || LocationManager.PASSIVE_PROVIDER.equals(p)) continue;
                lm.requestLocationUpdates(p, 0, 0, listener, Looper.getMainLooper());
                asked = true;
            } catch (SecurityException | IllegalArgumentException e) {
                // coba penyedia berikutnya
            }
        }
        new Handler(Looper.getMainLooper()).postDelayed(new Runnable() {
            @Override
            public void run() {
                if (over[0]) return;
                over[0] = true;
                lm.removeUpdates(listener);
                if (old != null) found(old);
                else js("onLocErr('Lokasi belum ditemukan. Nyalakan lokasi di HP lalu coba lagi, atau pilih kota.')");
            }
        }, asked ? 20000 : 0);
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

        @JavascriptInterface
        public void schedule(String json) {
            Reminders.save(getApplicationContext(), json);
        }

        @JavascriptInterface
        public boolean notif() {
            return Reminders.allowed(MainActivity.this);
        }

        @JavascriptInterface
        public void askNotif() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    if (Build.VERSION.SDK_INT >= 33) requestPermissions(new String[] {"android.permission.POST_NOTIFICATIONS"}, ASK_NOTIF);
                    else openNotificationSettings();
                }
            });
        }

        @JavascriptInterface
        public boolean hasLoc() {
            return hasLocation();
        }

        @JavascriptInterface
        public void locate() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    if (hasLocation()) findLocation();
                    else requestPermissions(new String[] {Manifest.permission.ACCESS_COARSE_LOCATION}, ASK_LOCATION);
                }
            });
        }

        /** Membuka aplikasi Jam dengan alarm harian yang sudah terisi. */
        @JavascriptInterface
        public void setAlarm(final int hour, final int minute, final String label) {
            final ArrayList<Integer> days = new ArrayList<>();
            for (int d = Calendar.SUNDAY; d <= Calendar.SATURDAY; d++) days.add(d);
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    boolean ok = launch(new Intent(AlarmClock.ACTION_SET_ALARM)
                            .putExtra(AlarmClock.EXTRA_HOUR, hour)
                            .putExtra(AlarmClock.EXTRA_MINUTES, minute)
                            .putExtra(AlarmClock.EXTRA_MESSAGE, label)
                            .putExtra(AlarmClock.EXTRA_DAYS, days));
                    if (!ok) js("appToast('Aplikasi Jam di HP ini tidak bisa dibuka otomatis.')");
                }
            });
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
