import paramiko
import sys
import io
import os

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

KEY_FILE = r"C:\Users\Administrator\Desktop\ERP-CRM\ERP.pem"
SERVER = "122.51.105.243"
USER = "ubuntu"
REMOTE_FRONTEND = "/opt/erp/frontend"
REMOTE_TEMP = f"/home/{USER}/erp-dist-temp"

def run_ssh(ssh_client, cmd, timeout=60):
    stdin, stdout, stderr = ssh_client.exec_command(cmd, timeout=timeout)
    return stdout.read().decode() + stderr.read().decode()

ssh = paramiko.SSHClient()
ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
ssh.connect(SERVER, username=USER, key_filename=KEY_FILE)
sftp = ssh.open_sftp()

# 先上传到 home 目录
print("Uploading dist folder...")
local_dist = r"C:\Users\Administrator\Desktop\ERP-CRM\app\dist"

# 清理旧的
run_ssh(ssh, f"rm -rf {REMOTE_TEMP} && mkdir -p {REMOTE_TEMP}")

# 上传所有文件
for root, dirs, files in os.walk(local_dist):
    rel_path = os.path.relpath(root, local_dist)
    remote_root = REMOTE_TEMP if rel_path == "." else f"{REMOTE_TEMP}/{rel_path}"
    
    run_ssh(ssh, f"mkdir -p '{remote_root}'")
    
    for file in files:
        local_file = os.path.join(root, file)
        remote_file = f"{remote_root}/{file}"
        sftp.put(local_file, remote_file)

print("Upload complete!")

# 复制到 /opt/erp/frontend (需要 sudo)
print("\nCopying to /opt/erp/frontend...")
print(run_ssh(ssh, f"sudo rm -rf {REMOTE_FRONTEND} && sudo cp -r {REMOTE_TEMP} {REMOTE_FRONTEND} && sudo chown -R www-data:www-data {REMOTE_FRONTEND}"))

# 清理临时目录
print("\nCleaning up...")
run_ssh(ssh, f"rm -rf {REMOTE_TEMP}")

# 重启 Nginx
print("\nRestarting Nginx...")
print(run_ssh(ssh, "sudo systemctl restart nginx"))

sftp.close()
ssh.close()
print("\nDone!")
