@echo off
title Krishi Sahayak Development Server
cd /d "%~dp0"

echo =================================================================
echo   Krishi Sahayak - Smart Farming Portal (Madhya Pradesh)
echo   Local Address: http://localhost:5173/
echo =================================================================
echo.

:: Check if port 5173 is already in use
for /f "tokens=5" %%a in ('netstat -aon ^| findstr /r ":5173.*LISTENING"') do (
    echo [WARNING] Port 5173 is already in use by Process ID (PID): %%a
    echo To free this port, run: taskkill /F /PID %%a
    echo.
)

echo Starting Vite server on port 5173...
echo Press Ctrl+C in this window to stop the server when done.
echo.
npm run dev

if %errorlevel% neq 0 (
    echo.
    echo [ERROR] Vite server stopped unexpectedly (Code: %errorlevel%).
    pause
)
