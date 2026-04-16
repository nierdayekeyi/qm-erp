#!/bin/bash
# ERP系统部署脚本 - Ubuntu/OpenCloudOS

set -e

echo "======================================"
echo "  ERP系统一键部署脚本"
echo "======================================"

# 变量
SERVER_IP="122.51.105.243"
SSH_PORT="22"
KEY_FILE="C:\\Users\\Administrator\\Desktop\\ERP-CRM\\ERP.pem"
APP_PORT=3000
DB_PORT=5432
DB_NAME="erp_db"
DB_USER="erp_user"
DB_PASS="ErpPassword2024!@#"

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
NC='\033[0m'

log() { echo -e "${GREEN}[INFO]${NC} $1"; }
error() { echo -e "${RED}[ERROR]${NC} $1"; exit 1; }

# 1. 连接服务器并执行部署
log "连接服务器: $SERVER_IP"

ssh -i "$KEY_FILE" -o StrictHostKeyChecking=no -p $SSH_PORT root@$SERVER_IP << 'ENDSSH'
set -e

echo "======================================"
echo "  服务器环境配置"
echo "======================================"

# 1. 安装Docker
if ! command -v docker &> /dev/null; then
    echo "[1/4] 安装Docker..."
    curl -fsSL https://get.docker.com | sh
    systemctl start docker
    systemctl enable docker
    echo "Docker安装完成"
else
    echo "[1/4] Docker已安装"
fi

# 2. 安装Docker Compose
if ! command -v docker-compose &> /dev/null; then
    echo "[2/4] 安装Docker Compose..."
    curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
    chmod +x /usr/local/bin/docker-compose
    echo "Docker Compose安装完成"
else
    echo "[2/4] Docker Compose已安装"
fi

# 3. 创建目录
echo "[3/4] 创建应用目录..."
mkdir -p /opt/erp/{app,postgres,redis}

# 4. 创建docker-compose.yml
echo "[4/4] 创建Docker配置..."
cat > /opt/erp/docker-compose.yml << 'EOF'
version: '3.8'

services:
  postgres:
    image: postgres:16-alpine
    container_name: erp-postgres
    restart: always
    environment:
      POSTGRES_DB: erp_db
      POSTGRES_USER: erp_user
      POSTGRES_PASSWORD: ErpPassword2024!@#
    volumes:
      - ./postgres/data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U erp_user -d erp_db"]
      interval: 10s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    container_name: erp-redis
    restart: always
    ports:
      - "6379:6379"
    volumes:
      - ./redis/data:/data

  erp-api:
    image: node:20-alpine
    container_name: erp-api
    restart: always
    working_dir: /app
    volumes:
      - ./app:/app
    command: sh -c "npm install && npx prisma generate && npx prisma migrate deploy && npm run start:prod"
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgresql://erp_user:ErpPassword2024!@#@postgres:5432/erp_db
      JWT_SECRET: erp-jwt-secret-2024-prod
      PORT: 3000
    depends_on:
      postgres:
        condition: service_healthy

volumes:
  postgres_data:
  redis_data:
EOF

# 5. 启动服务
echo "启动Docker服务..."
cd /opt/erp
docker-compose up -d

# 6. 等待PostgreSQL就绪
echo "等待数据库就绪..."
for i in {1..30}; do
    if docker exec erp-postgres pg_isready -U erp_user -d erp_db > /dev/null 2>&1; then
        echo "数据库已就绪"
        break
    fi
    echo "等待数据库... ($i/30)"
    sleep 2
done

# 7. 初始化数据库
echo "初始化数据库..."
docker exec erp-api npx prisma migrate deploy 2>/dev/null || echo "迁移已完成或无需迁移"

# 8. 创建管理员账号
echo "创建管理员账号..."
docker exec erp-api node -e "
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const bcrypt = require('bcrypt');

async function init() {
  const exist = await prisma.user.findUnique({ where: { username: 'admin' } });
  if (!exist) {
    const hashed = await bcrypt.hash('admin123', 10);
    await prisma.user.create({
      data: { username: 'admin', password: hashed, realName: '系统管理员', role: 'ADMIN' }
    });
    console.log('管理员账号已创建: admin / admin123');
  } else {
    console.log('管理员账号已存在');
  }
  await prisma.\$disconnect();
}
init();
"

echo ""
echo "======================================"
echo "  部署完成!"
echo "======================================"
echo "API地址: http://$SERVER_IP:3000"
echo "文档: http://$SERVER_IP:3000/docs"
echo "默认账号: admin / admin123"
echo ""
ENDSSH

log "部署成功!"
log "API: http://122.51.105.243:3000"
log "文档: http://122.51.105.243:3000/docs"
log "默认账号: admin / admin123"
