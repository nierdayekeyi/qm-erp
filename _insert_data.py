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

# 添加测试数据
cmd = "sudo docker exec erp-postgres psql -U erp_user -d erp_db -c \"INSERT INTO exec_stds (id, name, styleType, createdAt, updatedAt) VALUES (gen_random_uuid()::text, 'A', '上装', NOW(), NOW()), (gen_random_uuid()::text, 'B', '下装', NOW(), NOW()), (gen_random_uuid()::text, 'C', '套装', NOW(), NOW());\""
stdin, stdout, stderr = ssh.exec_command(cmd)
print("Insert result:", stdout.read().decode())

# 验证 API
cmd2 = "curl -s 'http://localhost:3000/api/crud/exec_stds'"
stdin2, stdout2, stderr2 = ssh.exec_command(cmd2)
print("\nAPI result:", stdout2.read().decode())

ssh.close()
