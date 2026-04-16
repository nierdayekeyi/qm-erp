import paramiko
import io
import sys

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

KEY_FILE = r"C:\Users\Administrator\Desktop\ERP-CRM\ERP.pem"
SERVER = "122.51.105.243"
USER = "ubuntu"

ssh = paramiko.SSHClient()
ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
ssh.connect(SERVER, username=USER, key_filename=KEY_FILE)

# 检查 Prisma client 中的模型
cmd = "sudo docker exec erp-api cat /app/node_modules/.prisma/client/index.js 2>/dev/null | grep -i 'execStd\\|ExecStd' | head -5 || echo 'Not found in client'"
stdin, stdout, stderr = ssh.exec_command(cmd)
print("Prisma client models:", stdout.read().decode())

# 直接在 API 中测试
cmd2 = "sudo docker exec erp-api node -e \"const { PrismaClient } = require('@prisma/client'); const p = new PrismaClient(); console.log(Object.keys(p).filter(k => k.includes('Exec') || k.includes('exec')));\""
stdin2, stdout2, stderr2 = ssh.exec_command(cmd2)
print("\nPrisma exec models:", stdout2.read().decode())

ssh.close()
