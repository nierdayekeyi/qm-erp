import os
import paramiko

KEY_FILE = r"C:\Users\Administrator\Desktop\ERP-CRM\ERP.pem"
SERVER = "122.51.105.243"
LOCAL_DIR = r"C:\Users\Administrator\Desktop\ERP-CRM\app\dist"

ssh = paramiko.SSHClient()
ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
ssh.connect(SERVER, username="ubuntu", key_filename=KEY_FILE)
sftp = ssh.open_sftp()

# 清理旧目录
try:
    sftp.stat("/tmp/erp-new")
    stdin, stdout, stderr = ssh.exec_command("rm -rf /tmp/erp-new")
    print(stdout.read().decode())
except:
    pass

# 创建目录
sftp.mkdir("/tmp/erp-new")
sftp.mkdir("/tmp/erp-new/assets")

# 上传 index.html
print("Uploading index.html...")
local_index = os.path.join(LOCAL_DIR, "index.html").replace("\\", "/")
sftp.put(local_index, "/tmp/erp-new/index.html")

# 上传 assets 目录
assets_local = os.path.join(LOCAL_DIR, "assets").replace("\\", "/")
for f in os.listdir(assets_local):
    print(f"Uploading assets/{f}...")
    sftp.put(os.path.join(assets_local, f).replace("\\", "/"), f"/tmp/erp-new/assets/{f}")

sftp.close()
ssh.close()
print("Done!")
