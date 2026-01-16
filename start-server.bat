@echo off
echo ========================================
echo 2026 Countdown Timer - Local Web Server
echo ========================================
echo.
echo Starting server on http://localhost:8000
echo.
echo Press Ctrl+C to stop the server
echo Your browser will open automatically...
echo.

cd /d "%~dp0"
node server.js
