@echo off
echo ========================================
echo    Starting Tagor System
echo ========================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Node.js is not installed or not in PATH
    pause
    exit /b 1
)

echo [1/5] Checking for running Node processes...
tasklist /FI "IMAGENAME eq node.exe" 2>NUL | find /I /N "node.exe">NUL
if "%ERRORLEVEL%"=="0" (
    echo WARNING: Node processes already running. Stopping them...
    taskkill /F /IM node.exe >nul 2>&1
    timeout /t 2 /nobreak >nul
)

echo [2/5] Checking network configuration...
cd /d "%~dp0"
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4 Address"') do (
    set IP=%%a
    goto :found_ip
)
:found_ip
set IP=%IP:~1%
echo Current IP Address: %IP%

REM Update config files with current IP
echo [3/5] Updating IP configuration...
cd /d "%~dp0server"
echo NODE_ENV=development > .env
echo API_HOST=%IP% >> .env
echo API_PORT=5001 >> .env
echo JWT_SECRET=tagor_secret_key_123 >> .env
echo Database and network configuration updated
cd /d "%~dp0"

echo [4/5] Starting Backend Server...
start "Tagor Backend" cmd /k "cd /d %~dp0server && echo Starting Backend on Port 5001... && npm start"
timeout /t 3 /nobreak >nul

echo [5/5] Starting Frontend Server...
start "Tagor Frontend" cmd /k "cd /d %~dp0client && echo Starting Frontend on Port 5173... && npm run dev"
timeout /t 3 /nobreak >nul

echo.
echo ========================================
echo    Tagor System Started!
echo ========================================
echo.
echo Backend:  http://localhost:5001
echo Frontend: http://localhost:5173
echo Mobile:   http://%IP%:5001
echo.
echo Press any key to open browser...
pause >nul
start http://localhost:5173

echo.
echo System is running. Close this window to keep servers running.
echo To stop servers, close the Backend and Frontend windows.
pause
