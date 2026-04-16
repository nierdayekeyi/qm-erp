"""
批量生成ERP Dash页面
用法: python batch_gen_pages.py
"""
import os

BASE = r"C:\Users\Administrator\Desktop\ERP-CRM\app\src\pages"

# ─────────────────────────────────────────────────────────────────────────────
# 工具函数
# ─────────────────────────────────────────────────────────────────────────────

def mk_agg(config_key, title, source_store, mode, group_by=None, sum_fields=None,
           parent_fields=None, subform_key="items", subform_fields=None):
    """生成 AggregatePage 配置代码片段"""
    lines = []
    lines.append(f"  {config_key}: {{")
    lines.append(f"    title: '{title}',")
    lines.append(f"    sourceStore: '{source_store}',")
    lines.append(f"    mode: '{mode}',")
    if parent_fields:
        pf = ", ".join([f"{{ key: '{f['key']}', label: '{f['label']}', width: {f.get('width',100)} }}" for f in parent_fields])
        lines.append(f"    parentFields: [{pf}],")
    if subform_key:
        lines.append(f"    subformKey: '{subform_key}',")
    if subform_fields:
        sf = []
        for f in subform_fields:
            t = f.get("type", "text")
            sf.append(f"{{ key: '{f['key']}', label: '{f['label']}', width: {f.get('width',100)}, type: '{t}' }}")
        lines.append(f"    subformFields: [{', '.join(sf)}],")
    if mode == "aggregate" and group_by:
        lines.append(f"    groupBy: {group_by},")
    if mode == "aggregate" and sum_fields:
        lines.append(f"    sumFields: {sum_fields},")
    lines.append("  },")
    return "\n".join(lines)


def mk_page(name, title, store_name, fields, component_name):
    """生成 CrudPage tsx 文件"""
    lines = []
    lines.append("import CrudPage from '@/components/CrudPage';")
    lines.append("import type { FieldConfig } from '@/components/CrudPage';")
    lines.append("")
    lines.append("const fields: FieldConfig[] = [")
    for f in fields:
        t = f.get("type", "text")
        w = f.get("width", 100)
        req = "required: true, " if f.get("required") else ""
        if t == "text":
            lines.append(f"  {{ key: '{f['key']}', label: '{f['label']}', width: {w}, {req}type: 'text' }},")
        elif t == "number":
            lines.append(f"  {{ key: '{f['key']}', label: '{f['label']}', width: {w}, type: 'number' }},")
        elif t == "money":
            lines.append(f"  {{ key: '{f['key']}', label: '{f['label']}', width: {w}, type: 'money' }},")
        elif t == "date":
            lines.append(f"  {{ key: '{f['key']}', label: '{f['label']}', width: {w}, type: 'date' }},")
        elif t == "select":
            opts = ", ".join([f"{{ label: '{o['label']}', value: '{o['value']}' }}" for o in f.get("options", [])])
            lines.append(f"  {{ key: '{f['key']}', label: '{f['label']}', width: {w}, type: 'select', options: [{opts}] }},")
    lines.append("];")
    lines.append("")
    lines.append(f"export default function Page() {{")
    lines.append(f"  return <CrudPage title=\"{title}\" storeName=\"{store_name}\" fields={{fields}} canAdd={{false}} canEdit={{false}} canDelete={{false}} />;")
    lines.append("}")
    return "\n".join(lines)


def mk_agg_page(name, title, config_key):
    """生成 AggregatePage tsx 文件"""
    lines = []
    lines.append("import AggregatePage, { STAT_CONFIGS } from '@/components/AggregatePage';")
    lines.append("")
    lines.append("export default function Page() {")
    lines.append(f"  return <AggregatePage config={{STAT_CONFIGS['{config_key}']}} />;")
    lines.append("}")
    return "\n".join(lines)


def write_file(rel_path, content):
    path = os.path.join(BASE, rel_path)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        f.write(content + "\n")
    print(f"  [OK] {rel_path}")


# ─────────────────────────────────────────────────────────────────────────────
# 批次1: workshop (横机加工) 剩余页面
# ─────────────────────────────────────────────────────────────────────────────

def gen_workshop_pages():
    pages = [
        # (file_name, title, store_name, fields)
        ("workshop/CuttingStock", "裁剪库存", "ws_cutting_stock", [
            {"key": "kuanhao", "label": "款号", "width": 100},
            {"key": "color", "label": "颜色", "width": 80},
            {"key": "factory", "label": "工厂", "width": 90},
            {"key": "m48", "label": "170/48", "type": "number", "width": 70},
            {"key": "m50", "label": "175/50", "type": "number", "width": 70},
            {"key": "m52", "label": "180/52", "type": "number", "width": 70},
            {"key": "m54", "label": "185/54", "type": "number", "width": 70},
            {"key": "m56", "label": "190/56", "type": "number", "width": 70},
            {"key": "m58", "label": "195/58", "type": "number", "width": 70},
            {"key": "total", "label": "合计", "type": "number", "width": 80},
            {"key": "updateTime", "label": "更新时间", "type": "date", "width": 140},
        ]),
    ]
    for fname, title, store, fields in pages:
        write_file(f"{fname}.tsx", mk_page(fname, title, store, fields, fname.replace("/", "_")))
    print("  [workshop] done")


# ─────────────────────────────────────────────────────────────────────────────
# 批次2: postProcess (后道) 页面
# ─────────────────────────────────────────────────────────────────────────────

