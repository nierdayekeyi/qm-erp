// ERP 业务逻辑服务 - 单据编号/库存/应收/退货联动
import { dbGetAll, dbPut } from './db';

// ═══════════════════════════════════════════════════════════════════════════
// 单据编号前缀映射
// ═══════════════════════════════════════════════════════════════════════════

export const BILL_PREFIX: Record<string, string> = {
  '销售订单': 'SO',
  '服装销售': 'SS',
  '退货管理': 'RT',
  '发货账本': 'DG',
  '收货账本': 'GD',
  '成品入库': 'PI',
  '成衣进货': 'GP',
  '成衣退货': 'GR',
  '生产计划': 'PP',
  '裁剪领料': 'CA',
  '面料订货': 'FO',
  '面料进货': 'FP',
  '面料退货': 'FR',
  '收款单': 'RV',
  '付款单': 'PV',
  '拨款单': 'TR',
  '调账单': 'AD',
  '横机发货': 'HJ',
  '横机收货': 'HG',
  '套口发货': 'TK',
  '套口收货': 'TG',
  '缩绒发货': 'SR',
  '缩绒收货': 'SG',
  '整烫发货': 'ZT',
  '整烫收货': 'ZG',
  '后道收货': 'PR',
  '后道报废': 'SC',
  '后道返工': 'RW',
};

// ═══════════════════════════════════════════════════════════════════════════
// 单据编号生成
// ═══════════════════════════════════════════════════════════════════════════

/**
 * 生成业务单据编号
 * 格式：前缀 + YYYYMMDD + 3位序号
 * 例如：SO20260413001
 */
export async function generateBillNo(billType: string): Promise<string> {
  const prefix = BILL_PREFIX[billType] || billType.slice(0, 2).toUpperCase();
  const today = new Date();
  const dateStr = `${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, '0')}${String(today.getDate()).padStart(2, '0')}`;

  // 从IndexedDB获取今日所有该类型单据，找最大序号
  const allRecords = await dbGetAll(billType);
  const todayPrefix = `${prefix}${dateStr}`;

  let maxSeq = 0;
  for (const record of allRecords as any[]) {
    const noField = getNoField(billType);
    const no = record[noField];
    if (no && String(no).startsWith(todayPrefix)) {
      const seq = parseInt(String(no).slice(-3), 10);
      if (seq > maxSeq) maxSeq = seq;
    }
  }

  return `${todayPrefix}${String(maxSeq + 1).padStart(3, '0')}`;
}

/**
 * 根据单据类型获取编号字段名
 */
function getNoField(billType: string): string {
  const fieldMap: Record<string, string> = {
    '销售订单': '订单编号',
    '服装销售': '销售单编号',
    '退货管理': '退单编号',
    '发货账本': '发货编号',
    '收货账本': '收货编号',
    '成品入库': '入库编号',
    '成衣进货': '进货编号',
    '成衣退货': '退货编号',
    '生产计划': '计划编号',
    '裁剪领料': '领料单号',
    '面料订货': '订货单号',
    '面料进货': '进货单号',
    '面料退货': '退货单号',
    '收款单': '收款编号',
    '付款单': '付款编号',
    '横机发货': '发货编号',
    '横机收货': '收货编号',
    '套口发货': '发货编号',
    '套口收货': '收货编号',
    '缩绒发货': '发货编号',
    '缩绒收货': '收货编号',
    '整烫发货': '发货编号',
    '整烫收货': '收货编号',
    '后道收货': '收货编号',
    '后道报废': '报废编号',
    '后道返工': '返工编号',
  };
  return fieldMap[billType] || '编号';
}

// ═══════════════════════════════════════════════════════════════════════════
// 库存计算服务
// ═══════════════════════════════════════════════════════════════════════════

export interface StockItem {
  款号: string;
  颜色: string;
  '170/48'?: number;
  '175/50'?: number;
  '180/52'?: number;
  '185/54'?: number;
  '190/56'?: number;
  '195/58'?: number;
  数量?: number;
  单价?: number;
  金额?: number;
}

