import paramiko
import time

KEY_FILE = r"C:\Users\Administrator\Desktop\ERP-CRM\ERP.pem"
SERVER = "122.51.105.243"
USER = "ubuntu"

ssh = paramiko.SSHClient()
ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
ssh.connect(SERVER, username=USER, key_filename=KEY_FILE)

def run(cmd, timeout=30):
    stdin, stdout, stderr = ssh.exec_command(cmd, timeout=timeout)
    return stdout.read().decode() + stderr.read().decode()

# Kill old node process and start new
print("Killing old process...")
r = run("sudo docker exec erp-api sh -c 'pkill -f \"node dist\" 2>/dev/null; sleep 2; nohup node /app/dist/main > /tmp/app.log 2>&1 & echo STARTED'")
print(r)

time.sleep(8)

# Check log
print("\nApp log:")
r2 = run("sudo docker exec erp-api cat /tmp/app.log 2>&1")
print(r2[-1000:])

ssh.close()
