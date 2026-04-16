import paramiko
import sys
import io

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

KEY_FILE = r"C:\Users\Administrator\Desktop\ERP-CRM\ERP.pem"
SERVER = "122.51.105.243"
USER = "ubuntu"

# 本地 schema 路径
LOCAL_SCHEMA = r"C:\Users\Administrator\Desktop\ERP-CRM\server\prisma\schema.prisma"

ssh = paramiko.SSHClient()
ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
ssh.connect(SERVER, username=USER, key_filename=KEY_FILE)

# 上传 schema
sftp = ssh.open_sftp()
sftp.put(LOCAL_SCHEMA, '/tmp/schema.prisma')
sftp.close()

# 备份并替换服务器上的 schema
stdin, stdout, stderr = ssh.exec_command(f"sudo cp /tmp/schema.prisma /app/server/prisma/schema.prisma")
print(stdout.read().decode())
print(stderr.read().decode())

# 执行 prisma db push
stdin, stdout, stderr = ssh.exec_command("cd /app/server && sudo -u appuser npx prisma db push --skip-generate 2>&1")
print("=== Prisma db push ===")
print(stdout.read().decode())
print(stderr.read().decode())

ssh.close()
print("Done!")
