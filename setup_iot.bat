@echo off
echo ========================================
echo    IoT Device Configuration Helper
echo ========================================
echo.

REM Get current IP
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4 Address"') do (
    set IP=%%a
    goto :found_ip
)
:found_ip
set IP=%IP:~1%

echo Current Server IP: %IP%
echo.
echo ========================================
echo ESP32 Configuration Instructions:
echo ========================================
echo.
echo 1. Update these values in esp32_firmware.ino:
echo.
echo    const char* ssid = "YOUR_WIFI_NAME";
echo    const char* password = "YOUR_WIFI_PASSWORD";
echo    const String fallbackConfigUrl = "http://%IP%:5001/api/config/network";
echo.
echo 2. Upload firmware to ESP32
echo.
echo 3. The device will automatically:
echo    - Connect to WiFi
echo    - Fetch server configuration
echo    - Save configuration for next boot
echo    - Auto-update when network changes
echo.
echo ========================================
echo Test Configuration:
echo ========================================
echo.

cd /d "%~dp0server"
echo Testing config endpoint...
node -e "const http = require('http'); http.get('http://%IP%:5001/api/config/network', (res) => { let data = ''; res.on('data', (chunk) => { data += chunk; }); res.on('end', () => { console.log('Response:', data); }); }).on('error', (e) => { console.log('Error:', e.message); });"

echo.
echo ========================================
echo.
echo The ESP32 will use this URL to auto-configure itself.
echo No manual IP updates needed when switching networks!
echo.
pause
