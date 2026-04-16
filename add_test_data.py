#!/usr/bin/env python3
import json
import urllib.request

# fabrics data
fabrics = ['棉布', '涤纶', '丝绸', '羊毛', '麻布', '牛仔布', '针织布', '梭织布']
suppliers = ['供应商A', '供应商B', '供应商C', '供应商D', '供应商E']

for name in fabrics:
    data = json.dumps({'name': name}).encode()
    req = urllib.request.Request('http://localhost:3000/api/crud/fabrics', data=data, headers={'Content-Type': 'application/json'})
    try:
        resp = urllib.request.urlopen(req).read().decode()
        print(f'fabrics {name}: OK')
    except Exception as e:
        print(f'fabrics {name}: {e}')

for name in suppliers:
    data = json.dumps({'data': {'name': name}, 'name': name}).encode()
    req = urllib.request.Request('http://localhost:3000/api/crud/basic_supplier', data=data, headers={'Content-Type': 'application/json'})
    try:
        resp = urllib.request.urlopen(req).read().decode()
        print(f'supplier {name}: OK')
    except Exception as e:
        print(f'supplier {name}: {e}')
