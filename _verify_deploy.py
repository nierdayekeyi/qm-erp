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

# 检查前端文件
stdin, stdout, stderr = ssh.exec_command("ls -la /opt/erp/frontend/assets/ | head -10")
print("=== Frontend assets ===")
print(stdout.read().decode())

# 检查 ExecStd 页面是否存在
stdin2, stdout2, stderr2 = ssh.exec_command("ls /opt/erp/frontend/assets/ | grep -E 'ExecStd|Composition|SafetyCategory|Parts'")
print("=== Updated pages ===")
print(stdout2.read().decode())

# 测试 API
stdin3, stdout3, stderr3 = ssh.exec_command("curl -s http://localhost/api/crud/basic_composition 2>/dev/null | head -c 500")
print("=== API test (basic_composition) ===")
print(stdout3.read().decode())

ssh.close()
