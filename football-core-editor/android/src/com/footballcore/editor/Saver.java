package com.footballcore.editor;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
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

    Saver(Context c) { ctx = c; }

    @JavascriptInterface public synchronized String begin(String name, String mime) {
        abort();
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
            } else MediaScannerConnection.scanFile(ctx, new String[] { file.getPath() }, null, null);
            uri = null; file = null;
            return "";
        } catch (Exception e) { abort(); return msg(e); }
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
