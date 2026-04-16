import os
import paramiko
import glob

KEY_FILE = r"C:\Users\Administrator\Desktop\ERP-CRM\ERP.pem"
SERVER = "122.51.105.243"
LOCAL_DIR = r"C:\Users\Administrator\Desktop\ERP-CRM\app\dist"
REMOTE_DIR = "/tmp/erp-frontend-new"

ssh = paramiko.SSHClient()
ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
ssh.connect(SERVER, username="ubuntu", key_filename=KEY_FILE)
sftp = ssh.open_sftp()

# 上传所有文件
for root, dirs, files in os.walk(LOCAL_DIR):
    for file in files:
        local_path = os.path.join(root, file)
        rel_path = os.path.relpath(local_path, LOCAL_DIR)
        remote_path = os.path.join(REMOTE_DIR, rel_path)
        
        # 确保目录存在
        remote_dir = os.path.dirname(remote_path)
        try:
            sftp.stat(remote_dir)
        except:
            # 创建目录
            parts = remote_dir.split('/')
            for i in range(1, len(parts)+1):
                try:
                    sftp.mkdir('/'.join(parts[:i]))
                except:
                    pass
        
        print(f"Uploading {rel_path}...")
        sftp.put(local_path, remote_path)

sftp.close()
ssh.close()
print("Done!")
