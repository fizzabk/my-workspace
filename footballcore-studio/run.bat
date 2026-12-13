@echo off
cd /d "%~dp0"
where ffmpeg >nul 2>nul || (echo ffmpeg belum terinstall. Jalankan: winget install Gyan.FFmpeg  lalu buka ulang terminal. & pause & exit /b)
if not exist .venv (python -m venv .venv)
call .venv\Scripts\activate
pip install -q -r requirements.txt
python server.py
pause
