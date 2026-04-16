# -*- coding: utf-8 -*-
import json, os

# 简道云75个表单
jd_forms = [
    '上下限设置','付款单','付款申请单','加工厂管理','单位名称','发货账本',
    '后道报废返工账本','后道收货任务单','员工信息','员工薪资','员工预支',
    '品牌管理','外发工艺管理','套口发货记录','套口收货记录','安全技术类别管理',
    '工艺信息','工艺加工','库存盘点','往来单位','成分管理','成品入库',
    '成品报废/丢失/返工改码账本','成品测试账本','成衣进货','成衣退货',
    '执行标准管理','报销单','拨款单','收款单','收款账号','收货账本',
    '整烫发货记录','整烫收货记录','最后发货时间','月工资单','服装销售',
    '服装销售_价格记忆','横机收货记录','横机生产计划','款号信息','款号颜色',
    '款式使用说明','款式类型','每日出勤人数','每日工作任务单','版号名称',
    '生产计划','系统使用说明','组别管理','缩绒发货记录','缩绒收货记录',
    '裁剪领料分配','调账单','费用二级科目','费用账本','车间发货任务单',
    '车间报废账本','车间收货任务单','辅料信息','辅料到货','辅料订货',
    '退货管理','部位管理','重要事项审批申请单','销售款号','销售订单',
    '面料信息','面料到货','面料盘点','面料订货','面料调拨','面料进货',
    '颜色管理',
]

# 要排除的（毛衣生产系列）
exclude = {
    '套口发货记录','套口收货记录','横机收货记录','横机生产计划',
    '整烫发货记录','整烫收货记录','缩绒发货记录','缩绒收货记录'
}

# 映射：简道云名称 -> 新系统页面路径
mapping = {
    '上下限设置': 'inventory/Limits',
    '付款单': 'finance/Payment',
    '付款申请单': 'finance/PaymentApply',
    '加工厂管理': 'basic/Factories',
    '单位名称': 'basic/Contacts',
    '发货账本': 'warehouse/FinishedIn',
    '后道报废返工账本': 'postProcess/ScrapRework',
    '后道收货任务单': 'tasks/PostReceipt',
    '员工信息': 'employee/Info',
    '员工薪资': 'employee/Salary',
    '员工预支': 'employee/Advance',
    '品牌管理': 'sales/Brands',
    '外发工艺管理': 'basic/OutsourceCraft',
    '安全技术类别管理': 'basic/SafetyCategory',
    '工艺信息': 'craft/Info',
    '工艺加工': 'craft/Process',
    '库存盘点': 'inventory/Check',
    '往来单位': 'basic/Contacts',
    '成分管理': 'basic/Composition',
    '成品入库': 'warehouse/FinishedIn',
    '成品报废/丢失/返工改码账本': 'warehouse/Scrap',
    '成品测试账本': 'warehouse/Test',
    '成衣进货': 'garment/Purchase',
    '成衣退货': 'garment/Return',
    '执行标准管理': 'basic/ExecStd',
    '报销单': 'finance/Reimburse',
    '拨款单': 'finance/Transfer',
    '收款单': 'finance/Receipt',
    '收款账号': 'finance/Accounts',
    '收货账本': 'tasks/WsReceipt',
    '最后发货时间': 'sales/LastShipment',
    '月工资单': 'employee/Salary',
    '服装销售': 'sales/ClothingSales',
    '服装销售_价格记忆': 'sales/PriceMemory',
    '款号信息': 'styles/Info',
    '款号颜色': 'styles/Colors',
    '款式使用说明': 'styles/Usage',
    '款式类型': 'styles/Types',
    '每日出勤人数': 'employee/SewingStats',
    '每日工作任务单': 'tasks/Daily',
    '版号名称': 'craft/Info',
    '生产计划': 'cutting/Plan',
    '系统使用说明': 'styles/Usage',
    '组别管理': 'employee/Groups',
    '裁剪领料分配': 'cutting/Allocation',
    '调账单': 'finance/Adjustment',
    '费用二级科目': 'finance/ExpenseCategory',
    '费用账本': 'finance/Expense',
    '车间发货任务单': 'tasks/WsDispatch',
    '车间报废账本': 'warehouse/Scrap',
    '车间收货任务单': 'tasks/WsReceipt',
    '辅料信息': 'accessories/Info',
    '辅料到货': 'accessories/Arrival',
    '辅料订货': 'accessories/Order',
    '退货管理': 'sales/Returns',
    '部位管理': 'basic/Parts',
    '重要事项审批申请单': 'tasks/Approval',
    '销售款号': 'sales/SalesStyles',
    '销售订单': 'sales/SalesOrders',
    '面料信息': 'fabric/Info',
    '面料到货': 'supplier/FabricArrival',
    '面料盘点': 'fabric/Inventory',
    '面料订货': 'fabric/Order',
    '面料调拨': 'fabric/Transfer',
    '面料进货': 'fabric/Purchase',
    '颜色管理': 'basic/Colors',
}

pages_dir = r'C:\Users\Administrator\Desktop\ERP-CRM\app\src\pages'
existing = set()
for root, dirs, files in os.walk(pages_dir):
    for fn in files:
        if fn.endswith('.tsx'):
            rel = os.path.relpath(os.path.join(root, fn), pages_dir).replace('\\', '/').replace('.tsx', '')
            existing.add(rel)

print(f'已有页面总数: {len(existing)}')

todo = []
unmapped = []
for name in jd_forms:
    if name in exclude:
        print(f'排除: {name}')
        continue
    page = mapping.get(name)
    if not page:
        unmapped.append(name)
        continue
    if page in existing:
        print(f'已有: {name} -> {page}')
    else:
        todo.append((name, page))

print(f'\n需要新建: {len(todo)}个')
print(f'未映射: {len(unmapped)}个')
for n in unmapped:
    print(f'  未映射: {n}')
print()
for name, page in todo:
    print(f'  {name} -> {page}')
