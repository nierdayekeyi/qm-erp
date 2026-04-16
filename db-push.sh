#!/bin/bash
echo "=== Getting postgres IP ==="
POSTGRES_IP=$(sudo docker inspect erp-postgres | grep IPAddress | grep -oE '([0-9]+\.){3}[0-9]+' | head -1)
echo "Postgres IP: $POSTGRES_IP"

# 测试数据库连接
echo ""
echo "=== Testing database connection from API container ==="
sudo docker exec erp-api sh -c 'apt-get install -y postgresql-client > /dev/null 2>&1 && psql "postgresql://erp_user:ErpPassword2024!@#@'$POSTGRES_IP':5432/erp_db" -c "SELECT version();"' 2>&1 | head -10

echo ""
echo "=== Running Prisma db push ==="
sudo docker exec erp-api sh -c 'export DATABASE_URL="postgresql://erp_user:ErpPassword2024!@#@'$POSTGRES_IP':5432/erp_db" && cd /app && npx prisma db push' 2>&1

echo ""
echo "=== Checking tables ==="
sudo docker exec erp-postgres psql -U erp_user -d erp_db -c "SELECT tablename FROM pg_tables WHERE schemaname='public';"
