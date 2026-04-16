#!/bin/bash
echo "=== Getting postgres IP ==="
POSTGRES_IP=$(sudo docker inspect erp-postgres | grep IPAddress | grep -oE '([0-9]+\.){3}[0-9]+' | head -1)
echo "Postgres IP: $POSTGRES_IP"

echo ""
echo "=== Reinstalling Prisma ==="
sudo docker exec erp-api sh -c 'cd /app && rm -rf node_modules/@prisma node_modules/.prisma && npm install prisma @prisma/client --save && npx prisma generate' 2>&1

echo ""
echo "=== Running Prisma db push ==="
sudo docker exec erp-api sh -c 'export DATABASE_URL="postgresql://erp_user:ErpPassword2024!@#@'$POSTGRES_IP':5432/erp_db" && cd /app && npx prisma db push' 2>&1

echo ""
echo "=== Checking tables ==="
sudo docker exec erp-postgres psql -U erp_user -d erp_db -c "SELECT tablename FROM pg_tables WHERE schemaname='public';"
