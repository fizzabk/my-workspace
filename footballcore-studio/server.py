"""Football Core Studio - server lokal.

Jalankan:  python server.py   lalu buka http://127.0.0.1:5577
Butuh: Python 3.9+, Flask, dan ffmpeg/ffprobe di PATH.
"""
import base64
import json
import os
import re
import shutil
import subprocess
import threading
import time
import uuid
import webbrowser

from flask import Flask, abort, jsonify, request, send_from_directory

from sfxgen import ensure_default_sfx

ROOT = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(ROOT, "data")
DIRS = {
    "clips": os.path.join(DATA, "clips"),
    "sounds": os.path.join(DATA, "sounds"),
    "music": os.path.join(DATA, "music"),
    "fonts": os.path.join(DATA, "fonts"),
    "images": os.path.join(DATA, "images"),
    "templates": os.path.join(DATA, "templates"),
    "output": os.path.join(DATA, "output"),
    "work": os.path.join(DATA, "work"),
}
for d in DIRS.values():
    os.makedirs(d, exist_ok=True)

FFMPEG = os.environ.get("FFMPEG") or shutil.which("ffmpeg") or "ffmpeg"
FFPROBE = os.environ.get("FFPROBE") or shutil.which("ffprobe") or "ffprobe"
PORT = int(os.environ.get("PORT", "5577"))

AUDIO_EXT = {".wav", ".mp3", ".m4a", ".aac", ".ogg", ".flac", ".opus"}
VIDEO_EXT = {".mp4", ".mov", ".mkv", ".webm", ".avi", ".m4v", ".3gp"}
FONT_EXT = {".ttf", ".otf", ".woff", ".woff2"}
IMAGE_EXT = {".png", ".jpg", ".jpeg", ".webp", ".gif"}

app = Flask(__name__, static_folder=os.path.join(ROOT, "static"), static_url_path="/static")
app.config["MAX_CONTENT_LENGTH"] = 4 * 1024 * 1024 * 1024  # 4 GB

JOBS = {}
JOBS_LOCK = threading.Lock()


# ------------------------------------------------------------------ helpers
def safe_name(name):
    base, ext = os.path.splitext(os.path.basename(name or "file"))
    base = re.sub(r"[^A-Za-z0-9._-]+", "_", base).strip("._") or "file"
    return base[:60] + ext.lower()


def unique_path(folder, name):
    name = safe_name(name)
    base, ext = os.path.splitext(name)
    p, i = os.path.join(folder, name), 1
    while os.path.exists(p):
        p = os.path.join(folder, f"{base}_{i}{ext}")
        i += 1
    return p


def inside(folder, name):
    p = os.path.realpath(os.path.join(folder, name))
    if not p.startswith(os.path.realpath(folder) + os.sep):
        abort(400)
    return p


def probe(path):
    out = subprocess.run(
        [FFPROBE, "-v", "error", "-show_entries",
         "format=duration:stream=codec_type,width,height:stream_tags=rotate:stream_side_data=rotation",
         "-of", "json", path],
        capture_output=True, text=True)
    info = json.loads(out.stdout or "{}")
    dur = float(info.get("format", {}).get("duration") or 0)
    w = h = 0
    has_audio = False
    for s in info.get("streams", []):
        if s.get("codec_type") == "video" and not w:
            w, h = s.get("width", 0), s.get("height", 0)
            rot = s.get("tags", {}).get("rotate")
            for sd in s.get("side_data_list", []) or []:
                if "rotation" in sd:
                    rot = sd["rotation"]
            if rot and abs(int(float(rot))) % 180 == 90:
                w, h = h, w
        if s.get("codec_type") == "audio":
            has_audio = True
    return {"duration": dur, "width": w, "height": h, "has_audio": has_audio}


def list_files(folder, exts):
    return sorted(f for f in os.listdir(folder) if os.path.splitext(f)[1].lower() in exts)


def load_templates():
    res = []
    for f in sorted(os.listdir(DIRS["templates"])):
        if f.endswith(".json"):
            try:
                with open(os.path.join(DIRS["templates"], f), encoding="utf-8") as fh:
                    res.append(json.load(fh))
            except Exception:
                pass
    return res


