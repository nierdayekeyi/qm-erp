// IndexedDB 持久化层
export const db = { version: 1 };

// 兼容性导出（deprecated，已迁移到 erp-service）
const DB_NAME = 'erp-crm-db';
const DB_VERSION = 2;

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      // 预定义 stores，按菜单分组（已存在的保留）
      const stores = [
        'sales_orders', 'sales_clothing', 'sales_returns', 'sales_style',
        'sales_price_memory', 'brands', 'last_shipment',
        'ws_dispatch', 'ws_scrap', 'ws_dispatch_task', 'ws_cutting_stock',
        'ws_dispatch_report', 'ws_scrap_report', 'ws_stock_summary', 'ws_stock_detail', 'ws_daily_attendance',
        'post_receipt', 'post_scrap_rework', 'post_receipt_task', 'post_receipt_report',
        'post_scrap_report', 'post_rework_report', 'post_stock', 'post_trend',
        'wh_finished_in', 'wh_finished_scrap', 'wh_finished_test',
        'wh_in_summary', 'wh_scrap_summary', 'wh_test_summary', 'wh_stock',
        'task_approvals', 'task_ws_dispatch', 'task_ws_receipt', 'task_post_receipt', 'task_daily_work',
        'contacts', 'contact_summary', 'contact_names', 'colors', 'parts',
        'factories', 'outsource_craft', 'composition', 'exec_std', 'safety_category',
        'tpl_names', 'tpl_summary',
        'style_types', 'style_colors', 'style_info', 'style_stats', 'type_stats', 'style_usage',
        'acc_info', 'acc_order', 'acc_arrival', 'acc_list', 'acc_order_report', 'acc_in_summary', 'acc_stock',
        'fabric_info', 'fabric_order', 'fabric_purchase', 'fabric_transfer', 'fabric_inventory',
        'craft_info', 'craft_process',
        'garment_purchase', 'garment_return', 'garment_purchase_report', 'garment_return_report', 'garment_purchase_finance',
        'cutting_plan', 'cutting_allocation', 'cutting_summary', 'cutting_summary_copy',
        'emp_info', 'emp_groups', 'emp_salary', 'emp_advance', 'emp_piecework', 'emp_sewing_stats', 'emp_group_summary',
        'fin_accounts', 'fin_expense', 'fin_reimburse', 'fin_salary', 'fin_payment', 'fin_payment_apply',
        'fin_receipt', 'fin_adjustment', 'fin_transfer', 'fin_expense_category',
        'inv_check', 'inv_limits',
        'stats_arrears', 'stats_shortage', 'stats_stock', 'stats_current_stock', 'stats_ws_arrears',
        'stats_style', 'stats_order_summary', 'stats_order_detail', 'stats_sales_summary',
        'stats_sales_detail', 'stats_cancel_summary', 'stats_return_detail', 'stats_return_summary',
        'stats_f_order_summary', 'stats_f_order_detail', 'stats_f_sales_summary',
        'stats_f_sales_detail', 'stats_f_return_detail', 'stats_f_return_summary', 'stats_f_statement',
        'fin_stats_receivable', 'fin_stats_pay_apply', 'fin_stats_payable', 'fin_stats_garment_payable',
        'fin_stats_reimburse', 'fin_stats_payment', 'fin_stats_receipt', 'fin_stats_adjustment',
        'fin_stats_transfer', 'fin_stats_cutting',
        'mat_supplier', 'mat_fabric_list', 'mat_fabric_stock', 'mat_fabric_order_report',
        'mat_fabric_in_summary', 'mat_fabric_out', 'mat_fabric_in', 'mat_fabric_inv_summary',
        'mat_fabric_usage',
        'mat_f_fabric_list', 'mat_f_fabric_stock', 'mat_f_fabric_order_report',
        'mat_f_fabric_in_summary', 'mat_f_fabric_inv_summary', 'mat_f_fabric_usage',
        'mat_f_acc_list', 'mat_f_acc_stock', 'mat_f_acc_order_report',
        'mat_f_acc_in_summary', 'mat_f_acc_inv_summary', 'mat_f_acc_usage',
        'biz_production', 'biz_order_trend', 'biz_performance', 'biz_revenue',
        'sum_purchase_stock', 'sum_cutting_stock',
        'sup_fabric_order', 'sup_fabric_arrival', 'sup_fabric_order_summary',
        'sup_fabric_arrival_summary', 'sup_fabric_arrears',
        'employees', 'production_lines', 'orders', 'processes', 'production_records', 'cutting_packages',
      ];
      stores.forEach(name => {
        if (!db.objectStoreNames.contains(name)) {
          db.createObjectStore(name, { keyPath: 'id' });
        }
      });
      // 动态创建页面传入的中文 store 名（如"服装销售""品牌管理"）
      // 这些在 upgradeneeded 时也需要被创建
      const dynamicStores = [
        '服装销售', '销售订单', '退货管理', '面料订货', '面料进货',
        '品牌管理', '颜色管理', '成分管理', '执行标准管理', '安全技术类别管理',
        '款号信息', '款号颜色', '款式类型', '款式使用说明', '系统使用说明',
        '版号名称', '组别管理', '单位名称', '辅料信息', '面料信息',
        '往来单位', '加工厂管理', '员工信息', '员工预支', '裁剪领料分配',
        '生产计划', '横机生产计划', '后道收货任务单', '后道报废返工账本',
        '车间发货任务单', '车间收货任务单', '车间报废账本',
        '套口发货记录', '套口收货记录', '横机收货记录', '整烫发货记录', '整烫收货记录', '缩绒发货记录', '缩绒收货记录',
        '成品入库', '成衣进货', '成衣退货', '成品测试账本',
        '库存盘点', '面料盘点', '发货账本', '收货账本', '费用账本', '调账单',
        '收款单', '付款单', '拨款单', '付款申请单', '收款账号',
        '月工资单', '重要事项审批申请单', '最后发货时间',
      ];
      dynamicStores.forEach(name => {
        if (!db.objectStoreNames.contains(name)) {
          db.createObjectStore(name, { keyPath: 'id' });
        }
      });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

// 通用 CRUD
export const getAllRecords = dbGetAll;
export async function dbGetAll<T>(storeName: string): Promise<T[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.getAll();
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function dbGet<T>(storeName: string, id: string): Promise<T | undefined> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.get(id);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function dbPut<T>(storeName: string, item: T): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const req = store.put(item);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

export async function dbDelete(storeName: string, id: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const req = store.delete(id);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

export async function dbClear(storeName: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const req = store.clear();
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}
