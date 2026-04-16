import os, json

# 从 compare_result.json 读取缺失页面
with open(r'C:\Users\Administrator\Desktop\ERP-CRM\compare_result.json', 'r', encoding='utf-8') as f:
    results = json.load(f)

schema_dir = r'C:\Users\Administrator\Desktop\ERP-CRM\.workbuddy\jiandaoyun-forms\schema-extracted'
pages_dir = r'C:\Users\Administrator\Desktop\ERP-CRM\app\src\pages'

# 表单名 → (目录, 文件名)
MAPPING = {
    '付款单': ('finance', 'Payment.tsx'),
    '付款申请单': ('finance', 'PaymentApp.tsx'),
    '加工厂管理': ('basic', 'Factory.tsx'),
    '单位名称': ('basic', 'Units.tsx'),
    '发货账本': ('warehouse', 'DeliveryBook.tsx'),
    '后道报废返工账本': ('postProcess', 'AfterScrap.tsx'),
    '后道收货任务单': ('postProcess', 'AfterReceiveTask.tsx'),
    '员工信息': ('employee', 'EmployeeInfo.tsx'),
    '品牌管理': ('basic', 'Brands.tsx'),
    '套口发货记录': ('sweater', 'LinkingDelivery.tsx'),
    '套口收货记录': ('sweater', 'LinkingReceive.tsx'),
    '库存盘点': ('inventory', 'InventoryCheck.tsx'),
    '成品测试账本': ('garment', 'TestBook.tsx'),
    '成衣进货': ('garment', 'GarmentPurchase.tsx'),
    '成衣退货': ('garment', 'GarmentReturn.tsx'),
    '执行标准管理': ('basic', 'Standards.tsx'),
    '拨款单': ('finance', 'Allocation.tsx'),
    '收款账号': ('basic', 'ReceivingAccount.tsx'),
    '收货账本': ('warehouse', 'ReceiveBook.tsx'),
    '整烫发货记录': ('sweater', 'IroningDelivery.tsx'),
    '整烫收货记录': ('sweater', 'IroningReceive.tsx'),
    '最后发货时间': ('basic', 'LastDelivery.tsx'),
    '月工资单': ('employee', 'MonthlySalary.tsx'),
    '横机收货记录': ('sweater', 'KnittingReceive.tsx'),
    '横机生产计划': ('sweater', 'KnittingPlan.tsx'),
    '款号信息': ('basic', 'StyleInfo.tsx'),
    '款号颜色': ('basic', 'StyleColor.tsx'),
    '款式类型': ('basic', 'StyleType.tsx'),
    '每日工作任务单': ('tasks', 'DailyTask.tsx'),
    '版号名称': ('basic', 'PatternName.tsx'),
    '生产计划': ('workshop', 'ProductionPlan.tsx'),
    '组别管理': ('basic', 'Groups.tsx'),
    '缩绒发货记录': ('sweater', 'ShrinkDelivery.tsx'),
    '缩绒收货记录': ('sweater', 'ShrinkReceive.tsx'),
    '裁剪领料分配': ('cutting', 'CuttingAllocate.tsx'),
    '费用账本': ('finance', 'ExpenseBook.tsx'),
    '车间发货任务单': ('workshop', 'WorkshopDeliverTask.tsx'),
    '车间报废账本': ('workshop', 'WorkshopScrap.tsx'),
    '车间收货任务单': ('workshop', 'WorkshopReceiveTask.tsx'),
    '辅料信息': ('accessories', 'AccessoryInfo.tsx'),
    '销售款号': ('sales', 'StyleCodes.tsx'),
    '面料盘点': ('fabric', 'InventoryCheck.tsx'),
    '员工预支': ('employee', 'Advance.tsx'),
}

def load_schema(name):
    fn = name + '-schema.json'
    path = os.path.join(schema_dir, fn)
    if os.path.exists(path):
        with open(path, 'r', encoding='utf-8') as f:
            data = json.load(f)
        return data.get('fields', [])
    return []

def field_to_tsx(f):
    key = f['label']
    label = f['label']
    ftype = f.get('type', 'text')
    required = f.get('required', False)
    
    # 映射类型
    type_map = {'text': 'text', 'number': 'number', 'datetime': 'date', 'textarea': 'textarea',
                'money': 'money', 'combo': 'select', 'select': 'select', 'radiogroup': 'select'}
    ts_type = type_map.get(ftype, 'text')
    
    width = 120 if ts_type in ('text', 'number', 'money', 'date', 'select') else 200
    
    req_str = 'required: true,' if required else ''
    return f"  {{ key: '{key}', label: '{label}', type: '{ts_type}', width: {width}, {req_str} }}"

def generate_tsx(title, fields, store_name):
    field_lines = ',\n'.join(field_to_tsx(f) for f in fields)
    return f"""import CrudPage from '@/components/CrudPage';

const fields = [
{field_lines}
];

export default function Page() {{
  return <CrudPage title="{title}" storeName="{store_name}" fields={{fields}} />;
}}
"""

count = 0
for result in results:
    form = result['form']
    if form not in MAPPING:
        continue
    folder, filename = MAPPING[form]
    page_path = os.path.join(pages_dir, folder, filename)
    
    # 只处理 page_n == 0 或字段缺失的
    if result['page_n'] == 0:
        schema_fields = load_schema(form)
        if not schema_fields:
            print(f'SKIP (no schema): {form}')
            continue
        store = form  # 用中文名作为 storeName
        tsx = generate_tsx(form, schema_fields, store)
        with open(page_path, 'w', encoding='utf-8') as f:
            f.write(tsx)
        print(f'CREATE: {folder}/{filename} ({len(schema_fields)} fields)')
        count += 1

print(f'\\nDone. Created {count} pages.')
