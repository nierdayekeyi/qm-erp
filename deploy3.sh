#!/bin/bash

# 1. 获取postgres容器的IP
PG_IP=$(sudo docker inspect -f '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' erp-postgres)
echo "PostgreSQL IP: $PG_IP"

# 2. 停止并删除旧容器
sudo docker stop erp-api 2>/dev/null
sudo docker rm erp-api 2>/dev/null

# 3. 运行新容器
sudo docker run -d \
  --name erp-api \
  --restart always \
  -p 3000:3000 \
  --network erp_default \
  -v /opt/erp/server:/app \
  -w /app \
  -e DATABASE_URL="postgresql://erp_user:ErpPassword2024!@#@${PG_IP}:5432/erp_db" \
  -e JWT_SECRET="erp-jwt-secret-2024-prod" \
  -e PORT=3000 \
  -e PRISMA_SKIP_POSTINSTALL_GENERATE=true \
  node:20-slim \
  bash -c "apt-get update && apt-get install -y openssl && npm install && npx prisma generate && npx prisma migrate deploy && npm run start:prod"

echo "容器已启动，使用IP: $PG_IP"
