@echo off
echo ========================================
echo    Resetting Tagor User Passwords
echo ========================================
echo.

cd /d "%~dp0server"

echo Resetting passwords to default values...
echo.

node -e "const bcrypt = require('bcryptjs'); const {User} = require('./src/models'); (async () => { const users = [{u: 'admin', p: 'admin123'}, {u: 'teacher1', p: 'teacher1123'}, {u: 'student1', p: 'student1123'}, {u: '2314110757', p: '2314110757'}, {u: 'manthan', p: 'manthan123'}]; for (const {u, p} of users) { try { const hash = await bcrypt.hash(p, 10); await User.update({password_hash: hash}, {where: {username: u}}); console.log('✓ ' + u + ' = ' + p); } catch(e) { console.log('✗ ' + u + ' failed'); } } process.exit(0); })();"

echo.
echo ========================================
echo    Default Credentials:
echo ========================================
echo Admin:     admin / admin123
echo Teacher:   teacher1 / teacher1123
echo Student 1: student1 / student1123
echo Student 2: 2314110757 / 2314110757
echo Student 3: manthan / manthan123
echo ========================================
echo.
pause
