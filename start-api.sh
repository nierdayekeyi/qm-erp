#!/bin/bash
echo "=== Restarting API ==="
sudo docker restart erp-api
sleep 15

echo ""
echo "=== Testing API ==="
curl -s http://localhost:3000/api 2>&1
echo ""
curl -s http://localhost:3000/api/health 2>&1

echo ""
echo "=== API Logs ==="
sudo docker logs erp-api --tail 30
