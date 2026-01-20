@echo off
echo ========================================
echo    Tagor System - Complete Reset
echo ========================================
echo.
echo WARNING: This will:
echo   - Stop all servers
echo   - Reset all passwords
echo   - Clear any temporary files
echo.
echo Press Ctrl+C to cancel, or
pause

echo.
echo [1/4] Stopping servers...
taskkill /F /IM node.exe >nul 2>&1
timeout /t 2 /nobreak >nul

echo [2/4] Resetting passwords...
cd /d "%~dp0server"
node -e "const bcrypt = require('bcryptjs'); const {User} = require('./src/models'); (async () => { const users = [{u: 'admin', p: 'admin123'}, {u: 'teacher1', p: 'teacher1123'}, {u: 'student1', p: 'student1123'}, {u: '2314110757', p: '2314110757'}, {u: 'manthan', p: 'manthan123'}]; for (const {u, p} of users) { try { const hash = await bcrypt.hash(p, 10); await User.update({password_hash: hash}, {where: {username: u}}); console.log('Reset: ' + u); } catch(e) {} } process.exit(0); })();"

echo [3/4] Clearing Vite cache...
cd /d "%~dp0client"
if exist "node_modules\.vite" (
    rmdir /s /q "node_modules\.vite" 2>nul
    echo Vite cache cleared
)

echo [4/4] Checking database...
cd /d "%~dp0server"
node -e "const {sequelize} = require('./src/models'); sequelize.authenticate().then(() => { console.log('Database: OK'); process.exit(0); }).catch(err => { console.log('Database: ERROR'); process.exit(1); });"

echo.
echo ========================================
echo    Reset Complete!
echo ========================================
echo.
echo You can now run start_tagor.bat
echo.
pause