def gen_postprocess_pages():
    pages = [
        ("postProcess/Receipt", "收货账本", "pp_receipt", [
            {"key": "dateTime", "label": "日期时间", "type": "date", "width": 140},
            {"key": "dispatchNo", "label": "发货编号", "width": 120},
            {"key": "factory", "label": "收货工厂", "width": 100},
            {"key": "completed", "label": "是否收货完成", "width": 100},
            {"key": "qtyTotal", "label": "数量合计", "type": "number", "width": 90},
            {"key": "amtTotal", "label": "金额合计", "type": "money", "width": 100},
        ]),
        ("postProcess/ScrapRework", "后道报废返工账本", "pp_scrap_rework", [
            {"key": "dateTime", "label": "日期时间", "type": "date", "width": 140},
            {"key": "factory", "label": "工厂", "width": 100},
            {"key": "kuanhao", "label": "款号", "width": 100},
            {"key": "color", "label": "颜色", "width": 80},
            {"key": "scrapType", "label": "类型", "width": 80},
            {"key": "qty", "label": "数量", "type": "number", "width": 80},
            {"key": "reason", "label": "原因", "width": 120},
        ]),
        ("postProcess/ReceiptTask", "车间收货任务报表", "pp_receipt_task", [
            {"key": "taskNo", "label": "任务单号", "width": 130},
            {"key": "factory", "label": "工厂", "width": 90},
            {"key": "kuanhao", "label": "款号", "width": 100},
            {"key": "color", "label": "颜色", "width": 80},
            {"key": "totalIn", "label": "已收货", "type": "number", "width": 90},
            {"key": "pending", "label": "待收货", "type": "number", "width": 90},
            {"key": "taskDate", "label": "任务日期", "type": "date", "width": 110},
            {"key": "status", "label": "状态", "width": 80},
        ]),
        ("postProcess/ReceiptReport", "收货报表", "pp_receipt_report", [
            {"key": "dateTime", "label": "日期时间", "type": "date", "width": 140},
            {"key": "dispatchNo", "label": "发货编号", "width": 120},
            {"key": "factory", "label": "收货工厂", "width": 100},
            {"key": "kuanhao", "label": "款号", "width": 100},
            {"key": "color", "label": "颜色", "width": 80},
            {"key": "qty", "label": "收货数量", "type": "number", "width": 90},
        ]),
        ("postProcess/ScrapReport", "后道报废报表", "pp_scrap_report", [
            {"key": "dateTime", "label": "日期时间", "type": "date", "width": 140},
            {"key": "factory", "label": "工厂", "width": 100},
            {"key": "kuanhao", "label": "款号", "width": 100},
            {"key": "color", "label": "颜色", "width": 80},
            {"key": "scrapType", "label": "类型", "width": 80},
            {"key": "qty", "label": "报废数量", "type": "number", "width": 90},
            {"key": "reason", "label": "原因", "width": 120},
        ]),
        ("postProcess/ReworkReport", "后道返修报表", "pp_rework_report", [
            {"key": "dateTime", "label": "日期时间", "type": "date", "width": 140},
            {"key": "factory", "label": "工厂", "width": 100},
            {"key": "kuanhao", "label": "款号", "width": 100},
            {"key": "color", "label": "颜色", "width": 80},
            {"key": "qty", "label": "返修数量", "type": "number", "width": 90},
            {"key": "reason", "label": "原因", "width": 120},
        ]),
        ("postProcess/Stock", "后道库存", "pp_stock", [
            {"key": "factory", "label": "工厂", "width": 90},
            {"key": "kuanhao", "label": "款号", "width": 100},
            {"key": "color", "label": "颜色", "width": 80},
            {"key": "m48", "label": "170/48", "type": "number", "width": 70},
            {"key": "m50", "label": "175/50", "type": "number", "width": 70},
            {"key": "m52", "label": "180/52", "type": "number", "width": 70},
            {"key": "m54", "label": "185/54", "type": "number", "width": 70},
            {"key": "m56", "label": "190/56", "type": "number", "width": 70},
            {"key": "m58", "label": "195/58", "type": "number", "width": 70},
            {"key": "total", "label": "合计", "type": "number", "width": 80},
        ]),
        ("postProcess/Trend", "收发货趋势图", "pp_trend", [
            {"key": "month", "label": "月份", "width": 80},
            {"key": "dispatchQty", "label": "发货数量", "type": "number", "width": 90},
            {"key": "receiptQty", "label": "收货数量", "type": "number", "width": 90},
            {"key": "trend", "label": "趋势", "width": 80},
        ]),
    ]
    for fname, title, store, fields in pages:
        write_file(f"{fname}.tsx", mk_page(fname, title, store, fields, fname.replace("/", "_")))
    print("  [postProcess] done")


# ─────────────────────────────────────────────────────────────────────────────
# 批次3: warehouse (成品仓库) 页面
# ─────────────────────────────────────────────────────────────────────────────

def gen_warehouse_pages():
    pages = [
        ("warehouse/FinishedIn", "成品入库", "wh_finished_in", [
            {"key": "rkNo", "label": "入库编号", "width": 120},
            {"key": "dateTime", "label": "日期时间", "type": "date", "width": 140},
            {"key": "warehouse", "label": "仓库", "width": 90},
            {"key": "factory", "label": "加工厂", "width": 100},
            {"key": "kuanhao", "label": "款号", "width": 100},
            {"key": "color", "label": "颜色", "width": 80},
            {"key": "qty", "label": "数量", "type": "number", "width": 80},
            {"key": "remark", "label": "说明", "width": 120},
        ]),
        ("warehouse/Scrap", "成品报废账本", "wh_scrap", [
            {"key": "scrapNo", "label": "报废单号", "width": 120},
            {"key": "dateTime", "label": "日期时间", "type": "date", "width": 140},
            {"key": "kuanhao", "label": "款号", "width": 100},
            {"key": "color", "label": "颜色", "width": 80},
            {"key": "scrapType", "label": "类型", "width": 90},
            {"key": "qty", "label": "数量", "type": "number", "width": 80},
            {"key": "reason", "label": "原因", "width": 120},
        ]),
        ("warehouse/Test", "成品测试账本", "wh_test", [
            {"key": "testNo", "label": "测试单号", "width": 120},
            {"key": "dateTime", "label": "日期时间", "type": "date", "width": 140},
            {"key": "kuanhao", "label": "款号", "width": 100},
            {"key": "color", "label": "颜色", "width": 80},
            {"key": "result", "label": "结果", "width": 80},
            {"key": "qty", "label": "数量", "type": "number", "width": 80},
        ]),
        ("warehouse/InSummary", "成品入库汇总表", "wh_in_summary", [
            {"key": "kuanhao", "label": "款号", "width": 100},
            {"key": "color", "label": "颜色", "width": 80},
            {"key": "factory", "label": "加工厂", "width": 100},
            {"key": "totalIn", "label": "入库数量", "type": "number", "width": 90},
            {"key": "totalAmt", "label": "金额", "type": "money", "width": 100},
        ]),
        ("warehouse/ScrapSummary", "成品报废汇总表", "wh_scrap_summary", [
            {"key": "kuanhao", "label": "款号", "width": 100},
            {"key": "color", "label": "颜色", "width": 80},
            {"key": "scrapType", "label": "类型", "width": 90},
            {"key": "totalScrap", "label": "报废数量", "type": "number", "width": 90},
        ]),
        ("warehouse/TestSummary", "成品测试汇总表", "wh_test_summary", [
            {"key": "kuanhao", "label": "款号", "width": 100},
            {"key": "color", "label": "颜色", "width": 80},
            {"key": "totalPass", "label": "合格数量", "type": "number", "width": 90},
            {"key": "totalFail", "label": "不合格数量", "type": "number", "width": 90},
        ]),
        ("warehouse/Stock", "成品库存（仓库库存）", "wh_stock", [
            {"key": "warehouse", "label": "仓库", "width": 90},
            {"key": "kuanhao", "label": "款号", "width": 100},
            {"key": "color", "label": "颜色", "width": 80},
            {"key": "m48", "label": "170/48", "type": "number", "width": 70},
            {"key": "m50", "label": "175/50", "type": "number", "width": 70},
            {"key": "m52", "label": "180/52", "type": "number", "width": 70},
            {"key": "m54", "label": "185/54", "type": "number", "width": 70},
            {"key": "m56", "label": "190/56", "type": "number", "width": 70},
            {"key": "m58", "label": "195/58", "type": "number", "width": 70},
            {"key": "total", "label": "合计", "type": "number", "width": 80},
        ]),
        ("warehouse/ReceiptTask", "后道收货任务报表", "wh_receipt_task", [
            {"key": "taskNo", "label": "任务单号", "width": 130},
            {"key": "factory", "label": "工厂", "width": 90},
            {"key": "kuanhao", "label": "款号", "width": 100},
            {"key": "color", "label": "颜色", "width": 80},
            {"key": "totalIn", "label": "已收货", "type": "number", "width": 90},
            {"key": "pending", "label": "待收货", "type": "number", "width": 90},
            {"key": "taskDate", "label": "任务日期", "type": "date", "width": 110},
            {"key": "status", "label": "状态", "width": 80},
        ]),
    ]
    for fname, title, store, fields in pages:
        write_file(f"{fname}.tsx", mk_page(fname, title, store, fields, fname.replace("/", "_")))
    print("  [warehouse] done")


