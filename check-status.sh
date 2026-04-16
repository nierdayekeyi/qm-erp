#!/bin/bash
sudo docker ps -a
echo ""
echo "=== API Status ==="
sudo docker inspect erp-api | grep -A3 '"State"'
echo ""
echo "=== API Logs ==="
sudo docker logs erp-api --tail 30 2>&1
echo ""
echo "=== Test API ==="
curl -s http://localhost:3000/api || echo "API not responding"
