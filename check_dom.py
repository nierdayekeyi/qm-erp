import os, json

dom_dir = r'C:\Users\Administrator\Desktop\ERP-CRM\.workbuddy\jiandaoyun-forms\dom-fields'

forms = {}
for fn in sorted(os.listdir(dom_dir)):
    if fn.endswith('.json'):
        name = fn.replace('.json', '')
        with open(os.path.join(dom_dir, fn), 'r', encoding='utf-8') as f:
            data = json.load(f)
        if isinstance(data, list):
            forms[name] = data
            print(f'{name}: {len(data)} fields')
        elif isinstance(data, dict):
            fields = data.get('fields', [])
            forms[name] = fields
            print(f'{name}: {len(fields)} fields')

# 读取几个看看字段详情
print('\n=== 字段示例 ===')
for name in ['销售订单', '退货管理', '服装销售', '品牌管理']:
    if name in forms:
        print(f'\n{name}:')
        for f in forms[name][:5]:
            print(f'  {f}')
