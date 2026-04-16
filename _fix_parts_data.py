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

# 检查 generic_records 表
cmd = """sudo docker exec erp-postgres psql -U erp_user -d erp_db -c "SELECT COUNT(*) FROM generic_records;\""""
stdin, stdout, stderr = ssh.exec_command(cmd)
print("=== generic_records 记录数 ===")
print(stdout.read().decode())

# 检查 generic_records 中部位管理的数据
cmd2 = """sudo docker exec erp-postgres psql -U erp_user -d erp_db -c "SELECT id, \"storeName\", \"recordNo\", data FROM generic_records WHERE \"storeName\" = '部位管理';\""""
stdin2, stdout2, stderr2 = ssh.exec_command(cmd2)
print("\n=== generic_records 中部位管理数据 ===")
print(stdout2.read().decode())

ssh.close()
