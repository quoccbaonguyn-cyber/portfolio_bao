@echo off
setlocal
cd /d "%~dp0"
if not exist "dist\index.html" (
  call npm run build
  if errorlevel 1 goto failed
)
node node_modules\vite\bin\vite.js preview --host 127.0.0.1 --port 5188 --open /nfc
if not errorlevel 1 exit /b 0
:failed
pause
