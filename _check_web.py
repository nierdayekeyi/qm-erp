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

# 检查 Nginx 配置
stdin, stdout, stderr = ssh.exec_command("cat /etc/nginx/conf.d/erp.conf 2>/dev/null || cat /etc/nginx/sites-enabled/default 2>/dev/null || cat /etc/nginx/nginx.conf")
print("=== Nginx config ===")
print(stdout.read().decode())

# 检查 /app 目录
stdin2, stdout2, stderr2 = ssh.exec_command("ls -la /app 2>/dev/null || ls -la /var/www 2>/dev/null")
print("\n=== /app or /var/www ===")
print(stdout2.read().decode())

ssh.close()
