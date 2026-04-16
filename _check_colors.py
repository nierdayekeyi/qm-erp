import paramiko
import re

KEY_FILE = r"C:\Users\Administrator\Desktop\ERP-CRM\ERP.pem"
SERVER = "122.51.105.243"
USER = "ubuntu"

ssh = paramiko.SSHClient()
ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
ssh.connect(SERVER, username=USER, key_filename=KEY_FILE)

# 获取 index.html 中引用的所有文件
cmd = "sudo cat /opt/erp/frontend/index.html"
stdin, stdout, stderr = ssh.exec_command(cmd)
index_html = stdout.read().decode()

# 找出所有引用的 js 文件
js_files = re.findall(r'[\'"]?([^\'"]+\.js)[\'"]?', index_html)
print("Index HTML references:", js_files)

# 检查 Colors 文件
cmd2 = "sudo cat /opt/erp/frontend/assets/Colors-VQVYF9DT.js"
stdin2, stdout2, stderr2 = ssh.exec_command(cmd2)
print("\nColors-VQVYF9DT.js content:")
print(stdout2.read().decode()[:500])

cmd3 = "sudo cat /opt/erp/frontend/assets/Colors-1tUBKWRU.js"
stdin3, stdout3, stderr3 = ssh.exec_command(cmd3)
print("\nColors-1tUBKWRU.js content:")
print(stdout3.read().decode()[:500])

ssh.close()
