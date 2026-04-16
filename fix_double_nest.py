#!/usr/bin/env python3
import json
import urllib.request

API = 'http://localhost:3000/api/crud/%E6%AC%BE%E5%8F%B2%E9%A2%9C%E8%89%B2'

def patch_record(id, fixed_data):
    data = json.dumps(fixed_data).encode()
    req = urllib.request.Request(f'http://localhost:3000/api/crud/%E6%AC%BE%E5%8F%B2%E9%A2%9C%E8%89%B2/{id}',
                                 data=data, headers={'Content-Type':'application/json'})
    try:
        resp = urllib.request.urlopen(req)
        print(f'  OK: {id}')
    except Exception as e:
        print(f'  FAIL: {id} - {e}')

# 获取所有记录
with urllib.request.urlopen(API) as r:
    records = json.loads(r.read())

fixed = 0
for rec in records:
    d = rec.get('data', {})
    # 双重嵌套：data.data.xxx
    if isinstance(d, dict) and 'data' in d and isinstance(d['data'], dict):
        inner = d['data']
        # 如果内层没有 'data' 键，说明是错误的嵌套
        if 'data' not in inner:
            print(f'Fixing double-nested: {rec["id"]} -> {inner}')
            patch_record(rec['id'], inner)
            fixed += 1
        else:
            print(f'Already broken beyond repair: {rec["id"]}')
    else:
        print(f'Skip (OK or already correct): {rec["id"]}')

print(f'\nFixed {fixed} records')
