import os, json

dom_dir = r'C:\Users\Administrator\Desktop\ERP-CRM\.workbuddy\jiandaoyun-forms\dom-fields'
out_dir = r'C:\Users\Administrator\Desktop\ERP-CRM\.workbuddy\jiandaoyun-forms\dom-parsed-full'
os.makedirs(out_dir, exist_ok=True)

for fn in sorted(os.listdir(dom_dir)):
    if not fn.endswith('.json'):
        continue
    name = fn.replace('.json', '')
    with open(os.path.join(dom_dir, fn), 'r', encoding='utf-8') as f:
        data = json.load(f)

    fields = []
    seen = set()
    for item in data:
        if not isinstance(item, dict):
            continue
        text = item.get('text', '').strip()
        cls = item.get('class', '')
        # 跳过按钮、非字段内容
        if not text or text in ('推荐字段', '字段回收站', '_') or 'x-button' in cls or 'fx-ai' in cls or 'fx-field-recycle' in cls:
            continue
        # 提取字段名 (field-name 或 fx-field-layout 的 field-label)
        if 'field-name' in cls or ('fx-field-layout' in cls and 'field-label' not in cls):
            clean = text.lstrip('*_').strip()
            if clean and clean not in seen:
                seen.add(clean)
                # 判断必填
                required = text.startswith('*')
                fields.append({'label': clean, 'required': required})

    out = os.path.join(out_dir, fn)
    with open(out, 'w', encoding='utf-8') as f:
        json.dump({'name': name, 'fields': fields}, f, ensure_ascii=False, indent=2)
    print(f'{name}: {len(fields)} fields -> {[f["label"] for f in fields]}')
