@echo off
setlocal
echo ==========================================
echo Starting StockIQ Unified API (Auth + ML)
echo ==========================================
echo Installing required Python packages...
python -m pip install -r backend\requirements.txt
echo.
echo Launching Production-ready FastAPI Server on port 8000...
cd backend
python -m uvicorn app:app --host 0.0.0.0 --port 8000
pause
