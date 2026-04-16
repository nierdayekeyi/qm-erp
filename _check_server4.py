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

# 检查完整的 getModelName 函数
cmd = "sudo docker exec erp-api grep -n 'getModelName' /app/dist/modules/erp/erp.service.js -B 5 -A 50 | head -80"
stdin, stdout, stderr = ssh.exec_command(cmd)
print("getModelName full:", stdout.read().decode())

ssh.close()
