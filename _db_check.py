import subprocess

# 查询表结构
cmd = ['ssh', '-i', 'C:/Users/Administrator/Desktop/ERP-CRM/ERP.pem',
       'ubuntu@122.51.105.243',
       'sudo docker exec erp-postgres psql -U erp_user -d erp_db -c "SELECT column_name, data_type FROM information_schema.columns WHERE table_name = \'exec_stds\';"']
result = subprocess.run(cmd, capture_output=True, text=True, encoding='utf-8')
print("exec_stds columns:")
print(result.stdout)

# 查询所有表
cmd2 = ['ssh', '-i', 'C:/Users/Administrator/Desktop/ERP-CRM/ERP.pem',
        'ubuntu@122.51.105.243',
        'sudo docker exec erp-postgres psql -U erp_user -d erp_db -c "SELECT tablename FROM pg_tables WHERE schemaname = \'public\';"']
result2 = subprocess.run(cmd2, capture_output=True, text=True, encoding='utf-8')
print("\nAll tables:")
print(result2.stdout)
