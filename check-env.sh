#!/bin/bash
echo "=== DATABASE_URL in container ==="
sudo docker exec erp-api printenv DATABASE_URL

echo ""
echo "=== Running migrate with env ==="
sudo docker exec erp-api sh -c "export DATABASE_URL=postgresql://erp_user:ErpPassword2024\!@#@172.18.0.2:5432/erp_db && cd /app && npx prisma migrate deploy"
