import paramiko
import io
import sys
import re

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

KEY_FILE = r"C:\Users\Administrator\Desktop\ERP-CRM\ERP.pem"
SERVER = "122.51.105.243"
USER = "ubuntu"

ssh = paramiko.SSHClient()
ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
ssh.connect(SERVER, username=USER, key_filename=KEY_FILE)

# 读取 index.js 检查引用了哪个 Colors
cmd = "sudo cat /opt/erp/frontend/assets/index-4RzB0JYG.js | tr ',' '\n' | grep Colors"
stdin, stdout, stderr = ssh.exec_command(cmd)
result = stdout.read().decode()
print("Colors references:", result)

# 检查 ContactNames
cmd2 = "sudo cat /opt/erp/frontend/assets/index-4RzB0JYG.js | tr ',' '\n' | grep ContactNames"
stdin2, stdout2, stderr2 = ssh.exec_command(cmd2)
result2 = stdout2.read().decode()
print("ContactNames references:", result2)

ssh.close()
