#!/bin/bash

# 1. 停止并删除旧容器
sudo docker stop erp-api 2>/dev/null
sudo docker rm erp-api 2>/dev/null

# 2. 运行新容器，安装OpenSSL
sudo docker run -d \
  --name erp-api \
  --restart always \
  -p 3000:3000 \
  -v /opt/erp/server:/app \
  -w /app \
  -e DATABASE_URL="postgresql://erp_user:ErpPassword2024!@#@postgres:5432/erp_db" \
  -e JWT_SECRET="erp-jwt-secret-2024-prod" \
  -e PORT=3000 \
  node:20-slim \
  bash -c "apt-get update && apt-get install -y openssl && npm install && npx prisma generate && npx prisma migrate deploy && npm run start:prod"

echo "容器已启动，等待安装..."