def default_templates():
    base = {
        "width": 1080, "height": 1920, "fps": 30, "fit": "crop",
        "clip_volume": 1.0,
        "card": {
            "enabled": True, "duration": 1.0, "bg": "#000000", "bg_image": "",
            "text": "FOOTBALL CORE", "font": "Silkscreen", "weight": "700",
            "size": 70, "color": "#ffffff", "letter_spacing": 2, "y": 50,
            "stroke": 0, "stroke_color": "#000000", "glow": 0,
            "at_start": False, "at_end": True,
        },
        "sfx": {"file": "boom_808.wav", "volume": 1.0, "offset": 0.0},
        "watermark": {"enabled": False, "text": "football core.", "font": "Arial",
                      "size": 30, "color": "#ffffff", "opacity": 0.85, "y": 12},
        "caption": {"style": "pill", "font": "Arial", "weight": "700", "size": 48, "y": 72},
        "music": {"file": "", "volume": 0.35, "fade_out": 1.5},
    }
    t1 = json.loads(json.dumps(base))
    t1.update(id="football-core-boom", name="Football Core - Kartu hitam + BOOM")

    t2 = json.loads(json.dumps(base))
    t2.update(id="football-core-hopecore", name="Football Core Hopecore - jeda singkat + musik")
    t2["fit"] = "crop"
    t2["card"].update(duration=0.5, text="football core.", font="Arial", weight="400",
                      size=34, letter_spacing=0, at_end=False)
    t2["sfx"].update(file="", volume=0.0)
    t2["watermark"]["enabled"] = True

    t3 = json.loads(json.dumps(base))
    t3.update(id="football-core-glitch", name="Football Core - Glitch merah")
    t3["card"].update(bg="#0a0000", text="FOOTBALL\nCORE", font="Anton", size=150,
                      color="#ff2a2a", letter_spacing=6, glow=30, duration=0.8)
    t3["sfx"].update(file="glitch.wav", volume=0.9)
    return [t1, t2, t3]


def ensure_defaults():
    ensure_default_sfx(DIRS["sounds"])
    if not any(f.endswith(".json") for f in os.listdir(DIRS["templates"])):
        for t in default_templates():
            with open(os.path.join(DIRS["templates"], t["id"] + ".json"), "w", encoding="utf-8") as fh:
                json.dump(t, fh, indent=2, ensure_ascii=False)


# ------------------------------------------------------------------ routes
@app.get("/")
def index():
    return send_from_directory(app.static_folder, "index.html")


@app.get("/api/state")
def state():
    clips = []
    for f in sorted(os.listdir(DIRS["clips"])):
        if f.endswith(".json"):
            with open(os.path.join(DIRS["clips"], f), encoding="utf-8") as fh:
                clips.append(json.load(fh))
    clips.sort(key=lambda c: c.get("added", 0))
    return jsonify({
        "templates": load_templates(),
        "sounds": list_files(DIRS["sounds"], AUDIO_EXT),
        "music": list_files(DIRS["music"], AUDIO_EXT),
        "fonts": list_files(DIRS["fonts"], FONT_EXT),
        "images": list_files(DIRS["images"], IMAGE_EXT),
        "clips": clips,
        "outputs": sorted(list_files(DIRS["output"], {".mp4"}), reverse=True),
    })


@app.post("/api/clips")
def upload_clips():
    added = []
    for f in request.files.getlist("files"):
        ext = os.path.splitext(f.filename or "")[1].lower()
        if ext not in VIDEO_EXT:
            continue
        cid = uuid.uuid4().hex[:10]
        path = os.path.join(DIRS["clips"], cid + ext)
        f.save(path)
        meta = probe(path)
        if meta["duration"] <= 0:
            os.remove(path)
            continue
        meta.update(id=cid, file=cid + ext, name=f.filename, added=time.time())
        with open(os.path.join(DIRS["clips"], cid + ".json"), "w", encoding="utf-8") as fh:
            json.dump(meta, fh)
        added.append(meta)
    return jsonify(added)


@app.delete("/api/clips/<cid>")
def delete_clip(cid):
    meta_p = inside(DIRS["clips"], cid + ".json")
    if os.path.exists(meta_p):
        with open(meta_p, encoding="utf-8") as fh:
            meta = json.load(fh)
        fp = inside(DIRS["clips"], meta["file"])
        if os.path.exists(fp):
            os.remove(fp)
        os.remove(meta_p)
    return jsonify(ok=True)


