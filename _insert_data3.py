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

# 用双引号包裹列名
cmd = '''sudo docker exec erp-postgres psql -U erp_user -d erp_db -c "INSERT INTO exec_stds (id, name, \\"styleType\\", \\"createdAt\\", \\"updatedAt\\") VALUES (gen_random_uuid(), 'A', '上装', NOW(), NOW())"'''
stdin, stdout, stderr = ssh.exec_command(cmd)
print("Insert 1:", stdout.read().decode(), stderr.read().decode())

cmd2 = '''sudo docker exec erp-postgres psql -U erp_user -d erp_db -c "INSERT INTO exec_stds (id, name, \\"styleType\\", \\"createdAt\\", \\"updatedAt\\") VALUES (gen_random_uuid(), 'B', '下装', NOW(), NOW())"'''
stdin2, stdout2, stderr2 = ssh.exec_command(cmd2)
print("Insert 2:", stdout2.read().decode(), stderr2.read().decode())

# 验证
cmd3 = "sudo docker exec erp-postgres psql -U erp_user -d erp_db -c 'SELECT * FROM exec_stds;'"
stdin3, stdout3, stderr3 = ssh.exec_command(cmd3)
print("\nDB result:", stdout3.read().decode())

# API
cmd4 = "curl -s 'http://localhost:3000/api/crud/exec_stds'"
stdin4, stdout4, stderr4 = ssh.exec_command(cmd4)
print("\nAPI result:", stdout4.read().decode())

ssh.close()
