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
FPS = 30
SR = 48000

DEFAULT_SETTINGS = {
    "caption": "football core.",
    "font_size": 40,            # px pada sisi pendek 1080
    "text_y": 50,               # posisi vertikal teks dalam persen tinggi
    "text_on_clips": True,      # teks tetap tampil di atas klip (seperti referensi)
    "gap_duration": 0.5,        # detik
    "gap_at_start": False,
    "gap_at_end": False,
    "fit_9x16": "fit",          # fit | fill | blur
    "fit_16x9": "blur",
    "clip_audio": True,
    "clip_volume": 1.0,
    "backsound_volume": 1.0,
    "music_volume": 0.6,
    "glitch_intensity": 1.0,    # 0..2 (khusus export 9:16)
    "glitch_edge": 0.2,         # detik glitch di ujung klip sebelum/sesudah jeda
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
        return (f"{inp}scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},"
                f"setsar=1{out}")
    if mode == "blur":
        return (f"{inp}split=2[bgs][fgs];"
                f"[bgs]scale={W // 4}:{H // 4}:force_original_aspect_ratio=increase,"
                f"crop={W // 4}:{H // 4},gblur=sigma=12,eq=brightness=-0.08,"
                f"scale={W}:{H},setsar=1[bgb];"
                f"[fgs]scale={W}:{H}:force_original_aspect_ratio=decrease,setsar=1[fgb];"
                f"[bgb][fgb]overlay=(W-w)/2:(H-h)/2{out}")
    # fit = letterbox hitam (seperti video referensi)
    return (f"{inp}scale={W}:{H}:force_original_aspect_ratio=decrease,"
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
    S = (f"gt(mod(floor(Y/{band})*7+N*3,11),6)*"
         f"(mod(floor(Y/{band})*13+N*5,9)-4)*{disp // 4 + 1}")
    noise = int(min(60, 22 * s))
    return [
        "format=gbrp",
        f"rgbashift=rh=-{a}:bh={a}:gv={a // 3}:enable='({E})*lt(mod(n,4),2)'",
        f"rgbashift=rh={b}:bh=-{b}:gh=-{a // 2}:enable='({E})*eq(mod(n,4),2)'",
        f"geq=r='r(X+{S},Y)':g='g(X+{S},Y)':b='b(X+{S},Y)':enable='({E})*not(eq(mod(n,4),3))'",
        f"noise=alls={noise}:allf=t:enable='{E}'",
        f"eq=contrast=1.35:saturation=1.6:enable='({E})*eq(mod(n,5),1)'",
        "format=yuv420p",
    ]


def _venc():
    return ["-an", "-c:v", "libx264", "-preset", "veryfast", "-crf", "18",
            "-pix_fmt", "yuv420p", "-r", str(FPS), "-video_track_timescale", "15360",
            "-movflags", "+faststart"]


# ------------------------------------------------------------------ segments

def render_clip(src, t_in, nframes, fmt, settings, textfile_rel, out_video, out_wav,
                has_audio, glitch_head, glitch_tail):
    W, H = FORMATS[fmt]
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

    chain = [_fit_chain(settings[f"fit_{fmt}"], W, H, "[0:v]", "[fit]")]
    post = [f"fps={FPS}", "format=yuv420p"]
    if E:
        post += _glitch_filters(E, W, H, inten)
    if settings["text_on_clips"]:
        post += _text_filters(settings, W, H, textfile_rel, E, inten)
    chain.append("[fit]" + ",".join(post) + "[v]")
    fc = ";".join(chain)

    _run(["-ss", f"{t_in:.3f}", "-i", src, "-filter_complex", fc, "-map", "[v]",
          "-frames:v", str(nframes)] + _venc() + [out_video])

    samples = int(round(dur * SR))
    vol = float(settings["clip_volume"]) if settings["clip_audio"] else 0.0
    if has_audio and vol > 0:
        _run(["-ss", f"{t_in:.3f}", "-t", f"{dur + 0.5:.3f}", "-i", src, "-vn",
              "-af", f"aresample={SR},volume={vol:.3f},apad,atrim=end_sample={samples}",
              "-ac", "2", "-ar", str(SR), "-c:a", "pcm_s16le", out_wav])
    else:
        _silence_wav(samples, out_wav)


def render_gap(nframes, fmt, settings, textfile_rel, out_video, out_wav, glitch):
    W, H = FORMATS[fmt]
    inten = float(settings["glitch_intensity"])
    filters = ["format=yuv420p"]
    E = "1" if glitch and inten > 0 else None
    if E:
        # sedikit "frame kosong" di tengah supaya glitch terasa berdenyut
        E = "not(between(mod(n,9),5,6))"
    texts = _text_filters(settings, W, H, textfile_rel, E, inten)
    if E:
        filters += texts + _glitch_filters(E, W, H, inten)
    else:
        filters += texts
    _run(["-f", "lavfi", "-i", f"color=c=black:s={W}x{H}:r={FPS}",
          "-vf", ",".join(filters), "-frames:v", str(nframes)] + _venc() + [out_video])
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
    glitch = fmt == "9x16" and float(settings["glitch_intensity"]) > 0

    textfile = os.path.join(work_dir, "caption.txt")
    with open(textfile, "w", encoding="utf-8") as f:
        f.write(settings["caption"])
    textfile_rel = os.path.relpath(textfile, APP_DIR).replace("\\", "/")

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
                render_gap(gap_frames, fmt, settings, textfile_rel, gv, ga, glitch)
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
                        glitch and next_gap)
            vlist.append(v)
            alist.append(a)
            frame_cursor += nframes
    total = frame_cursor / FPS

    progress((len(seq)) / total_steps, "Menggabungkan video")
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

    progress((len(seq) + 1) / total_steps, "Mixing audio & finishing")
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
    args += ["-map", "0:v", "-map", amap, "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
             "-t", f"{total:.3f}", "-movflags", "+faststart", out_path]
    _run(args)
    progress(1.0, "Selesai")
    return {"duration": total, "segments": len(seq)}
