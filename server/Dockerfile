FROM node:20-alpine

WORKDIR /app

RUN apk add --no-cache openssl

COPY package*.json ./
RUN npm install --registry=https://registry.npmmirror.com

COPY prisma ./prisma/
RUN npx prisma generate

COPY . .
RUN npm run build

CMD ["npm", "run", "start:prod"]
