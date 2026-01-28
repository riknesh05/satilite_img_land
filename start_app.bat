@echo off
echo Starting Satellite Change Detector...

:: Start Backend
start "Backend API" cmd /k "cd backend && ..\venv\Scripts\activate && uvicorn main:app --reload"

:: Start Frontend
start "Frontend UI" cmd /k "cd frontend && npm run dev"

echo Application launched! 
echo Frontend: http://localhost:5173
echo Backend: http://127.0.0.1:8000
pause
