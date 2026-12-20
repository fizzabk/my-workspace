"""Mesin render Football Core Editor (berbasis ffmpeg).

Alur export:
  1. Setiap klip dirender jadi segmen video (ukuran, fps, teks, glitch) + WAV audio.
  2. Setiap jeda dirender jadi segmen layar hitam + teks (+ glitch untuk 9:16).
  3. Semua segmen video digabung (concat, tanpa encode ulang).
  4. Audio digabung secara presisi per sampel, lalu backsound jeda (dan musik latar
     bila ada) dicampur di posisi setiap jeda, lalu di-mux dengan video.
"""

import os
import re
import shutil
import subprocess
import json

APP_DIR = os.path.dirname(os.path.abspath(__file__))
FONT_REL = "assets/Montserrat-Medium.ttf"

FORMATS = {
    "9x16": (1080, 1920),
    "16x9": (1920, 1080),
}
# Resolusi export: 1440 membuat YouTube memakai codec/bitrate lebih tinggi (VP9) -> lebih tajam
RESOLUTIONS = {"1080": 1.0, "1440": 4 / 3, "2160": 2.0}
# kualitas encode x264
QUALITY = {
    "terbaik": ("slow", "14"),
    "tinggi": ("medium", "17"),
    "cepat": ("veryfast", "20"),
}


def dims(fmt, settings):
    W, H = FORMATS[fmt]
    k = RESOLUTIONS.get(str(settings.get("resolution", "1080")), 1.0)
    return int(round(W * k / 2)) * 2, int(round(H * k / 2)) * 2
FPS = 60
GSTEP = 2   # glitch berganti tiap 2 frame (ritme sama seperti 30 fps)
SR = 48000

DEFAULT_SETTINGS = {
    "caption": "football core.",
    "font_size": 40,            # px pada sisi pendek 1080
    "text_y": 50,               # posisi vertikal teks dalam persen tinggi
    "text_on_clips": True,      # 16:9: teks tetap tampil di atas klip
    "text_on_clips_9x16": False,  # 9:16: teks "football core." hanya saat jeda
    "gap_duration": 0.5,        # detik
    "gap_at_start": False,
    "gap_at_end": False,
    "fit_9x16": "fit",          # fit | fill | blur
    "fit_16x9": "blur",
    "clip_audio": True,
    "clip_volume": 1.0,
    "backsound_volume": 1.0,
    "music_volume": 0.6,
    "gap_style_9x16": "plain",      # plain | glitch | colorbar
    "gap_style_16x9": "colorbar",   # plain | glitch | colorbar
    "glitch_center_text": "Quicklaugh27",  # teks tengah layar glitch bar warna
    "glitch_center_size": 140,      # px pada tinggi 1080
    "glitch_show_caption": False,   # tampilkan "football core." di layar bar warna
    "glitch_intensity": 1.0,    # 0..2
    "glitch_edge": 0.2,         # detik glitch di ujung klip sebelum/sesudah jeda
    "watermark_text": "Quicklaugh27",
    "watermark_pos": "tr",      # tl | tr | bl | br | bc
    "watermark_size": 30,       # px pada sisi pendek 1080
    "watermark_opacity": 0.7,
    "quality": "terbaik",       # terbaik | tinggi | cepat
    "resolution": "1080",       # 1080 | 1440 | 2160
    "motion_smooth": False,     # interpolasi gerak 30->60 fps (lambat)
}


class RenderError(Exception):
    pass


def find_ffmpeg():
    exe = shutil.which("ffmpeg")
    if exe:
        return exe
    try:
        import imageio_ffmpeg  # type: ignore
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        return None


def find_ffprobe():
    return shutil.which("ffprobe")


FFMPEG = find_ffmpeg()
FFPROBE = find_ffprobe()


def _run(args, cwd=APP_DIR):
    if not FFMPEG:
        raise RenderError("ffmpeg tidak ditemukan. Install ffmpeg dulu (lihat README).")
    cmd = [FFMPEG, "-hide_banner", "-y", "-loglevel", "error"] + args
    p = subprocess.run(cmd, cwd=cwd, stdout=subprocess.PIPE, stderr=subprocess.PIPE,
                       text=True, encoding="utf-8", errors="replace")
    if p.returncode != 0:
        raise RenderError("ffmpeg gagal:\n" + (p.stderr or "")[-2500:])
    return p


