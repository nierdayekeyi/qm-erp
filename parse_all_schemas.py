# -*- coding: utf-8 -*-
import json, os, re

api_dir = r'C:\Users\Administrator\Desktop\ERP-CRM\.workbuddy\jiandaoyun-forms\api-schema'

def parse_schema(schema_path):
    with open(schema_path, encoding='utf-8') as f:
        data = json.load(f)

    name = data.get('name', os.path.basename(schema_path).replace('-schema.json',''))
    content = data.get('content', {})
    items = content.get('items', [])

    subform_fields = {}
    for item in items:
        w = item.get('widget', {})
        if w.get('type') == 'subform':
            sub_fields = w.get('sub_fields', [])
            sf_list = []
            for sf in sub_fields:
                sf_label = sf.get('label', '')
                sf_type = sf.get('type', 'text')
                sf_required = not sf.get('allowBlank', True)
                sf_visible = sf.get('visible', True) is not False
                if sf_visible and sf_label and not sf_label.startswith('_'):
                    sf_list.append({'label': sf_label, 'type': sf_type, 'required': sf_required})
            subform_fields[item.get('label','')] = sf_list

    fields = []
    for item in items:
        w = item.get('widget', {})
        typ = w.get('type', 'text')
        label = item.get('label', '')
        visible = w.get('visible', True) is not False
        required = not w.get('allowBlank', True)
        if not visible:
            continue
        if label.startswith('_') or label in ['按钮', '图片', '物流回单', '客户订单原图']:
            continue
        if typ in ['user', 'usergroup', 'subform', 'image', 'file', 'signature']:
            continue
        if typ == 'combo':
            typ = 'select'
        fields.append({'label': label, 'type': typ, 'required': required})

    return {'name': name, 'fields': fields, 'subform_fields': subform_fields}

results = {}
for fn in os.listdir(api_dir):
    if fn.endswith('-schema.json'):
        path = os.path.join(api_dir, fn)
        parsed = parse_schema(path)
        results[parsed['name']] = parsed

for name in sorted(results.keys()):
    p = results[name]
    print(f"\n{'='*60}")
    print(f"[{name}] 字段数: {len(p['fields'])}")
    for f in p['fields']:
        req = '(必填)' if f['required'] else ''
        print(f"  {f['label']} [{f['type']}] {req}")
    if p['subform_fields']:
        for sf_name, sf_list in p['subform_fields'].items():
            print(f"  子表「{sf_name}」({len(sf_list)}字段)")
            for sf in sf_list[:10]:
                print(f"    {sf['label']} [{sf['type']}]")
            if len(sf_list) > 10:
                print(f"    ... 还有{len(sf_list)-10}字段")
