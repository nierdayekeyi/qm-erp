# Kill any existing tunnel
Get-Process | Where-Object { $_.ProcessName -match "localtunnel|lt|node" } | Where-Object { $_.MainWindowTitle -match "tunnel|Tunnel" -or $_.CommandLine -match "localtunnel" } | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep 1
# Start localtunnel
$proc = Start-Process -FilePath "npx.cmd" -ArgumentList "--yes","localtunnel","--port","5173" -WorkingDirectory "C:\Users\Administrator\Desktop\ERP-CRM\app" -PassThru -WindowStyle Normal
Start-Sleep 12
Write-Host "Tunnel PID: $($proc.Id)"