# ------------------------------------------------------------------ probe

def probe(path):
    """Kembalikan dict {duration, width, height, has_audio, fps}."""
    info = {"duration": 0.0, "width": 0, "height": 0, "has_audio": False, "fps": 30.0}
    if FFPROBE:
        p = subprocess.run([FFPROBE, "-v", "error", "-show_format", "-show_streams",
                            "-of", "json", path], stdout=subprocess.PIPE,
                           stderr=subprocess.PIPE, text=True, encoding="utf-8", errors="replace")
        if p.returncode == 0:
            d = json.loads(p.stdout or "{}")
            try:
                info["duration"] = float(d.get("format", {}).get("duration", 0) or 0)
            except ValueError:
                pass
            for s in d.get("streams", []):
                if s.get("codec_type") == "video" and not info["width"]:
                    w, h = int(s.get("width", 0)), int(s.get("height", 0))
                    rot = 0
                    try:
                        rot = int(s.get("tags", {}).get("rotate", 0))
                    except ValueError:
                        pass
                    for sd in s.get("side_data_list", []) or []:
                        if "rotation" in sd:
                            try:
                                rot = int(sd["rotation"])
                            except (ValueError, TypeError):
                                pass
                    if abs(rot) % 180 == 90:
                        w, h = h, w
                    info["width"], info["height"] = w, h
                    try:
                        a, b = s.get("avg_frame_rate", "30/1").split("/")
                        if float(b):
                            info["fps"] = float(a) / float(b)
                    except Exception:
                        pass
                elif s.get("codec_type") == "audio":
                    info["has_audio"] = True
            return info
    # Cadangan: baca keluaran "ffmpeg -i"
    p = subprocess.run([FFMPEG, "-hide_banner", "-i", path], stdout=subprocess.PIPE,
                       stderr=subprocess.PIPE, text=True, encoding="utf-8", errors="replace")
    err = p.stderr
    m = re.search(r"Duration: (\d+):(\d+):([\d.]+)", err)
    if m:
        info["duration"] = int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3))
    m = re.search(r"Video:.*?, (\d{2,5})x(\d{2,5})", err)
    if m:
        info["width"], info["height"] = int(m.group(1)), int(m.group(2))
    m = re.search(r"([\d.]+) fps", err)
    if m:
        info["fps"] = float(m.group(1))
    info["has_audio"] = "Audio:" in err
    return info


def make_thumb(src, out, t=0.5):
    _run(["-ss", f"{t:.3f}", "-i", src, "-frames:v", "1", "-vf", "scale=240:-2", "-q:v", "4", out])


# ------------------------------------------------------------------ filter helpers

def _fit_chain(mode, W, H, inp="[0:v]", out="[base]"):
    if mode == "fill":
        return (f"{inp}scale={W}:{H}:force_original_aspect_ratio=increase:flags=lanczos,crop={W}:{H},"
                f"setsar=1{out}")
    if mode == "blur":
        return (f"{inp}split=2[bgs][fgs];"
                f"[bgs]scale={W // 4}:{H // 4}:force_original_aspect_ratio=increase,"
                f"crop={W // 4}:{H // 4},gblur=sigma=12,eq=brightness=-0.08,"
                f"scale={W}:{H},setsar=1[bgb];"
                f"[fgs]scale={W}:{H}:force_original_aspect_ratio=decrease:flags=lanczos,setsar=1[fgb];"
                f"[bgb][fgb]overlay=(W-w)/2:(H-h)/2{out}")
    # fit = letterbox hitam (seperti video referensi)
    return (f"{inp}scale={W}:{H}:force_original_aspect_ratio=decrease:flags=lanczos,"
            f"pad={W}:{H}:(ow-iw)/2:(oh-ih)/2:black,setsar=1{out}")


def _font_px(settings, W, H):
    return max(8, int(round(float(settings["font_size"]) * min(W, H) / 1080.0)))


