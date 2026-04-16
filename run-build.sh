#!/bin/bash
cd /opt/erp/server
sudo docker exec erp-api sh -c "cd /app && npm run build" 2>&1
echo "BUILD_EXIT: $?"
