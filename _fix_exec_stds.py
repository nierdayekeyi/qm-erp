import subprocess

# 查询数据
result = subprocess.run([
    'ssh', '-i', 'C:/Users/Administrator/Desktop/ERP-CRM/ERP.pem',
    'ubuntu@122.51.105.243',
    'sudo docker exec erp-postgres psql -U erp_user -d erp_db -c SELECT id, data FROM exec_stds;
], capture_output=True, text=True)

print("Current data:")
print(result.stdout)

# 迁移旧数据
update = subprocess.run([
    'ssh', '-i', 'C:/Users/Administrator/Desktop/ERP-CRM/ERP.pem',
    'ubuntu@122.51.105.243',
    'sudo docker exec erp-postgres psql -U erp_user -d erp_db -c UPDATE exec_stds SET data = jsonb_build_object(styleType, data->>款式类型, name, data->>执行标准名称) WHERE data ?款式类型;
], capture_output=True, text=True)

print("Update result:")
print(update.stdout, update.stderr)

# 验证
verify = subprocess.run([
    'ssh', '-i', 'C:/Users/Administrator/Desktop/ERP-CRM/ERP.pem',
    'ubuntu@122.51.105.243',
    'curl -s http://localhost:3000/api/crud/exec_stds'
], capture_output=True, text=True)

print("API result:")
print(verify.stdout)
