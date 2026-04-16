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

# 检查 getModelName 函数
cmd = "sudo grep -n 'exec_stds' /app/dist/modules/erp/erp.service.js | head -20"
stdin, stdout, stderr = ssh.exec_command(cmd)
print("exec_stds grep:", stdout.read().decode())

# 检查所有 getModelName 映射
cmd2 = "sudo grep -A 30 'getModelName' /app/dist/modules/erp/erp.service.js | head -50"
stdin2, stdout2, stderr2 = ssh.exec_command(cmd2)
print("\ngetModelName function:", stdout2.read().decode())

ssh.close()
