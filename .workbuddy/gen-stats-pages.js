const fs = require('fs');
const path = require('path');

function writePage(dir, file, title, store, fields, opts = {}) {
  const fp = path.join('c:/Users/Administrator/Desktop/ERP-CRM/app/src/pages', dir, file);
  const canAdd = opts.canAdd !== undefined ? opts.canAdd : !opts.readOnly;
  const canEdit = opts.canEdit !== undefined ? opts.canEdit : !opts.readOnly;
  const canDelete = opts.canDelete !== undefined ? opts.canDelete : !opts.readOnly;
  const sort = opts.sort || 'reportDate';

  const fieldsStr = fields.map(f => {
    let s = `  { key: '${f.key}', label: '${f.label}'`;
    if (f.width) s += `, width: ${f.width}`;
    if (f.type) s += `, type: '${f.type}'`;
    if (f.required) s += `, required: true`;
    if (f.options) s += `, options: [${f.options.map(o => `{ label: '${o.label}', value: '${o.value}' }`).join(', ')}]`;
    s += ' }';
    return s;
  }).join(',\n');

  const content = `import CrudPage from '@/components/CrudPage';

const fields = [
${fieldsStr}
];

export default function Page() {
  return <CrudPage title="${title}" storeName="${store}" fields={fields} canAdd={${canAdd}} canEdit={${canEdit}} canDelete={${canDelete}} defaultSortKey="${sort}" />;
}
`;
  fs.mkdirSync(path.dirname(fp), { recursive: true });
  fs.writeFileSync(fp, content, 'utf8');
  console.log(`OK: ${dir}/${file}`);
}

// 仓库管理 2页
writePage('inventory', 'Check.tsx', '库存盘点', 'inv_check', [
  { key: 'checkNo', label: '盘点单号', required: true, width: 130 },
  { key: 'checkDate', label: '盘点日期', type: 'date', width: 110 },
  { key: 'styleNo', label: '款号', width: 100 },
  { key: 'styleName', label: '款式名称', width: 120 },
  { key: 'color', label: '颜色', width: 80 },
  { key: 'size', label: '尺码', width: 70 },
  { key: 'bookQty', label: '账面数量', type: 'number', width: 90 },
  { key: 'actualQty', label: '实盘数量', type: 'number', width: 90 },
  { key: 'diffQty', label: '差异', type: 'number', width: 80 },
  { key: 'diffReason', label: '差异原因', width: 150 },
  { key: 'operator', label: '盘点人', width: 100 },
  { key: 'remark', label: '备注', type: 'textarea' },
], { sort: 'checkDate' });

writePage('inventory', 'Limits.tsx', '上下限设置', 'inv_limits', [
  { key: 'styleNo', label: '款号', width: 100 },
  { key: 'styleName', label: '款式名称', width: 120 },
  { key: 'color', label: '颜色', width: 80 },
  { key: 'size', label: '尺码', width: 70 },
  { key: 'minStock', label: '最低库存', type: 'number', width: 90 },
  { key: 'maxStock', label: '最高库存', type: 'number', width: 90 },
  { key: 'currentStock', label: '当前库存', type: 'number', width: 90 },
  { key: 'remark', label: '备注', type: 'textarea' },
]);

// 销售统计 13页 (全部只读)
writePage('salesStats', 'Arrears.tsx', '欠货汇总表', 'stats_arrears', [
  { key: 'customer', label: '客户名称', width: 120 },
  { key: 'styleNo', label: '款号', width: 100 },
  { key: 'styleName', label: '款式名称', width: 120 },
  { key: 'color', label: '颜色', width: 80 },
  { key: 'orderQty', label: '订单数量', type: 'number', width: 90 },
  { key: 'shippedQty', label: '已发数量', type: 'number', width: 90 },
  { key: 'arrearsQty', label: '欠货数量', type: 'number', width: 90 },
  { key: 'arrearsAmount', label: '欠货金额', type: 'money', width: 100 },
  { key: 'reportDate', label: '日期', type: 'date', width: 110 },
], { readOnly: true });

writePage('salesStats', 'Shortage.tsx', '缺货报表', 'stats_shortage', [
  { key: 'styleNo', label: '款号', width: 100 },
  { key: 'styleName', label: '款式名称', width: 120 },
  { key: 'color', label: '颜色', width: 80 },
  { key: 'size', label: '尺码', width: 70 },
  { key: 'orderQty', label: '需求量', type: 'number', width: 80 },
  { key: 'stockQty', label: '库存量', type: 'number', width: 80 },
  { key: 'shortageQty', label: '缺货量', type: 'number', width: 80 },
  { key: 'reportDate', label: '日期', type: 'date', width: 110 },
], { readOnly: true });

writePage('salesStats', 'Stock.tsx', '库存报表', 'stats_stock', [
  { key: 'styleNo', label: '款号', width: 100 },
  { key: 'styleName', label: '款式名称', width: 120 },
  { key: 'color', label: '颜色', width: 80 },
  { key: 'size', label: '尺码', width: 70 },
  { key: 'warehouseStock', label: '仓库库存', type: 'number', width: 90 },
  { key: 'wsStock', label: '车间库存', type: 'number', width: 90 },
  { key: 'postStock', label: '后道库存', type: 'number', width: 90 },
  { key: 'totalStock', label: '总库存', type: 'number', width: 80 },
], { readOnly: true, sort: 'styleNo' });

