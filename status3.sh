#!/bin/bash
echo "=== Container Status ==="
sudo docker ps -a

echo ""
echo "=== Check if build done ==="
sudo docker exec erp-api ls -la /app/dist/main.js 2>/dev/null

echo ""
echo "=== Last 50 lines of logs ==="
sudo docker logs erp-api --tail 50 2>&1

echo ""
echo "=== Test API ==="
curl -s -m 5 http://localhost:3000/api 2>&1 || echo "Timeout"
