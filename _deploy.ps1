$ErrorActionPreference = 'Stop'
$dist = "C:\Users\Administrator\Desktop\ERP-CRM"
$zip  = "$dist\erp_si14.zip"

Compress-Archive -Path "$dist\app\dist\*" -DestinationPath $zip -Force

scp -i "$dist\ERP.pem" $zip ubuntu@122.51.105.243:/home/ubuntu/erp_si14.zip

ssh -i "$dist\ERP.pem" ubuntu@122.51.105.243 @"
cd /tmp && rm -rf assets && unzip -o /home/ubuntu/erp_si14.zip && sudo rm -rf /opt/erp/frontend/assets && sudo mv /tmp/assets /opt/erp/frontend/ && sudo cp /tmp/index.html /opt/erp/frontend/ && sudo chown -R www-data:www-data /opt/erp/frontend && echo Done
"@
