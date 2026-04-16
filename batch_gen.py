# -*- coding: utf-8 -*-
"""根据简道云 schema 自动生成 TSX 文件"""
import json, os, re

api_dir = r'C:\Users\Administrator\Desktop\ERP-CRM\.workbuddy\jiandaoyun-forms\api-schema'
out_dir = r'C:\Users\Administrator\Desktop\ERP-CRM\app\src\pages'

# 简道云表单名 -> 新系统路径
FORM_MAP = {
    '付款单': ('finance', 'Payment'),
    '付款申请单': ('finance', 'PaymentApply'),
    '加工厂管理': ('basic', 'Factories'),
    '单位名称': ('basic', 'Contacts'),
    '发货账本': ('warehouse', 'FinishedIn'),
    '后道报废返工账本': ('postProcess', 'ScrapRework'),
    '后道收货任务单': ('tasks', 'PostReceipt'),
    '员工信息': ('employee', 'Info'),
    '员工薪资': ('employee', 'Salary'),
    '员工预支': ('employee', 'Advance'),
    '品牌管理': ('sales', 'Brands'),
    '外发工艺管理': ('basic', 'OutsourceCraft'),
    '安全技术类别管理': ('basic', 'SafetyCategory'),
    '工艺信息': ('craft', 'Info'),
    '工艺加工': ('craft', 'Process'),
    '库存盘点': ('inventory', 'Check'),
    '往来单位': ('basic', 'Contacts'),
    '成分管理': ('basic', 'Composition'),
    '成品入库': ('warehouse', 'FinishedIn'),
    '成品报废/丢失/返工改码账本': ('warehouse', 'Scrap'),
    '成品测试账本': ('warehouse', 'Test'),
    '成衣进货': ('garment', 'Purchase'),
    '成衣退货': ('garment', 'Return'),
    '执行标准管理': ('basic', 'ExecStd'),
    '报销单': ('finance', 'Reimburse'),
    '拨款单': ('finance', 'Transfer'),
    '收款单': ('finance', 'Receipt'),
    '收款账号': ('finance', 'Accounts'),
    '收货账本': ('tasks', 'WsReceipt'),
    '最后发货时间': ('sales', 'LastShipment'),
    '月工资单': ('employee', 'Salary'),
    '服装销售': ('sales', 'ClothingSales'),
    '服装销售_价格记忆': ('sales', 'PriceMemory'),
    '款号信息': ('styles', 'Info'),
    '款号颜色': ('styles', 'Colors'),
    '款式使用说明': ('styles', 'Usage'),
    '款式类型': ('styles', 'Types'),
    '每日出勤人数': ('employee', 'SewingStats'),
    '每日工作任务单': ('tasks', 'Daily'),
    '版号名称': ('craft', 'Info'),
    '生产计划': ('cutting', 'Plan'),
    '系统使用说明': ('styles', 'Usage'),
    '组别管理': ('employee', 'Groups'),
    '裁剪领料分配': ('cutting', 'Allocation'),
    '裁剪记录汇总': ('cutting', 'Summary'),
    '裁剪记录汇总_拷贝': ('cutting', 'SummaryCopy'),
    '调账单': ('finance', 'Adjustment'),
    '费用二级科目': ('finance', 'ExpenseCategory'),
    '费用账本': ('finance', 'Expense'),
    '车间发货任务单': ('tasks', 'WsDispatch'),
    '车间报废账本': ('warehouse', 'Scrap'),
    '车间收货任务单': ('tasks', 'WsReceipt'),
    '辅料信息': ('accessories', 'Info'),
    '辅料到货': ('accessories', 'Arrival'),
    '辅料订货': ('accessories', 'Order'),
    '辅料清单': ('accessories', 'List'),
    '辅料订货报表': ('accessories', 'OrderReport'),
    '辅料进货汇总': ('accessories', 'InSummary'),
    '退货管理': ('sales', 'Returns'),
    '部位管理': ('basic', 'Parts'),
    '重要事项审批申请单': ('tasks', 'Approval'),
    '销售款号': ('sales', 'SalesStyles'),
    '销售订单': ('sales', 'SalesOrders'),
    '面料信息': ('fabric', 'Info'),
    '面料到货': ('supplier', 'FabricArrival'),
    '面料盘点': ('fabric', 'Inventory'),
    '面料订货': ('fabric', 'Order'),
    '面料调拨': ('fabric', 'Transfer'),
    '面料进货': ('fabric', 'Purchase'),
    '颜色管理': ('basic', 'Colors'),
}

EXCLUDE = {'套口发货记录','套口收货记录','横机收货记录','横机生产计划',
           '整烫发货记录','整烫收货记录','缩绒发货记录','缩绒收货记录'}

