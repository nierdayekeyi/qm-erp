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

# 找到 erp.service.js 文件
cmd = "sudo find /app -name 'erp.service.js' 2>/dev/null"
stdin, stdout, stderr = ssh.exec_command(cmd)
print("Found files:", stdout.read().decode())

# 检查 docker 容器里的文件
cmd2 = "sudo docker exec erp-api ls /app/dist/modules/erp/ 2>/dev/null || echo 'Not found in docker'"
stdin2, stdout2, stderr2 = ssh.exec_command(cmd2)
print("\nDocker erp folder:", stdout2.read().decode())

ssh.close()
