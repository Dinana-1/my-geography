"""Extract and trim the main-menu background music from the user's WeChat MP4s.

Tracks (both 48kHz mono AAC source -> 96kbps mono 48kHz MP3):
- normal : cc796789eadc125abc07f2783f51ceb1.mp4 (183.16s)
           digital silence 0-1.65s; first non-zero sample 1.69065s.
           trim 1.68s; fade in 0.8s / fade out 1.5s -> 181.47s.
- newyear: 8bcca512aba367f7473b58559dab08f7.mp4 (198.01s)
           digital silence 0-0.596s; first non-zero sample 0.596s;
           last non-zero sample 197.57856s; digital silence 197.58-197.99s.
           trim [0.58s, 197.58s]; fade in 0.8s / fade out 1.5s -> 197.00s.

Usage:
    python tools/build_main_menu_bgm.py            # build both
    python tools/build_main_menu_bgm.py newyear    # build one track
Requires imageio-ffmpeg + soundfile + numpy.
"""
from pathlib import Path
import subprocess
import tempfile
import sys
import os

import numpy as np
import soundfile as sf
import imageio_ffmpeg

ROOT = Path(__file__).resolve().parent.parent
VIDEO_DIR = Path(r"C:\Users\laojun\Documents\xwechat_files\wxid_o473ywa9smu922_584c\msg\video\2026-12")
TRACKS = {
    "normal": {
        "src": VIDEO_DIR / "cc796789eadc125abc07f2783f51ceb1.mp4",
        "out": ROOT / "assets" / "audio" / "main-menu-bgm.mp3",
        "trim_start": 1.68,
        "trim_end": None,
        "fade_in": 0.8,
        "fade_out": 1.5,
        "title": "Main Menu BGM",
        "comment": "Trimmed 1.68s lead-in; 0.8s fade-in, 1.5s fade-out",
    },
    "newyear": {
        "src": VIDEO_DIR / "8bcca512aba367f7473b58559dab08f7.mp4",
        "out": ROOT / "assets" / "audio" / "main-menu-newyear-bgm.mp3",
        "trim_start": 0.58,
        "trim_end": 197.58,
        "fade_in": 0.8,
        "fade_out": 1.5,
        "title": "Main Menu BGM - New Year Special",
        "comment": "Trimmed 0.58s lead-in and trailing silence; 0.8s fade-in, 1.5s fade-out",
    },
}


def build_track(key):
    cfg = TRACKS[key]
    src = cfg["src"]
    out = cfg["out"]
    if not src.is_file():
        raise SystemExit(f"source missing: {src}")
    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    with tempfile.TemporaryDirectory(prefix=f"geo_bgm_{key}_") as td:
        full_wav = os.path.join(td, "full.wav")
        proc_wav = os.path.join(td, "trimmed_faded.wav")
        subprocess.run([
            ffmpeg, "-y", "-hide_banner", "-loglevel", "error", "-i", str(src),
            "-vn", "-ac", "1", "-ar", "48000", "-c:a", "pcm_f32le", full_wav,
        ], check=True)
        audio, sr = sf.read(full_wav, dtype="float32")
        if audio.ndim > 1:
            audio = audio.mean(axis=1)
        start = int(round(cfg["trim_start"] * sr))
        end = len(audio) if cfg.get("trim_end") is None else int(round(cfg["trim_end"] * sr))
        audio = audio[start:end].copy()
        n = len(audio)
        fi = min(n, int(round(cfg["fade_in"] * sr)))
        t = np.linspace(0.0, 1.0, fi, endpoint=False, dtype=np.float32)
        audio[:fi] *= 0.5 - 0.5 * np.cos(np.pi * t)
        fo = min(n, int(round(cfg["fade_out"] * sr)))
        t = np.linspace(0.0, 1.0, fo, endpoint=False, dtype=np.float32)
        audio[-fo:] *= 0.5 + 0.5 * np.cos(np.pi * t)
        sf.write(proc_wav, audio, sr, subtype="FLOAT")
        out.parent.mkdir(parents=True, exist_ok=True)
        subprocess.run([
            ffmpeg, "-y", "-hide_banner", "-loglevel", "error", "-i", proc_wav,
            "-c:a", "libmp3lame", "-b:a", "96k", "-ar", "48000", "-ac", "1",
            "-metadata", f"title={cfg['title']}",
            "-metadata", f"comment={cfg['comment']}",
            str(out),
        ], check=True)
    print("WROTE", out, "bytes", out.stat().st_size, "duration", round(n / sr, 3), "s")


def main():
    keys = sys.argv[1:] or list(TRACKS)
    for key in keys:
        if key not in TRACKS:
            raise SystemExit(f"unknown track {key!r}; choose from {', '.join(TRACKS)}")
        build_track(key)


if __name__ == "__main__":
    main()
