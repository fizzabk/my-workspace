package com.footballcore.editor;

import android.content.ClipData;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.media.MediaScannerConnection;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.webkit.JavascriptInterface;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;

/** Menulis hasil export ke Galeri (Movies/Football Core Editor), sepotong demi sepotong. Balasan "" = berhasil. */
public class Saver {
    private static final String DIR = "Football Core Editor";
    private final Context ctx;
    private OutputStream out;
    private Uri uri;
    private File file;
    private String current;
    private final java.util.Map<String, Uri> saved = new java.util.concurrent.ConcurrentHashMap<String, Uri>();

    Saver(Context c) { ctx = c; }

    @JavascriptInterface public synchronized String begin(String name, String mime) {
        abort();
        current = name;
        try {
            name = name.replaceAll("[^A-Za-z0-9._-]", "_");
            if (Build.VERSION.SDK_INT >= 29) {
                ContentValues v = new ContentValues();
                v.put("_display_name", name);
                v.put("mime_type", mime);
                v.put("relative_path", Environment.DIRECTORY_MOVIES + "/" + DIR);
                v.put("is_pending", 1);
                ContentResolver r = ctx.getContentResolver();
                uri = r.insert(MediaStore.Video.Media.EXTERNAL_CONTENT_URI, v);
                if (uri == null) return "Galeri menolak file baru";
                out = r.openOutputStream(uri);
            } else {
                File d = new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_MOVIES), DIR);
                if (!d.isDirectory() && !d.mkdirs()) return "Izin penyimpanan belum diberikan";
                file = new File(d, name);
                out = new FileOutputStream(file);
            }
            return out == null ? "File tidak bisa dibuat" : "";
        } catch (Exception e) { abort(); return msg(e); }
    }

    @JavascriptInterface public synchronized String write(String b64) {
        if (out == null) return "Penyimpanan belum dimulai";
        try { out.write(Base64.decode(b64, Base64.DEFAULT)); return ""; }
        catch (Exception e) { abort(); return msg(e); }
    }

    @JavascriptInterface public synchronized String finish() {
        if (out == null) return "Penyimpanan belum dimulai";
        try {
            out.close(); out = null;
            if (uri != null) {
                ContentValues v = new ContentValues();
                v.put("is_pending", 0);
                ctx.getContentResolver().update(uri, v, null, null);
                saved.put(current, uri);
            } else {
                final String key = current;
                MediaScannerConnection.scanFile(ctx, new String[] { file.getPath() }, null, new MediaScannerConnection.OnScanCompletedListener() {
                    @Override public void onScanCompleted(String path, Uri u) { if (u != null) saved.put(key, u); }
                });
            }
            uri = null; file = null;
            return "";
        } catch (Exception e) { abort(); return msg(e); }
    }

    /** Buka menu Bagikan (TikTok, YouTube, WhatsApp, ...) untuk video yang sudah tersimpan. */
    @JavascriptInterface public String share(String name) {
        Uri u = saved.get(name);
        if (u == null) return "Video belum tersimpan";
        try {
            Intent i = new Intent(Intent.ACTION_SEND);
            i.setType("video/mp4");
            i.putExtra(Intent.EXTRA_STREAM, u);
            i.setClipData(ClipData.newRawUri("", u));
            i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            Intent c = Intent.createChooser(i, "Bagikan video");
            c.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_GRANT_READ_URI_PERMISSION);
            ctx.startActivity(c);
            return "";
        } catch (Exception e) { return msg(e); }
    }

    /** Batalkan dan hapus file yang belum selesai. */
    @JavascriptInterface public synchronized void abort() {
        try { if (out != null) out.close(); } catch (Exception e) { /* abaikan */ }
        try { if (uri != null) ctx.getContentResolver().delete(uri, null, null); } catch (Exception e) { /* abaikan */ }
        if (file != null) file.delete();
        out = null; uri = null; file = null;
    }

    private static String msg(Exception e) { return e.getMessage() == null ? e.toString() : e.getMessage(); }
}
