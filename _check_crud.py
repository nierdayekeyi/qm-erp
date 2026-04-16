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

# 检查 CrudPage 文件
cmd = "sudo cat /opt/erp/frontend/assets/CrudPage-DDetXYdF.js"
stdin, stdout, stderr = ssh.exec_command(cmd)
content = stdout.read().decode()

# 检查关键代码
checks = [
    ('fieldMap.length', 'fieldMap.length'),
    ('handleAdd', 'handleAdd'),
    ('handleExport', 'handleExport'),
    ('searchFields.length', 'searchFields.length'),
    ('ActionButtons', 'ActionButtons'),
]

for key, pattern in checks:
    if pattern in content:
        print(f"[OK] Found: {key}")
    else:
        print(f"[MISSING] Not found: {key}")

ssh.close()