# ─────────────────────────────────────────────────────────────────────────────
# 批次4: financeStats (财务统计)
# ─────────────────────────────────────────────────────────────────────────────

def gen_finance_stats_pages():
    pages = [
        ("financeStats/Receivable", "客户应收款报表", "finst_receivable", [
            {"key": "customer", "label": "客户名称", "width": 140},
            {"key": "totalSales", "label": "销售总额", "type": "money", "width": 110},
            {"key": "totalReturn", "label": "退货总额", "type": "money", "width": 110},
            {"key": "totalReceipt", "label": "收款总额", "type": "money", "width": 110},
            {"key": "receivable", "label": "应收金额", "type": "money", "width": 110},
            {"key": "overdue", "label": "逾期金额", "type": "money", "width": 110},
            {"key": "reportDate", "label": "日期", "type": "date", "width": 110},
        ]),
        ("financeStats/PayApply", "付款申请单报表", "finst_pay_apply", [
            {"key": "applyNo", "label": "申请单号", "width": 130},
            {"key": "applicant", "label": "申请人", "width": 90},
            {"key": "supplier", "label": "供应商", "width": 120},
            {"key": "amount", "label": "申请金额", "type": "money", "width": 110},
            {"key": "approved", "label": "已批金额", "type": "money", "width": 110},
            {"key": "status", "label": "状态", "width": 80},
            {"key": "applyDate", "label": "申请日期", "type": "date", "width": 110},
        ]),
        ("financeStats/GarmentPayable", "成衣进货应付报表", "finst_garment_payable", [
            {"key": "supplier", "label": "供应商", "width": 120},
            {"key": "totalPurchase", "label": "进货总额", "type": "money", "width": 110},
            {"key": "totalReturn", "label": "退货总额", "type": "money", "width": 110},
            {"key": "totalPaid", "label": "已付金额", "type": "money", "width": 110},
            {"key": "payable", "label": "应付金额", "type": "money", "width": 110},
            {"key": "reportDate", "label": "日期", "type": "date", "width": 110},
        ]),
        ("financeStats/Reimburse", "报销单统计", "finst_reimburse", [
            {"key": "empName", "label": "员工", "width": 90},
            {"key": "dept", "label": "部门", "width": 90},
            {"key": "totalAmt", "label": "报销总额", "type": "money", "width": 110},
            {"key": "approved", "label": "已批金额", "type": "money", "width": 110},
            {"key": "submitDate", "label": "提交日期", "type": "date", "width": 110},
        ]),
        ("financeStats/Payment", "付款单统计", "finst_payment", [
            {"key": "payNo", "label": "付款单号", "width": 130},
            {"key": "supplier", "label": "供应商", "width": 120},
            {"key": "amount", "label": "付款金额", "type": "money", "width": 110},
            {"key": "payMethod", "label": "付款方式", "width": 90},
            {"key": "payDate", "label": "付款日期", "type": "date", "width": 110},
        ]),
        ("financeStats/ReceiptStat", "收款单统计", "finst_receipt_stat", [
            {"key": "receiptNo", "label": "收款单号", "width": 130},
            {"key": "customer", "label": "客户", "width": 120},
            {"key": "amount", "label": "收款金额", "type": "money", "width": 110},
            {"key": "receiptMethod", "label": "收款方式", "width": 90},
            {"key": "receiptDate", "label": "收款日期", "type": "date", "width": 110},
        ]),
        ("financeStats/AdjustmentStat", "调账单统计", "finst_adjustment_stat", [
            {"key": "adjNo", "label": "调单号", "width": 130},
            {"key": "supplier", "label": "供应商", "width": 120},
            {"key": "amount", "label": "调账金额", "type": "money", "width": 110},
            {"key": "reason", "label": "原因", "width": 120},
            {"key": "adjDate", "label": "日期", "type": "date", "width": 110},
        ]),
        ("financeStats/TransferStat", "拨款单统计", "finst_transfer_stat", [
            {"key": "transferNo", "label": "拨款单号", "width": 130},
            {"key": "recipient", "label": "收款人", "width": 100},
            {"key": "amount", "label": "拨款金额", "type": "money", "width": 110},
            {"key": "purpose", "label": "用途", "width": 120},
            {"key": "transferDate", "label": "日期", "type": "date", "width": 110},
        ]),
        ("financeStats/Cutting", "裁剪记录汇总-财务", "finst_cutting", [
            {"key": "kuanhao", "label": "款号", "width": 100},
            {"key": "color", "label": "颜色", "width": 80},
            {"key": "m48", "label": "170/48", "type": "number", "width": 70},
            {"key": "m50", "label": "175/50", "type": "number", "width": 70},
            {"key": "m52", "label": "180/52", "type": "number", "width": 70},
            {"key": "m54", "label": "185/54", "type": "number", "width": 70},
            {"key": "m56", "label": "190/56", "type": "number", "width": 70},
            {"key": "m58", "label": "195/58", "type": "number", "width": 70},
            {"key": "totalCut", "label": "裁剪总量", "type": "number", "width": 90},
            {"key": "totalCost", "label": "裁剪费用", "type": "money", "width": 100},
        ]),
    ]
    for fname, title, store, fields in pages:
        write_file(f"{fname}.tsx", mk_page(fname, title, store, fields, fname.replace("/", "_")))
    print("  [financeStats] done")


