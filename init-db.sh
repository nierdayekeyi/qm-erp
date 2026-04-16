#!/bin/bash
echo "=== Waiting for npm install... ==="
for i in {1..60}; do
  if sudo docker exec erp-api test -d /app/node_modules; then
    echo "npm modules ready"
    break
  fi
  echo "Waiting... ($i/60)"
  sleep 5
done

echo ""
echo "=== Running Prisma db push ==="
sudo docker exec erp-api npx prisma db push --skip-generate 2>&1

echo ""
echo "=== Exit code: $? ==="

echo ""
echo "=== Checking tables ==="
sudo docker exec erp-postgres psql -U erp_user -d erp_db -c "SELECT tablename FROM pg_tables WHERE schemaname='public';"

echo ""
echo "=== Testing API ==="
curl -s http://localhost:3000/api 2>&1 || echo "API not ready"
curl -s http://localhost:3000/api/health 2>&1 || echo "Health check failed"

echo ""
echo "=== API Logs ==="
sudo docker logs erp-api --tail 30
