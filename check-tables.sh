#!/bin/bash
echo "=== Tables created ==="
sudo docker exec erp-postgres psql -U erp_user -d erp_db -c "SELECT tablename FROM pg_tables WHERE schemaname='public' ORDER BY tablename;"

echo ""
echo "=== Checking admin user ==="
sudo docker exec erp-postgres psql -U erp_user -d erp_db -c "SELECT id, username, role FROM users;"

echo ""
echo "=== Starting API ==="
sudo docker restart erp-api
sleep 10

echo ""
echo "=== Testing API ==="
curl -s http://localhost:3000/api 2>&1 || echo "API not ready"
curl -s http://localhost:3000/api/health 2>&1

echo ""
echo "=== API Logs ==="
sudo docker logs erp-api --tail 20
