#!/bin/bash
echo "=== Status ==="
sudo docker ps | grep erp

echo ""
echo "=== Logs ==="
sudo docker logs erp-api --tail 80 2>&1

echo ""
echo "=== Test API ==="
curl -s http://localhost:3000/api 2>&1
