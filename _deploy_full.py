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

# 上传新构建
print("Uploading...")
stdin, stdout, stderr = ssh.exec_command(f'scp -r -i {KEY_FILE} C:/Users/Administrator/Desktop/ERP-CRM/app/dist/* ubuntu@{SERVER}:/tmp/erp-dist/')
print(stdout.read().decode(), stderr.read().decode())

# 删除旧前端目录并移动新目录
print("Deploying...")
stdin2, stdout2, stderr2 = ssh.exec_command(f'sudo rm -rf /opt/erp/frontend && sudo mv /tmp/erp-dist /opt/erp/frontend && sudo chown -R www-data:www-data /opt/erp/frontend')
print(stdout2.read().decode(), stderr2.read().decode())

# 重启服务
print("Restarting nginx and API...")
stdin3, stdout3, stderr3 = ssh.exec_command('sudo systemctl restart nginx && sudo docker restart erp-api')
print(stdout3.read().decode(), stderr3.read().decode())

# 验证文件
print("\nVerifying files...")
stdin4, stdout4, stderr4 = ssh.exec_command('ls /opt/erp/frontend/assets/ | wc -l')
print(f"Total files: {stdout4.read().decode().strip()}")

ssh.close()
print("Done!")