writePage('salesStats', 'CurrentStock.tsx', '现有库存', 'stats_current_stock', [
  { key: 'styleNo', label: '款号', width: 100 },
  { key: 'styleName', label: '款式名称', width: 120 },
  { key: 'color', label: '颜色', width: 80 },
  { key: 'totalStock', label: '总库存', type: 'number', width: 80 },
  { key: 'availableStock', label: '可用库存', type: 'number', width: 90 },
  { key: 'reservedQty', label: '已预留', type: 'number', width: 80 },
], { readOnly: true, sort: 'styleNo' });

writePage('salesStats', 'WsArrears.tsx', '车间发货欠货', 'stats_ws_arrears', [
  { key: 'styleNo', label: '款号', width: 100 },
  { key: 'styleName', label: '款式名称', width: 120 },
  { key: 'color', label: '颜色', width: 80 },
  { key: 'cuttingQty', label: '裁剪量', type: 'number', width: 80 },
  { key: 'dispatchedQty', label: '已发货量', type: 'number', width: 90 },
  { key: 'wsStock', label: '车间库存', type: 'number', width: 80 },
  { key: 'arrearsQty', label: '欠货量', type: 'number', width: 80 },
  { key: 'reportDate', label: '日期', type: 'date', width: 110 },
], { readOnly: true });

writePage('salesStats', 'Style.tsx', '销售款号表', 'stats_style', [
  { key: 'styleNo', label: '款号', width: 100 },
  { key: 'styleName', label: '款式名称', width: 120 },
  { key: 'brand', label: '品牌', width: 100 },
  { key: 'category', label: '品类', width: 80 },
  { key: 'season', label: '季节', width: 80 },
  { key: 'year', label: '年份', width: 70 },
  { key: 'colors', label: '颜色', width: 120 },
  { key: 'sizes', label: '尺码', width: 100 },
  { key: 'priceRange', label: '价格区间', type: 'money', width: 100 },
], { readOnly: true, sort: 'styleNo' });

writePage('salesStats', 'OrderSummary.tsx', '订货汇总表', 'stats_order_summary', [
  { key: 'customer', label: '客户名称', width: 120 },
  { key: 'styleNo', label: '款号', width: 100 },
  { key: 'styleName', label: '款式名称', width: 120 },
  { key: 'color', label: '颜色', width: 80 },
  { key: 'totalQty', label: '订货总量', type: 'number', width: 90 },
  { key: 'totalAmount', label: '订货总额', type: 'money', width: 100 },
  { key: 'shippedQty', label: '已发总量', type: 'number', width: 90 },
  { key: 'arrearsQty', label: '欠货量', type: 'number', width: 80 },
  { key: 'reportDate', label: '日期', type: 'date', width: 110 },
], { readOnly: true });

writePage('salesStats', 'OrderDetail.tsx', '订货明细表', 'stats_order_detail', [
  { key: 'orderNo', label: '订单编号', width: 130 },
  { key: 'customer', label: '客户名称', width: 120 },
  { key: 'orderDate', label: '订单日期', type: 'date', width: 110 },
  { key: 'styleNo', label: '款号', width: 100 },
  { key: 'color', label: '颜色', width: 80 },
  { key: 'size', label: '尺码', width: 70 },
  { key: 'quantity', label: '数量', type: 'number', width: 70 },
  { key: 'unitPrice', label: '单价', type: 'money', width: 80 },
  { key: 'amount', label: '金额', type: 'money', width: 90 },
  { key: 'status', label: '状态', width: 80 },
], { readOnly: true, sort: 'orderDate' });

writePage('salesStats', 'SalesSummary.tsx', '销售汇总表', 'stats_sales_summary', [
  { key: 'customer', label: '客户名称', width: 120 },
  { key: 'styleNo', label: '款号', width: 100 },
  { key: 'styleName', label: '款式名称', width: 120 },
  { key: 'totalQty', label: '销售总量', type: 'number', width: 90 },
  { key: 'totalAmount', label: '销售总额', type: 'money', width: 100 },
  { key: 'paidAmount', label: '已收金额', type: 'money', width: 100 },
  { key: 'unpaidAmount', label: '未收金额', type: 'money', width: 100 },
  { key: 'reportDate', label: '日期', type: 'date', width: 110 },
], { readOnly: true });

writePage('salesStats', 'SalesDetail.tsx', '销售明细表', 'stats_sales_detail', [
  { key: 'saleNo', label: '销售单号', width: 130 },
  { key: 'customer', label: '客户名称', width: 120 },
  { key: 'saleDate', label: '销售日期', type: 'date', width: 110 },
  { key: 'styleNo', label: '款号', width: 100 },
  { key: 'color', label: '颜色', width: 80 },
  { key: 'size', label: '尺码', width: 70 },
  { key: 'quantity', label: '数量', type: 'number', width: 70 },
  { key: 'unitPrice', label: '单价', type: 'money', width: 80 },
  { key: 'amount', label: '金额', type: 'money', width: 90 },
  { key: 'paymentStatus', label: '付款状态', width: 80 },
], { readOnly: true, sort: 'saleDate' });

writePage('salesStats', 'CancelSummary.tsx', '取消汇总表', 'stats_cancel_summary', [
  { key: 'customer', label: '客户名称', width: 120 },
  { key: 'styleNo', label: '款号', width: 100 },
  { key: 'styleName', label: '款式名称', width: 120 },
  { key: 'totalQty', label: '取消总量', type: 'number', width: 90 },
  { key: 'totalAmount', label: '取消总额', type: 'money', width: 100 },
  { key: 'cancelReason', label: '取消原因', width: 150 },
  { key: 'reportDate', label: '日期', type: 'date', width: 110 },
], { readOnly: true });

