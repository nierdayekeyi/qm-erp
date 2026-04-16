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

# 修复 getModelName - 添加 exec_stds 映射
fix_cmd = """sudo docker exec erp-api sed -i "s/'部位管理': 'basicPart',/'部位管理': 'basicPart',\\n            'exec_stds': 'execStds',/" /app/dist/modules/erp/erp.service.js"""
stdin, stdout, stderr = ssh.exec_command(fix_cmd)
print("Fix result:", stdout.read().decode(), stderr.read().decode())

# 验证修复
cmd2 = "sudo docker exec erp-api sed -n '400,415p' /app/dist/modules/erp/erp.service.js"
stdin2, stdout2, stderr2 = ssh.exec_command(cmd2)
print("\nAfter fix:", stdout2.read().decode())

# 重启 API
ssh.exec_command("sudo docker restart erp-api")
print("\nAPI restarted")

ssh.close()
