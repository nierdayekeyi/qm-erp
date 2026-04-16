#!/bin/bash
echo "=== styles 表 ==="
curl -s "http://localhost:3000/api/crud/styles" | python3 -c "
import sys,json
d=json.load(sys.stdin)
print('Total:', len(d))
for r in d[:3]:
    print('styleNo:', r.get('styleNo'), '| name:', r.get('name'))
"
echo "=== basic_style_type 表 ==="
curl -s "http://localhost:3000/api/crud/basic_style_type" | python3 -c "
import sys,json
d=json.load(sys.stdin)
print('Total:', len(d))
for r in d[:3]:
    print('name:', r.get('name'), '| data:', r.get('data'))
"