@app.post("/api/upload/<kind>")
def upload_asset(kind):
    exts = {"sounds": AUDIO_EXT, "music": AUDIO_EXT, "fonts": FONT_EXT, "images": IMAGE_EXT}.get(kind)
    if not exts:
        abort(404)
    saved = []
    for f in request.files.getlist("files"):
        if os.path.splitext(f.filename or "")[1].lower() in exts:
            p = unique_path(DIRS[kind], f.filename)
            f.save(p)
            saved.append(os.path.basename(p))
    return jsonify(saved)


@app.delete("/api/asset/<kind>/<name>")
def delete_asset(kind, name):
    if kind not in ("sounds", "music", "fonts", "images", "output"):
        abort(404)
    p = inside(DIRS[kind], name)
    if os.path.exists(p):
        os.remove(p)
    return jsonify(ok=True)


@app.get("/media/<kind>/<path:name>")
def media(kind, name):
    if kind not in ("clips", "sounds", "music", "fonts", "images", "output"):
        abort(404)
    return send_from_directory(DIRS[kind], name, conditional=True)


@app.post("/api/templates")
def save_template():
    t = request.get_json(force=True)
    if not t.get("id"):
        t["id"] = re.sub(r"[^a-z0-9-]+", "-", (t.get("name") or "template").lower()).strip("-") or "template"
        t["id"] += "-" + uuid.uuid4().hex[:4]
    t["id"] = re.sub(r"[^A-Za-z0-9_-]", "", t["id"])
    with open(os.path.join(DIRS["templates"], t["id"] + ".json"), "w", encoding="utf-8") as fh:
        json.dump(t, fh, indent=2, ensure_ascii=False)
    return jsonify(t)


@app.delete("/api/templates/<tid>")
def delete_template(tid):
    p = inside(DIRS["templates"], tid + ".json")
    if os.path.exists(p):
        os.remove(p)
    return jsonify(ok=True)


@app.post("/api/reset-templates")
def reset_templates():
    for t in default_templates():
        with open(os.path.join(DIRS["templates"], t["id"] + ".json"), "w", encoding="utf-8") as fh:
            json.dump(t, fh, indent=2, ensure_ascii=False)
    return jsonify(ok=True)


@app.post("/api/render")
def render():
    payload = request.get_json(force=True)
    jid = uuid.uuid4().hex[:8]
    with JOBS_LOCK:
        JOBS[jid] = {"id": jid, "status": "queued", "progress": 0, "log": [], "output": None}
    threading.Thread(target=run_job, args=(jid, payload), daemon=True).start()
    return jsonify({"job": jid})


@app.get("/api/jobs/<jid>")
def job(jid):
    j = JOBS.get(jid)
    if not j:
        abort(404)
    return jsonify({**j, "log": j["log"][-40:]})


# ------------------------------------------------------------------ render
def save_png(data_url, path):
    if not data_url:
        return None
    b64 = data_url.split(",", 1)[1]
    with open(path, "wb") as fh:
        fh.write(base64.b64decode(b64))
    return path


def run_ff(args, job):
    cmd = [FFMPEG, "-hide_banner", "-loglevel", "error", "-y"] + args
    p = subprocess.run(cmd, capture_output=True, text=True)
    if p.returncode != 0:
        job["log"].append("ffmpeg error:\n" + (p.stderr or "")[-1500:])
        raise RuntimeError("ffmpeg gagal")


def enc_args(fps):
    return ["-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-pix_fmt", "yuv420p",
            "-r", str(fps), "-video_track_timescale", "15360",
            "-c:a", "aac", "-b:a", "192k", "-ar", "44100", "-ac", "2"]


AFMT = "aresample=44100,aformat=sample_fmts=fltp:channel_layouts=stereo"


def fit_filter(fit, W, H):
    if fit == "contain":
        return (f"[0:v]scale={W}:{H}:force_original_aspect_ratio=decrease,"
                f"pad={W}:{H}:(ow-iw)/2:(oh-ih)/2:black,setsar=1[base]")
    if fit == "blur":
        return (f"[0:v]split[a][b];[a]scale={W}:{H}:force_original_aspect_ratio=increase,"
                f"crop={W}:{H},boxblur=25:3,eq=brightness=-0.08[bg];"
                f"[b]scale={W}:{H}:force_original_aspect_ratio=decrease[fg];"
                f"[bg][fg]overlay=(W-w)/2:(H-h)/2,setsar=1[base]")
    return (f"[0:v]scale={W}:{H}:force_original_aspect_ratio=increase,"
            f"crop={W}:{H},setsar=1[base]")