writePage('salesStats', 'ReturnDetail.tsx', '退货明细表', 'stats_return_detail', [
  { key: 'returnNo', label: '退货单号', width: 130 },
  { key: 'customer', label: '客户名称', width: 120 },
  { key: 'returnDate', label: '退货日期', type: 'date', width: 110 },
  { key: 'styleNo', label: '款号', width: 100 },
  { key: 'color', label: '颜色', width: 80 },
  { key: 'quantity', label: '数量', type: 'number', width: 70 },
  { key: 'amount', label: '金额', type: 'money', width: 90 },
  { key: 'reason', label: '原因', width: 120 },
], { readOnly: true, sort: 'returnDate' });

writePage('salesStats', 'ReturnSummary.tsx', '退货汇总表', 'stats_return_summary', [
  { key: 'customer', label: '客户名称', width: 120 },
  { key: 'styleNo', label: '款号', width: 100 },
  { key: 'styleName', label: '款式名称', width: 120 },
  { key: 'totalQty', label: '退货总量', type: 'number', width: 90 },
  { key: 'totalAmount', label: '退货总额', type: 'money', width: 100 },
  { key: 'reportDate', label: '日期', type: 'date', width: 110 },
], { readOnly: true });

// 销售统计-财务 7页 (全部只读)
writePage('salesFinance', 'OrderSummary.tsx', '订货汇总表-财务', 'statsf_order_summary', [
  { key: 'customer', label: '客户名称', width: 120 },
  { key: 'styleNo', label: '款号', width: 100 },
  { key: 'totalAmount', label: '订货总额', type: 'money', width: 100 },
  { key: 'receivedAmount', label: '已收金额', type: 'money', width: 100 },
  { key: 'unpaidAmount', label: '应收金额', type: 'money', width: 100 },
  { key: 'reportDate', label: '日期', type: 'date', width: 110 },
], { readOnly: true });

writePage('salesFinance', 'OrderDetail.tsx', '订货明细表-财务', 'statsf_order_detail', [
  { key: 'orderNo', label: '订单编号', width: 130 },
  { key: 'customer', label: '客户名称', width: 120 },
  { key: 'orderDate', label: '订单日期', type: 'date', width: 110 },
  { key: 'styleNo', label: '款号', width: 100 },
  { key: 'amount', label: '订单金额', type: 'money', width: 100 },
  { key: 'receivedAmount', label: '已收金额', type: 'money', width: 100 },
  { key: 'unpaidAmount', label: '应收金额', type: 'money', width: 100 },
], { readOnly: true, sort: 'orderDate' });

writePage('salesFinance', 'SalesSummary.tsx', '销售汇总表-财务', 'statsf_sales_summary', [
  { key: 'customer', label: '客户名称', width: 120 },
  { key: 'styleNo', label: '款号', width: 100 },
  { key: 'saleAmount', label: '销售总额', type: 'money', width: 100 },
  { key: 'returnAmount', label: '退货总额', type: 'money', width: 100 },
  { key: 'netAmount', label: '净销售额', type: 'money', width: 100 },
  { key: 'receivedAmount', label: '已收金额', type: 'money', width: 100 },
  { key: 'receivableAmount', label: '应收金额', type: 'money', width: 100 },
], { readOnly: true, sort: 'customer' });

writePage('salesFinance', 'SalesDetail.tsx', '销售明细表-财务', 'statsf_sales_detail', [
  { key: 'saleNo', label: '销售单号', width: 130 },
  { key: 'customer', label: '客户名称', width: 120 },
  { key: 'saleDate', label: '销售日期', type: 'date', width: 110 },
  { key: 'styleNo', label: '款号', width: 100 },
  { key: 'amount', label: '销售金额', type: 'money', width: 100 },
  { key: 'receivedAmount', label: '已收金额', type: 'money', width: 100 },
  { key: 'receivableAmount', label: '应收金额', type: 'money', width: 100 },
], { readOnly: true, sort: 'saleDate' });

writePage('salesFinance', 'ReturnDetail.tsx', '退货明细表-财务', 'statsf_return_detail', [
  { key: 'returnNo', label: '退货单号', width: 130 },
  { key: 'customer', label: '客户名称', width: 120 },
  { key: 'returnDate', label: '退货日期', type: 'date', width: 110 },
  { key: 'styleNo', label: '款号', width: 100 },
  { key: 'returnAmount', label: '退货金额', type: 'money', width: 100 },
  { key: 'refundedAmount', label: '已退金额', type: 'money', width: 100 },
  { key: 'unrefundedAmount', label: '待退金额', type: 'money', width: 100 },
], { readOnly: true, sort: 'returnDate' });

writePage('salesFinance', 'ReturnSummary.tsx', '退货汇总表-财务', 'statsf_return_summary', [
  { key: 'customer', label: '客户名称', width: 120 },
  { key: 'styleNo', label: '款号', width: 100 },
  { key: 'returnAmount', label: '退货总额', type: 'money', width: 100 },
  { key: 'refundedAmount', label: '已退金额', type: 'money', width: 100 },
  { key: 'unrefundedAmount', label: '待退金额', type: 'money', width: 100 },
], { readOnly: true, sort: 'customer' });

writePage('salesFinance', 'Statement.tsx', '服装销售-对账单', 'statsf_statement', [
  { key: 'customer', label: '客户名称', width: 120 },
  { key: 'startDate', label: '开始日期', type: 'date', width: 110 },
  { key: 'endDate', label: '结束日期', type: 'date', width: 110 },
  { key: 'totalOrder', label: '订单总额', type: 'money', width: 100 },
  { key: 'totalReturn', label: '退货总额', type: 'money', width: 100 },
  { key: 'totalReceived', label: '收款总额', type: 'money', width: 100 },
  { key: 'totalRefunded', label: '退款总额', type: 'money', width: 100 },
  { key: 'balance', label: '应收余额', type: 'money', width: 100 },
], { readOnly: true, sort: 'customer' });

