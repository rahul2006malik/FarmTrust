@echo off
echo ========================================================
echo Starting FarmTrust AI (Backend + Frontend)
echo ========================================================
start "FarmTrust Backend (FastAPI)" cmd /k "call .\venv\Scripts\activate.bat && python -m uvicorn backend:app --host 127.0.0.1 --port 8000 --reload"
timeout /t 3 /nobreak > nul
start "FarmTrust Frontend (React/Vite)" cmd /k "cd frontend && npm run dev"
echo.
echo Both servers are launching in separate windows!
echo Backend:  http://127.0.0.1:8000
echo Frontend: http://localhost:5173
echo.
