"""Gabungkan versi browser jadi SATU file HTML yang bisa dibuka langsung (klik dua kali)."""
import base64, os, re
D = os.path.dirname(os.path.abspath(__file__))
read = lambda n: open(os.path.join(D, n), encoding="utf-8").read()
html = read("index.html")
html = html.replace('<link rel="stylesheet" href="style.css">', "<style>\n" + read("style.css") + "\n</style>")
html = html.replace('<link rel="stylesheet" href="mobile.css">', "<style>\n" + read("mobile.css") + "\n</style>")
b64 = base64.b64encode(open(os.path.join(D, "backsound_jeda.mp3"), "rb").read()).decode()
html = html.replace('<script src="ranking.js"></script>', f'<script>window.FC_BACKSOUND_B64="{b64}";</script>\n<script src="ranking.js"></script>', 1)
html = re.sub(r'<script src="([\w.-]+\.js)"></script>', lambda m: "<script>\n" + read(m.group(1)).replace("</script", "<\\/script") + "\n</script>", html)
out = os.path.join(D, "Football-Core-Editor.html")
open(out, "w", encoding="utf-8").write(html)
print(out, os.path.getsize(out) // 1024, "KB")