def get_subform_cols(w):
    cols = []
    for sf_item in w.get('items', []):
        sf_label = sf_item.get('label', '')
        sf_w = sf_item.get('widget', {})
        sf_visible = sf_w.get('visible', True) is not False
        sf_type = sf_w.get('type', 'text')
        sf_required = not sf_w.get('allowBlank', True)
        if sf_visible and sf_label and not sf_label.startswith('_'):
            cols.append({'label': sf_label, 'type': sf_type, 'required': sf_required})
    return cols

def parse_schema(name):
    path = os.path.join(api_dir, f'{name}-schema.json')
    if not os.path.exists(path):
        return None
    with open(path, encoding='utf-8') as f:
        data = json.load(f)
    content = data.get('content', {})
    items = content.get('items', [])

    fields = []
    subform_col_sets = []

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
        if typ in ['user', 'usergroup', 'image', 'file', 'signature']:
            continue
        if typ == 'separator':
            continue

        if typ == 'subform':
            cols = get_subform_cols(w)
            if cols:
                subform_col_sets.extend(cols)
        else:
            t = typ
            if typ == 'combo':
                t = 'select'
            elif typ == 'datetime':
                t = 'date'
            elif typ in ('address', 'linkfield', 'radiogroup'):
                t = 'text'
            elif typ == 'upload':
                continue
            fields.append({'label': label, 'type': t, 'required': required})

    return {'fields': fields, 'subform_cols': subform_col_sets}

def to_key(label):
    s = re.sub(r'[\(\)（） ]', '', label)
    if len(s) == 0:
        return 'field'
    return s[0].lower() + s[1:]

def field_line(f):
    key = to_key(f['label'])
    req = ', required: true' if f['required'] else ''
    t = f['type']
    if t == 'textarea':
        return f"  {{ key: '{key}', label: '{f['label']}', type: 'textarea'{req} }}"
    elif t == 'select':
        return f"  {{ key: '{key}', label: '{f['label']}', type: 'select'{req}, width: 120 }}"
    elif t == 'number':
        return f"  {{ key: '{key}', label: '{f['label']}', type: 'number'{req}, width: 100 }}"
    elif t == 'date':
        return f"  {{ key: '{key}', label: '{f['label']}', type: 'date'{req}, width: 110 }}"
    else:
        return f"  {{ key: '{key}', label: '{f['label']}'{req}, width: 120 }}"

def generate_tsx(name, parsed):
    if not parsed:
        return None
    if name not in FORM_MAP:
        return None

    fields = parsed['fields'][:]
    subform_cols = parsed['subform_cols']

    # 子表列混入
    seen_keys = {to_key(f['label']) for f in fields}
    for col in subform_cols:
        key = to_key(col['label'])
        if key not in seen_keys:
            seen_keys.add(key)
            if col['type'] == 'number':
                fields.append({'label': col['label'], 'type': 'number', 'required': False})
            else:
                fields.append({'label': col['label'], 'type': 'text', 'required': False})

    dir_name, file_name = FORM_MAP[name]
    dir_path = os.path.join(out_dir, dir_name)
    file_path = os.path.join(dir_path, f'{file_name}.tsx')

    # 检查是否相同
    try:
        with open(file_path, encoding='utf-8') as f:
            existing = f.read()
        existing_labels = set(re.findall(r"label:\s*'([^']+)'", existing))
        new_labels = set(f['label'] for f in fields)
        if existing_labels == new_labels:
            return 'SKIP'
    except:
        pass

    fields_code = ',\n'.join(field_line(f) for f in fields)
    code = f'''import CrudPage from '@/components/CrudPage';

const fields = [
{fields_code}
];

export default function Page() {{
  return <CrudPage title="{name}" storeName="" fields={fields} />;
}}
'''
    return code, file_path, dir_path

# 执行
count = 0
skipped = 0
errors = []
for fn in sorted(os.listdir(api_dir)):
    if not fn.endswith('-schema.json'):
        continue
    name = fn.replace('-schema.json', '')
    if name in EXCLUDE:
        continue

    parsed = parse_schema(name)
    result = generate_tsx(name, parsed)
    if result is None:
        errors.append(f'{name}: no FORM_MAP entry')
        continue
    if result == 'SKIP':
        skipped += 1
        continue

    code, file_path, dir_path = result
    os.makedirs(dir_path, exist_ok=True)
    with open(file_path, 'w', encoding='utf-8') as f:
        f.write(code)
    count += 1
    print(f'生成: {name} -> {file_path}')

print(f'\n完成: {count}个, 跳过(same): {skipped}个, 错误: {len(errors)}')
for e in errors:
    print(f'  ERROR: {e}')
