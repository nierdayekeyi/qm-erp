#!/bin/bash
echo "=== Getting postgres IP ==="
POSTGRES_IP=$(sudo docker inspect erp-postgres | grep IPAddress | grep -oE '([0-9]+\.){3}[0-9]+' | head -1)
echo "Postgres IP: $POSTGRES_IP"

# 测试数据库连接
echo ""
echo "=== Testing database connection ==="
sudo docker exec erp-postgres pg_isready -h localhost -U erp_user -d erp_db

echo ""
echo "=== Running Prisma with verbose ==="
sudo docker exec erp-api sh -c 'export DATABASE_URL="postgresql://erp_user:ErpPassword2024!@#@'$POSTGRES_IP':5432/erp_db" && cd /app && npx prisma db push --verbose 2>&1' | tail -50
