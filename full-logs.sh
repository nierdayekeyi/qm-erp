#!/bin/bash
echo "=== Container Status ==="
sudo docker ps -a | grep erp

echo ""
echo "=== Full API Logs ==="
sudo docker logs erp-api 2>&1

echo ""
echo "=== Check running process ==="
sudo docker exec erp-api ps 2>/dev/null || echo "No ps command"
