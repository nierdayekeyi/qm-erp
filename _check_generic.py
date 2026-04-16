#!/usr/bin/env python3
import subprocess, json

tables = [
    '版号名称', '版号', '名称', '款式类型', '款式类型管理',
    '款号颜色', '款号', '基本款号', '基本款式',
    'basic_style_type', 'basic_style_no', 'styles', '版号管理'
]

for t in tables:
    try:
        r = subprocess.run(
            ['curl', '-s', f'http://localhost:3000/api/crud/{t}'],
            capture_output=True, text=True, timeout=5
        )
        d = json.loads(r.stdout)
        print(f'{t}: {len(d)} 条')
        if d:
            print(f'  示例: {d[0]}')
    except Exception as e:
        print(f'{t}: 错误 - {e}')
