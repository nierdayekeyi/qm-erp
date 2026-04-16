$ErrorActionPreference = "Continue"
$base = "C:\Users\Administrator\Desktop\ERP-CRM"

# zip
Compress-Archive -Path "$base\app\dist\*" -DestinationPath "$base\erp_new.zip" -Force

# upload
scp -i "$base\ERP.pem" "$base\erp_new.zip" ubuntu@122.51.105.243:/home/ubuntu/erp_new.zip

# deploy on server
ssh -i "$base\ERP.pem" ubuntu@122.51.105.243 @"
cd /tmp && rm -rf dist assets index.html && unzip -o /home/ubuntu/erp_new.zip
sudo rm -rf /opt/erp/frontend/assets /opt/erp/frontend/index.html
sudo mv /tmp/assets /opt/erp/frontend/
sudo mv /tmp/index.html /opt/erp/frontend/
sudo chown -R www-data:www-data /opt/erp/frontend/assets /opt/erp/frontend/index.html
ls /opt/erp/frontend/assets/index-*.js | head -2
echo DONE
"@

# cleanup
Remove-Item "$base\erp_new.zip"
