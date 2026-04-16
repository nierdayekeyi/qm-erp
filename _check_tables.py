#!/usr/bin/env python3
import subprocess, json

# 测试 genericRecord 表的数据格式
tables = ['款号颜色', 'styles', 'basic_style_type', 'exec_stds', 'fabrics']

for t in tables:
    r = subprocess.run(['curl', '-s', f'http://localhost:3000/api/crud/{t}'], capture_output=True)
    try:
        data = json.loads(r.stdout)
        item = data[0] if data else {}
        print(f'{t}: {len(data)}条, 首条 keys={list(item.keys())}')
        if 'data' in item:
            d = item['data']
            if isinstance(d, str):
                print(f'  data是字符串! 解析: {json.loads(d) if d else "empty"}')
            else:
                print(f'  data是对象: {d}')
    except Exception as e:
        print(f'{t}: 错误 {e}')
