import paramiko

KEY_FILE = r"C:\Users\Administrator\Desktop\ERP-CRM\ERP.pem"
SERVER = "122.51.105.243"
USER = "ubuntu"

content = '''version: '3.8'
services:
  postgres:
    image: postgres:16-alpine
    container_name: erp-postgres
    restart: always
    environment:
      POSTGRES_DB: erp_db
      POSTGRES_USER: erp_user
      POSTGRES_PASSWORD: ErpPassword123
    volumes:
      - ./postgres:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U erp_user -d erp_db"]
      interval: 10s
      timeout: 5s
      retries: 5

  erp-api:
    image: node:20-alpine
    container_name: erp-api
    restart: always
    working_dir: /app
    volumes:
      - ./server:/app
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgresql://erp_user:ErpPassword123@postgres:5432/erp_db
      JWT_SECRET: erp-jwt-secret-2024-prod
      PORT: 3000
    depends_on:
      postgres:
        condition: service_healthy
    command: >
      sh -c "apk add --no-cache openssl postgresql-client &&
             npm install --silent &&
             npx prisma generate &&
             npx prisma db push --accept-data-loss &&
             npm run build &&
             pkill node || true &&
             npm run start:prod"
'''

ssh = paramiko.SSHClient()
ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
ssh.connect(SERVER, username=USER, key_filename=KEY_FILE)

sftp = ssh.open_sftp()
sftp.write_file("/opt/erp/docker-compose.yml", content)
sftp.close()
ssh.close()
print("Done!")
