#!/usr/bin/env python3
import subprocess

# SSH 执行 SQL 迁移
cmd = [
    'ssh', '-i', 'C:/Users/Administrator/Desktop/ERP-CRM/ERP.pem',
    'ubuntu@122.51.105.243',
    'sudo docker exec erp-postgres psql -U erp_user -d erp_db -c "UPDATE exec_stds SET data = jsonb_build_object(' +
    "'styleType'" + ', (data->>' + "'款式类型'" + ')::text, ' +
    "'name'" + ', (data->>' + "'执行标准名称'" + ')::text) WHERE data ? ' + "'款式类型'" + ';"'
]

result = subprocess.run(' '.join(cmd), shell=True, capture_output=True, text=True)
print("UPDATE result:", result.stdout, result.stderr)

# 验证
cmd2 = [
    'ssh', '-i', 'C:/Users/Administrator/Desktop/ERP-CRM/ERP.pem',
    'ubuntu@122.51.105.243',
    'curl -s http://localhost:3000/api/crud/exec_stds'
]
result2 = subprocess.run(' '.join(cmd2), shell=True, capture_output=True, text=True)
print("API result:", result2.stdout)
