@echo off
echo =========================================================
echo   Starting NEXA Analytics Universal Analytics Platform
echo =========================================================
start "NEXA Backend (Port 8000)" cmd /k "run_backend.bat"
timeout /t 3 /nobreak >nul
start "NEXA Frontend (Port 5173)" cmd /k "run_frontend.bat"
echo.
echo NEXA Analytics started!
echo Frontend: http://localhost:5173
echo Backend API Docs: http://localhost:8000/docs
echo =========================================================
