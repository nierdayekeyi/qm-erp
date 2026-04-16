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

# 修复映射：execStds -> execStd
fix_cmd = "sudo docker exec erp-api sed -i \"s/'exec_stds': 'execStds',/'exec_stds': 'execStd',/\" /app/dist/modules/erp/erp.service.js"
stdin, stdout, stderr = ssh.exec_command(fix_cmd)
print("Fix result:", stdout.read().decode(), stderr.read().decode())

# 重启 API
ssh.exec_command("sudo docker restart erp-api")
print("\nAPI restarted")

# 等待并验证
ssh.exec_command("sleep 5 && curl -s 'http://localhost:3000/api/crud/exec_stds'")
stdin2, stdout2, stderr2 = ssh.exec_command("sleep 5 && curl -s 'http://localhost:3000/api/crud/exec_stds'")
print("\nAPI result:", stdout2.read().decode())

ssh.close()