def render_clip(job, work, idx, clip, meta, tpl, wm_png):
    W, H, fps = tpl["width"], tpl["height"], tpl["fps"]
    src = os.path.join(DIRS["clips"], meta["file"])
    start = max(0.0, float(clip.get("start") or 0))
    end = float(clip.get("end") or meta["duration"])
    end = min(end, meta["duration"])
    dur = max(0.1, end - start)
    speed = float(clip.get("speed") or 1.0)
    out_dur = dur / speed

    args = ["-ss", f"{start:.3f}", "-t", f"{dur:.3f}", "-i", src]
    overlays = []
    if wm_png:
        args += ["-i", wm_png]
        overlays.append(len(overlays) + 1)
    cap_png = save_png(clip.get("caption_png"), os.path.join(work, f"cap_{idx}.png"))
    if cap_png:
        args += ["-i", cap_png]
        overlays.append(len(overlays) + 1)
    n_in = 1 + len(overlays)

    fc = [fit_filter(tpl.get("fit", "crop"), W, H)]
    cur = "base"
    if speed != 1.0:
        fc.append(f"[{cur}]setpts=PTS/{speed}[sp]")
        cur = "sp"
    for k, inp in enumerate(overlays):
        fc.append(f"[{cur}][{inp}:v]overlay=0:0[ov{k}]")
        cur = f"ov{k}"
    fc.append(f"[{cur}]fps={fps},format=yuv420p[v]")

    vol = float(tpl.get("clip_volume", 1.0)) * float(clip.get("volume", 1.0))
    if meta.get("has_audio") and not clip.get("mute") and vol > 0:
        atempo = ""
        if speed != 1.0:
            s, parts = speed, []
            while s > 2.0:
                parts.append("atempo=2.0"); s /= 2.0
            while s < 0.5:
                parts.append("atempo=0.5"); s /= 0.5
            parts.append(f"atempo={s:.4f}")
            atempo = "," + ",".join(parts)
        fc.append(f"[0:a]{AFMT}{atempo},volume={vol:.3f},apad[a]")
    else:
        args += ["-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo"]
        fc.append(f"[{n_in}:a]{AFMT}[a]")

    out = os.path.join(work, f"seg_{idx:03d}_clip.mp4")
    run_ff(args + ["-filter_complex", ";".join(fc), "-map", "[v]", "-map", "[a]",
                   "-t", f"{out_dur:.3f}"] + enc_args(fps) + [out], job)
    return out, out_dur


def render_card(job, work, idx, card_png, tpl, sfx_file, sfx_vol, duration):
    W, H, fps = tpl["width"], tpl["height"], tpl["fps"]
    args = ["-loop", "1", "-framerate", str(fps), "-t", f"{duration:.3f}", "-i", card_png]
    offset = float(tpl.get("sfx", {}).get("offset", 0) or 0)
    sfx_path = os.path.join(DIRS["sounds"], sfx_file) if sfx_file else None
    if sfx_path and os.path.exists(sfx_path) and sfx_vol > 0:
        args += ["-i", sfx_path]
        delay = ""
        if offset > 0:
            ms = int(offset * 1000)
            delay = f",adelay={ms}|{ms}"
        af = f"[1:a]{AFMT},volume={sfx_vol:.3f}{delay},apad,atrim=0:{duration:.3f}[a]"
    else:
        args += ["-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo"]
        af = f"[1:a]{AFMT},atrim=0:{duration:.3f}[a]"
    fc = f"[0:v]scale={W}:{H},setsar=1,fps={fps},format=yuv420p[v];{af}"
    out = os.path.join(work, f"seg_{idx:03d}_card.mp4")
    run_ff(args + ["-filter_complex", fc, "-map", "[v]", "-map", "[a]",
                   "-t", f"{duration:.3f}"] + enc_args(fps) + [out], job)
    return out


