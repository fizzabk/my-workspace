#!/usr/bin/env bash
cd "$(dirname "$0")"
command -v ffmpeg >/dev/null || { echo "ffmpeg belum terinstall (mac: brew install ffmpeg | linux: sudo apt install ffmpeg)"; exit 1; }
[ -d .venv ] || python3 -m venv .venv
source .venv/bin/activate
pip install -q -r requirements.txt
python server.py