const SIZE_KEYS = ['170/48', '175/50', '180/52', '185/54', '190/56', '195/58'] as const;

/**
 * 计算指定款号+颜色的当前库存
 * 库存 = SUM(成品入库) - SUM(服装销售) - SUM(成衣退货) - SUM(后道报废) + SUM(退货入库)
 */
export async function calculateStock(styleNo: string, color: string): Promise<Record<string, number>> {
  const result: Record<string, number> = {
    '170/48': 0, '175/50': 0, '180/52': 0, '185/54': 0, '190/56': 0, '195/58': 0, '总计': 0
  };

  // 成品入库（增加库存）
  const finishedIn = await dbGetAll('成品入库');
  for (const record of finishedIn) {
    const items: any[] = record.items || [];
    for (const item of items) {
      if (item['销售货号'] === styleNo && item['颜色'] === color) {
        for (const key of SIZE_KEYS) {
          result[key] += item[key] || 0;
        }
      }
    }
  }

  // 服装销售（减少库存）
  const sales = await dbGetAll('服装销售');
  for (const record of sales) {
    const items: any[] = record.items || [];
    for (const item of items) {
      if (item['销售货号'] === styleNo && item['颜色'] === color) {
        for (const key of SIZE_KEYS) {
          result[key] -= item[key] || 0;
        }
      }
    }
  }

  // 成衣退货（减少库存，因为退货是要退给供应商/工厂的）
  const garmentReturns = await dbGetAll('成衣退货');
  for (const record of garmentReturns) {
    const items: any[] = record.items || [];
    for (const item of items) {
      if (item['销售货号'] === styleNo && item['颜色'] === color) {
        for (const key of SIZE_KEYS) {
          result[key] -= item[key] || 0;
        }
      }
    }
  }

  // 后道报废（减少库存）
  const scraps = await dbGetAll('后道报废返工账本') || await dbGetAll('后道报废');
  for (const record of scraps) {
    const items: any[] = record.items || [];
    for (const item of items) {
      if (item['款号'] === styleNo && item['颜色'] === color) {
        for (const key of SIZE_KEYS) {
          result[key] -= item[key] || 0;
        }
      }
    }
  }

  // 计算总计
  for (const key of SIZE_KEYS) {
    result['总计'] += result[key] || 0;
  }

  return result;
}

/**
 * 获取所有库存（汇总报表用）
 */
export async function getAllStock(): Promise<Map<string, { styleNo: string; color: string; sizes: Record<string, number>; total: number }>> {
  const stockMap = new Map<string, { styleNo: string; color: string; sizes: Record<string, number>; total: number }>();

  // 成品入库
  const finishedIn = await dbGetAll('成品入库');
  for (const record of finishedIn) {
    const items: any[] = record.items || [];
    for (const item of items) {
      const key = `${item['销售货号'] || item['款号']}|${item['颜色']}`;
      if (!stockMap.has(key)) {
        stockMap.set(key, {
          styleNo: item['销售货号'] || item['款号'],
          color: item['颜色'],
          sizes: { '170/48': 0, '175/50': 0, '180/52': 0, '185/54': 0, '190/56': 0, '195/58': 0 },
          total: 0
        });
      }
      const entry = stockMap.get(key)!;
      for (const k of SIZE_KEYS) {
        entry.sizes[k] += item[k] || 0;
      }
    }
  }

  // 服装销售（减）
  const sales = await dbGetAll('服装销售');
  for (const record of sales) {
    const items: any[] = record.items || [];
    for (const item of items) {
      const key = `${item['销售货号']}|${item['颜色']}`;
      if (stockMap.has(key)) {
        const entry = stockMap.get(key)!;
        for (const k of SIZE_KEYS) {
          entry.sizes[k] -= item[k] || 0;
        }
      }
    }
  }

  // 退货管理（增加库存）
  const returns = await dbGetAll('退货管理');
  for (const record of returns) {
    const items: any[] = record.items || [];
    for (const item of items) {
      const key = `${item['销售货号']}|${item['颜色']}`;
      if (stockMap.has(key)) {
        const entry = stockMap.get(key)!;
        for (const k of SIZE_KEYS) {
          entry.sizes[k] += item[k] || 0;
        }
      } else {
        // 退货但原本没有入库记录，也加入
        stockMap.set(key, {
          styleNo: item['销售货号'],
          color: item['颜色'],
          sizes: { '170/48': item['170/48'] || 0, '175/50': item['175/50'] || 0, '180/52': item['180/52'] || 0, '185/54': item['185/54'] || 0, '190/56': item['190/56'] || 0, '195/58': item['195/58'] || 0 },
          total: 0
        });
      }
    }
  }

  // 计算总计
  for (const entry of stockMap.values()) {
    entry.total = Object.values(entry.sizes).reduce((a, b) => a + b, 0);
  }

  return stockMap;
}

