@echo off
echo ========================================
echo CIY TaskMaster - Creation Super Admin
echo ========================================
echo.

cd /d "%~dp0.."

echo Execution du script de creation du super admin...
echo.

node scripts/create-super-admin.js

echo.
echo ========================================
echo Script termine!
echo ========================================
pause