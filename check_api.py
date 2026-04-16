#!/usr/bin/env python3
import json, urllib.request

tables = ['款号颜色', 'basic_colors', 'genericRecord']
for t in tables:
    url = f'http://localhost:3000/api/crud/{urllib.parse.quote(t)}'
    try:
        with urllib.request.urlopen(url) as r:
            data = json.loads(r.read())
        print(f'{t}: {len(data)} records')
        if data:
            print(f'  Sample: {json.dumps(data[0], ensure_ascii=False)[:200]}')
    except Exception as e:
        print(f'{t}: ERROR - {e}')
