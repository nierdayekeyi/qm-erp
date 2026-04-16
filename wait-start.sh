#!/bin/bash
echo "=== Waiting for npm install and build... ==="
for i in {1..60}; do
  if sudo docker exec erp-api test -f /app/dist/main.js 2>/dev/null; then
    echo "Build ready at iteration $i"
    break
  fi
  echo "Waiting... ($i/60)"
  sleep 5
done

echo ""
echo "=== Check node_modules ==="
sudo docker exec erp-api ls /app/node_modules | wc -l

echo ""
echo "=== Check dist ==="
sudo docker exec erp-api ls -la /app/dist 2>/dev/null || echo "No dist yet"

echo ""
echo "=== API Logs ==="
sudo docker logs erp-api --tail 30

echo ""
echo "=== Test API ==="
curl -s http://localhost:3000/api 2>&1 || echo "Failed"