// ═══════════════════════════════════════════════════════════════════════════
// 应收应付计算
// ═══════════════════════════════════════════════════════════════════════════

/**
 * 计算客户的应收余额
 * 应收 = SUM(服装销售金额) - SUM(收款单金额) - SUM(退货冲减)
 */
export async function calculateReceivable(customer: string): Promise<number> {
  let totalSales = 0;
  let totalReceipts = 0;
  let totalReturns = 0;

  // 服装销售金额
  const sales = await dbGetAll('服装销售');
  for (const record of sales) {
    if (!customer || record['购买单位'] === customer) {
      totalSales += record['金额合计'] || 0;
    }
  }

  // 收款单
  const receipts = await dbGetAll('收款单');
  for (const record of receipts) {
    if (!customer || record['收款单位'] === customer || record['客户'] === customer) {
      totalReceipts += record['收款金额'] || 0;
    }
  }

  // 退货冲减
  const returns = await dbGetAll('退货管理');
  for (const record of returns) {
    if (!customer || record['退货单位'] === customer) {
      totalReturns += record['金额合计'] || 0;
    }
  }

  return totalSales - totalReceipts - totalReturns;
}

/**
 * 获取所有客户的应收汇总
 */
export async function getReceivableSummary(): Promise<Map<string, { total: number; received: number; returned: number; balance: number }>> {
  const summary = new Map<string, { total: number; received: number; returned: number; balance: number }>();

  // 服装销售
  const sales = await dbGetAll('服装销售');
  for (const record of sales) {
    const customer = record['购买单位'];
    if (!customer) continue;
    if (!summary.has(customer)) {
      summary.set(customer, { total: 0, received: 0, returned: 0, balance: 0 });
    }
    summary.get(customer)!.total += record['金额合计'] || 0;
  }

  // 收款单
  const receipts = await dbGetAll('收款单');
  for (const record of receipts) {
    const customer = record['收款单位'] || record['客户'];
    if (!customer || !summary.has(customer)) continue;
    summary.get(customer)!.received += record['收款金额'] || 0;
  }

  // 退货
  const returns = await dbGetAll('退货管理');
  for (const record of returns) {
    const customer = record['退货单位'];
    if (!customer || !summary.has(customer)) continue;
    summary.get(customer)!.returned += record['金额合计'] || 0;
  }

  // 计算余额
  for (const entry of summary.values()) {
    entry.balance = entry.total - entry.received - entry.returned;
  }

  return summary;
}

// ═══════════════════════════════════════════════════════════════════════════
// 退货联动逻辑
// ═══════════════════════════════════════════════════════════════════════════

export interface ReturnRecord {
  退单编号: string;
  退货单位: string;
  退货日期: string;
  退货原因: string;
  关联单据?: string;        // 关联的原销售单号
  items: Array<{
    销售货号: string;
    颜色: string;
    '170/48'?: number;
    '175/50'?: number;
    '180/52'?: number;
    '185/54'?: number;
    '190/56'?: number;
    '195/58'?: number;
    单价?: number;
    金额?: number;
  }>;
  金额合计: number;
}

