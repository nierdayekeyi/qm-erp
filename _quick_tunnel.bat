@echo off
cd /d C:\Users\Administrator\Desktop\ERP-CRM\app
title ERP Tunnel
echo Starting Vite dev server + localtunnel...
start /b cmd /c "npm run dev -- --port 5173 --host > ..\dev.log 2>&1"
timeout /t 5 /nobreak > nul
start /b cmd /c "npx --yes localtunnel --port 5173 > ..\tunnel.log 2>&1"
timeout /t 12 /nobreak > nul
type ..\tunnel.log
