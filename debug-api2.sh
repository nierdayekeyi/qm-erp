#!/bin/bash
echo "=== Check port 3000 ==="
sudo docker exec erp-api netstat -tlnp 2>/dev/null || sudo docker exec erp-api ss -tlnp 2>/dev/null || echo "No netstat/ss"

echo ""
echo "=== Check process ==="
sudo docker exec erp-api sh -c "ls /proc/ | head -20"

echo ""
echo "=== Try running main manually ==="
sudo docker exec erp-api sh -c "cd /app && node dist/main.js 2>&1 &" 
sleep 5
sudo docker logs erp-api --tail 30
