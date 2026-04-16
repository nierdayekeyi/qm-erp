#!/usr/bin/env python3
import subprocess, json, sys

tables = [
    ('款号颜色', '款号', 'data.款号'),
    ('styles', '裁剪版号', 'styleNo'),
    ('basic_style_type', '款式类型', 'name'),
    ('exec_stds', '执行标准', 'name'),
    ('basic_safety_category', '安全技术类别', 'name'),
    ('basic_colors', '衣服颜色', 'color'),
    ('fabrics', '面料名称', 'name'),
    ('basic_supplier', '面料供应商', 'name'),
    ('basic_part', '部位', 'name'),
    ('basic_composition', '成分', 'name'),
]

for table, field, key in tables:
    try:
        r = subprocess.run(
            ['curl', '-s', f'http://localhost:3000/api/crud/{table}'],
            capture_output=True, text=True, timeout=5
        )
        data = json.loads(r.stdout) if r.stdout.strip() else []
        print(f'{field} ({table}): {len(data)} 条')
        if data:
            vals = []
            for item in data:
                v = None
                if '.' in key:
                    parts = key.split('.')
                    v = item
                    for p in parts:
                        v = v.get(p) if isinstance(v, dict) else None
                else:
                    v = item.get(key)
                if v:
                    vals.append(str(v))
            print(f'  值: {vals[:5]}')
        else:
            print(f'  数据为空！')
    except Exception as e:
        print(f'{field}: 错误 - {e}')
