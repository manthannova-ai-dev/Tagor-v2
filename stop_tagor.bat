@echo off
echo ========================================
echo    Stopping Tagor System
echo ========================================
echo.

echo Stopping all Node.js processes...
taskkill /F /IM node.exe >nul 2>&1

if %ERRORLEVEL% EQU 0 (
    echo All servers stopped successfully.
) else (
    echo No Node.js processes found.
)

echo.
echo Tagor System stopped.
pause
