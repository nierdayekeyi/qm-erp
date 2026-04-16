import paramiko
import sys
import io

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

KEY_FILE = r"C:\Users\Administrator\Desktop\ERP-CRM\ERP.pem"
SERVER = "122.51.105.243"
USER = "ubuntu"

LOCAL_SCHEMA = r"C:\Users\Administrator\Desktop\ERP-CRM\server\prisma\schema.prisma"

ssh = paramiko.SSHClient()
ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
ssh.connect(SERVER, username=USER, key_filename=KEY_FILE)

# 上传 schema
sftp = ssh.open_sftp()
sftp.put(LOCAL_SCHEMA, f'/home/{USER}/schema.prisma')
sftp.close()

# 替换并执行 prisma db push（在 Docker 容器里）
cmds = [
    f"sudo cp /home/{USER}/schema.prisma /opt/erp/server/prisma/schema.prisma",
    "sudo docker exec erp-api npx prisma db push --skip-generate 2>&1"
]

for cmd in cmds:
    stdin, stdout, stderr = ssh.exec_command(cmd)
    print(stdout.read().decode())
    err = stderr.read().decode()
    if err:
        print(err)

ssh.close()
print("Done!")
