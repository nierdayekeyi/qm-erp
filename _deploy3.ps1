$ErrorActionPreference = "Stop"
$zipPath = "C:/Users/Administrator/Desktop/ERP-CRM/erp_si17.zip"
$distPath = "C:/Users/Administrator/Desktop/ERP-CRM/app/dist"
$pemPath = "C:/Users/Administrator/Desktop/ERP-CRM/ERP.pem"
$remoteHost = "ubuntu@122.51.105.243"
$remoteDir = "/home/ubuntu/erp_v17"

Write-Host "Zipping..."
Compress-Archive -Path "$distPath/*" -DestinationPath $zipPath -Force

Write-Host "Uploading..."
scp -i $pemPath $zipPath "$remoteHost`:$remoteDir.zip"

Write-Host "Deploying..."
ssh -i $pemPath $remoteHost @"
cd /tmp && rm -rf erp_new && mkdir -p erp_new && unzip -o $remoteDir.zip -d erp_new && sudo rm -rf /opt/erp/frontend/assets /opt/erp/frontend/index.html /opt/erp/frontend/*.css /opt/erp/frontend/*.js 2>/dev/null; sudo mv erp_new/assets /opt/erp/frontend/ && sudo mv erp_new/index.html /opt/erp/frontend/ && if (Test-Path erp_new/seed.js) { sudo mv erp_new/seed.js /opt/erp/frontend/ } && sudo chown -R www-data:www-data /opt/erp/frontend && echo Done
"@

Write-Host "Done!"
