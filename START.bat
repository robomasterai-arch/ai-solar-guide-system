@echo off
title Solar Guide AI
cd /d "%~dp0"

if not exist "backend\main.py" goto wrongplace
if not exist "frontend\package.json" goto wrongplace

python --version >nul 2>&1
if errorlevel 1 goto nopython
call npm --version >nul 2>&1
if errorlevel 1 goto nonode

if exist "backend\.venv\ready.txt" goto frontend
echo.
echo [1/3] Backend install ho raha hai. Kuch minute lag sakte hain...
python -m venv "backend\.venv"
if errorlevel 1 goto failed
"backend\.venv\Scripts\python.exe" -m pip install -r "backend\requirements.txt"
if errorlevel 1 goto failed
echo ok> "backend\.venv\ready.txt"

:frontend
if exist "frontend\node_modules\ready.txt" goto run
echo.
echo [2/3] Frontend install ho raha hai. Kuch minute lag sakte hain...
cd frontend
call npm install
if errorlevel 1 goto failed
echo ok> "node_modules\ready.txt"
cd ..

:run
echo.
echo [3/3] App shuru ho rahi hai...
if not exist "backend\.env" echo Note: backend\.env nahi mili. App chalegi, lekin AI wale features nahi.
start "Solar Backend" /D "%~dp0backend" cmd /k .venv\Scripts\python.exe -m uvicorn main:app --port 8001
start "Solar Frontend" /D "%~dp0frontend" cmd /k npm run dev
timeout /t 8 /nobreak >nul
start "" http://localhost:5173
echo.
echo Browser khul gaya hoga. Agar page na khule to 10 second baad refresh karein.
echo Do nayi kaali windows khuli rehne dein. App band karni ho to unhein band kar dein.
pause
exit /b

:wrongplace
echo START.bat ko us folder mein rakhein jahan backend aur frontend dono hain.
pause
exit /b 1

:nopython
echo Python nahi mila. Is window ka screenshot bhej dein.
pause
exit /b 1

:nonode
echo Node.js nahi mila. Is window ka screenshot bhej dein.
pause
exit /b 1

:failed
echo.
echo Install mein masla aaya. Is window ka screenshot bhej dein.
pause
exit /b 1
