package id.workspace.pribadi;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Menyimpan daftar pengingat yang dihitung halaman web, lalu memasang satu alarm untuk yang terdekat.
 * Tiap alarm berbunyi, yang berikutnya dipasang. Isi item: t waktu (epoch ms), c kanal, h judul, b teks, g menu tujuan.
 */
public class Reminders extends BroadcastReceiver {
    private static final String FIRE = "id.workspace.pribadi.FIRE";
    /** Pengingat yang terlambat lebih dari ini (HP mati, misalnya) dilewati. */
    private static final long LATE = 20 * 60 * 1000L;

    @Override
    public void onReceive(Context context, Intent intent) {
        deliver(context, System.currentTimeMillis());
        next(context);
    }

    private static SharedPreferences store(Context c) {
        return c.getSharedPreferences("reminders", Context.MODE_PRIVATE);
    }

    static void save(Context c, String json) {
        // Yang sudah lewat tidak ikut dikirim ulang ketika daftarnya diganti.
        store(c).edit().putString("events", json).putLong("done", System.currentTimeMillis()).commit();
        next(c);
    }

    private static JSONArray events(Context c) {
        try {
            return new JSONArray(store(c).getString("events", "[]"));
        } catch (JSONException e) {
            return new JSONArray();
        }
    }

    private static void deliver(Context c, long now) {
        long done = store(c).getLong("done", 0);
        JSONArray all = events(c);
        for (int i = 0; i < all.length(); i++) {
            JSONObject e = all.optJSONObject(i);
            if (e == null) continue;
            long t = e.optLong("t");
            if (t > done && t <= now && now - t <= LATE) show(c, e);
        }
        if (now > done) store(c).edit().putLong("done", now).commit();
    }

    static void next(Context c) {
        AlarmManager alarms = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        PendingIntent pi = PendingIntent.getBroadcast(c, 1, new Intent(c, Reminders.class).setAction(FIRE),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        alarms.cancel(pi);
        long done = store(c).getLong("done", 0), best = Long.MAX_VALUE;
        JSONArray all = events(c);
        for (int i = 0; i < all.length(); i++) {
            JSONObject e = all.optJSONObject(i);
            long t = e == null ? 0 : e.optLong("t");
            if (t > done && t < best) best = t;
        }
        if (best == Long.MAX_VALUE) return;
        try {
            alarms.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, best, pi);
        } catch (SecurityException e) {
            // Izin alarm tepat waktu dicabut: tetap berbunyi, tetapi bisa meleset beberapa menit.
            alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, best, pi);
        }
    }

    private static void show(Context c, JSONObject e) {
        String channel = e.optString("c", "kegiatan"), go = e.optString("g", "beranda");
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        Intent open = new Intent(c, MainActivity.class).putExtra("go", go)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        int id = channel.hashCode();
        PendingIntent tap = PendingIntent.getActivity(c, id, open,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder b = builder(c, nm, channel);
        b.setSmallIcon(c.getResources().getIdentifier("ic_stat", "drawable", c.getPackageName()))
                .setColor(Color.rgb(29, 107, 72))
                .setContentTitle(e.optString("h"))
                .setContentText(e.optString("b"))
                .setWhen(e.optLong("t"))
                .setShowWhen(true)
                .setAutoCancel(true)
                .setContentIntent(tap);
        nm.notify(id, b.build());
    }

    /** Kanal notifikasi baru ada di Android 8, sedangkan pustaka kompilasi memakai Android 6, jadi dipanggil lewat refleksi. */
    private static Notification.Builder builder(Context c, NotificationManager nm, String channel) {
        String name = "sholat".equals(channel) ? "Waktu sholat" : "rokok".equals(channel) ? "Tahan rokok" : "Isi kegiatan";
        try {
            Class<?> type = Class.forName("android.app.NotificationChannel");
            Object ch = type.getConstructor(String.class, CharSequence.class, int.class).newInstance(channel, name, 4);
            type.getMethod("enableVibration", boolean.class).invoke(ch, true);
            NotificationManager.class.getMethod("createNotificationChannel", type).invoke(nm, ch);
            return Notification.Builder.class.getConstructor(Context.class, String.class).newInstance(c, channel);
        } catch (ReflectiveOperationException e) {
            throw new IllegalStateException(e);
        }
    }

    static boolean allowed(Context c) {
        try {
            return (Boolean) NotificationManager.class.getMethod("areNotificationsEnabled")
                    .invoke(c.getSystemService(Context.NOTIFICATION_SERVICE));
        } catch (ReflectiveOperationException e) {
            return true;
        }
    }
}
