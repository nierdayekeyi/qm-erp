#!/bin/bash
cd /opt/erp/server
sudo docker exec erp-api npx prisma migrate deploy 2>&1
echo ""
echo "=== Exit code: $? ==="
echo ""

echo "=== Checking tables ==="
sudo docker exec erp-postgres psql -U erp_user -d erp_db -c "SELECT tablename FROM pg_tables WHERE schemaname='public';"

echo ""
echo "=== Testing API ==="
curl -s http://localhost:3000/api
echo ""

echo "=== API Logs ==="
sudo docker logs erp-api --tail 30