// 财务统计 10页 (全部只读)
writePage('financeStats', 'Receivable.tsx', '客户应收款报表', 'finst_receivable', [
  { key: 'customer', label: '客户名称', width: 120 },
  { key: 'totalOrder', label: '订单总额', type: 'money', width: 100 },
  { key: 'totalReturn', label: '退货总额', type: 'money', width: 100 },
  { key: 'totalReceived', label: '收款总额', type: 'money', width: 100 },
  { key: 'receivable', label: '应收金额', type: 'money', width: 100 },
  { key: 'overdue', label: '逾期金额', type: 'money', width: 100 },
  { key: 'reportDate', label: '日期', type: 'date', width: 110 },
], { readOnly: true, sort: 'customer' });

writePage('financeStats', 'PayApply.tsx', '付款申请单报表', 'finst_pay_apply', [
  { key: 'applyNo', label: '申请单号', width: 130 },
  { key: 'payee', label: '收款方', width: 120 },
  { key: 'amount', label: '申请金额', type: 'money', width: 100 },
  { key: 'status', label: '状态', width: 80 },
  { key: 'applyDate', label: '申请日期', type: 'date', width: 110 },
  { key: 'approveDate', label: '审批日期', type: 'date', width: 110 },
  { key: 'payDate', label: '付款日期', type: 'date', width: 110 },
], { readOnly: true, sort: 'applyDate' });

writePage('financeStats', 'Payable.tsx', '供应商应付报表', 'finst_payable', [
  { key: 'supplier', label: '供应商', width: 120 },
  { key: 'totalPurchase', label: '进货总额', type: 'money', width: 100 },
  { key: 'totalReturn', label: '退货总额', type: 'money', width: 100 },
  { key: 'totalPaid', label: '付款总额', type: 'money', width: 100 },
  { key: 'payable', label: '应付金额', type: 'money', width: 100 },
  { key: 'overdue', label: '逾期金额', type: 'money', width: 100 },
  { key: 'reportDate', label: '日期', type: 'date', width: 110 },
], { readOnly: true, sort: 'supplier' });

writePage('financeStats', 'GarmentPayable.tsx', '成衣进货应付报表', 'finst_garment_payable', [
  { key: 'supplier', label: '供应商', width: 120 },
  { key: 'totalPurchase', label: '进货总额', type: 'money', width: 100 },
  { key: 'totalReturn', label: '退货总额', type: 'money', width: 100 },
  { key: 'totalPaid', label: '已付金额', type: 'money', width: 100 },
  { key: 'payable', label: '应付金额', type: 'money', width: 100 },
  { key: 'reportDate', label: '日期', type: 'date', width: 110 },
], { readOnly: true, sort: 'supplier' });

writePage('financeStats', 'Reimburse.tsx', '报销单统计', 'finst_reimburse', [
  { key: 'applicant', label: '申请人', width: 100 },
  { key: 'category', label: '报销类别', width: 120 },
  { key: 'totalAmount', label: '报销总额', type: 'money', width: 100 },
  { key: 'approvedAmount', label: '已批准金额', type: 'money', width: 110 },
  { key: 'paidAmount', label: '已付金额', type: 'money', width: 100 },
  { key: 'pendingAmount', label: '待处理金额', type: 'money', width: 110 },
], { readOnly: true, sort: 'applicant' });

writePage('financeStats', 'Payment.tsx', '付款单统计', 'finst_payment', [
  { key: 'payee', label: '收款方', width: 120 },
  { key: 'category', label: '付款类别', width: 100 },
  { key: 'totalAmount', label: '付款总额', type: 'money', width: 100 },
  { key: 'count', label: '付款笔数', type: 'number', width: 90 },
  { key: 'reportDate', label: '日期', type: 'date', width: 110 },
], { readOnly: true, sort: 'payee' });

writePage('financeStats', 'Receipt.tsx', '收款单统计', 'finst_receipt', [
  { key: 'payer', label: '付款方', width: 120 },
  { key: 'category', label: '收款类别', width: 100 },
  { key: 'totalAmount', label: '收款总额', type: 'money', width: 100 },
  { key: 'count', label: '收款笔数', type: 'number', width: 90 },
  { key: 'reportDate', label: '日期', type: 'date', width: 110 },
], { readOnly: true, sort: 'payer' });

writePage('financeStats', 'Adjustment.tsx', '调账单统计', 'finst_adjustment', [
  { key: 'relatedUnit', label: '关联单位', width: 120 },
  { key: 'adjustType', label: '调账类型', width: 100 },
  { key: 'totalAdjust', label: '调账总额', type: 'money', width: 100 },
  { key: 'count', label: '调账笔数', type: 'number', width: 90 },
  { key: 'reportDate', label: '日期', type: 'date', width: 110 },
], { readOnly: true, sort: 'relatedUnit' });

writePage('financeStats', 'Transfer.tsx', '拨款单统计', 'finst_transfer', [
  { key: 'fromAccount', label: '拨出账户', width: 150 },
  { key: 'toAccount', label: '拨入账户', width: 150 },
  { key: 'totalAmount', label: '拨款总额', type: 'money', width: 100 },
  { key: 'count', label: '拨款笔数', type: 'number', width: 90 },
  { key: 'reportDate', label: '日期', type: 'date', width: 110 },
], { readOnly: true, sort: 'fromAccount' });

