#!/usr/bin/env python3
"""Membuat versi publik di publik/dist dari index.html.
Pakai: python3 publik/build.py --url https://xxxx.supabase.co --key sb_publishable_xxx --kontak email@contoh.com [--nama Workspace]"""
import argparse, base64, datetime, html, json, pathlib, re, shutil, sys
a = argparse.ArgumentParser(); [a.add_argument(x, required=True) for x in ('--url', '--key', '--kontak')]; a.add_argument('--nama', default='Workspace'); a.add_argument('--lokal', action='store_true', help='izinkan http://localhost untuk uji')
o = a.parse_args(); D = pathlib.Path(__file__).resolve().parent; out = D / 'dist'; url = o.url.rstrip('/')
if not re.fullmatch(r'https://[a-z0-9.-]+', url) and not (o.lokal and re.fullmatch(r'http://localhost:\d+', url)): sys.exit('URL project tidak valid.')
def peran(k):
    try: b = k.split('.')[1]; return json.loads(base64.urlsafe_b64decode(b + '=' * (-len(b) % 4))).get('role')
    except Exception: return None
if o.key.startswith('sb_secret_') or peran(o.key) not in (None, 'anon'): sys.exit('BERHENTI: itu kunci rahasia. Pakai publishable key atau anon key, dan ganti kunci rahasia itu di Supabase.')
if not (o.key.startswith('sb_publishable_') or peran(o.key) == 'anon' or o.lokal): sys.exit('Kunci tidak dikenali. Pakai publishable key atau anon key.')
s = (D.parent / 'index.html').read_text()
def r(x, y):
    global s
    if x not in s: sys.exit(f'Bagian tidak ditemukan di index.html: {x[:60]}')
    s = s.replace(x, y)
nama = html.escape(o.nama)
r('Jalur Fiber Optic Site OBI', 'Jalur Fiber Optic'); r('Jaringan Site OBI', 'Jaringan')
s = re.sub(r'<meta name="claude:search"[^>]*>', '<meta name="description" content="Pekerjaan, keuangan, catatan, dan kebiasaan dalam satu aplikasi yang ringan.">\n<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon.png"><link rel="apple-touch-icon" href="icon.png">', s)
r('<title>Workspace pribadi</title>', f'<title>{nama}</title>'); r("'Workspace pribadi'", json.dumps(o.nama)); r('<strong>Workspace</strong>', f'<strong>{nama}</strong>')
i = s.rindex('<script>')
s = s[:i] + (D / 'gate.html').read_text() + f'<script>window.WS={json.dumps({"url": url, "key": o.key})};\n' + (D / 'cloud.js').read_text() + '</script>\n' + s[i:]
ids = re.findall(r'<[a-z][^<>`$]*? id="([\w-]+)"', s); ganda = sorted({x for x in ids if ids.count(x) > 1})
if ganda: sys.exit(f'Id ganda: {ganda}')
if re.search(r'\bOBI\b', s): sys.exit('Nama site masih ada di hasil.')
if out.exists(): shutil.rmtree(out)
out.mkdir(); (out / 'index.html').write_text(s)
p = (D / 'privasi.html').read_text()
for k, v in {'NAMA': o.nama, 'KONTAK': o.kontak, 'TANGGAL': datetime.date.today().strftime('%d-%m-%Y')}.items(): p = p.replace(f'@@{k}@@', html.escape(v))
(out / 'privasi.html').write_text(p); shutil.copy(D / 'sw.js', out); shutil.copy(D.parent / 'android/res/mipmap-xxxhdpi/icon.png', out / 'icon.png')
(out / 'manifest.webmanifest').write_text(json.dumps({'name': o.nama, 'short_name': o.nama[:12], 'lang': 'id', 'start_url': './', 'display': 'standalone', 'background_color': '#0f3b2b', 'theme_color': '#0f3b2b', 'icons': [{'src': 'icon.png', 'sizes': '192x192', 'type': 'image/png'}]}))
(out / '_headers').write_text(f"""/*
  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; connect-src 'self' {url} https://fonts.googleapis.com https://fonts.gstatic.com; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  Permissions-Policy: geolocation=(self), camera=(), microphone=()
/sw.js
  Cache-Control: no-cache
""")
print('Selesai:', out)
