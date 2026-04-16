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

# 检查 Prisma schema 是否有 execStds 模型
cmd = "sudo docker exec erp-postgres psql -U erp_user -d erp_db -c \"SELECT tablename FROM pg_tables WHERE schemaname='public';\""
stdin, stdout, stderr = ssh.exec_command(cmd)
print("Tables:", stdout.read().decode())

# 检查 exec_stds 表结构
cmd2 = "sudo docker exec erp-postgres psql -U erp_user -d erp_db -c \"SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'exec_stds';\""
stdin2, stdout2, stderr2 = ssh.exec_command(cmd2)
print("\nexec_stds columns:", stdout2.read().decode())

ssh.close()
