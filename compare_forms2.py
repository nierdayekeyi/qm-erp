import os, json

# Mapping: 简道云 form name -> expected page filename
name_map = {
    '销售订单': 'sales/SalesOrders',
    '服装销售': 'sales/ClothingSales',
    '退货管理': 'sales/Returns',
    '销售款号': 'sales/SalesStyles',
    '服装销售_价格记忆': 'sales/PriceMemory',
    '品牌管理': 'sales/Brands',
    '最后发货时间': 'sales/LastShipment',
    '面料信息': 'fabric/Info',
    '面料订货': 'fabric/Order',
    '面料进货': 'fabric/Purchase',
    '面料盘点': 'fabric/Inventory',
    '面料调拨': 'fabric/Transfer',
    '辅料信息': 'accessories/Info',
    '辅料订货': 'accessories/Order',
    '辅料到货': 'accessories/Arrival',
    '辅料库存': 'accessories/Stock',
    '辅料订货报表': 'accessories/OrderReport',
    '辅料清单': 'accessories/List',
    '辅料进货汇总': 'accessories/InSummary',
    '上下限设置': 'inventory/Limits',
    '库存盘点': 'inventory/Check',
    '款号颜色': 'styles/Colors',
    '款式类型': 'styles/Types',
    '款式信息': 'styles/Info',
    '款式使用说明': 'styles/Usage',
    '款号统计': 'styles/Stats',
    '类型统计': 'styles/TypeStats',
    '款式类型': 'styles/Types',
    '颜色管理': 'basic/Colors',
    '成分管理': 'basic/Composition',
    '单位名称': 'basic/Contacts',
    '往来单位': 'basic/Contacts',
    '组别管理': 'employee/Groups',
    '员工信息': 'employee/Info',
    '员工预支': 'employee/Advance',
    '员工薪资': 'employee/Salary',
    '月工资单': 'employee/Salary',
    '车工计件统计表': 'employee/Piecework',
    '部位管理': 'basic/Parts',
    '外发工艺管理': 'basic/OutsourceCraft',
    '执行标准管理': 'basic/ExecStd',
    '安全技术类别管理': 'basic/SafetyCategory',
    '版号名称': 'craft/Info',
    '工艺信息': 'craft/Info',
    '工艺加工': 'craft/Process',
    '平车生产-车间': 'workshop/???',
    '裁剪领料分配': 'cutting/Allocation',
    '裁剪记录汇总': 'cutting/Summary',
    '裁剪记录汇总_拷贝': 'cutting/SummaryCopy',
    '生产计划': 'cutting/Plan',
    '车间报废账本': 'warehouse/Scrap',
    '车间报废报表': 'warehouse/ScrapSummary',
    '发货账本': 'warehouse/FinishedIn',
    '收货账本': 'tasks/WsReceipt',
    '成品入库': 'warehouse/FinishedIn',
    '成品测试账本': 'warehouse/Test',
    '成品报废/丢失/返工改码账本': 'warehouse/Scrap',
    '车间发货任务单': 'tasks/WsDispatch',
    '车间收货任务单': 'tasks/WsReceipt',
    '横机生产计划': 'sweater/Plan',
    '横机收货记录': 'sweater/Receive',
    '套口发货记录': 'sweater/???',
    '套口收货记录': 'sweater/???',
    '缩绒发货记录': 'sweater/???',
    '缩绒收货记录': 'sweater/???',
    '整烫发货记录': 'sweater/???',
    '整烫收货记录': 'sweater/???',
    '后道报废返工账本': 'postProcess/ScrapRework',
    '后道收货任务单': 'tasks/PostReceipt',
    '每日工作任务单': 'tasks/Daily',
    '重要事项审批申请单': 'tasks/Approval',
    '付款单': 'finance/Payment',
    '收款单': 'finance/Receipt',
    '拨款单': 'finance/Transfer',
    '调账单': 'finance/Adjustment',
    '收款账号': 'finance/Accounts',
    '费用账本': 'finance/Expense',
    '费用二级科目': 'finance/ExpenseCategory',
    '报销单': 'finance/Reimburse',
    '成衣进货': 'garment/Purchase',
    '成衣退货': 'garment/Return',
    '付款申请单': 'finance/PaymentApply',
    '加工厂管理': 'basic/Factories',
    '员工信息': 'employee/Info',
    '面料到货': 'supplier/FabricArrival',
    '面料清单': 'materialFinance/FabricList',
    '面料库存': 'materialFinance/FabricStock',
    '面料进货汇总': 'materialFinance/FabricInSummary',
    '面料盘点汇总': 'materialFinance/FabricInvSummary',
    '面料使用汇总': 'materialFinance/FabricUsage',
    '面料订货报表': 'materialFinance/FabricOrderReport',
    '辅料清单': 'materialFinance/AccList',
    '辅料库存': 'materialFinance/AccStock',
    '辅料进货汇总': 'materialFinance/AccInSummary',
    '辅料盘点汇总': 'materialFinance/AccInvSummary',
    '辅料使用汇总': 'materialFinance/AccUsage',
    '辅料订货报表': 'materialFinance/AccOrderReport',
    '成衣进货报表': 'materialFinance/FabricOrderReport', #?
    '供应商面料管理': 'supplier/FabricOrder',
    '销售汇总表': 'salesFinance/SalesSummary',
    '销售明细表': 'salesFinance/SalesDetail',
    '订货汇总表': 'salesFinance/OrderSummary',
    '订货明细表': 'salesFinance/OrderDetail',
    '退货汇总表': 'salesFinance/ReturnSummary',
    '退货明细表': 'salesFinance/ReturnDetail',
    '定销趋势图': 'business/OrderTrend',
    '营收分析': 'business/Revenue',
    '业绩分析': 'business/Performance',
    '生产分析': 'business/Production',
    '系统使用说明': 'styles/Usage',
    '每日出勤人数': 'employee/SewingStats', #?
    '裁剪库存': 'summary/CuttingStock',
    '进货总库存': 'summary/PurchaseStock',
    '现有库存': 'salesStats/CurrentStock',
    '取消汇总表': 'salesStats/CancelSummary',
    '客户应收款报表': 'financeStats/Receivable',
    '供应商应付报表': 'financeStats/Payable',
    '车间发货欠货': 'salesStats/Shortage',
    '款号统计': 'salesStats/Style',
    '欠货汇总表': 'salesStats/Shortage',
    '盘点统计表': 'inventoryStats/Overview', #?
}

pages_dir = r'C:\Users\Administrator\Desktop\ERP-CRM\app\src\pages'
existing = set()
for root, dirs, files in os.walk(pages_dir):
    for fn in files:
        if fn.endswith('.tsx'):
            rel = os.path.relpath(os.path.join(root, fn), pages_dir).replace('\\', '/').replace('.tsx', '')
            existing.add(rel)

missing = []
for jd_name, page_path in name_map.items():
    if page_path not in existing:
        missing.append((jd_name, page_path))

print(f'映射数: {len(name_map)}, 已存在: {len(name_map)-len(missing)}, 缺失: {len(missing)}')
print()
for jd_name, page_path in sorted(missing):
    print(f'{jd_name} -> {page_path}')

# Check what's in existing but not in our map
all_jd_forms = {}
with open(r'C:\Users\Administrator\Desktop\ERP-CRM\.workbuddy\jiandaoyun-forms\all-entries.json', encoding='utf-8') as f:
    data = json.load(f)
    for e in data:
        if e.get('type') == 'form':
            all_jd_forms[e['name']] = True

unmapped = [jd_name for jd_name in all_jd_forms if jd_name not in name_map]
print(f'\n未映射的表单: {len(unmapped)}')
for n in unmapped:
    print(f'  {n}')
