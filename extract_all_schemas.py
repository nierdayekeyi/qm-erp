import os, json

api_dir = r'C:\Users\Administrator\Desktop\ERP-CRM\.workbuddy\jiandaoyun-forms\api-schema'
out_dir = r'C:\Users\Administrator\Desktop\ERP-CRM\.workbuddy\jiandaoyun-forms\schema-extracted'
os.makedirs(out_dir, exist_ok=True)

SKIP_TYPES = {'subform', 'button', 'divider', 'image', 'file', 'phone', 'email', 'signature', 'user', 'usergroup', 'location', 'address'}

def extract_fields(items, prefix=''):
    fields = []
    for item in items:
        if not isinstance(item, dict):
            continue
        label = item.get('label', '')
        # 跳过系统隐藏字段
        if label.startswith('_') or item.get('labelHidden', False):
            continue
        widget = item.get('widget', {})
        wtype = widget.get('type', 'text')
        if wtype in SKIP_TYPES:
            continue
        # 子表
        if wtype == 'subform':
            sub_items = widget.get('items', [])
            sub_fields = extract_fields(sub_items, prefix=label + '.')
            fields.extend(sub_fields)
            continue
        # 只保留主字段（非子表内的）
        if not prefix:
            required = not widget.get('allowBlank', True)
            fields.append({
                'label': label,
                'type': wtype,
                'required': required,
            })
    return fields

for fn in sorted(os.listdir(api_dir)):
    if not fn.endswith('.json'):
        continue
    name = fn.replace('-schema.json', '').replace('-schema', '')
    in_path = os.path.join(api_dir, fn)
    out_path = os.path.join(out_dir, fn)
    if os.path.exists(out_path):
        continue
    try:
        with open(in_path, 'r', encoding='utf-8') as f:
            data = json.load(f)
        content = data.get('content', {})
        items = content.get('items', [])
        fields = extract_fields(items)
        result = {'name': name, 'fields': fields, 'count': len(fields)}
        with open(out_path, 'w', encoding='utf-8') as f:
            json.dump(result, f, ensure_ascii=False, indent=2)
        print(f'{name}: {len(fields)} visible fields')
    except Exception as e:
        print(f'ERROR {fn}: {e}')

print('\nDone.')
