#!/bin/bash
echo "=== Building NestJS app ==="
sudo docker exec erp-api sh -c "cd /app && npm run build" 2>&1

echo ""
echo "=== Checking build result ==="
sudo docker exec erp-api ls -la /app/dist/modules

echo ""
echo "=== Starting API ==="
sudo docker restart erp-api
sleep 10

echo ""
echo "=== Testing API ==="
curl -s http://localhost:3000/api 2>&1
echo ""
curl -s http://localhost:3000/api/health 2>&1

echo ""
echo "=== API Logs ==="
sudo docker logs erp-api --tail 30