writePage('financeStats', 'Cutting.tsx', '裁剪记录汇总-财务', 'finst_cutting', [
  { key: 'styleNo', label: '款号', width: 100 },
  { key: 'styleName', label: '款式名称', width: 120 },
  { key: 'color', label: '颜色', width: 80 },
  { key: 'totalCut', label: '裁剪总量', type: 'number', width: 90 },
  { key: 'fabricUsage', label: '用料(米)', type: 'number', width: 90 },
  { key: 'fabricCost', label: '面料成本', type: 'money', width: 100 },
  { key: 'reportDate', label: '日期', type: 'date', width: 110 },
], { readOnly: true, sort: 'reportDate' });

// 原料统计 9页 (全部只读)
writePage('materialStats', 'Supplier.tsx', '供应商列表', 'matst_supplier', [
  { key: 'supplierName', label: '供应商名称', width: 150 },
  { key: 'contact', label: '联系人', width: 100 },
  { key: 'phone', label: '电话', width: 120 },
  { key: 'type', label: '类型', width: 80 },
  { key: 'status', label: '状态', width: 80 },
  { key: 'totalOrderAmount', label: '订货总额', type: 'money', width: 100 },
], { readOnly: true, sort: 'supplierName' });

writePage('materialStats', 'FabricList.tsx', '面料清单', 'matst_fabric_list', [
  { key: 'fabricNo', label: '面料编号', width: 100 },
  { key: 'fabricName', label: '面料名称', width: 120 },
  { key: 'color', label: '颜色', width: 80 },
  { key: 'totalIn', label: '总入库', type: 'number', width: 80 },
  { key: 'totalOut', label: '总出库', type: 'number', width: 80 },
  { key: 'currentStock', label: '当前库存', type: 'number', width: 90 },
  { key: 'avgPrice', label: '均价', type: 'money', width: 90 },
  { key: 'stockValue', label: '库存金额', type: 'money', width: 100 },
], { readOnly: true, sort: 'fabricNo' });

writePage('materialStats', 'FabricStock.tsx', '面料库存', 'matst_fabric_stock', [
  { key: 'fabricNo', label: '面料编号', width: 100 },
  { key: 'fabricName', label: '面料名称', width: 120 },
  { key: 'color', label: '颜色', width: 80 },
  { key: 'currentStock', label: '当前库存', type: 'number', width: 90 },
  { key: 'minStock', label: '最低库存', type: 'number', width: 90 },
  { key: 'stockStatus', label: '状态', width: 80 },
  { key: 'updateDate', label: '更新日期', type: 'date', width: 110 },
], { readOnly: true, sort: 'fabricNo' });

writePage('materialStats', 'FabricOrderReport.tsx', '面料订货报表', 'matst_fabric_order_report', [
  { key: 'supplier', label: '供应商', width: 120 },
  { key: 'fabricNo', label: '面料编号', width: 100 },
  { key: 'totalOrdered', label: '订货总量', type: 'number', width: 90 },
  { key: 'totalArrived', label: '到货总量', type: 'number', width: 90 },
  { key: 'pendingQty', label: '待到货', type: 'number', width: 80 },
  { key: 'totalAmount', label: '订货总额', type: 'money', width: 100 },
  { key: 'paidAmount', label: '已付金额', type: 'money', width: 100 },
  { key: 'reportDate', label: '日期', type: 'date', width: 110 },
], { readOnly: true, sort: 'supplier' });

writePage('materialStats', 'FabricInSummary.tsx', '面料进货汇总', 'matst_fabric_in_summary', [
  { key: 'fabricNo', label: '面料编号', width: 100 },
  { key: 'fabricName', label: '面料名称', width: 120 },
  { key: 'supplier', label: '供应商', width: 120 },
  { key: 'totalQty', label: '进货总量', type: 'number', width: 90 },
  { key: 'totalAmount', label: '进货总额', type: 'money', width: 100 },
  { key: 'avgPrice', label: '均价', type: 'money', width: 90 },
  { key: 'reportDate', label: '日期', type: 'date', width: 110 },
], { readOnly: true, sort: 'fabricNo' });

writePage('materialStats', 'FabricOut.tsx', '面料出库', 'matst_fabric_out', [
  { key: 'outNo', label: '出库单号', width: 130 },
  { key: 'outDate', label: '出库日期', type: 'date', width: 110 },
  { key: 'fabricNo', label: '面料编号', width: 100 },
  { key: 'fabricName', label: '面料名称', width: 120 },
  { key: 'color', label: '颜色', width: 80 },
  { key: 'quantity', label: '出库数量', type: 'number', width: 90 },
  { key: 'purpose', label: '用途', width: 120 },
  { key: 'receiver', label: '领用人', width: 100 },
], { readOnly: true, sort: 'outDate' });

writePage('materialStats', 'FabricIn.tsx', '面料入库', 'matst_fabric_in', [
  { key: 'inNo', label: '入库单号', width: 130 },
  { key: 'inDate', label: '入库日期', type: 'date', width: 110 },
  { key: 'fabricNo', label: '面料编号', width: 100 },
  { key: 'fabricName', label: '面料名称', width: 120 },
  { key: 'color', label: '颜色', width: 80 },
  { key: 'quantity', label: '入库数量', type: 'number', width: 90 },
  { key: 'unitPrice', label: '单价', type: 'money', width: 90 },
  { key: 'totalAmount', label: '总金额', type: 'money', width: 100 },
  { key: 'supplier', label: '供应商', width: 120 },
], { readOnly: true, sort: 'inDate' });