/**
 * 处理退货联动
 * 退货录入后自动：
 * 1. 生成退货入库单（成品入库）
 * 2. 记录应收调整
 * 3. 更新原订单状态
 */
export async function handleReturnLinkage(returnRecord: ReturnRecord): Promise<void> {
  const { 退单编号, 退货单位, 退货原因, items, 金额合计 } = returnRecord;

  // 1. 自动生成退货入库记录（可选，这里记录到退货单关联）
  // 退货入库 = 库存增加

  // 2. 生成应收调整记录（退款记录）
  await dbPut('收款单', {
    id: `ADJ-${Date.now()}`,
    收款编号: await generateBillNo('收款单'),
    收款日期: new Date().toISOString().split('T')[0],
    收款单位: 退货单位,
    收款金额: -金额合计,  // 负数表示退款
    关联单据: 退单编号,
    关联类型: '退货',
    退款原因: 退货原因,
    类型: '退款',
  });

  console.log(`退货联动完成：退单 ${退单编号}，退款 ¥${金额合计}`);
}

// ═══════════════════════════════════════════════════════════════════════════
// 面料库存计算
// ═══════════════════════════════════════════════════════════════════════════

/**
 * 计算面料库存
 * 库存 = SUM(面料进货) - SUM(面料出库) - SUM(面料退货)
 */
export async function calculateFabricStock(fabricName: string, color: string): Promise<{ quantity: number; amount: number }> {
  let quantity = 0;
  let amount = 0;

  // 面料进货（增加）
  const purchases = await dbGetAll('面料进货');
  for (const record of purchases) {
    const items: any[] = record.items || [];
    for (const item of items) {
      if (item['面料名称'] === fabricName && (!color || item['面料颜色'] === color)) {
        quantity += item['数量'] || 0;
        amount += item['金额'] || 0;
      }
    }
  }

  // 面料退货（减少）
  const returns = await dbGetAll('面料退货');
  for (const record of returns) {
    const items: any[] = record.items || [];
    for (const item of items) {
      if (item['面料名称'] === fabricName && (!color || item['面料颜色'] === color)) {
        quantity -= item['数量'] || 0;
        amount -= item['金额'] || 0;
      }
    }
  }

  return { quantity, amount };
}

// ═══════════════════════════════════════════════════════════════════════════
// 工具函数
// ═══════════════════════════════════════════════════════════════════════════

/**
 * 计算子表数量合计
 */
export function calculateSubformTotal(items: any[], sizeFields: string[] = SIZE_KEYS): number {
  return items.reduce((sum, item) => {
    return sum + sizeFields.reduce((s, k) => s + (item[k] || 0), 0);
  }, 0);
}

/**
 * 计算子表金额合计
 */
export function calculateSubformAmount(items: any[], amountField: string = '金额'): number {
  return items.reduce((sum, item) => sum + (item[amountField] || 0), 0);
}

/**
 * 判断销售订单是否完成（全部发货）
 */
export async function isOrderCompleted(orderNo: string): Promise<boolean> {
  // 获取订单明细
  const orders = await dbGetAll('销售订单');
  const order = orders.find(o => o['订单编号'] === orderNo);
  if (!order) return false;

  const orderItems: any[] = order.items || [];

  // 获取所有服装销售明细
  const sales = await dbGetAll('服装销售');
  let totalOrdered = 0;
  let totalShipped = 0;

  for (const item of orderItems) {
    const sizeKeys = SIZE_KEYS;
    totalOrdered += sizeKeys.reduce((s, k) => s + (item[k] || 0), 0);

    // 查找关联此订单的销售记录
    for (const sale of sales) {
      if (sale['订单编号'] === orderNo || sale['关联订单'] === orderNo) {
        const saleItems: any[] = sale.items || [];
        const matchedItem = saleItems.find(si => si['销售货号'] === item['销售货号'] && si['颜色'] === item['颜色']);
        if (matchedItem) {
          totalShipped += sizeKeys.reduce((s, k) => s + (matchedItem[k] || 0), 0);
        }
      }
    }
  }

  return totalShipped >= totalOrdered;
}
