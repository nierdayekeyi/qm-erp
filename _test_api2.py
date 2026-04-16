import paramiko
import json
import urllib.parse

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
    print("TOKEN OK")
    
    # URL encode chinese
    store = urllib.parse.quote("往来单位")
    print(f"Encoded store: {store}")
    
    # 2. GET records
    print("\n=== GET /api/crud/{store} ===")
    r2 = run(f"curl -sv http://localhost:3000/api/crud/{store} -H 'Authorization: Bearer {token}' 2>&1")
    print(r2[:500])
    
    # 3. POST via json file
    import json as jsonlib
    payload = {"name": "测试客户", "contactType": "客户", "phone": "13800138000"}
    sftp = ssh.open_sftp()
    with sftp.open('/tmp/post_body.json', 'w') as f:
        f.write(jsonlib.dumps(payload, ensure_ascii=False))
    sftp.close()
    
    print(f"\n=== POST /api/crud/{store} ===")
    r3 = run(f"curl -s -X POST http://localhost:3000/api/crud/{store} -H 'Content-Type: application/json' -H 'Authorization: Bearer {token}' -d @/tmp/post_body.json 2>&1")
    print(r3[:500])
    
    # 4. GET again
    print(f"\n=== GET /api/crud/{store} after POST ===")
    r4 = run(f"curl -s http://localhost:3000/api/crud/{store} -H 'Authorization: Bearer {token}' 2>&1")
    print(r4[:500])
    
except Exception as e:
    import traceback
    traceback.print_exc()

ssh.close()
