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

# 查找 getModelName 函数定义
cmd = "sudo docker exec erp-api grep -n 'getModelName(' /app/dist/modules/erp/erp.service.js | head -10"
stdin, stdout, stderr = ssh.exec_command(cmd)
print("getModelName calls:", stdout.read().decode())

# 查找 getModelName = 或 function
cmd2 = "sudo docker exec erp-api grep -n 'getModelName' /app/dist/modules/erp/erp.service.js | head -30"
stdin2, stdout2, stderr2 = ssh.exec_command(cmd2)
print("\nAll getModelName:", stdout2.read().decode())

ssh.close()
