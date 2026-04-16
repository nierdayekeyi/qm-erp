import paramiko

KEY_FILE = r"C:\Users\Administrator\Desktop\ERP-CRM\ERP.pem"
SERVER = "122.51.105.243"
USER = "ubuntu"

seed_script = r"""
const { PrismaClient } = require('.prisma/client');
const bcrypt = require('bcrypt');
const p = new PrismaClient();
(async () => {
  try {
    const h = await bcrypt.hash('admin123', 10);
    const u = await p.user.create({ data: { username: 'admin', password: h, realName: '管理员', role: 'ADMIN' }});
    console.log('Created admin:', u.username, u.id);
  } catch(e) {
    console.log('Error:', e.message);
  }
  await p.$disconnect();
})();
"""

ssh = paramiko.SSHClient()
ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
ssh.connect(SERVER, username=USER, key_filename=KEY_FILE)

sftp = ssh.open_sftp()
with sftp.open('/tmp/seed.js', 'w') as f:
    f.write(seed_script)
sftp.close()

stdin, stdout, stderr = ssh.exec_command('sudo docker exec erp-api node /app/../tmp/seed.js 2>&1 || sudo docker exec -w /app erp-api node /tmp/seed.js 2>&1 || sudo docker exec erp-api sh -c "node /tmp/seed.js" 2>&1')
print(stdout.read().decode())
print(stderr.read().decode())

# Actually copy the file into the container first
stdin2, stdout2, stderr2 = ssh.exec_command('sudo docker cp /tmp/seed.js erp-api:/app/seed.js && sudo docker exec erp-api node /app/seed.js 2>&1')
print(stdout2.read().decode())
print(stderr2.read().decode())

ssh.close()