# ─────────────────────────────────────────────────────────────────────────────
# 批次5: materialStats (面料/辅料 统计)
# ─────────────────────────────────────────────────────────────────────────────

def gen_material_stats_pages():
    pages = [
        ("materialStats/Supplier", "供应商列表", "mstat_supplier", [
            {"key": "supplierName", "label": "供应商名称", "width": 150},
            {"key": "contact", "label": "联系人", "width": 90},
            {"key": "phone", "label": "电话", "width": 120},
            {"key": "addr", "label": "地址", "width": 180},
        ]),
        ("materialStats/FabricList", "面料清单", "mstat_fabric_list", [
            {"key": "fabricCode", "label": "面料编码", "width": 100},
            {"key": "fabricName", "label": "面料名称", "width": 120},
            {"key": "color", "label": "颜色", "width": 80},
            {"key": "unit", "label": "单位", "width": 60},
            {"key": "unitPrice", "label": "单价", "type": "money", "width": 80},
            {"key": "remark", "label": "备注", "width": 120},
        ]),
        ("materialStats/FabricStock", "面料库存", "mstat_fabric_stock", [
            {"key": "warehouse", "label": "仓库", "width": 90},
            {"key": "fabricCode", "label": "面料编码", "width": 100},
            {"key": "fabricName", "label": "面料名称", "width": 120},
            {"key": "color", "label": "颜色", "width": 80},
            {"key": "qty", "label": "库存数量", "type": "number", "width": 90},
            {"key": "unit", "label": "单位", "width": 60},
        ]),
        ("materialStats/FabricOrderReport", "面料订货报表", "mstat_fabric_order", [
            {"key": "orderNo", "label": "订单号", "width": 130},
            {"key": "supplier", "label": "供应商", "width": 120},
            {"key": "fabricName", "label": "面料名称", "width": 120},
            {"key": "color", "label": "颜色", "width": 80},
            {"key": "orderQty", "label": "订货数量", "type": "number", "width": 90},
            {"key": "unitPrice", "label": "单价", "type": "money", "width": 80},
            {"key": "amount", "label": "金额", "type": "money", "width": 100},
            {"key": "orderDate", "label": "订货日期", "type": "date", "width": 110},
        ]),
        ("materialStats/FabricInSummary", "面料进货汇总", "mstat_fabric_in", [
            {"key": "supplier", "label": "供应商", "width": 120},
            {"key": "fabricName", "label": "面料名称", "width": 120},
            {"key": "totalIn", "label": "进货总量", "type": "number", "width": 90},
            {"key": "totalAmt", "label": "进货金额", "type": "money", "width": 110},
        ]),
        ("materialStats/FabricOut", "面料出库", "mstat_fabric_out", [
            {"key": "outNo", "label": "出库单号", "width": 130},
            {"key": "warehouse", "label": "仓库", "width": 90},
            {"key": "fabricName", "label": "面料名称", "width": 120},
            {"key": "color", "label": "颜色", "width": 80},
            {"key": "qty", "label": "出库数量", "type": "number", "width": 90},
            {"key": "purpose", "label": "用途", "width": 120},
            {"key": "outDate", "label": "出库日期", "type": "date", "width": 110},
        ]),
        ("materialStats/FabricIn", "面料入库", "mstat_fabric_in2", [
            {"key": "inNo", "label": "入库单号", "width": 130},
            {"key": "supplier", "label": "供应商", "width": 120},
            {"key": "fabricName", "label": "面料名称", "width": 120},
            {"key": "color", "label": "颜色", "width": 80},
            {"key": "qty", "label": "入库数量", "type": "number", "width": 90},
            {"key": "inDate", "label": "入库日期", "type": "date", "width": 110},
        ]),
        ("materialStats/FabricInvSummary", "面料盘点汇总", "mstat_fabric_inv", [
            {"key": "warehouse", "label": "仓库", "width": 90},
            {"key": "fabricName", "label": "面料名称", "width": 120},
            {"key": "bookQty", "label": "账面数量", "type": "number", "width": 90},
            {"key": "actualQty", "label": "实盘数量", "type": "number", "width": 90},
            {"key": "diff", "label": "差异", "type": "number", "width": 80},
            {"key": "checkDate", "label": "盘点日期", "type": "date", "width": 110},
        ]),
        ("materialStats/FabricUsage", "面料使用汇总", "mstat_fabric_usage", [
            {"key": "kuanhao", "label": "款号", "width": 100},
            {"key": "fabricName", "label": "面料名称", "width": 120},
            {"key": "totalUsed", "label": "使用总量", "type": "number", "width": 90},
            {"key": "unit", "label": "单位", "width": 60},
        ]),
    ]
    for fname, title, store, fields in pages:
        write_file(f"{fname}.tsx", mk_page(fname, title, store, fields, fname.replace("/", "_")))
    print("  [materialStats] done")


# ─────────────────────────────────────────────────────────────────────────────
# 批次6: materialFinance (面料/辅料 财务版)
# ─────────────────────────────────────────────────────────────────────────────

