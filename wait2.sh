#!/bin/bash
echo "=== Waiting for npm to finish (up to 5 minutes)... ==="
for i in {1..60}; do
  # Check if npm is still running
  RUNNING=$(sudo docker exec erp-api sh -c "ps aux | grep npm | grep -v grep | wc -l" 2>/dev/null)
  if [ "$RUNNING" = "0" ]; then
    echo "npm finished at iteration $i"
    break
  fi
  echo "npm still running... ($i)"
  sleep 5
done

echo ""
echo "=== Check if node is running ==="
sudo docker exec erp-api ps aux | grep node | grep -v grep

echo ""
echo "=== Last logs ==="
sudo docker logs erp-api --tail 30 2>&1

echo ""
echo "=== Test API ==="
curl -s -m 5 http://localhost:3000/api 2>&1 || echo "Timeout or Failed"
