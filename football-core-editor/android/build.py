#!/usr/bin/env python3
"""Rakit APK dari folder ../web (kode editor yang sama persis dengan versi browser).
Butuh (Ubuntu/Debian): apt install openjdk-21-jdk-headless aapt apksigner zipalign dalvik-exchange libandroid-23-java"""
import os, re, shutil, subprocess, sys
from pathlib import Path
A = Path(__file__).resolve().parent
WEB, ASSETS, B = A.parent / "web", A.parent / "assets", A / "build"
JAR = "/usr/lib/android-sdk/platforms/android-23/android.jar"
run = lambda *c, **k: subprocess.run([str(x) for x in c], check=True, **k)

shutil.rmtree(B, ignore_errors=True)
www = B / "assets/www"
(www / "fonts").mkdir(parents=True)
for f in ["ranking.js", "render.js", "mp4-muxer.js", "mediabunny.js", "mobile.js", "mobile.css", "style.css", "backsound_jeda.mp3"]: shutil.copy(WEB / f, www)
for f in ["fonts.css", "android.js"]: shutil.copy(A / "shim" / f, www)
shutil.copy(A / "vendor/aac-encoder.worker.js", www)
shutil.copytree(A / "vendor", www / "licenses", ignore=shutil.ignore_patterns("*.js"))
for f in [ASSETS / "Montserrat-Medium.ttf", *(ASSETS / "fonts").glob("*.ttf")]: shutil.copy(f, www / "fonts")
for f in [ASSETS / "OFL-Montserrat.txt", *(ASSETS / "fonts").glob("OFL-*.txt")]: shutil.copy(f, www / "licenses")

def must(s, a, b):
    if a not in s: sys.exit("Tidak ketemu di web/: " + a)
    return s.replace(a, b)
html = (WEB / "index.html").read_text("utf-8")
html = re.sub(r'<link rel="preconnect"[^>]*>\n', "", html)
html, n = re.subn(r'<link rel="stylesheet" href="https://fonts\.googleapis[^>]*>', '<link rel="stylesheet" href="fonts.css">', html)
assert n == 1
html = must(html, '<script src="app.js">', '<script src="android.js"></script>\n<script src="app.js">')
js = (WEB / "app.js").read_text("utf-8")
# hanya kata-kata: "laptop/browser" jadi "HP"
html = must(html, "di browser laptop ini", "di HP ini")
html = html.replace("laptop", "HP").replace("Biarkan tab ini tetap terbuka dan terlihat", "Biarkan aplikasi ini tetap terbuka di layar").replace("Semua diproses di browser ini", "Semua diproses di HP ini")
js = must(js, "Penyimpanan laptop/browser penuh", "Penyimpanan HP penuh")
js = must(js, "Biarkan tab ini tetap terbuka dan terlihat", "Biarkan aplikasi ini tetap terbuka di layar")
js = must(js, "Tab disembunyikan, export dijeda. Kembali ke tab ini untuk melanjutkan.", "Aplikasi disembunyikan, export dijeda. Buka lagi aplikasi ini untuk melanjutkan.")
js = must(js, 'toast("Video disimpan: " + filename', 'toast("Tersimpan di Galeri: " + filename')
js = must(js, "tidak bisa diputar di browser ini (mungkin format HEVC). Coba Chrome/Edge terbaru, atau simpan ulang", "tidak bisa dibuka di HP ini. Simpan ulang")
js = must(js, "berapa pun kecepatan laptop", "berapa pun kecepatan HP")
js = must(js, "Browser bisa meminta izin untuk setiap file.", "Hasilnya masuk ke Galeri.")
(www / "index.html").write_text(html, "utf-8"); (www / "app.js").write_text(js, "utf-8")
if "--web" in sys.argv: sys.exit()

run("aapt", "package", "-f", "-M", A / "AndroidManifest.xml", "-S", A / "res", "-A", B / "assets", "-I", JAR, "-F", B / "raw.apk")
cls = B / "cls"; stub = B / "stub"; cls.mkdir(); stub.mkdir()
jc = ["javac", "-nowarn", "-source", "8", "-target", "8", "-bootclasspath", JAR, "-encoding", "utf-8"]
run(*jc, "-d", stub, *(A / "stub").rglob("*.java"))
run(*jc, "-cp", stub, "-d", cls, *(A / "src").rglob("*.java"))
run("dalvik-exchange", "--dex", "--min-sdk-version=26", f"--output={B/'classes.dex'}", cls)
run("aapt", "add", "raw.apk", "classes.dex", cwd=B)
run("zipalign", "-f", "4", B / "raw.apk", B / "aligned.apk")
key = A / "kunci-aplikasi.jks"  # simpan baik-baik: update APK harus memakai kunci yang sama
if not key.exists():
    run("keytool", "-genkeypair", "-keystore", key, "-storepass", "football", "-keypass", "football", "-alias", "fce", "-keyalg", "RSA", "-keysize", "2048", "-validity", "18250", "-dname", "CN=Football Core Editor")
out = A / "Football-Core-Editor.apk"
run("apksigner", "sign", "--ks", key, "--ks-pass", "pass:football", "--min-sdk-version", "26", "--out", out, B / "aligned.apk")
run("apksigner", "verify", "--min-sdk-version", "26", "--verbose", out)
print(out, out.stat().st_size // 1024, "KB")