def run_job(jid, payload):
    job = JOBS[jid]
    job["status"] = "running"
    work = os.path.join(DIRS["work"], jid)
    os.makedirs(work, exist_ok=True)
    try:
        tpl = payload["template"]
        card_cfg = tpl.get("card", {})
        sfx_cfg = tpl.get("sfx", {})
        clips = payload["clips"]
        if not clips:
            raise RuntimeError("Belum ada klip.")
        card_png = save_png(payload.get("card_png"), os.path.join(work, "card.png"))
        wm_png = save_png(payload.get("watermark_png"), os.path.join(work, "wm.png")) \
            if tpl.get("watermark", {}).get("enabled") else None

        # urutan segmen
        plan = []
        card_on = card_cfg.get("enabled", True) and card_png
        default_dur = float(card_cfg.get("duration", 1.0))

        def card_item(c=None):
            sfx = sfx_cfg.get("file", "")
            vol = float(sfx_cfg.get("volume", 1.0))
            dur = default_dur
            if c:
                ov = c.get("sfx", "default")
                if ov == "none":
                    sfx = ""
                elif ov and ov != "default":
                    sfx = ov
                if c.get("gap"):
                    dur = float(c["gap"])
            return ("card", sfx, vol, max(0.1, dur))

        if card_on and card_cfg.get("at_start"):
            plan.append(card_item())
        for i, c in enumerate(clips):
            plan.append(("clip", c))
            last = i == len(clips) - 1
            if card_on and c.get("card_after", True) and (not last or card_cfg.get("at_end")):
                plan.append(card_item(c))

        total = len(plan) + 2
        segs, timeline = [], 0.0
        for idx, item in enumerate(plan):
            if item[0] == "clip":
                c = item[1]
                mp = inside(DIRS["clips"], c["id"] + ".json")
                with open(mp, encoding="utf-8") as fh:
                    meta = json.load(fh)
                job["log"].append(f"[{idx + 1}/{len(plan)}] klip: {meta.get('name')}")
                seg, d = render_clip(job, work, idx, c, meta, tpl, wm_png)
            else:
                _, sfx, vol, d = item
                job["log"].append(f"[{idx + 1}/{len(plan)}] jeda {d:.2f}s, suara: {sfx or '(hening)'}")
                seg = render_card(job, work, idx, card_png, tpl, sfx, vol, d)
            segs.append(seg)
            timeline += d
            job["progress"] = int((idx + 1) / total * 100)

        lst = os.path.join(work, "list.txt")
        with open(lst, "w", encoding="utf-8") as fh:
            for s in segs:
                fh.write("file '" + s.replace("\\", "/").replace("'", "'\\''") + "'\n")
        joined = os.path.join(work, "joined.mp4")
        job["log"].append("menggabungkan segmen…")
        run_ff(["-f", "concat", "-safe", "0", "-i", lst, "-c:v", "copy",
                "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", joined], job)
        job["progress"] = int((total - 1) / total * 100)

        name = safe_name(payload.get("output_name") or "football_core")
        if not name.endswith(".mp4"):
            name = os.path.splitext(name)[0] + ".mp4"
        final = unique_path(DIRS["output"], name)

        music = tpl.get("music", {})
        mfile = music.get("file")
        mpath = os.path.join(DIRS["music"], mfile) if mfile else None
        if mpath and os.path.exists(mpath) and float(music.get("volume", 0)) > 0:
            job["log"].append(f"menambahkan musik latar: {mfile}")
            fo = float(music.get("fade_out", 1.5))
            st = max(0.0, timeline - fo)
            fc = (f"[1:a]{AFMT},volume={float(music['volume']):.3f},atrim=0:{timeline:.3f},"
                  f"afade=t=out:st={st:.3f}:d={fo:.3f}[m];"
                  f"[0:a][m]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.95[a]")
            run_ff(["-i", joined, "-stream_loop", "-1", "-i", mpath, "-filter_complex", fc,
                    "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                    "-movflags", "+faststart", "-t", f"{timeline:.3f}", final], job)
        else:
            shutil.move(joined, final)

        job["output"] = os.path.basename(final)
        job["progress"] = 100
        job["status"] = "done"
        job["log"].append(f"SELESAI → data/output/{job['output']}  ({timeline:.1f} detik)")
    except Exception as e:  # noqa
        job["status"] = "error"
        job["log"].append(f"GAGAL: {e}")
    finally:
        shutil.rmtree(work, ignore_errors=True)


if __name__ == "__main__":
    if not shutil.which(FFMPEG) and not os.path.exists(FFMPEG):
        print("!! ffmpeg tidak ditemukan. Install dulu (lihat README.md).")
    ensure_defaults()
    url = f"http://127.0.0.1:{PORT}"
    print(f"Football Core Studio jalan di {url}")
    if os.environ.get("NO_BROWSER") != "1":
        threading.Timer(1.0, lambda: webbrowser.open(url)).start()
    app.run(host="127.0.0.1", port=PORT, debug=False, threaded=True)
