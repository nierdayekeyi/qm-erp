# -*- coding: utf-8 -*-
import json, os

api_dir = r'C:\Users\Administrator\Desktop\ERP-CRM\.workbuddy\jiandaoyun-forms\api-schema'

def get_schema(name):
    path = os.path.join(api_dir, f'{name}-schema.json')
    with open(path, encoding='utf-8') as f:
        return json.load(f)

def show_all(data, form_name):
    content = data.get('content', {})
    items = content.get('items', [])

    main_fields = []
    subform_list = []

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
        if typ == 'subform':
            # 子表字段在 w.items 里
            sub_fields = []
            for sf_item in w.get('items', []):
                sf_label = sf_item.get('label', '')
                sf_w = sf_item.get('widget', {})
                sf_visible = sf_w.get('visible', True) is not False
                sf_type = sf_w.get('type', 'text')
                sf_required = not sf_w.get('allowBlank', True)
                if sf_visible and sf_label and not sf_label.startswith('_'):
                    sub_fields.append({'label': sf_label, 'type': sf_type, 'required': sf_required})
            subform_list.append({'label': label, 'fields': sub_fields})
        elif typ in ['user', 'usergroup', 'image', 'file', 'signature', 'separator']:
            continue
        else:
            if typ == 'combo':
                typ = 'select'
            if typ == 'datetime':
                typ = 'date'
            main_fields.append({'label': label, 'type': typ, 'required': required})

    print(f"\n{'='*70}")
    print(f"[{form_name}]")
    print(f"  主表字段({len(main_fields)}个):")
    for f in main_fields:
        r = '(必填)' if f['required'] else ''
        print(f"    {f['label']} [{f['type']}] {r}")
    print(f"  子表({len(subform_list)}个):")
    for sf in subform_list:
        print(f"    「{sf['label']}」({len(sf['fields'])}字段)")
        for f in sf['fields'][:15]:
            r = '(必填)' if f['required'] else ''
            print(f"      {f['label']} [{f['type']}] {r}")
        if len(sf['fields']) > 15:
            print(f"      ... 还有{len(sf['fields'])-15}个")

forms = [
    '销售订单', '服装销售', '退货管理', '面料进货', '面料订货',
    '发货账本', '收货账本', '员工预支', '辅料信息', '面料信息',
    '横机生产计划', '后道报废返工账本', '库存盘点', '裁剪领料分配', '生产计划',
    '车间报废账本', '成品入库', '成衣进货', '成衣退货',
    '销售款号', '月工资单', '重要事项审批申请单',
    '员工薪资', '费用账本', '报销单', '调账单', '收款账号'
]

for form in forms:
    try:
        data = get_schema(form)
        show_all(data, form)
    except Exception as e:
        print(f"  错误: {e}")
