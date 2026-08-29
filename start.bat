@echo off
echo =======================================================
echo   Starting Fix24 Civic Redressal Platform (Port 3000 / 5000)
echo =======================================================

echo Starting Backend Server on http://localhost:5000...
start cmd /k "title Fix24-Backend && cd backend && node src/server.js"

echo Starting Frontend Server on http://localhost:3000...
start cmd /k "title Fix24-Frontend && cd frontend && npm run dev"

echo.
echo Application started!
echo Open your browser at: http://localhost:3000
echo =======================================================
