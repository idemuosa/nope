# Dynamic Platform Start-All Script (Windows PowerShell)

Write-Host "🚀 Starting Dynamic Multi-Tenant Platform..." -ForegroundColor Cyan

# 1. Start Node.js Backend
Write-Host "📡 Starting Backend Server (Port 4000)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd server; node index.js"

# 2. Start Expo Mobile Web
Write-Host "📱 Starting Mobile App in Browser (Expo Web)..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd mobile; npx expo start --web"

# 3. Start Web Frontend (Vite)
Write-Host "🌐 Starting Web Frontend (Vite)..." -ForegroundColor Magenta
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend; npm install; npm run dev"

# 4. Start Django Social Feed
Write-Host "🌐 Starting Social Feed (Port 8000)..." -ForegroundColor Blue
Start-Process powershell -ArgumentList "-NoExit", "-Command", ".\.venv\Scripts\activate; python manage.py runserver"

Write-Host "All services are launching in separate windows!" -ForegroundColor Cyan
Write-Host "Backend: http://localhost:4000"
Write-Host "Mobile Feed: http://localhost:19006"
Write-Host "Social Hub: http://localhost:8000"
