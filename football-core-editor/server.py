"""Football Core Editor: server lokal (hanya butuh Python 3.9+ dan ffmpeg).

Jalankan:  python server.py      lalu buka http://127.0.0.1:8765
"""

import json
import mimetypes
import os
import re
import shutil
import subprocess
import sys
import threading
import time
import traceback
import urllib.parse
import uuid
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import engine

APP_DIR = engine.APP_DIR
DATA_DIR = os.path.join(APP_DIR, "data")
MEDIA_DIR = os.path.join(DATA_DIR, "media")
THUMB_DIR = os.path.join(DATA_DIR, "thumbs")
WORK_DIR = os.path.join(DATA_DIR, "work")
EXPORT_DIR = os.path.join(APP_DIR, "exports")
STATIC_DIR = os.path.join(APP_DIR, "static")
PROJECT_FILE = os.path.join(DATA_DIR, "project.json")
DEFAULT_BACKSOUND = os.path.join(APP_DIR, "assets", "backsound_jeda.mp3")

for d in (MEDIA_DIR, THUMB_DIR, WORK_DIR, EXPORT_DIR):
    os.makedirs(d, exist_ok=True)

HOST = "127.0.0.1"
PORT = int(os.environ.get("PORT", "8765"))

LOCK = threading.Lock()
JOBS = {}


def load_project():
    if os.path.exists(PROJECT_FILE):
        try:
            with open(PROJECT_FILE, "r", encoding="utf-8") as f:
                p = json.load(f)
        except Exception:
            p = {}
    else:
        p = {}
    p.setdefault("media", {})        # id -> {name, file, duration, width, height, has_audio}
    p.setdefault("clips", [])        # [{id, media, in, out}]
    s = dict(engine.DEFAULT_SETTINGS)
    s.update(p.get("settings") or {})
    p["settings"] = s
    p.setdefault("backsound", None)  # media id khusus backsound (None = bawaan)
    p.setdefault("music", None)
    return p


def save_project(p):
    tmp = PROJECT_FILE + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(p, f, ensure_ascii=False, indent=1)
    os.replace(tmp, PROJECT_FILE)


def safe_name(name):
    name = os.path.basename(name or "video")
    name = re.sub(r"[^\w.\- ]+", "_", name, flags=re.UNICODE).strip() or "video"
    return name[:80]


def media_path(p, mid):
    m = p["media"].get(mid)
    return os.path.join(MEDIA_DIR, m["file"]) if m else None


def run_export(job_id, fmt, overlay_set=None):
    job = JOBS[job_id]
    try:
        with LOCK:
            p = load_project()
        clips = []
        for c in p["clips"]:
            m = p["media"].get(c["media"])
            if not m:
                continue
            clips.append({"path": os.path.join(MEDIA_DIR, m["file"]), "in": c["in"],
                          "out": c["out"], "has_audio": m.get("has_audio", True),
                          "fps": m.get("fps", 30)})
        bs = media_path(p, p["backsound"]) if p.get("backsound") else DEFAULT_BACKSOUND
        mu = media_path(p, p["music"]) if p.get("music") else None
        stamp = time.strftime("%Y%m%d-%H%M%S")
        label = "9x16" if fmt == "9x16" else "16x9"
        out_name = f"footballcore_{label}_{stamp}.mp4"
        out_path = os.path.join(EXPORT_DIR, out_name)
        wdir = os.path.join(WORK_DIR, job_id)

        def prog(v, msg):
            job["progress"] = round(v, 3)
            job["message"] = msg

        proj = {"clips": clips, "settings": p["settings"], "backsound_path": bs, "music_path": mu}
        if p["settings"].get("template") == "ranking":
            out_name = f"ranking_9x16_{stamp}.mp4"
            out_path = os.path.join(EXPORT_DIR, out_name)
            odir = os.path.join(WORK_DIR, "ov_" + str(overlay_set or ""))
            res = engine.export_ranking(proj, wdir, out_path, odir, prog)
        else:
            res = engine.export(proj, fmt, wdir, out_path, prog)
        job.update(status="done", progress=1.0, message="Selesai", file=out_name,
                   duration=res["duration"])
    except Exception as e:  # noqa
        traceback.print_exc()
        job.update(status="error", message=str(e))
    finally:
        shutil.rmtree(os.path.join(WORK_DIR, job_id), ignore_errors=True)
        if overlay_set:
            shutil.rmtree(os.path.join(WORK_DIR, "ov_" + overlay_set), ignore_errors=True)


def open_folder(path):
    try:
        if sys.platform.startswith("win"):
            os.startfile(path)  # type: ignore[attr-defined]
        elif sys.platform == "darwin":
            subprocess.Popen(["open", path])
        else:
            subprocess.Popen(["xdg-open", path])
        return True
    except Exception:
        return False


