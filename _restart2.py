import paramiko
import time
import sys
import os

os.environ['PYTHONIOENCODING'] = 'utf-8'

KEY_FILE = r"C:\Users\Administrator\Desktop\ERP-CRM\ERP.pem"
SERVER = "122.51.105.243"
USER = "ubuntu"

ssh = paramiko.SSHClient()
ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
ssh.connect(SERVER, username=USER, key_filename=KEY_FILE)

def run(cmd, timeout=60):
    stdin, stdout, stderr = ssh.exec_command(cmd, timeout=timeout)
    out = stdout.read().decode('utf-8', errors='replace')
    err = stderr.read().decode('utf-8', errors='replace')
    return out + err

def log(msg):
    print(msg.encode('utf-8', errors='replace').decode('utf-8', errors='replace'), flush=True)

# Check processes
print("=== PROCESSES ===", flush=True)
r = run("sudo docker exec erp-api ps aux")
print(r[:500], flush=True)

# Kill the npm/node process
r2 = run("sudo docker exec erp-api sh -c 'ps aux | grep node | grep dist | awk \"{print \\$1}\" | xargs kill -9 2>/dev/null; echo done'")
print("kill:", r2, flush=True)

time.sleep(3)

# Start fresh
r3 = run("sudo docker exec -d erp-api sh -c 'node /app/dist/main >> /proc/1/fd/1 2>&1'")
print("start:", r3, flush=True)

time.sleep(8)

# Check docker logs
print("\n=== LOGS ===", flush=True)
r4 = run("sudo docker logs erp-api --tail 10 2>&1")
print(r4[:1000].encode('ascii','replace').decode('ascii'), flush=True)

# Test API
print("\n=== TEST POST ===", flush=True)
sftp = ssh.open_sftp()
import json as jsonlib
payload = {"name": "测试客户A", "contactType": "客户", "phone": "13812345678"}
with sftp.open('/tmp/p.json', 'w') as f:
    f.write(jsonlib.dumps(payload, ensure_ascii=False))
sftp.close()

import urllib.parse
store = urllib.parse.quote("往来单位")
r5 = run(f"curl -s -X POST http://localhost:3000/api/auth/login -H 'Content-Type: application/json' -d '{{\"username\":\"admin\",\"password\":\"admin123\"}}'")
try:
    token = jsonlib.loads(r5)['access_token']
    r6 = run(f"curl -s -X POST http://localhost:3000/api/crud/{store} -H 'Content-Type: application/json' -H 'Authorization: Bearer {token}' -d @/tmp/p.json")
    print("POST result:", r6[:500], flush=True)
    r7 = run(f"curl -s http://localhost:3000/api/crud/{store} -H 'Authorization: Bearer {token}'")
    print("GET result:", r7[:500], flush=True)
except Exception as e:
    print("Error:", e, flush=True)

ssh.close()
