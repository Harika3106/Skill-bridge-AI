@echo off
echo ========================================================
echo Launching SkillBridge AI High-Version Application
echo ========================================================
echo Starting Frontend Web Application...
start "SkillBridge Frontend" cmd /c "cd /d %~dp0frontend && npm run dev"

echo Starting Backend Service...
start "SkillBridge Backend" cmd /c "cd /d %~dp0backend && node run-backend.js"

echo.
echo ========================================================
echo Both Backend & Frontend launchers started!
echo Frontend will open at: http://localhost:5173
echo Backend REST API running at: http://localhost:8080/api
echo ========================================================
pause