class Handler(BaseHTTPRequestHandler):
    server_version = "FootballCoreEditor/1.0"

    def log_message(self, fmt, *args):
        pass

    # ---------- helpers
    def _json(self, obj, code=200):
        data = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(data)

    def _err(self, msg, code=400):
        self._json({"error": msg}, code)

    def _body_json(self):
        n = int(self.headers.get("Content-Length") or 0)
        raw = self.rfile.read(n) if n else b"{}"
        return json.loads(raw.decode("utf-8") or "{}")

    def _send_file(self, path, download_name=None):
        if not path or not os.path.isfile(path):
            return self._err("File tidak ditemukan", 404)
        size = os.path.getsize(path)
        ctype = mimetypes.guess_type(path)[0] or "application/octet-stream"
        rng = self.headers.get("Range")
        start, end = 0, size - 1
        code = 200
        if rng:
            m = re.match(r"bytes=(\d*)-(\d*)", rng)
            if m:
                if m.group(1):
                    start = int(m.group(1))
                    if m.group(2):
                        end = min(int(m.group(2)), size - 1)
                elif m.group(2):
                    start = max(0, size - int(m.group(2)))
                if start > end or start >= size:
                    self.send_response(416)
                    self.send_header("Content-Range", f"bytes */{size}")
                    self.end_headers()
                    return
                code = 206
        length = end - start + 1
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Length", str(length))
        if code == 206:
            self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        if download_name:
            q = urllib.parse.quote(download_name)
            self.send_header("Content-Disposition", f"attachment; filename*=UTF-8''{q}")
        if path.startswith(STATIC_DIR):
            self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        try:
            with open(path, "rb") as f:
                f.seek(start)
                left = length
                while left > 0:
                    chunk = f.read(min(1024 * 512, left))
                    if not chunk:
                        break
                    self.wfile.write(chunk)
                    left -= len(chunk)
        except (BrokenPipeError, ConnectionResetError):
            pass

    # ---------- routes
    def do_GET(self):
        u = urllib.parse.urlparse(self.path)
        path = urllib.parse.unquote(u.path)
        q = urllib.parse.parse_qs(u.query)
        if path in ("/", "/index.html"):
            return self._send_file(os.path.join(STATIC_DIR, "index.html"))
        if path.startswith("/static/"):
            f = os.path.normpath(os.path.join(STATIC_DIR, path[len("/static/"):]))
            if not f.startswith(STATIC_DIR):
                return self._err("forbidden", 403)
            return self._send_file(f)
        if path == "/assets/backsound":
            return self._send_file(DEFAULT_BACKSOUND)
        if path == "/assets/font":
            return self._send_file(os.path.join(APP_DIR, engine.FONT_REL))
        if path.startswith("/assets/fonts/"):
            name = os.path.basename(path)
            return self._send_file(os.path.join(APP_DIR, "assets", "fonts", name))
        if path.startswith("/media/"):
            mid = path[len("/media/"):]
            with LOCK:
                p = load_project()
            return self._send_file(media_path(p, mid))
        if path.startswith("/thumb/"):
            mid = path[len("/thumb/"):]
            return self._send_file(os.path.join(THUMB_DIR, os.path.basename(mid) + ".jpg"))
        if path.startswith("/exports/"):
            name = os.path.basename(path[len("/exports/"):])
            dl = q.get("download", ["0"])[0] == "1"
            return self._send_file(os.path.join(EXPORT_DIR, name), name if dl else None)
        if path == "/api/project":
            with LOCK:
                p = load_project()
            p["ffmpeg"] = bool(engine.FFMPEG)
            p["exports"] = sorted(
                [f for f in os.listdir(EXPORT_DIR) if f.endswith(".mp4")], reverse=True)[:20]
            return self._json(p)
        if path.startswith("/api/jobs/"):
            job = JOBS.get(path[len("/api/jobs/"):])
            return self._json(job) if job else self._err("job tidak ada", 404)
        return self._err("Not found", 404)

    def do_POST(self):
        u = urllib.parse.urlparse(self.path)
        path = u.path
        q = urllib.parse.parse_qs(u.query)
        try:
            if path == "/api/upload":
                return self._upload(q)
            if path == "/api/project":
                body = self._body_json()
                with LOCK:
                    p = load_project()
                    if "clips" in body:
                        clips = []
                        for c in body["clips"]:
                            if c.get("media") in p["media"]:
                                clips.append({"id": c.get("id") or uuid.uuid4().hex[:10],
                                              "media": c["media"],
                                              "in": max(0.0, float(c["in"])),
                                              "out": max(0.0, float(c["out"])),
                                              "label": str(c.get("label") or "")[:120],
                                              "note": str(c.get("note") or "")[:120]})
                        p["clips"] = clips
                    if "settings" in body:
                        for k, v in body["settings"].items():
                            if k in engine.DEFAULT_SETTINGS:
                                p["settings"][k] = type(engine.DEFAULT_SETTINGS[k])(v)
                    for k in ("backsound", "music"):
                        if k in body:
                            p[k] = body[k] if body[k] in p["media"] else None
                    save_project(p)
                return self._json({"ok": True})
            if path == "/api/reset":
                with LOCK:
                    p = load_project()
                    keep_settings = p["settings"]
                    for m in p["media"].values():
                        try:
                            os.remove(os.path.join(MEDIA_DIR, m["file"]))
                        except OSError:
                            pass
                    shutil.rmtree(THUMB_DIR, ignore_errors=True)
                    os.makedirs(THUMB_DIR, exist_ok=True)
                    save_project({"media": {}, "clips": [], "settings": keep_settings})
                return self._json({"ok": True})
            if path == "/api/overlay":
                oset = re.sub(r"[^a-z0-9]", "", q.get("set", [""])[0])[:20]
                name = q.get("name", [""])[0]
                if not oset or not re.fullmatch(r"(clip|gap)_\d{1,3}\.png", name):
                    return self._err("nama overlay tidak valid")
                n = int(self.headers.get("Content-Length") or 0)
                d = os.path.join(WORK_DIR, "ov_" + oset)
                os.makedirs(d, exist_ok=True)
                with open(os.path.join(d, name), "wb") as f:
                    f.write(self.rfile.read(n))
                return self._json({"ok": True})
            if path == "/api/export":
                body = self._body_json()
                fmt = body.get("format")
                oset = re.sub(r"[^a-z0-9]", "", str(body.get("overlay_set") or ""))[:20] or None
                if fmt not in engine.FORMATS:
                    return self._err("format tidak dikenal")
                if not engine.FFMPEG:
                    return self._err("ffmpeg tidak ditemukan di komputer ini")
                jid = uuid.uuid4().hex[:10]
                JOBS[jid] = {"id": jid, "format": fmt, "status": "running", "progress": 0,
                             "message": "Menyiapkan..."}
                threading.Thread(target=run_export, args=(jid, fmt, oset), daemon=True).start()
                return self._json(JOBS[jid])
            if path == "/api/open-exports":
                return self._json({"ok": open_folder(EXPORT_DIR)})
        except Exception as e:  # noqa
            traceback.print_exc()
            return self._err(str(e), 500)
        return self._err("Not found", 404)

    def _upload(self, q):
        kind = q.get("kind", ["video"])[0]
        name = safe_name(q.get("name", ["video.mp4"])[0])
        n = int(self.headers.get("Content-Length") or 0)
        if n <= 0:
            return self._err("file kosong")
        mid = uuid.uuid4().hex[:12]
        ext = os.path.splitext(name)[1].lower() or (".mp4" if kind == "video" else ".mp3")
        fname = mid + ext
        dest = os.path.join(MEDIA_DIR, fname)
        left = n
        with open(dest, "wb") as f:
            while left > 0:
                chunk = self.rfile.read(min(1024 * 1024, left))
                if not chunk:
                    break
                f.write(chunk)
                left -= len(chunk)
        info = engine.probe(dest)
        if kind == "video":
            if not info["width"]:
                os.remove(dest)
                return self._err(f"'{name}' bukan file video yang bisa dibaca")
            try:
                engine.make_thumb(dest, os.path.join(THUMB_DIR, mid + ".jpg"),
                                  min(0.5, info["duration"] / 3))
            except Exception:
                pass
        m = {"id": mid, "name": name, "file": fname, "kind": kind, **info}
        with LOCK:
            p = load_project()
            p["media"][mid] = m
            clip = None
            if kind == "video":
                clip = {"id": uuid.uuid4().hex[:10], "media": mid, "in": 0.0,
                        "out": round(info["duration"], 3)}
                p["clips"].append(clip)
            elif kind in ("backsound", "music"):
                p[kind] = mid
            save_project(p)
        return self._json({"media": m, "clip": clip})


def main():
    if not engine.FFMPEG:
        print("PERINGATAN: ffmpeg tidak ditemukan. Export tidak akan bisa jalan.")
        print("Install ffmpeg atau jalankan: pip install imageio-ffmpeg")
    srv = ThreadingHTTPServer((HOST, PORT), Handler)
    url = f"http://{HOST}:{PORT}"
    print("=" * 52)
    print("  Football Core Editor berjalan di:", url)
    print("  Tekan Ctrl+C untuk berhenti.")
    print("=" * 52)
    if "--no-browser" not in sys.argv:
        threading.Timer(1.0, lambda: webbrowser.open(url)).start()
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        print("\nBerhenti.")


if __name__ == "__main__":
    main()
