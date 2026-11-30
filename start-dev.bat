@echo off
echo ========================================================
echo        Starting Aarvya Full-Stack Application
echo ========================================================
echo.
echo [1/2] Starting Django Backend on http://127.0.0.1:8000 ...
start "Aarvya Backend (Django :8000)" cmd /k "cd server && python manage.py runserver 0.0.0.0:8000"

echo [2/2] Starting React Vite Frontend on http://localhost:3000 ...
start "Aarvya Frontend (Vite :3000)" cmd /k "cd client && npm run dev"

echo.
echo Both servers have been launched!
echo - Web App: http://localhost:3000
echo - API Backend: http://127.0.0.1:8000/api
echo ========================================================
pause
