@echo off
cd /d "%~dp0"
where python >nul 2>nul
if errorlevel 1 (
  echo Python belum terinstall. Download di https://www.python.org/downloads/ ^(centang "Add python.exe to PATH"^)
  pause
  exit /b
)
where ffmpeg >nul 2>nul
if errorlevel 1 (
  echo ffmpeg tidak ditemukan di PATH, mencoba memasang imageio-ffmpeg...
  python -m pip install --quiet imageio-ffmpeg
)
python server.py
pause
