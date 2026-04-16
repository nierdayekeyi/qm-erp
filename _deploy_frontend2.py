import paramiko
import sys
import io
import os

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

KEY_FILE = r"C:\Users\Administrator\Desktop\ERP-CRM\ERP.pem"
SERVER = "122.51.105.243"
USER = "ubuntu"

LOCAL_DIST = r"C:\Users\Administrator\Desktop\ERP-CRM\app\dist"

ssh = paramiko.SSHClient()
ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
ssh.connect(SERVER, username=USER, key_filename=KEY_FILE)

# 上传 dist
sftp = ssh.open_sftp()

for root, dirs, files in os.walk(LOCAL_DIST):
    for file in files:
        local_path = os.path.join(root, file)
        rel_path = os.path.relpath(local_path, LOCAL_DIST)
        remote_path = f"/home/{USER}/erp-dist/{rel_path}"
        
        # 创建目录
        remote_dir = os.path.dirname(remote_path)
        try:
            sftp.stat(remote_dir)
        except:
            sftp.mkdir(remote_dir)
        
        sftp.put(local_path, remote_path)

sftp.close()

# 替换前端
cmds = [
    f"sudo rm -rf /opt/erp/frontend",
    f"sudo mv /home/{USER}/erp-dist /opt/erp/frontend",
    f"sudo chown -R www-data:www-data /opt/erp/frontend"
]

for cmd in cmds:
    stdin, stdout, stderr = ssh.exec_command(cmd)
    print(stdout.read().decode())
    err = stderr.read().decode()
    if err:
        print(err)

ssh.close()
print("Done!")