def _text_filters(settings, W, H, textfile_rel, glitch_expr=None, intensity=1.0):
    """drawtext keterangan. glitch_expr = ekspresi enable saat teks diberi efek glitch."""
    fs = _font_px(settings, W, H)
    y = f"(h*{float(settings['text_y']) / 100.0:.4f})-th/2"
    base = (f"drawtext=fontfile='{FONT_REL}':textfile='{textfile_rel}':fontsize={fs}:"
            f"fontcolor=white")
    shadow = ":shadowcolor=black@0.45:shadowx=1:shadowy=1"
    if not glitch_expr:
        return [f"{base}{shadow}:x=(w-tw)/2:y='{y}'"]
    k = max(2, int(round(fs * 0.35 * intensity)))
    j = k // 3 + 1
    # salinan merah & cyan bergeser acak + teks utama bergetar
    return [
        f"{base}:fontcolor=0xff2a4a@0.85:x='(w-tw)/2+rand(-{k},{k})-{k // 2}':"
        f"y='{y}+rand(-{j},{j})':enable='{glitch_expr}'",
        f"{base}:fontcolor=0x22f0ff@0.85:x='(w-tw)/2+rand(-{k},{k})+{k // 2}':"
        f"y='{y}+rand(-{j},{j})':enable='{glitch_expr}'",
        f"{base}{shadow}:x='(w-tw)/2+if({glitch_expr},rand(-{k // 2 + 1},{k // 2 + 1}),0)':y='{y}'",
    ]


def _watermark_filters(settings, W, H, wm_rel, vertical):
    if not wm_rel or not str(settings.get("watermark_text", "")).strip():
        return []
    fs = max(8, int(round(float(settings["watermark_size"]) * min(W, H) / 1080.0)))
    op = max(0.05, min(1.0, float(settings["watermark_opacity"])))
    mx = int(min(W, H) * 0.04)
    # 9:16: zona aman YouTube Shorts / Reels (atas & bawah tertutup UI aplikasi)
    top = int(H * 0.09) if vertical else int(min(W, H) * 0.04)
    bot = int(H * 0.22) if vertical else int(min(W, H) * 0.04)
    pos = settings.get("watermark_pos", "tr")
    x = {"tl": f"{mx}", "bl": f"{mx}", "tr": f"w-tw-{mx}", "br": f"w-tw-{mx}",
         "bc": "(w-tw)/2"}.get(pos, f"w-tw-{mx}")
    y = f"{top}" if pos in ("tl", "tr") else f"h-th-{bot}"
    return [f"drawtext=fontfile='{FONT_REL}':textfile='{wm_rel}':fontsize={fs}:"
            f"fontcolor=white@{op:.2f}:shadowcolor=black@{op * 0.6:.2f}:shadowx=2:shadowy=2:"
            f"x='{x}':y='{y}'"]


