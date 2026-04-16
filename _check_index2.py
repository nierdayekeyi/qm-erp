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

# 读取 index.js 内容
cmd = "sudo cat /opt/erp/frontend/assets/index-4RzB0JYG.js"
stdin, stdout, stderr = ssh.exec_command(cmd)
content = stdout.read().decode()

# 找到 basic_Colors 和 styles_Colors 的定义
idx1 = content.find('basic_Colors:')
idx2 = content.find('styles_Colors:')

print("basic_Colors:", content[idx1:idx1+200] if idx1 > 0 else "NOT FOUND")
print("\nstyles_Colors:", content[idx2:idx2+200] if idx2 > 0 else "NOT FOUND")

# 检查路由配置
idx3 = content.find('"颜色管理"')
if idx3 > 0:
    print("\n颜色管理路由:", content[idx3:idx3+300])

ssh.close()
