@echo off
echo Starting FarmTrust Backend...
call .\venv\Scripts\activate.bat
python -m uvicorn backend:app --host 127.0.0.1 --port 8000 --reload
pause
