@echo off
echo ========================================
echo    Checking Tagor System Status
echo ========================================
echo.

REM Check Backend
echo [Backend Server - Port 5001]
netstat -an | find ":5001" | find "LISTENING" >nul
if %ERRORLEVEL% EQU 0 (
    echo Status: RUNNING
) else (
    echo Status: NOT RUNNING
)
echo.

REM Check Frontend
echo [Frontend Server - Port 5173]
netstat -an | find ":5173" | find "LISTENING" >nul
if %ERRORLEVEL% EQU 0 (
    echo Status: RUNNING
) else (
    echo Status: NOT RUNNING
)
echo.

REM Show current IP
echo [Network Configuration]
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4 Address"') do (
    set IP=%%a
    goto :found_ip
)
:found_ip
set IP=%IP:~1%
echo Current IP: %IP%
echo.

echo [Database Status]
cd /d "%~dp0server"
node -e "const {sequelize} = require('./src/models'); sequelize.authenticate().then(() => { console.log('Status: CONNECTED'); process.exit(0); }).catch(err => { console.log('Status: ERROR -', err.message); process.exit(1); });"

echo.
echo ========================================
pause
