Write-Host "========================================================" -ForegroundColor Cyan
Write-Host "       Starting Aarvya Full-Stack Application" -ForegroundColor Cyan
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "[1/2] Starting Django Backend on http://127.0.0.1:8000 ..." -ForegroundColor Yellow
Start-Process -FilePath "cmd.exe" -ArgumentList '/k "cd server && python manage.py runserver 0.0.0.0:8000"'

Write-Host "[2/2] Starting React Vite Frontend on http://localhost:3000 ..." -ForegroundColor Yellow
Start-Process -FilePath "cmd.exe" -ArgumentList '/k "cd client && npm run dev"'

Write-Host ""
Write-Host "Both servers launched in dedicated terminal windows." -ForegroundColor Green
Write-Host "Frontend:    http://localhost:3000" -ForegroundColor White
Write-Host "Backend API: http://127.0.0.1:8000/api" -ForegroundColor White
Write-Host "========================================================" -ForegroundColor Cyan
