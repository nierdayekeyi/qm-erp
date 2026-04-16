import paramiko
import io

KEY_FILE = r"C:\Users\Administrator\Desktop\ERP-CRM\ERP.pem"
SERVER = "122.51.105.243"
USER = "ubuntu"

content = """version: '3.8'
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
      - 5432:5432
    healthcheck:
      test:
        - CMD-SHELL
        - pg_isready -U erp_user -d erp_db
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
      - 3000:3000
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
"""

ssh = paramiko.SSHClient()
ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
ssh.connect(SERVER, username=USER, key_filename=KEY_FILE)
sftp = ssh.open_sftp()

# Write docker-compose.yml to a temp file on server via cat
stdin, stdout, stderr = ssh.exec_command('sudo tee /opt/erp/docker-compose.yml > /dev/null')
stdin.write(content)
stdin.channel.shutdown_write()
result = stdout.read().decode()
err = stderr.read().decode()
if result or err:
    print(f"stdout: {result}")
    print(f"stderr: {err}")

# Verify
stdin2, stdout2, stderr2 = ssh.exec_command('head -5 /opt/erp/docker-compose.yml')
print(stdout2.read().decode())

# Restart with docker-compose
stdin3, stdout3, stderr3 = ssh.exec_command('cd /opt/erp && sudo docker-compose up -d 2>&1')
print(stdout3.read().decode())
print(stderr3.read().decode())

sftp.close()
ssh.close()
print("Done!")
