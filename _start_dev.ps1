$ErrorActionPreference = "SilentlyContinue"
# Kill any existing node processes
Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force
Start-Sleep 2
# Start vite dev server
$proc = Start-Process -FilePath "npm.cmd" -ArgumentList "run","dev","--","--port","5173","--host" -WorkingDirectory "C:\Users\Administrator\Desktop\ERP-CRM\app" -PassThru -WindowStyle Hidden
Start-Sleep 6
$listening = netstat.exe -ano | Select-String "5173.*LISTENING"
Write-Host "Listening: $listening"
Write-Host "PID: $($proc.Id)"
