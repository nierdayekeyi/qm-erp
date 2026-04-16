import os, json, re

dom_dir = r'C:\Users\Administrator\Desktop\ERP-CRM\.workbuddy\jiandaoyun-forms\dom-fields'
out_dir = r'C:\Users\Administrator\Desktop\ERP-CRM\.workbuddy\jiandaoyun-forms\dom-parsed'
os.makedirs(out_dir, exist_ok=True)

for fn in sorted(os.listdir(dom_dir)):
    if not fn.endswith('.json'):
        continue
    name = fn.replace('.json', '')
    with open(os.path.join(dom_dir, fn), 'r', encoding='utf-8') as f:
        data = json.load(f)

    # 提取 fx-field-layout 中的字段名
    # 格式: {'text': '*退货单位', 'class': 'fx-field-layout ... field'}
    # 或者: {'text': '字段名', 'class': 'field-label'}
    fields = []
    seen = set()
    for item in data:
        if not isinstance(item, dict):
            continue
        text = item.get('text', '').strip()
        cls = item.get('class', '')
        # 跳过按钮、空白、标签
        if not text or text in ('推荐字段', '字段回收站', 'field-label'):
            continue
        if 'fx-field-layout' in cls or 'field-label' in cls:
            # 去掉 * 前缀（必填标记）
            clean = text.lstrip('*').strip()
            if clean and clean not in seen:
                seen.add(clean)
                fields.append(clean)

    out = os.path.join(out_dir, fn)
    with open(out, 'w', encoding='utf-8') as f:
        json.dump({'name': name, 'fields': fields}, f, ensure_ascii=False, indent=2)
    print(f'{name}: {fields}')
