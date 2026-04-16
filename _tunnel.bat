@echo off
start /B cmd /c "cd /d C:\Users\Administrator\Desktop\ERP-CRM\app\dist && python -m http.server 3000 > nul 2>&1"
plink -batch -i "C:\Users\Administrator\Desktop\ERP-CRM\ERP.pem" -R 3000:localhost:3000 ubuntu@122.51.105.243 "echo tunnel_ready; sleep 86400"