writePage('materialStats', 'FabricInvSummary.tsx', '面料盘点汇总', 'matst_fabric_inv_summary', [
  { key: 'fabricNo', label: '面料编号', width: 100 },
  { key: 'fabricName', label: '面料名称', width: 120 },
  { key: 'color', label: '颜色', width: 80 },
  { key: 'bookQty', label: '账面数量', type: 'number', width: 90 },
  { key: 'actualQty', label: '实盘数量', type: 'number', width: 90 },
  { key: 'diffQty', label: '差异', type: 'number', width: 80 },
  { key: 'checkDate', label: '盘点日期', type: 'date', width: 110 },
], { readOnly: true, sort: 'fabricNo' });

writePage('materialStats', 'FabricUsage.tsx', '面料使用汇总', 'matst_fabric_usage', [
  { key: 'fabricNo', label: '面料编号', width: 100 },
  { key: 'fabricName', label: '面料名称', width: 120 },
  { key: 'totalUsage', label: '使用总量', type: 'number', width: 90 },
  { key: 'totalCost', label: '使用总成本', type: 'money', width: 110 },
  { key: 'reportDate', label: '日期', type: 'date', width: 110 },
], { readOnly: true, sort: 'fabricNo' });

// 原料统计-财务 12页 (全部只读)
const finFields = [
  { key: 'fabricNo', label: '面料编号', width: 100 },
  { key: 'fabricName', label: '面料名称', width: 120 },
  { key: 'totalQty', label: '总量', type: 'number', width: 80 },
  { key: 'totalAmount', label: '总额', type: 'money', width: 100 },
  { key: 'paidAmount', label: '已付金额', type: 'money', width: 100 },
  { key: 'unpaidAmount', label: '未付金额', type: 'money', width: 100 },
  { key: 'reportDate', label: '日期', type: 'date', width: 110 },
];

writePage('materialFinance', 'FabricList.tsx', '面料清单-财务', 'matf_fabric_list', [
  { key: 'fabricNo', label: '面料编号', width: 100 },
  { key: 'fabricName', label: '面料名称', width: 120 },
  { key: 'color', label: '颜色', width: 80 },
  { key: 'stockQty', label: '库存数量', type: 'number', width: 90 },
  { key: 'stockValue', label: '库存金额', type: 'money', width: 100 },
  { key: 'avgPrice', label: '均价', type: 'money', width: 90 },
], { readOnly: true, sort: 'fabricNo' });

writePage('materialFinance', 'FabricStock.tsx', '面料库存-财务', 'matf_fabric_stock', [
  { key: 'fabricNo', label: '面料编号', width: 100 },
  { key: 'fabricName', label: '面料名称', width: 120 },
  { key: 'totalStock', label: '库存总量', type: 'number', width: 90 },
  { key: 'totalValue', label: '库存总金额', type: 'money', width: 110 },
  { key: 'reportDate', label: '日期', type: 'date', width: 110 },
], { readOnly: true, sort: 'fabricNo' });

writePage('materialFinance', 'FabricOrderReport.tsx', '面料订货报表-财务', 'matf_fabric_order_report', [
  { key: 'supplier', label: '供应商', width: 120 },
  { key: 'totalOrdered', label: '订货总量', type: 'number', width: 90 },
  { key: 'totalOrderAmount', label: '订货总额', type: 'money', width: 100 },
  { key: 'totalArrived', label: '到货总量', type: 'number', width: 90 },
  { key: 'totalArrivalAmount', label: '到货总额', type: 'money', width: 100 },
  { key: 'paidAmount', label: '已付金额', type: 'money', width: 100 },
  { key: 'payableAmount', label: '应付金额', type: 'money', width: 100 },
], { readOnly: true, sort: 'supplier' });

writePage('materialFinance', 'FabricInSummary.tsx', '面料进货汇总-财务', 'matf_fabric_in_summary', [
  { key: 'supplier', label: '供应商', width: 120 },
  { key: 'fabricNo', label: '面料编号', width: 100 },
  { key: 'totalQty', label: '进货总量', type: 'number', width: 90 },
  { key: 'totalAmount', label: '进货总额', type: 'money', width: 100 },
  { key: 'paidAmount', label: '已付金额', type: 'money', width: 100 },
  { key: 'payableAmount', label: '应付金额', type: 'money', width: 100 },
], { readOnly: true, sort: 'supplier' });

writePage('materialFinance', 'FabricInvSummary.tsx', '面料盘点汇总-财务', 'matf_fabric_inv_summary', [
  { key: 'fabricNo', label: '面料编号', width: 100 },
  { key: 'fabricName', label: '面料名称', width: 120 },
  { key: 'bookValue', label: '账面金额', type: 'money', width: 100 },
  { key: 'actualValue', label: '实盘金额', type: 'money', width: 100 },
  { key: 'diffValue', label: '差异金额', type: 'money', width: 100 },
  { key: 'checkDate', label: '盘点日期', type: 'date', width: 110 },
], { readOnly: true, sort: 'fabricNo' });

writePage('materialFinance', 'FabricUsage.tsx', '面料使用汇总-财务', 'matf_fabric_usage', [
  { key: 'fabricNo', label: '面料编号', width: 100 },
  { key: 'fabricName', label: '面料名称', width: 120 },
  { key: 'totalUsage', label: '使用总量', type: 'number', width: 90 },
  { key: 'totalCost', label: '使用总成本', type: 'money', width: 110 },
  { key: 'avgCost', label: '平均成本', type: 'money', width: 100 },
], { readOnly: true, sort: 'fabricNo' });

