#!/bin/bash
echo "=== Running Prisma Migrate ==="
sudo docker exec erp-api npx prisma migrate deploy
echo "EXIT_CODE: $?"

echo ""
echo "=== Checking tables ==="
sudo docker exec erp-postgres psql -U erp_user -d erp_db -c "SELECT tablename FROM pg_tables WHERE schemaname='public';"

echo ""
echo "=== Testing API ==="
curl -s http://localhost:3000/api 2>&1 || echo "API not responding"
