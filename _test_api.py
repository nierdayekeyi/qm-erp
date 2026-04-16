import paramiko
import json

KEY_FILE = r"C:\Users\Administrator\Desktop\ERP-CRM\ERP.pem"
SERVER = "122.51.105.243"
USER = "ubuntu"

ssh = paramiko.SSHClient()
ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
ssh.connect(SERVER, username=USER, key_filename=KEY_FILE)

def run(cmd):
    stdin, stdout, stderr = ssh.exec_command(cmd)
    return stdout.read().decode() + stderr.read().decode()

# 1. Login
print("=== LOGIN ===")
r = run("""curl -s -X POST http://localhost:3000/api/auth/login -H 'Content-Type: application/json' -d '{"username":"admin","password":"admin123"}'""")
print(r)

try:
    token = json.loads(r)['access_token']
    print("TOKEN:", token[:30] + "...")
    
    # 2. GET records
    print("\n=== GET 往来单位 ===")
    r2 = run(f"curl -s http://localhost:3000/api/crud/往来单位 -H 'Authorization: Bearer {token}'")
    print(r2)
    
    # 3. POST a record
    print("\n=== POST 往来单位 ===")
    r3 = run(f"curl -s -X POST http://localhost:3000/api/crud/往来单位 -H 'Content-Type: application/json' -H 'Authorization: Bearer {token}' -d '{{\"name\":\"测试客户\",\"contactType\":\"客户\",\"phone\":\"13800138000\"}}'")
    print(r3)
    
    # 4. Verify GET again
    print("\n=== GET 往来单位 (after POST) ===")
    r4 = run(f"curl -s http://localhost:3000/api/crud/往来单位 -H 'Authorization: Bearer {token}'")
    print(r4)
    
except Exception as e:
    print("Error:", e)

ssh.close()
