FROM node:20-slim

WORKDIR /app

# 安装 OpenSSL（Prisma 引擎需要）
RUN apt-get update -y && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*

# 复制依赖文件
COPY package*.json ./

# 强制重新安装（避免 Alpine 缓存的 native 模块）
RUN rm -rf node_modules && npm install

# 复制 Prisma schema
COPY prisma ./prisma/

# 生成 Prisma 客户端
RUN npx prisma generate

# 复制其余源代码
COPY . .

# 构建
RUN npm run build

CMD ["npm", "run", "start:prod"]
