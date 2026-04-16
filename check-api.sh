#!/bin/bash
echo "=== Container Status ==="
sudo docker ps -a | grep erp

echo ""
echo "=== Full Logs ==="
sudo docker logs erp-api --tail 50 2>&1

echo ""
echo "=== Test API ==="
curl -s http://localhost:3000/api 2>&1 || echo "Failed"
curl -s http://localhost:3000/api/health 2>&1 || echo "Health failed"
