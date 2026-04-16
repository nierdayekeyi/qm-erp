#!/bin/bash
echo "=== Processes in API container ==="
sudo docker exec erp-api ps aux

echo ""
echo "=== Node modules ==="
sudo docker exec erp-api ls -la /app/node_modules | head -20

echo ""
echo "=== Package.json scripts ==="
sudo docker exec erp-api cat /app/package.json | grep -A10 '"scripts"'

echo ""
echo "=== Build output ==="
sudo docker exec erp-api ls -la /app/dist 2>&1 || echo "No dist folder"

echo ""
echo "=== Try running API manually ==="
sudo docker exec erp-api sh -c "cd /app && npm run start:prod 2>&1 &" 
sleep 5
sudo docker logs erp-api --tail 20
