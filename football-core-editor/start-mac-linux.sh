#!/usr/bin/env bash
cd "$(dirname "$0")"
PY=python3; command -v python3 >/dev/null || PY=python
if ! command -v ffmpeg >/dev/null; then
  echo "ffmpeg tidak ditemukan. Mac: brew install ffmpeg | Ubuntu: sudo apt install ffmpeg"
  echo "Mencoba cadangan: pip install imageio-ffmpeg"
  $PY -m pip install --quiet imageio-ffmpeg
fi
exec $PY server.py