def gen_material_finance_pages():
    pages = [
        ("materialFinance/FabricList", "面料清单-财务", "mf_fabric_list", [
            {"key": "fabricCode", "label": "面料编码", "width": 100},
            {"key": "fabricName", "label": "面料名称", "width": 120},
            {"key": "color", "label": "颜色", "width": 80},
            {"key": "unit", "label": "单位", "width": 60},
            {"key": "unitPrice", "label": "单价", "type": "money", "width": 80},
            {"key": "remark", "label": "备注", "width": 120},
        ]),
        ("materialFinance/FabricStock", "面料库存-财务", "mf_fabric_stock", [
            {"key": "warehouse", "label": "仓库", "width": 90},
            {"key": "fabricCode", "label": "面料编码", "width": 100},
            {"key": "fabricName", "label": "面料名称", "width": 120},
            {"key": "color", "label": "颜色", "width": 80},
            {"key": "qty", "label": "库存数量", "type": "number", "width": 90},
            {"key": "stockAmt", "label": "库存金额", "type": "money", "width": 110},
            {"key": "unit", "label": "单位", "width": 60},
        ]),
        ("materialFinance/FabricOrderReport", "面料订货报表-财务", "mf_fabric_order", [
            {"key": "orderNo", "label": "订单号", "width": 130},
            {"key": "supplier", "label": "供应商", "width": 120},
            {"key": "fabricName", "label": "面料名称", "width": 120},
            {"key": "color", "label": "颜色", "width": 80},
            {"key": "orderQty", "label": "订货数量", "type": "number", "width": 90},
            {"key": "unitPrice", "label": "单价", "type": "money", "width": 80},
            {"key": "amount", "label": "金额", "type": "money", "width": 100},
            {"key": "paid", "label": "已付金额", "type": "money", "width": 100},
            {"key": "orderDate", "label": "订货日期", "type": "date", "width": 110},
        ]),
        ("materialFinance/FabricInSummary", "面料进货汇总-财务", "mf_fabric_in", [
            {"key": "supplier", "label": "供应商", "width": 120},
            {"key": "fabricName", "label": "面料名称", "width": 120},
            {"key": "totalIn", "label": "进货总量", "type": "number", "width": 90},
            {"key": "totalAmt", "label": "进货金额", "type": "money", "width": 110},
            {"key": "paid", "label": "已付金额", "type": "money", "width": 100},
            {"key": "payable", "label": "应付金额", "type": "money", "width": 100},
        ]),
        ("materialFinance/FabricInvSummary", "面料盘点汇总-财务", "mf_fabric_inv", [
            {"key": "warehouse", "label": "仓库", "width": 90},
            {"key": "fabricName", "label": "面料名称", "width": 120},
            {"key": "bookQty", "label": "账面数量", "type": "number", "width": 90},
            {"key": "actualQty", "label": "实盘数量", "type": "number", "width": 90},
            {"key": "diff", "label": "差异", "type": "number", "width": 80},
            {"key": "diffAmt", "label": "差异金额", "type": "money", "width": 100},
            {"key": "checkDate", "label": "盘点日期", "type": "date", "width": 110},
        ]),
        ("materialFinance/FabricUsage", "面料使用汇总-财务", "mf_fabric_usage", [
            {"key": "kuanhao", "label": "款号", "width": 100},
            {"key": "fabricName", "label": "面料名称", "width": 120},
            {"key": "totalUsed", "label": "使用总量", "type": "number", "width": 90},
            {"key": "unitPrice", "label": "单价", "type": "money", "width": 80},
            {"key": "totalCost", "label": "使用金额", "type": "money", "width": 100},
            {"key": "unit", "label": "单位", "width": 60},
        ]),
        ("materialFinance/AccList", "辅料清单-财务", "mf_acc_list", [
            {"key": "accCode", "label": "辅料编码", "width": 100},
            {"key": "accName", "label": "辅料名称", "width": 120},
            {"key": "unit", "label": "单位", "width": 60},
            {"key": "unitPrice", "label": "单价", "type": "money", "width": 80},
            {"key": "remark", "label": "备注", "width": 120},
        ]),
        ("materialFinance/AccStock", "辅料库存-财务", "mf_acc_stock", [
            {"key": "warehouse", "label": "仓库", "width": 90},
            {"key": "accCode", "label": "辅料编码", "width": 100},
            {"key": "accName", "label": "辅料名称", "width": 120},
            {"key": "qty", "label": "库存数量", "type": "number", "width": 90},
            {"key": "stockAmt", "label": "库存金额", "type": "money", "width": 110},
            {"key": "unit", "label": "单位", "width": 60},
        ]),
        ("materialFinance/AccOrderReport", "辅料订货报表-财务", "mf_acc_order", [
            {"key": "orderNo", "label": "订单号", "width": 130},
            {"key": "supplier", "label": "供应商", "width": 120},
            {"key": "accName", "label": "辅料名称", "width": 120},
            {"key": "orderQty", "label": "订货数量", "type": "number", "width": 90},
            {"key": "unitPrice", "label": "单价", "type": "money", "width": 80},
            {"key": "amount", "label": "金额", "type": "money", "width": 100},
            {"key": "paid", "label": "已付金额", "type": "money", "width": 100},
        ]),
        ("materialFinance/AccInSummary", "辅料进货汇总-财务", "mf_acc_in", [
            {"key": "supplier", "label": "供应商", "width": 120},
            {"key": "accName", "label": "辅料名称", "width": 120},
            {"key": "totalIn", "label": "进货总量", "type": "number", "width": 90},
            {"key": "totalAmt", "label": "进货金额", "type": "money", "width": 110},
            {"key": "paid", "label": "已付金额", "type": "money", "width": 100},
            {"key": "payable", "label": "应付金额", "type": "money", "width": 100},
        ]),
        ("materialFinance/AccInvSummary", "辅料盘点汇总-财务", "mf_acc_inv", [
            {"key": "warehouse", "label": "仓库", "width": 90},
            {"key": "accName", "label": "辅料名称", "width": 120},
            {"key": "bookQty", "label": "账面数量", "type": "number", "width": 90},
            {"key": "actualQty", "label": "实盘数量", "type": "number", "width": 90},
            {"key": "diff", "label": "差异", "type": "number", "width": 80},
            {"key": "checkDate", "label": "盘点日期", "type": "date", "width": 110},
        ]),
        ("materialFinance/AccUsage", "辅料使用汇总-财务", "mf_acc_usage", [
            {"key": "kuanhao", "label": "款号", "width": 100},
            {"key": "accName", "label": "辅料名称", "width": 120},
            {"key": "totalUsed", "label": "使用总量", "type": "number", "width": 90},
            {"key": "totalCost", "label": "使用金额", "type": "money", "width": 100},
            {"key": "unit", "label": "单位", "width": 60},
        ]),
    ]
    for fname, title, store, fields in pages:
        write_file(f"{fname}.tsx", mk_page(fname, title, store, fields, fname.replace("/", "_")))
    print("  [materialFinance] done")


