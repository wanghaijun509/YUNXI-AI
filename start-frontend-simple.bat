@echo off
chcp 65001 >nul
title Yunxi AI Frontend Server
echo.
echo ========================================
echo   Yunxi AI Frontend Server Startup
echo ========================================
echo.

echo [INFO] Checking environment...
cd /d "%~dp0"

echo [INFO] Current directory: %CD%
echo [INFO] Starting frontend development server...
echo.

REM Start the frontend server
"C:\Program Files\nodejs\npm.cmd" run dev

echo.
echo [INFO] Frontend server startup completed.
echo [INFO] If successful, visit: http://localhost:3000
echo.
pause