writePage('materialFinance', 'AccList.tsx', '辅料清单-财务', 'matf_acc_list', [
  { key: 'accNo', label: '辅料编号', width: 100 },
  { key: 'accName', label: '辅料名称', width: 120 },
  { key: 'stockQty', label: '库存数量', type: 'number', width: 90 },
  { key: 'stockValue', label: '库存金额', type: 'money', width: 100 },
  { key: 'avgPrice', label: '均价', type: 'money', width: 90 },
], { readOnly: true, sort: 'accNo' });

writePage('materialFinance', 'AccStock.tsx', '辅料库存-财务', 'matf_acc_stock', [
  { key: 'accNo', label: '辅料编号', width: 100 },
  { key: 'accName', label: '辅料名称', width: 120 },
  { key: 'totalStock', label: '库存总量', type: 'number', width: 90 },
  { key: 'totalValue', label: '库存总金额', type: 'money', width: 110 },
], { readOnly: true, sort: 'accNo' });

writePage('materialFinance', 'AccOrderReport.tsx', '辅料订货报表-财务', 'matf_acc_order_report', [
  { key: 'supplier', label: '供应商', width: 120 },
  { key: 'accNo', label: '辅料编号', width: 100 },
  { key: 'totalOrdered', label: '订货总量', type: 'number', width: 90 },
  { key: 'totalOrderAmount', label: '订货总额', type: 'money', width: 100 },
  { key: 'paidAmount', label: '已付金额', type: 'money', width: 100 },
  { key: 'payableAmount', label: '应付金额', type: 'money', width: 100 },
], { readOnly: true, sort: 'supplier' });

writePage('materialFinance', 'AccInSummary.tsx', '辅料进货汇总-财务', 'matf_acc_in_summary', [
  { key: 'supplier', label: '供应商', width: 120 },
  { key: 'accNo', label: '辅料编号', width: 100 },
  { key: 'totalQty', label: '进货总量', type: 'number', width: 90 },
  { key: 'totalAmount', label: '进货总额', type: 'money', width: 100 },
  { key: 'paidAmount', label: '已付金额', type: 'money', width: 100 },
], { readOnly: true, sort: 'supplier' });

writePage('materialFinance', 'AccInvSummary.tsx', '辅料盘点汇总-财务', 'matf_acc_inv_summary', [
  { key: 'accNo', label: '辅料编号', width: 100 },
  { key: 'accName', label: '辅料名称', width: 120 },
  { key: 'bookValue', label: '账面金额', type: 'money', width: 100 },
  { key: 'actualValue', label: '实盘金额', type: 'money', width: 100 },
  { key: 'diffValue', label: '差异金额', type: 'money', width: 100 },
], { readOnly: true, sort: 'accNo' });

writePage('materialFinance', 'AccUsage.tsx', '辅料使用汇总-财务', 'matf_acc_usage', [
  { key: 'accNo', label: '辅料编号', width: 100 },
  { key: 'accName', label: '辅料名称', width: 120 },
  { key: 'totalUsage', label: '使用总量', type: 'number', width: 90 },
  { key: 'totalCost', label: '使用总成本', type: 'money', width: 110 },
], { readOnly: true, sort: 'accNo' });

// 经营报表 4页 (全部只读)
writePage('business', 'Production.tsx', '生产分析', 'biz_production', [
  { key: 'month', label: '月份', width: 90 },
  { key: 'department', label: '部门', width: 100 },
  { key: 'totalOutput', label: '总产量', type: 'number', width: 80 },
  { key: 'qualifiedOutput', label: '合格产量', type: 'number', width: 90 },
  { key: 'qualifiedRate', label: '合格率(%)', type: 'number', width: 100 },
  { key: 'totalCost', label: '总成本', type: 'money', width: 100 },
], { readOnly: true, sort: 'month' });

writePage('business', 'OrderTrend.tsx', '定销趋势图', 'biz_order_trend', [
  { key: 'month', label: '月份', width: 90 },
  { key: 'totalOrders', label: '订单数', type: 'number', width: 80 },
  { key: 'totalOrderQty', label: '订货总量', type: 'number', width: 90 },
  { key: 'totalOrderAmount', label: '订货总额', type: 'money', width: 100 },
  { key: 'totalShippedQty', label: '发货总量', type: 'number', width: 90 },
  { key: 'totalSalesAmount', label: '销售总额', type: 'money', width: 100 },
], { readOnly: true, sort: 'month' });

writePage('business', 'Performance.tsx', '业绩分析', 'biz_performance', [
  { key: 'month', label: '月份', width: 90 },
  { key: 'customer', label: '客户名称', width: 120 },
  { key: 'orderAmount', label: '订单金额', type: 'money', width: 100 },
  { key: 'salesAmount', label: '销售金额', type: 'money', width: 100 },
  { key: 'returnAmount', label: '退货金额', type: 'money', width: 100 },
  { key: 'netAmount', label: '净业绩', type: 'money', width: 100 },
], { readOnly: true, sort: 'month' });

writePage('business', 'Revenue.tsx', '营收分析', 'biz_revenue', [
  { key: 'month', label: '月份', width: 90 },
  { key: 'totalRevenue', label: '总营收', type: 'money', width: 100 },
  { key: 'totalCost', label: '总成本', type: 'money', width: 100 },
  { key: 'grossProfit', label: '毛利润', type: 'money', width: 100 },
  { key: 'grossMargin', label: '毛利率(%)', type: 'number', width: 100 },
  { key: 'expenseTotal', label: '费用总额', type: 'money', width: 100 },
  { key: 'netProfit', label: '净利润', type: 'money', width: 100 },
], { readOnly: true, sort: 'month' });