# ─────────────────────────────────────────────────────────────────────────────
# 批次7: business (图表页)
# ─────────────────────────────────────────────────────────────────────────────

def gen_business_pages():
    """图表页用通用图表组件"""
    for name, title in [
        ("Production", "生产分析"),
        ("OrderTrend", "定销趋势图"),
        ("Performance", "业绩分析"),
        ("Revenue", "营收分析"),
    ]:
        content = f"""import ChartPage from '@/components/ChartPage';

export default function Page() {{
  return <ChartPage title="{title}" />;
}}
"""
        write_file(f"business/{name}.tsx", content)
    print("  [business] done")


# ─────────────────────────────────────────────────────────────────────────────
# 批次8: summary / supplier
# ─────────────────────────────────────────────────────────────────────────────

def gen_summary_pages():
    pages = [
        ("summary/PurchaseStock", "进货总库存", "sum_purchase_stock", [
            {"key": "category", "label": "物料类别", "width": 100},
            {"key": "itemName", "label": "物料名称", "width": 120},
            {"key": "warehouse", "label": "仓库", "width": 90},
            {"key": "qty", "label": "库存数量", "type": "number", "width": 90},
            {"key": "unit", "label": "单位", "width": 60},
        ]),
        ("summary/CuttingStock", "裁剪总库存", "sum_cutting_stock", [
            {"key": "kuanhao", "label": "款号", "width": 100},
            {"key": "factory", "label": "工厂", "width": 90},
            {"key": "m48", "label": "170/48", "type": "number", "width": 70},
            {"key": "m50", "label": "175/50", "type": "number", "width": 70},
            {"key": "m52", "label": "180/52", "type": "number", "width": 70},
            {"key": "m54", "label": "185/54", "type": "number", "width": 70},
            {"key": "m56", "label": "190/56", "type": "number", "width": 70},
            {"key": "m58", "label": "195/58", "type": "number", "width": 70},
            {"key": "total", "label": "合计", "type": "number", "width": 80},
        ]),
        ("supplier/FabricOrder", "面料订货", "sup_fabric_order", [
            {"key": "orderNo", "label": "订单号", "width": 130},
            {"key": "supplier", "label": "供应商", "width": 120},
            {"key": "fabricName", "label": "面料名称", "width": 120},
            {"key": "color", "label": "颜色", "width": 80},
            {"key": "qty", "label": "订货数量", "type": "number", "width": 90},
            {"key": "unitPrice", "label": "单价", "type": "money", "width": 80},
            {"key": "amount", "label": "金额", "type": "money", "width": 100},
            {"key": "orderDate", "label": "订货日期", "type": "date", "width": 110},
            {"key": "deliveryDate", "label": "交货日期", "type": "date", "width": 110},
        ]),
        ("supplier/FabricArrival", "面料到货", "sup_fabric_arrival", [
            {"key": "arrivalNo", "label": "到货单号", "width": 130},
            {"key": "orderNo", "label": "订单号", "width": 130},
            {"key": "supplier", "label": "供应商", "width": 120},
            {"key": "fabricName", "label": "面料名称", "width": 120},
            {"key": "qty", "label": "到货数量", "type": "number", "width": 90},
            {"key": "quality", "label": "质量", "width": 80},
            {"key": "arrivalDate", "label": "到货日期", "type": "date", "width": 110},
        ]),
        ("supplier/FabricOrderSummary", "面料订货汇总", "sup_fabric_order_summary", [
            {"key": "supplier", "label": "供应商", "width": 120},
            {"key": "fabricName", "label": "面料名称", "width": 120},
            {"key": "totalOrder", "label": "订货总量", "type": "number", "width": 90},
            {"key": "totalDelivered", "label": "已交货量", "type": "number", "width": 90},
            {"key": "pending", "label": "待交货量", "type": "number", "width": 90},
        ]),
        ("supplier/FabricArrivalSummary", "面料到货汇总", "sup_fabric_arrival_summary", [
            {"key": "supplier", "label": "供应商", "width": 120},
            {"key": "fabricName", "label": "面料名称", "width": 120},
            {"key": "totalArrived", "label": "到货总量", "type": "number", "width": 90},
            {"key": "qualified", "label": "合格数量", "type": "number", "width": 90},
            {"key": "rejected", "label": "拒收数量", "type": "number", "width": 90},
        ]),
        ("supplier/FabricArrears", "面料欠货汇总表", "sup_fabric_arrears", [
            {"key": "supplier", "label": "供应商", "width": 120},
            {"key": "fabricName", "label": "面料名称", "width": 120},
            {"key": "totalOrder", "label": "订货总量", "type": "number", "width": 90},
            {"key": "totalDelivered", "label": "已到货量", "type": "number", "width": 90},
            {"key": "arrears", "label": "欠货量", "type": "number", "width": 90},
            {"key": "expectedDate", "label": "预计到货", "type": "date", "width": 110},
        ]),
    ]
    for fname, title, store, fields in pages:
        write_file(f"{fname}.tsx", mk_page(fname, title, store, fields, fname.replace("/", "_")))
    print("  [summary/supplier] done")


# ─────────────────────────────────────────────────────────────────────────────
# 批次9: garment / cutting / basic
# ─────────────────────────────────────────────────────────────────────────────

