# -*- coding: utf-8 -*-
import json, os

api_dir = r'C:\Users\Administrator\Desktop\ERP-CRM\.workbuddy\jiandaoyun-forms\api-schema'

def get_schema(name):
    path = os.path.join(api_dir, f'{name}-schema.json')
    with open(path, encoding='utf-8') as f:
        return json.load(f)

def show_subforms(data, form_name):
    content = data.get('content', {})
    items = content.get('items', [])
    print(f"\n{'='*60}")
    print(f"[{form_name}] 子表详情:")
    for item in items:
        w = item.get('widget', {})
        if w.get('type') == 'subform':
            label = item.get('label', '')
            sub_fields = w.get('sub_fields', [])
            print(f"\n  子表: {label} ({len(sub_fields)}字段)")
            for sf in sub_fields:
                visible = sf.get('visible', True) is not False
                sf_label = sf.get('label', '')
                sf_type = sf.get('type', 'text')
                sf_required = not sf.get('allowBlank', True)
                marker = '(必填)' if sf_required else ''
                if sf_label and not sf_label.startswith('_'):
                    print(f"    {sf_label} [{sf_type}] {marker}")

forms_to_check = [
    '服装销售', '销售订单', '退货管理', '面料进货',
    '发货账本', '收货账本', '员工预支', '辅料信息',
    '横机生产计划', '套口发货记录', '后道报废返工账本',
    '库存盘点', '裁剪领料分配', '生产计划'
]

for form in forms_to_check:
    try:
        data = get_schema(form)
        show_subforms(data, form)
    except Exception as e:
        print(f"  错误: {e}")
