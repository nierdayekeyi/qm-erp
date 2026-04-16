import os, json, re, sys
sys.stdout.reconfigure(encoding='utf-8')

schema_dir = r'C:\Users\Administrator\Desktop\ERP-CRM\.workbuddy\jiandaoyun-forms\schema-extracted'
pages_dir = r'C:\Users\Administrator\Desktop\ERP-CRM\app\src\pages'

# 加载所有 schema
schemas = {}
for fn in os.listdir(schema_dir):
    if fn.endswith('.json'):
        with open(os.path.join(schema_dir, fn), 'r', encoding='utf-8') as f:
            data = json.load(f)
        schemas[data['name']] = [f['label'] for f in data.get('fields', [])]

# 表单名 → 页面文件映射 (手工校正)
MAPPING = {
    '付款单': ('finance', 'Payment.tsx'),
    '付款申请单': ('finance', 'PaymentApp.tsx'),
    '加工厂管理': ('basic', 'Factory.tsx'),
    '单位名称': ('basic', 'Units.tsx'),
    '发货账本': ('warehouse', 'DeliveryBook.tsx'),
    '后道报废返工账本': ('postProcess', 'AfterScrap.tsx'),
    '后道收货任务单': ('postProcess', 'AfterReceiveTask.tsx'),
    '员工信息': ('employee', 'EmployeeInfo.tsx'),
    '员工预支': ('employee', 'Advance.tsx'),
    '品牌管理': ('basic', 'Brands.tsx'),
    '外发工艺管理': ('basic', 'OutsourceCraft.tsx'),
    '套口发货记录': ('sweater', 'LinkingDelivery.tsx'),
    '套口收货记录': ('sweater', 'LinkingReceive.tsx'),
    '安全技术类别管理': ('basic', 'SafetyCategory.tsx'),
    '库存盘点': ('inventory', 'InventoryCheck.tsx'),
    '往来单位': ('basic', 'Contacts.tsx'),
    '成分管理': ('basic', 'Composition.tsx'),
    '成品入库': ('warehouse', 'FinishedIn.tsx'),
    '成品测试账本': ('garment', 'TestBook.tsx'),
    '成衣进货': ('garment', 'GarmentPurchase.tsx'),
    '成衣退货': ('garment', 'GarmentReturn.tsx'),
    '执行标准管理': ('basic', 'Standards.tsx'),
    '拨款单': ('finance', 'Allocation.tsx'),
    '收款单': ('finance', 'Receipt.tsx'),
    '收款账号': ('basic', 'ReceivingAccount.tsx'),
    '收货账本': ('warehouse', 'ReceiveBook.tsx'),
    '整烫发货记录': ('sweater', 'IroningDelivery.tsx'),
    '整烫收货记录': ('sweater', 'IroningReceive.tsx'),
    '最后发货时间': ('basic', 'LastDelivery.tsx'),
    '月工资单': ('employee', 'MonthlySalary.tsx'),
    '服装销售': ('sales', 'ClothingSales.tsx'),
    '服装销售_价格记忆': ('sales', 'PriceMemory.tsx'),
    '横机收货记录': ('sweater', 'KnittingReceive.tsx'),
    '横机生产计划': ('sweater', 'KnittingPlan.tsx'),
    '款号信息': ('basic', 'StyleInfo.tsx'),
    '款号颜色': ('basic', 'StyleColor.tsx'),
    '款式使用说明': ('styles', 'Usage.tsx'),
    '款式类型': ('basic', 'StyleType.tsx'),
    '每日工作任务单': ('tasks', 'DailyTask.tsx'),
    '版号名称': ('basic', 'PatternName.tsx'),
    '生产计划': ('workshop', 'ProductionPlan.tsx'),
    '系统使用说明': ('styles', 'Usage.tsx'),
    '组别管理': ('basic', 'Groups.tsx'),
    '缩绒发货记录': ('sweater', 'ShrinkDelivery.tsx'),
    '缩绒收货记录': ('sweater', 'ShrinkReceive.tsx'),
    '裁剪领料分配': ('cutting', 'CuttingAllocate.tsx'),
    '调账单': ('finance', 'Transfer.tsx'),
    '费用账本': ('finance', 'ExpenseBook.tsx'),
    '车间发货任务单': ('workshop', 'WorkshopDeliverTask.tsx'),
    '车间报废账本': ('workshop', 'WorkshopScrap.tsx'),
    '车间收货任务单': ('workshop', 'WorkshopReceiveTask.tsx'),
    '辅料信息': ('accessories', 'AccessoryInfo.tsx'),
    '退货管理': ('sales', 'Returns.tsx'),
    '部位管理': ('basic', 'Parts.tsx'),
    '重要事项审批申请单': ('tasks', 'Approval.tsx'),
    '销售款号': ('sales', 'StyleCodes.tsx'),
    '销售订单': ('sales', 'SalesOrders.tsx'),
    '面料信息': ('fabric', 'Info.tsx'),
    '面料盘点': ('fabric', 'InventoryCheck.tsx'),
    '面料订货': ('fabric', 'Order.tsx'),
    '面料进货': ('fabric', 'Purchase.tsx'),
    '颜色管理': ('basic', 'Colors.tsx'),
}

def extract_fields_from_page(page_path):
    """从 TSX 文件提取 fields 数组中的 key 值"""
    try:
        with open(page_path, 'r', encoding='utf-8') as f:
            content = f.read()
        # 匹配 fields = [...] 块
        match = re.search(r'const\s+fields\s*=\s*(\[.*?\]);', content, re.DOTALL)
        if not match:
            return []
        fields_str = match.group(1)
        # 提取所有 key: '...' 模式
        keys = re.findall(r"key:\s*['\"]([^'\"]+)['\"]", fields_str)
        return keys
    except:
        return []

results = []
for form_name, (folder, filename) in sorted(MAPPING.items()):
    page_path = os.path.join(pages_dir, folder, filename)
    schema_fields = schemas.get(form_name, [])
    page_fields = extract_fields_from_page(page_path)
    
    schema_set = set(schema_fields)
    page_set = set(page_fields)
    missing = schema_set - page_set
    extra = page_set - schema_set
    
    status = 'OK' if not missing else 'MISS'
    results.append({'status': status, 'form': form_name, 'folder': folder, 'file': filename,
                    'schema_n': len(schema_fields), 'page_n': len(page_fields),
                    'missing': sorted(missing), 'extra': sorted(extra),
                    'schema_fields': schema_fields, 'page_fields': page_fields})

with open(r'C:\Users\Administrator\Desktop\ERP-CRM\compare_result.json', 'w', encoding='utf-8') as f:
    json.dump(results, f, ensure_ascii=False, indent=2)

ok = sum(1 for r in results if r['status'] == 'OK')
fail = sum(1 for r in results if r['status'] == 'MISS')
print(f'Done. OK={ok}, MISS={fail}, Total={len(results)}')
print(f'Result written to compare_result.json')
