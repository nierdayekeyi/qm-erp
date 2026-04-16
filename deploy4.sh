#!/bin/bash

# 停止并删除旧容器
sudo docker stop erp-api 2>/dev/null
sudo docker rm erp-api 2>/dev/null

# 获取postgres IP
PG_IP=$(sudo docker inspect -f '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' erp-postgres)

# 配置腾讯云镜像加速apt
cat > /tmp/sources.list << 'EOF'
deb http://mirrors.cloud.tencent.com/debian/ bookworm main non-free-firmware
deb http://mirrors.cloud.tencent.com/debian/ bookworm-updates main non-free-firmware
deb http://mirrors.cloud.tencent.com/debian-security/ bookworm-security main non-free-firmware
EOF

# 启动容器，先复制镜像源
sudo docker run -d \
  --name erp-api \
  --restart always \
  -p 3000:3000 \
  --network erp_default \
  -v /opt/erp/server:/app \
  -v /tmp/sources.list:/etc/apt/sources.list \
  -w /app \
  -e DATABASE_URL="postgresql://erp_user:ErpPassword2024!@#@${PG_IP}:5432/erp_db" \
  -e JWT_SECRET="erp-jwt-secret-2024-prod" \
  -e PORT=3000 \
  node:20-slim \
  bash -c "apt-get update && apt-get install -y openssl && npm install && npx prisma generate && npx prisma migrate deploy && npm run start:prod"

echo "容器已启动，使用腾讯云镜像..."
