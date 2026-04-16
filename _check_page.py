import paramiko
import sys
import io

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

KEY_FILE = r"C:\Users\Administrator\Desktop\ERP-CRM\ERP.pem"
SERVER = "122.51.105.243"
USER = "ubuntu"

ssh = paramiko.SSHClient()
ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
ssh.connect(SERVER, username=USER, key_filename=KEY_FILE)

# 检查 ContactNames 文件
cmd = "sudo cat /opt/erp/frontend/assets/ContactNames-CoWiiu_b.js"
stdin, stdout, stderr = ssh.exec_command(cmd)
print("ContactNames content:")
print(stdout.read().decode()[:1000])

ssh.close()