def gen_other_pages():
    pages = [
        ("garment/PurchaseReport", "成衣进货报表", "gm_purchase_report", [
            {"key": "purchaseNo", "label": "进货单号", "width": 130},
            {"key": "supplier", "label": "供应商", "width": 120},
            {"key": "kuanhao", "label": "款号", "width": 100},
            {"key": "color", "label": "颜色", "width": 80},
            {"key": "qty", "label": "数量", "type": "number", "width": 80},
            {"key": "unitPrice", "label": "单价", "type": "money", "width": 80},
            {"key": "amount", "label": "金额", "type": "money", "width": 100},
            {"key": "purchaseDate", "label": "进货日期", "type": "date", "width": 110},
        ]),
        ("garment/ReturnReport", "成衣退货报表", "gm_return_report", [
            {"key": "returnNo", "label": "退货单号", "width": 130},
            {"key": "supplier", "label": "供应商", "width": 120},
            {"key": "kuanhao", "label": "款号", "width": 100},
            {"key": "color", "label": "颜色", "width": 80},
            {"key": "qty", "label": "退货数量", "type": "number", "width": 90},
            {"key": "amount", "label": "退货金额", "type": "money", "width": 100},
            {"key": "reason", "label": "原因", "width": 120},
            {"key": "returnDate", "label": "退货日期", "type": "date", "width": 110},
        ]),
        ("garment/Finance", "成衣进货报表-财务", "gm_purchase_finance", [
            {"key": "purchaseNo", "label": "进货单号", "width": 130},
            {"key": "supplier", "label": "供应商", "width": 120},
            {"key": "kuanhao", "label": "款号", "width": 100},
            {"key": "color", "label": "颜色", "width": 80},
            {"key": "qty", "label": "数量", "type": "number", "width": 80},
            {"key": "unitPrice", "label": "单价", "type": "money", "width": 80},
            {"key": "amount", "label": "进货金额", "type": "money", "width": 100},
            {"key": "paid", "label": "已付金额", "type": "money", "width": 100},
            {"key": "payable", "label": "应付余额", "type": "money", "width": 100},
            {"key": "purchaseDate", "label": "进货日期", "type": "date", "width": 110},
        ]),
        ("cutting/Summary", "裁剪记录汇总", "cut_summary", [
            {"key": "kuanhao", "label": "款号", "width": 100},
            {"key": "color", "label": "颜色", "width": 80},
            {"key": "factory", "label": "工厂", "width": 90},
            {"key": "m48", "label": "170/48", "type": "number", "width": 70},
            {"key": "m50", "label": "175/50", "type": "number", "width": 70},
            {"key": "m52", "label": "180/52", "type": "number", "width": 70},
            {"key": "m54", "label": "185/54", "type": "number", "width": 70},
            {"key": "m56", "label": "190/56", "type": "number", "width": 70},
            {"key": "m58", "label": "195/58", "type": "number", "width": 70},
            {"key": "totalCut", "label": "裁剪总量", "type": "number", "width": 90},
        ]),
        ("cutting/SummaryCopy", "裁剪记录汇总_拷贝", "cut_summary_copy", [
            {"key": "kuanhao", "label": "款号", "width": 100},
            {"key": "color", "label": "颜色", "width": 80},
            {"key": "factory", "label": "工厂", "width": 90},
            {"key": "m48", "label": "170/48", "type": "number", "width": 70},
            {"key": "m50", "label": "175/50", "type": "number", "width": 70},
            {"key": "m52", "label": "180/52", "type": "number", "width": 70},
            {"key": "m54", "label": "185/54", "type": "number", "width": 70},
            {"key": "m56", "label": "190/56", "type": "number", "width": 70},
            {"key": "m58", "label": "195/58", "type": "number", "width": 70},
            {"key": "totalCut", "label": "裁剪总量", "type": "number", "width": 90},
        ]),
        ("basic/ContactSummary", "往来单位汇总表", "basic_contact_summary", [
            {"key": "unitType", "label": "单位类型", "width": 80},
            {"key": "unitName", "label": "单位名称", "width": 150},
            {"key": "contact", "label": "联系人", "width": 90},
            {"key": "phone", "label": "电话", "width": 120},
            {"key": "totalSales", "label": "累计销售", "type": "money", "width": 110},
            {"key": "totalPurchase", "label": "累计采购", "type": "money", "width": 110},
            {"key": "balance", "label": "应收/应付", "type": "money", "width": 110},
        ]),
        ("templates/Summary", "版号汇总", "templates_summary", [
            {"key": "patternName", "label": "版号名称", "width": 120},
            {"key": "kuanhao", "label": "款号", "width": 100},
            {"key": "styleType", "label": "款式类型", "width": 100},
            {"key": "usage", "label": "使用次数", "type": "number", "width": 80},
        ]),
        ("styles/Stats", "款号统计", "styles_stats", [
            {"key": "kuanhao", "label": "款号", "width": 100},
            {"key": "styleType", "label": "款式类型", "width": 100},
            {"key": "totalOrders", "label": "订单数量", "type": "number", "width": 90},
            {"key": "totalQty", "label": "总数量", "type": "number", "width": 80},
            {"key": "totalAmt", "label": "总金额", "type": "money", "width": 100},
        ]),
        ("styles/TypeStats", "类型统计", "styles_type_stats", [
            {"key": "styleType", "label": "款式类型", "width": 120},
            {"key": "kuanhaoCount", "label": "款号数量", "type": "number", "width": 90},
            {"key": "totalOrders", "label": "订单数量", "type": "number", "width": 90},
            {"key": "totalQty", "label": "总数量", "type": "number", "width": 80},
        ]),
        ("employee/Piecework", "计件工资表", "emp_piecework", [
            {"key": "empName", "label": "员工姓名", "width": 90},
            {"key": "group", "label": "组别", "width": 80},
            {"key": "workType", "label": "工种", "width": 80},
            {"key": "pieceCount", "label": "计件数量", "type": "number", "width": 90},
            {"key": "unitPrice", "label": "单价", "type": "money", "width": 80},
            {"key": "totalWage", "label": "工资合计", "type": "money", "width": 100},
            {"key": "submitDate", "label": "提交日期", "type": "date", "width": 110},
        ]),
        ("employee/SewingStats", "车工计件统计表", "emp_sewing_stats", [
            {"key": "empName", "label": "员工姓名", "width": 90},
            {"key": "group", "label": "组别", "width": 80},
            {"key": "kuanhao", "label": "款号", "width": 100},
            {"key": "pieceCount", "label": "计件数量", "type": "number", "width": 90},
            {"key": "unitPrice", "label": "单价", "type": "money", "width": 80},
            {"key": "amount", "label": "金额", "type": "money", "width": 100},
            {"key": "workDate", "label": "工作日期", "type": "date", "width": 110},
        ]),
        ("employee/GroupSummary", "组别汇总表", "emp_group_summary", [
            {"key": "group", "label": "组别", "width": 90},
            {"key": "empCount", "label": "人数", "type": "number", "width": 60},
            {"key": "totalPiece", "label": "总计件量", "type": "number", "width": 90},
            {"key": "avgWage", "label": "平均工资", "type": "money", "width": 100},
            {"key": "totalWage", "label": "工资总额", "type": "money", "width": 110},
        ]),
        ("accessories/List", "辅料清单", "acc_list", [
            {"key": "accCode", "label": "辅料编码", "width": 100},
            {"key": "accName", "label": "辅料名称", "width": 120},
            {"key": "unit", "label": "单位", "width": 60},
            {"key": "unitPrice", "label": "单价", "type": "money", "width": 80},
            {"key": "remark", "label": "备注", "width": 120},
        ]),
        ("accessories/OrderReport", "辅料订货报表", "acc_order_report", [
            {"key": "orderNo", "label": "订单号", "width": 130},
            {"key": "supplier", "label": "供应商", "width": 120},
            {"key": "accName", "label": "辅料名称", "width": 120},
            {"key": "qty", "label": "订货数量", "type": "number", "width": 90},
            {"key": "unitPrice", "label": "单价", "type": "money", "width": 80},
            {"key": "amount", "label": "金额", "type": "money", "width": 100},
            {"key": "orderDate", "label": "订货日期", "type": "date", "width": 110},
        ]),
        ("accessories/InSummary", "辅料进货汇总", "acc_in_summary", [
            {"key": "supplier", "label": "供应商", "width": 120},
            {"key": "accName", "label": "辅料名称", "width": 120},
            {"key": "totalIn", "label": "进货总量", "type": "number", "width": 90},
            {"key": "totalAmt", "label": "进货金额", "type": "money", "width": 110},
        ]),
        ("accessories/Stock", "辅料库存", "acc_stock", [
            {"key": "warehouse", "label": "仓库", "width": 90},
            {"key": "accCode", "label": "辅料编码", "width": 100},
            {"key": "accName", "label": "辅料名称", "width": 120},
            {"key": "qty", "label": "库存数量", "type": "number", "width": 90},
            {"key": "unit", "label": "单位", "width": 60},
        ]),
        ("salesStats/Arrears", "欠货汇总表", "sstat_arrears", [
            {"key": "kuanhao", "label": "款号", "width": 100},
            {"key": "color", "label": "颜色", "width": 80},
            {"key": "totalOrder", "label": "订货总量", "type": "number", "width": 90},
            {"key": "totalDelivered", "label": "已发货量", "type": "number", "width": 90},
            {"key": "arrears", "label": "欠货量", "type": "number", "width": 80},
        ]),
        ("salesStats/Shortage", "缺货报表", "sstat_shortage", [
            {"key": "kuanhao", "label": "款号", "width": 100},
            {"key": "color", "label": "颜色", "width": 80},
            {"key": "warehouse", "label": "仓库", "width": 90},
            {"key": "qty", "label": "缺货数量", "type": "number", "width": 90},
            {"key": "expectedDate", "label": "预计到货", "type": "date", "width": 110},
        ]),
        ("salesStats/Stock", "库存报表", "sstat_stock", [
            {"key": "warehouse", "label": "仓库", "width": 90},
            {"key": "kuanhao", "label": "款号", "width": 100},
            {"key": "color", "label": "颜色", "width": 80},
            {"key": "qty", "label": "库存数量", "type": "number", "width": 90},
            {"key": "unit", "label": "单位", "width": 60},
        ]),
        ("salesStats/CurrentStock", "现有库存", "sstat_current_stock", [
            {"key": "warehouse", "label": "仓库", "width": 90},
            {"key": "kuanhao", "label": "款号", "width": 100},
            {"key": "color", "label": "颜色", "width": 80},
            {"key": "m48", "label": "170/48", "type": "number", "width": 70},
            {"key": "m50", "label": "175/50", "type": "number", "width": 70},
            {"key": "m52", "label": "180/52", "type": "number", "width": 70},
            {"key": "m54", "label": "185/54", "type": "number", "width": 70},
            {"key": "m56", "label": "190/56", "type": "number", "width": 70},
            {"key": "m58", "label": "195/58", "type": "number", "width": 70},
            {"key": "total", "label": "合计", "type": "number", "width": 80},
        ]),
        ("salesStats/WsArrears", "车间发货欠货", "sstat_ws_arrears", [
            {"key": "factory", "label": "工厂", "width": 90},
            {"key": "kuanhao", "label": "款号", "width": 100},
            {"key": "color", "label": "颜色", "width": 80},
            {"key": "taskQty", "label": "任务数量", "type": "number", "width": 90},
            {"key": "dispatched", "label": "已发货", "type": "number", "width": 90},
            {"key": "arrears", "label": "欠货量", "type": "number", "width": 80},
        ]),
        ("salesStats/Style", "销售款号表", "sstat_style", [
            {"key": "kuanhao", "label": "款号", "width": 100},
            {"key": "styleType", "label": "款式类型", "width": 100},
            {"key": "color", "label": "颜色", "width": 80},
            {"key": "totalSales", "label": "累计销售", "type": "number", "width": 90},
            {"key": "returnQty", "label": "退货数量", "type": "number", "width": 90},
        ]),
        ("salesStats/CancelSummary", "取消汇总表", "sstat_cancel_summary", [
            {"key": "cancelNo", "label": "取消单号", "width": 130},
            {"key": "customer", "label": "客户", "width": 120},
            {"key": "kuanhao", "label": "款号", "width": 100},
            {"key": "cancelQty", "label": "取消数量", "type": "number", "width": 90},
            {"key": "cancelAmt", "label": "取消金额", "type": "money", "width": 100},
            {"key": "cancelDate", "label": "取消日期", "type": "date", "width": 110},
        ]),
        ("salesFinance/Statement", "服装销售-对账单", "sf_statement", [
            {"key": "customer", "label": "客户名称", "width": 140},
            {"key": "totalSales", "label": "销售总额", "type": "money", "width": 110},
            {"key": "totalReturn", "label": "退货总额", "type": "money", "width": 110},
            {"key": "totalReceipt", "label": "收款总额", "type": "money", "width": 110},
            {"key": "balance", "label": "应收余额", "type": "money", "width": 110},
            {"key": "statementDate", "label": "对账日期", "type": "date", "width": 110},
        ]),
    ]
    for fname, title, store, fields in pages:
        write_file(f"{fname}.tsx", mk_page(fname, title, store, fields, fname.replace("/", "_")))
    print("  [other pages] done")


# ─────────────────────────────────────────────────────────────────────────────
# 主入口
# ─────────────────────────────────────────────────────────────────────────────

if __name__ == "__main__":
    print("开始批量生成页面...")
    gen_workshop_pages()
    gen_postprocess_pages()
    gen_warehouse_pages()
    gen_finance_stats_pages()
    gen_material_stats_pages()
    gen_material_finance_pages()
    gen_business_pages()
    gen_summary_pages()
    gen_other_pages()
    print("\n全部完成！")
