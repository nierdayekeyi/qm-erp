import paramiko
import sys
import io

# Fix stdout encoding for Chinese characters
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

KEY_FILE = r"C:\Users\Administrator\Desktop\ERP-CRM\ERP.pem"
SERVER = "122.51.105.243"
USER = "ubuntu"
LOCAL_SCHEMA = r"C:\Users\Administrator\Desktop\ERP-CRM\server\prisma\schema.prisma"
REMOTE_HOST_SCHEMA = "/home/ubuntu/schema.prisma"
REMOTE_CONTAINER_SCHEMA = "/app/prisma/schema.prisma"

def run_ssh(ssh_client, cmd, timeout=120):
    stdin, stdout, stderr = ssh_client.exec_command(cmd, timeout=timeout)
    return stdout.read().decode() + stderr.read().decode()

ssh = paramiko.SSHClient()
ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
ssh.connect(SERVER, username=USER, key_filename=KEY_FILE)

# 上传到主机 /tmp
print("Uploading schema.prisma to host...")
sftp = ssh.open_sftp()
sftp.put(LOCAL_SCHEMA, REMOTE_HOST_SCHEMA)
sftp.close()

# 复制到容器内
print("Copying to container...")
print(run_ssh(ssh, f"sudo docker cp {REMOTE_HOST_SCHEMA} erp-api:{REMOTE_CONTAINER_SCHEMA}"))

# 执行 prisma generate
print("\n--- Step 1: prisma generate ---")
print(run_ssh(ssh, "sudo docker exec erp-api sh -c 'cd /app && npx prisma generate 2>&1'"))

# 执行 prisma db push
print("\n--- Step 2: prisma db push ---")
print(run_ssh(ssh, "sudo docker exec erp-api sh -c 'cd /app && npx prisma db push --accept-data-loss 2>&1'"))

ssh.close()
print("\nDone!")
