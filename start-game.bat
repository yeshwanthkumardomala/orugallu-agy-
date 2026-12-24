@echo off
title ORUGALLU - The Last Empire
cd /d "%~dp0"
echo Starting ORUGALLU: The Last Empire local server...
start "" "http://localhost:5173"
npm run dev
pause