// 统计汇总 2页
writePage('summary', 'PurchaseStock.tsx', '进货总库存', 'sum_purchase_stock', [
  { key: 'styleNo', label: '款号', width: 100 },
  { key: 'styleName', label: '款式名称', width: 120 },
  { key: 'totalPurchase', label: '进货总量', type: 'number', width: 90 },
  { key: 'totalReturn', label: '退货总量', type: 'number', width: 90 },
  { key: 'totalDispatch', label: '发货总量', type: 'number', width: 90 },
  { key: 'currentStock', label: '当前库存', type: 'number', width: 90 },
], { readOnly: true, sort: 'styleNo' });

writePage('summary', 'CuttingStock.tsx', '裁剪总库存', 'sum_cutting_stock', [
  { key: 'styleNo', label: '款号', width: 100 },
  { key: 'styleName', label: '款式名称', width: 120 },
  { key: 'color', label: '颜色', width: 80 },
  { key: 'totalCut', label: '裁剪总量', type: 'number', width: 90 },
  { key: 'totalAllocated', label: '已分配量', type: 'number', width: 90 },
  { key: 'remainQty', label: '剩余数量', type: 'number', width: 90 },
], { readOnly: true, sort: 'styleNo' });

// 供应商面料管理 5页
writePage('supplier', 'FabricOrder.tsx', '面料订货', 'sup_fabric_order', [
  { key: 'orderNo', label: '订货单号', required: true, width: 130 },
  { key: 'orderDate', label: '订货日期', type: 'date', width: 110 },
  { key: 'supplier', label: '供应商', required: true, width: 120 },
  { key: 'fabricNo', label: '面料编号', width: 100 },
  { key: 'fabricName', label: '面料名称', width: 120 },
  { key: 'color', label: '颜色', width: 80 },
  { key: 'quantity', label: '订货数量', type: 'number', width: 90 },
  { key: 'unitPrice', label: '单价', type: 'money', width: 90 },
  { key: 'totalAmount', label: '总金额', type: 'money', width: 100 },
  { key: 'expectedDate', label: '预计到货', type: 'date', width: 110 },
  { key: 'status', label: '状态', type: 'select', width: 80,
    options: [{ label: '待到货', value: 'pending' }, { label: '部分到货', value: 'partial' }, { label: '已到货', value: 'completed' }] },
  { key: 'remark', label: '备注', type: 'textarea' },
], { sort: 'orderDate' });

writePage('supplier', 'FabricArrival.tsx', '面料到货', 'sup_fabric_arrival', [
  { key: 'arrivalNo', label: '到货单号', required: true, width: 130 },
  { key: 'arrivalDate', label: '到货日期', type: 'date', width: 110 },
  { key: 'supplier', label: '供应商', required: true, width: 120 },
  { key: 'fabricNo', label: '面料编号', width: 100 },
  { key: 'fabricName', label: '面料名称', width: 120 },
  { key: 'color', label: '颜色', width: 80 },
  { key: 'quantity', label: '到货数量', type: 'number', width: 90 },
  { key: 'unitPrice', label: '单价', type: 'money', width: 90 },
  { key: 'totalAmount', label: '总金额', type: 'money', width: 100 },
  { key: 'qualityStatus', label: '质量状况', type: 'select', width: 90,
    options: [{ label: '合格', value: 'pass' }, { label: '不合格', value: 'fail' }, { label: '待检', value: 'pending' }] },
  { key: 'remark', label: '备注', type: 'textarea' },
], { sort: 'arrivalDate' });

writePage('supplier', 'FabricOrderSummary.tsx', '面料订货汇总', 'sup_fabric_order_summary', [
  { key: 'supplier', label: '供应商', width: 120 },
  { key: 'fabricNo', label: '面料编号', width: 100 },
  { key: 'totalOrdered', label: '订货总量', type: 'number', width: 90 },
  { key: 'totalArrived', label: '到货总量', type: 'number', width: 90 },
  { key: 'pendingQty', label: '待到货', type: 'number', width: 80 },
  { key: 'totalAmount', label: '订货总额', type: 'money', width: 100 },
], { readOnly: true, sort: 'supplier' });

writePage('supplier', 'FabricArrivalSummary.tsx', '面料到货汇总', 'sup_fabric_arrival_summary', [
  { key: 'supplier', label: '供应商', width: 120 },
  { key: 'fabricNo', label: '面料编号', width: 100 },
  { key: 'totalArrived', label: '到货总量', type: 'number', width: 90 },
  { key: 'totalAmount', label: '到货总额', type: 'money', width: 100 },
  { key: 'qualifiedQty', label: '合格数量', type: 'number', width: 90 },
  { key: 'unqualifiedQty', label: '不合格数量', type: 'number', width: 100 },
], { readOnly: true, sort: 'supplier' });

writePage('supplier', 'FabricArrears.tsx', '面料欠货汇总表', 'sup_fabric_arrears', [
  { key: 'supplier', label: '供应商', width: 120 },
  { key: 'fabricNo', label: '面料编号', width: 100 },
  { key: 'fabricName', label: '面料名称', width: 120 },
  { key: 'color', label: '颜色', width: 80 },
  { key: 'orderedQty', label: '订货量', type: 'number', width: 80 },
  { key: 'arrivedQty', label: '到货量', type: 'number', width: 80 },
  { key: 'arrearsQty', label: '欠货量', type: 'number', width: 80 },
  { key: 'arrearsAmount', label: '欠货金额', type: 'money', width: 100 },
], { readOnly: true, sort: 'supplier' });

console.log('\n=== ALL DONE ===');
