import paramiko
import os

KEY_FILE = r"C:\Users\Administrator\Desktop\ERP-CRM\ERP.pem"
SERVER = "122.51.105.243"
USER = "ubuntu"
REMOTE_BASE = "/opt/erp/server"

# 本地文件 -> 远程路径
FILES = {
    r"C:\Users\Administrator\Desktop\ERP-CRM\server\src\modules\erp\erp.service.ts": f"{REMOTE_BASE}/src/modules/erp/erp.service.ts",
    r"C:\Users\Administrator\Desktop\ERP-CRM\server\src\modules\erp\erp.controller.ts": f"{REMOTE_BASE}/src/modules/erp/erp.controller.ts",
    r"C:\Users\Administrator\Desktop\ERP-CRM\server\src\modules\prisma\prisma.service.ts": f"{REMOTE_BASE}/src/modules/prisma/prisma.service.ts",
    r"C:\Users\Administrator\Desktop\ERP-CRM\server\prisma\schema.prisma": f"{REMOTE_BASE}/prisma/schema.prisma",
}

ssh = paramiko.SSHClient()
ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
ssh.connect(SERVER, username=USER, key_filename=KEY_FILE)
sftp = ssh.open_sftp()

for local_path, remote_path in FILES.items():
    if not os.path.exists(local_path):
        print(f"SKIP (not found): {local_path}")
        continue
    sftp.put(local_path, remote_path)
    print(f"UPLOADED: {local_path} -> {remote_path}")

sftp.close()
ssh.close()
print("Done!")
