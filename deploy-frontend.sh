#!/bin/bash
# 部署前端到 /opt/erp/frontend/
scp -i "C:\Users\Administrator\Desktop\ERP-CRM\ERP.pem" -o StrictHostKeyChecking=no -P 22 "C:\Users\Administrator\Desktop\ERP-CRM\app\dist\index.html" "ubuntu@122.51.105.243:/home/ubuntu/index.html"
scp -i "C:\Users\Administrator\Desktop\ERP-CRM\ERP.pem" -o StrictHostKeyChecking=no -P 22 -r "C:\Users\Administrator\Desktop\ERP-CRM\app\dist\assets" "ubuntu@122.51.105.243:/home/ubuntu/assets"
ssh -i "C:\Users\Administrator\Desktop\ERP-CRM\ERP.pem" -o StrictHostKeyChecking=no -p 22 ubuntu@122.51.105.243 "sudo rm -rf /opt/erp/frontend/assets && sudo mv /home/ubuntu/assets /opt/erp/frontend/assets && sudo mv /home/ubuntu/index.html /opt/erp/frontend/index.html && sudo chown -R www-data:www-data /opt/erp/frontend/assets && sudo chmod 644 /opt/erp/frontend/index.html"
echo "部署完成"
