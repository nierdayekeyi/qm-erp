#!/bin/bash
scp -i "/home/user/ERP.pem" -r /app/src ubuntu@122.51.105.243:/opt/erp/server/
ssh -i "/home/user/ERP.pem" ubuntu@122.51.105.243 "sudo docker exec erp-api sh -c 'cd /app && npm run build'"