def _glitch_filters(E, W, H, intensity=1.0):
    """Rantai filter glitch (diaktifkan oleh ekspresi enable E, berbasis nomor frame n)."""
    if intensity <= 0:
        return []
    s = intensity
    a = int(round(W * 0.018 * s)) or 1
    b = int(round(W * 0.032 * s)) or 1
    band = max(24, H // 22)
    disp = int(round(W * 0.06 * s)) or 1
    # pergeseran pita horizontal pseudo-acak per frame (N = nomor frame di geq)
    S = (f"gt(mod(floor(Y/{band})*7+floor(N/{GSTEP})*3,11),6)*"
         f"(mod(floor(Y/{band})*13+floor(N/{GSTEP})*5,9)-4)*{disp // 4 + 1}")
    noise = int(min(60, 22 * s))
    return [
        "format=gbrp",
        f"rgbashift=rh=-{a}:bh={a}:gv={a // 3}:enable='({E})*lt(mod(floor(n/{GSTEP}),4),2)'",
        f"rgbashift=rh={b}:bh=-{b}:gh=-{a // 2}:enable='({E})*eq(mod(floor(n/{GSTEP}),4),2)'",
        f"geq=r='r(X+{S},Y)':g='g(X+{S},Y)':b='b(X+{S},Y)':enable='({E})*not(eq(mod(floor(n/{GSTEP}),4),3))'",
        f"noise=alls={noise}:allf=t:enable='{E}'",
        f"eq=contrast=1.35:saturation=1.6:enable='({E})*eq(mod(floor(n/{GSTEP}),5),1)'",
        "format=yuv420p",
    ]


def _hash(a):
    return f"mod(abs(sin({a})*43758.5453),1)"


def _colorbar_geq(w, h, inten):
    """Layar glitch 'bar warna TV' (seperti sinyal rusak) dihitung per piksel."""
    f = "floor(N/3)"
    band = f"floor(Y/{h / 14:.3f})"
    h1 = _hash(f"{band}*12.9898+{f}*78.233")
    shift = (f"(if(gt(ld(1),0.68),(ld(1)-0.68)*{w * 1.6 * inten:.2f},0)"
             f"+(ld(1)-0.5)*{w * 0.03:.2f}+{_hash(f + '*3.71')}*{w * 0.06:.2f})")
    yb = f"{h:.0f}*(0.33+0.12*sin({f}*1.3))"
    bh = f"{h * 0.17:.1f}"
    blk = _hash(f"floor(X/{w / 18:.3f})*7.13+floor(Y/{h / 36:.3f})*3.7+{f}*1.91")
    d = max(2, int(w * 0.012 * inten))

    def chan(off, mask, blockv):
        i = f"floor(mod(X+{shift}+{off}+{4 * w},{w})*7/{w})"
        expr = (f"st(1,{h1});st(3,{i});st(2,between(Y,{yb},{yb}+{bh}));"
                f"st(4,({mask})*235+12);"
                f"st(4,if(ld(2),ld(4)*0.1+8,ld(4)));"
                f"st(4,if(gt({blk},{0.975 - 0.02 * inten:.3f}),if(ld(2),{blockv},250),ld(4)));"
                f"st(4,if(lt(mod(X+Y,9),1.6)*gt(ld(1),0.62),ld(4)*0.55+100,ld(4)));"
                f"if(lt(mod(Y,3),1),ld(4)*0.78,ld(4))")
        return expr

    r = chan(d, "lt(ld(3),2)+between(ld(3),4,5)", 60)
    g = chan(0, "lt(ld(3),4)", 240)
    b = chan(-d, "eq(mod(ld(3),2),0)", 255)
    return f"geq=r='{r}':g='{g}':b='{b}'"


def render_colorbar_gap(nframes, settings, W, H, textfile_rel, centerfile_rel, wm_rel,
                        vertical, out_video):
    inten = max(0.3, float(settings["glitch_intensity"]))
    w, h = (W // 6) * 2, (H // 6) * 2   # dihitung di 1/3 resolusi lalu diperbesar (lebih cepat & kasar)
    filters = ["format=gbrp", _colorbar_geq(w, h, inten),
               f"noise=alls={int(min(60, 25 * inten))}:allf=t",
               f"scale={W}:{H}:flags=neighbor", "format=yuv420p"]
    if str(settings.get("glitch_center_text", "")).strip():
        fs = max(10, int(round(float(settings["glitch_center_size"]) * min(W, H) / 1080.0)))
        k = max(3, int(fs * 0.06 * inten))
        base = f"drawtext=fontfile='{FONT_REL}':textfile='{centerfile_rel}':fontsize={fs}"
        cy = "(h-th)/2"
        filters += [
            f"{base}:fontcolor=0xff1744:x='(w-tw)/2-{k}+rand(-{k},{k})':y='{cy}+rand(-{k // 2},{k // 2})'",
            f"{base}:fontcolor=0x00e5ff:x='(w-tw)/2+{k}+rand(-{k},{k})':y='{cy}+rand(-{k // 2},{k // 2})'",
            f"{base}:fontcolor=white:borderw={max(2, fs // 18)}:bordercolor=black@0.85:"
            f"x='(w-tw)/2+rand(-{k // 2 + 1},{k // 2 + 1})':y='{cy}'",
        ]
    if settings.get("glitch_show_caption"):
        filters += _text_filters(dict(settings, text_y=62), W, H, textfile_rel)
    filters += _watermark_filters(settings, W, H, wm_rel, vertical)
    _run(["-f", "lavfi", "-i", f"color=c=black:s={w}x{h}:r={FPS}",
          "-vf", ",".join(filters), "-frames:v", str(nframes)] + _venc(settings) + [out_video])


def _venc(settings):
    preset, crf = QUALITY.get(settings.get("quality"), QUALITY["terbaik"])
    return ["-an", "-c:v", "libx264", "-preset", preset, "-crf", crf,
            "-profile:v", "high", "-pix_fmt", "yuv420p", "-g", str(FPS // 2), "-bf", "2",
            "-x264-params", "open-gop=0",
            "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
            "-r", str(FPS), "-video_track_timescale", "15360",
            "-movflags", "+faststart"]


# ------------------------------------------------------------------ segments

def render_clip(src, t_in, nframes, fmt, settings, textfile_rel, out_video, out_wav,
                has_audio, glitch_head, glitch_tail, wm_rel=None, src_fps=30.0):
    W, H = dims(fmt, settings)
    dur = nframes / FPS
    gf = int(round(float(settings["glitch_edge"]) * FPS))
    gf = min(gf, nframes // 2)
    parts = []
    if glitch_head and gf > 0:
        parts.append(f"lt(n,{gf})")
    if glitch_tail and gf > 0:
        parts.append(f"gte(n,{nframes - gf})")
    E = "+".join(parts) if parts else None
    inten = float(settings["glitch_intensity"])

    inp = "[0:v]"
    chain = []
    if settings.get("motion_smooth") and src_fps and src_fps < FPS - 5:
        # interpolasi gerak agar sumber 24/30 fps terlihat halus di 60 fps
        chain.append(f"[0:v]minterpolate=fps={FPS}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:"
                     f"vsbmc=1[mi]")
        inp = "[mi]"
    chain.append(_fit_chain(settings[f"fit_{fmt}"], W, H, inp, "[fit]"))
    post = [f"fps={FPS}", "tpad=stop_mode=clone:stop_duration=2", "format=yuv420p"]
    if E:
        post += _glitch_filters(E, W, H, inten)
    if settings["text_on_clips_9x16" if fmt == "9x16" else "text_on_clips"]:
        post += _text_filters(settings, W, H, textfile_rel, E, inten)
    post += _watermark_filters(settings, W, H, wm_rel, fmt == "9x16")
    chain.append("[fit]" + ",".join(post) + "[v]")
    fc = ";".join(chain)

    _run(["-ss", f"{t_in:.3f}", "-i", src, "-filter_complex", fc, "-map", "[v]",
          "-frames:v", str(nframes)] + _venc(settings) + [out_video])

    _clip_audio(src, t_in, dur, has_audio, settings, out_wav)


def _clip_audio(src, t_in, dur, has_audio, settings, out_wav):
    samples = int(round(dur * SR))
    vol = float(settings["clip_volume"]) if settings["clip_audio"] else 0.0
    if has_audio and vol > 0:
        _run(["-ss", f"{t_in:.3f}", "-t", f"{dur + 0.5:.3f}", "-i", src, "-vn",
              "-af", f"aresample={SR},volume={vol:.3f},apad,atrim=end_sample={samples}",
              "-ac", "2", "-ar", str(SR), "-c:a", "pcm_s16le", out_wav])
    else:
        _silence_wav(samples, out_wav)


def render_gap(nframes, fmt, settings, textfile_rel, out_video, out_wav, glitch, wm_rel=None,
               style="plain", centerfile_rel=None):
    W, H = dims(fmt, settings)
    if style == "colorbar":
        render_colorbar_gap(nframes, settings, W, H, textfile_rel, centerfile_rel, wm_rel,
                            fmt == "9x16", out_video)
        _silence_wav(int(round(nframes / FPS * SR)), out_wav)
        return
    inten = float(settings["glitch_intensity"])
    filters = ["format=yuv420p"]
    E = "1" if glitch and inten > 0 else None
    if E:
        # sedikit "frame kosong" di tengah supaya glitch terasa berdenyut
        E = f"not(between(mod(floor(n/{GSTEP}),9),5,6))"
    texts = _text_filters(settings, W, H, textfile_rel, E, inten)
    if E:
        filters += texts + _glitch_filters(E, W, H, inten)
    else:
        filters += texts
    filters += _watermark_filters(settings, W, H, wm_rel, fmt == "9x16")
    _run(["-f", "lavfi", "-i", f"color=c=black:s={W}x{H}:r={FPS}",
          "-vf", ",".join(filters), "-frames:v", str(nframes)] + _venc(settings) + [out_video])
    _silence_wav(int(round(nframes / FPS * SR)), out_wav)


def _silence_wav(samples, out_wav):
    _run(["-f", "lavfi", "-i", f"anullsrc=r={SR}:cl=stereo",
          "-af", f"atrim=end_sample={max(1, samples)}", "-c:a", "pcm_s16le", out_wav])


# ------------------------------------------------------------------ export

def export(project, fmt, work_dir, out_path, progress=lambda p, msg: None):
    """project = {clips:[{path, in, out, has_audio}], settings:{...},
                  backsound_path, music_path}"""
    settings = dict(DEFAULT_SETTINGS)
    settings.update(project.get("settings") or {})
    clips = [c for c in project.get("clips", []) if float(c["out"]) - float(c["in"]) > 0.05]
    if not clips:
        raise RenderError("Belum ada klip untuk di-export.")
    os.makedirs(work_dir, exist_ok=True)
    style = settings.get(f"gap_style_{fmt}", "plain")
    glitch = style != "plain" and float(settings["glitch_intensity"]) > 0
    if not glitch:
        style = "plain"

    textfile = os.path.join(work_dir, "caption.txt")
    with open(textfile, "w", encoding="utf-8") as f:
        f.write(settings["caption"])
    textfile_rel = os.path.relpath(textfile, APP_DIR).replace("\\", "/")
    wmfile = os.path.join(work_dir, "watermark.txt")
    with open(wmfile, "w", encoding="utf-8") as f:
        f.write(str(settings.get("watermark_text", "")))
    wm_rel = os.path.relpath(wmfile, APP_DIR).replace("\\", "/")
    cfile = os.path.join(work_dir, "center.txt")
    with open(cfile, "w", encoding="utf-8") as f:
        f.write(str(settings.get("glitch_center_text", "")))
    center_rel = os.path.relpath(cfile, APP_DIR).replace("\\", "/")

    gap_frames = max(1, int(round(float(settings["gap_duration"]) * FPS)))

    # Susun urutan: [jeda?] klip jeda klip ... [jeda?]
    seq = []
    if settings["gap_at_start"]:
        seq.append(("gap", None))
    for i, c in enumerate(clips):
        if i > 0:
            seq.append(("gap", None))
        seq.append(("clip", c))
    if settings["gap_at_end"]:
        seq.append(("gap", None))

    total_steps = len(seq) + 2
    vlist, alist, gap_starts = [], [], []
    frame_cursor = 0
    gap_cache = None
    for idx, (kind, c) in enumerate(seq):
        progress(idx / total_steps, f"Render {'jeda' if kind == 'gap' else 'klip'} "
                                    f"{idx + 1}/{len(seq)}")
        if kind == "gap":
            gap_starts.append(frame_cursor / FPS)
            if gap_cache is None:
                gv = os.path.join(work_dir, "gap.mp4")
                ga = os.path.join(work_dir, "gap.wav")
                render_gap(gap_frames, fmt, settings, textfile_rel, gv, ga, glitch, wm_rel,
                           style, center_rel)
                gap_cache = (gv, ga)
            vlist.append(gap_cache[0])
            alist.append(gap_cache[1])
            frame_cursor += gap_frames
        else:
            t_in, t_out = float(c["in"]), float(c["out"])
            nframes = max(1, int(round((t_out - t_in) * FPS)))
            prev_gap = idx > 0 and seq[idx - 1][0] == "gap"
            next_gap = idx + 1 < len(seq) and seq[idx + 1][0] == "gap"
            v = os.path.join(work_dir, f"seg{idx:03d}.mp4")
            a = os.path.join(work_dir, f"seg{idx:03d}.wav")
            render_clip(c["path"], t_in, nframes, fmt, settings, textfile_rel, v, a,
                        bool(c.get("has_audio", True)), glitch and prev_gap,
                        glitch and next_gap, wm_rel, float(c.get("fps") or 30))
            vlist.append(v)
            alist.append(a)
            frame_cursor += nframes
    total = frame_cursor / FPS
    _assemble(project, settings, work_dir, vlist, alist, gap_starts, total, out_path,
              progress, len(seq) / total_steps, (len(seq) + 1) / total_steps)
    return {"duration": total, "segments": len(seq)}


def _assemble(project, settings, work_dir, vlist, alist, gap_starts, total, out_path,
              progress, p1, p2):
    """Gabungkan segmen video, lalu campur audio klip + backsound jeda + musik."""
    progress(p1, "Menggabungkan video")
    vtxt = os.path.join(work_dir, "videos.txt")
    atxt = os.path.join(work_dir, "audios.txt")
    for path, items in ((vtxt, vlist), (atxt, alist)):
        with open(path, "w", encoding="utf-8") as f:
            for it in items:
                f.write("file '" + os.path.abspath(it).replace("\\", "/").replace("'", "'\\''") + "'\n")
    video_cat = os.path.join(work_dir, "video_cat.mp4")
    audio_cat = os.path.join(work_dir, "audio_cat.wav")
    _run(["-f", "concat", "-safe", "0", "-i", vtxt, "-c", "copy", video_cat])
    _run(["-f", "concat", "-safe", "0", "-i", atxt, "-c", "copy", audio_cat])

    progress(p2, "Mixing audio & finishing")
    args = ["-i", video_cat, "-i", audio_cat]
    fc = []
    mix = ["[1:a]"]
    n_in = 2
    bs = project.get("backsound_path")
    bvol = float(settings["backsound_volume"])
    if bs and os.path.exists(bs) and gap_starts and bvol > 0:
        args += ["-i", bs]
        k = len(gap_starts)
        fc.append(f"[{n_in}:a]aresample={SR},aformat=channel_layouts=stereo,"
                  f"volume={bvol:.3f},asplit={k}" + "".join(f"[bs{i}]" for i in range(k)))
        for i, t in enumerate(gap_starts):
            ms = int(round(t * 1000))
            fc.append(f"[bs{i}]adelay={ms}|{ms}[bd{i}]")
            mix.append(f"[bd{i}]")
        n_in += 1
    mu = project.get("music_path")
    mvol = float(settings["music_volume"])
    if mu and os.path.exists(mu) and mvol > 0:
        args += ["-stream_loop", "-1", "-i", mu]
        fc.append(f"[{n_in}:a]aresample={SR},aformat=channel_layouts=stereo,"
                  f"volume={mvol:.3f},atrim=0:{total:.3f}[mus]")
        mix.append("[mus]")
        n_in += 1
    if len(mix) > 1:
        fc.append("".join(mix) + f"amix=inputs={len(mix)}:duration=first:normalize=0,"
                  f"alimiter=limit=0.97[aout]")
        amap = "[aout]"
        args += ["-filter_complex", ";".join(fc)]
    else:
        amap = "1:a"
    args += ["-map", "0:v", "-map", amap, "-c:v", "copy", "-c:a", "aac", "-b:a", "320k", "-ar", str(SR),
             "-t", f"{total:.3f}", "-movflags", "+faststart", out_path]
    _run(args)
    progress(1.0, "Selesai")


# ------------------------------------------------------------------ template Ranking

RANKING_DEFAULTS = {
    "template": "jeda",                     # jeda | ranking
    "rk_title1": "RANKING",
    "rk_title2": "FOOTBALL CORE",
    "rk_color1": "#ffffff",
    "rk_color2": "#ff2b3d",
    "rk_title_font": "barlow",              # barlow | anton | bebas
    "rk_title_size": 94,
    "rk_title_y": 14,                       # % tinggi
    "rk_subtitle": "The last one is the craziest (fr)",
    "rk_center": "football core.",
    "rk_label_color": "#ff2b3d",
    "rk_countdown": True,                   # klip pertama = nomor terbesar
    "rk_accumulate": False,                 # label klip sebelumnya tetap tampil
    "rk_gap_duration": 0.6,
    "rk_gap_at_end": True,
    "rk_fit": "fill",
}
DEFAULT_SETTINGS.update(RANKING_DEFAULTS)


def _overlay_seg(base_args, base_chain, overlay_png, nframes, settings, W, H, wm_rel, out_video):
    """Render segmen: dasar (klip/hitam) + overlay PNG teks (dibuat oleh editor) + watermark."""
    post = ["format=yuv420p"] + _watermark_filters(settings, W, H, wm_rel, True)
    fc = (f"{base_chain}[b];[1:v]format=rgba,scale={W}:{H}[o];"
          f"[b][o]overlay=0:0:format=auto,{','.join(post)}[v]")
    _run(base_args + ["-loop", "1", "-framerate", str(FPS), "-i", overlay_png,
                      "-filter_complex", fc, "-map", "[v]", "-frames:v", str(nframes)]
         + _venc(settings) + [out_video])


def export_ranking(project, work_dir, out_path, overlay_dir, progress=lambda p, m: None):
    """Template 'Ranking Top N' untuk Shorts 9:16.
    overlay_dir berisi clip_{i}.png (teks saat klip i) dan gap_{i}.png (teks saat jeda sesudahnya),
    digambar oleh editor di browser supaya hasil export sama persis dengan pratinjau."""
    settings = dict(DEFAULT_SETTINGS)
    settings.update(project.get("settings") or {})
    clips = [c for c in project.get("clips", []) if float(c["out"]) - float(c["in"]) > 0.05]
    if not clips:
        raise RenderError("Belum ada klip untuk di-export.")
    os.makedirs(work_dir, exist_ok=True)
    W, H = dims("9x16", settings)
    wmfile = os.path.join(work_dir, "watermark.txt")
    with open(wmfile, "w", encoding="utf-8") as f:
        f.write(str(settings.get("watermark_text", "")))
    wm_rel = os.path.relpath(wmfile, APP_DIR).replace("\\", "/")
    gap_frames = max(1, int(round(float(settings["rk_gap_duration"]) * FPS)))

    seq = []
    for i, c in enumerate(clips):
        seq.append(("clip", i))
        if i < len(clips) - 1 or settings["rk_gap_at_end"]:
            seq.append(("gap", i))
    steps = len(seq) + 2
    vlist, alist, gap_starts = [], [], []
    cursor = 0
    for idx, (kind, i) in enumerate(seq):
        progress(idx / steps, f"Render {'jeda' if kind == 'gap' else 'klip'} {idx + 1}/{len(seq)}")
        png = os.path.join(overlay_dir, f"{kind}_{i}.png")
        if not os.path.exists(png):
            raise RenderError(f"Overlay teks {kind}_{i}.png tidak ditemukan. Coba export ulang.")
        v = os.path.join(work_dir, f"seg{idx:03d}.mp4")
        a = os.path.join(work_dir, f"seg{idx:03d}.wav")
        if kind == "clip":
            c = clips[i]
            t_in = float(c["in"])
            n = max(1, int(round((float(c["out"]) - t_in) * FPS)))
            inp = "[0:v]"
            pre = ""
            src_fps = float(c.get("fps") or 30)
            if settings.get("motion_smooth") and src_fps < FPS - 5:
                pre = (f"[0:v]minterpolate=fps={FPS}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:"
                       f"vsbmc=1[mi];")
                inp = "[mi]"
            chain = (pre + _fit_chain(settings["rk_fit"], W, H, inp, "[fit]") +
                     f";[fit]fps={FPS},tpad=stop_mode=clone:stop_duration=2,format=yuv420p")
            _overlay_seg(["-ss", f"{t_in:.3f}", "-i", c["path"]], chain, png, n, settings,
                         W, H, wm_rel, v)
            _clip_audio(c["path"], t_in, n / FPS, bool(c.get("has_audio", True)), settings, a)
        else:
            n = gap_frames
            gap_starts.append(cursor / FPS)
            _overlay_seg(["-f", "lavfi", "-i", f"color=c=black:s={W}x{H}:r={FPS}"], "[0:v]null",
                         png, n, settings, W, H, wm_rel, v)
            _silence_wav(int(round(n / FPS * SR)), a)
        vlist.append(v)
        alist.append(a)
        cursor += n
    total = cursor / FPS
    _assemble(project, settings, work_dir, vlist, alist, gap_starts, total, out_path,
              progress, len(seq) / steps, (len(seq) + 1) / steps)
    return {"duration": total, "segments": len(seq)}
