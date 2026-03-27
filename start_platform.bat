@echo off
title Dynamic Platform Launcher
echo 🚀 Starting Dynamic Multi-Tenant Platform...

echo 📡 Starting Backend Server...
start powershell -NoExit -Command "cd server; node index.js"

echo 📱 Starting Mobile App (Web)...
start powershell -NoExit -Command "cd mobile; npx expo start --web"

echo 🌐 Starting Web Frontend...
start powershell -NoExit -Command "cd frontend; npm install; npm run dev"

echo 🌐 Starting Social Feed...
start powershell -NoExit -Command ".\.venv\Scripts\activate; python manage.py runserver"

echo ✅ All services launched! Check separate windows for logs.
pause
