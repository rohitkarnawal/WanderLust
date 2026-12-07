@echo off
title WanderLust Server Launcher
cd /d "%~dp0"

echo ==================================================
echo   Starting WanderLust Web Application...
echo ==================================================

where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed or not in PATH.
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo Installing npm dependencies...
    call npm install
)

echo Launching browser at http://localhost:8080/listings in 2 seconds...
start "" cmd /c "timeout /t 2 /nobreak >nul && start http://localhost:8080/listings"

echo Server running on http://localhost:8080/listings (Press Ctrl+C to stop)
node app.js
pause
