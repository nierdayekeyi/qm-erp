// 批量生成所有 ERP 页面文件和 App.tsx
const fs = require('fs');
const path = require('path');

const BASE = path.join(__dirname, '..', 'app', 'src');

// 菜单结构定义（去掉毛衣生产）
const menuGroups = [
  { id: 'dashboard', label: '首页概览', icon: 'LayoutDashboard', children: [] },
  { id: 'sales', label: '销售管理', icon: 'ShoppingCart', dir: 'sales', children: [
    { label: '销售订单', file: 'SalesOrders', store: 'sales_orders' },
    { label: '服装销售', file: 'ClothingSales', store: 'sales_clothing' },
    { label: '退货管理', file: 'Returns', store: 'sales_returns' },
    { label: '销售款号', file: 'SalesStyles', store: 'sales_style' },
    { label: '价格记忆', file: 'PriceMemory', store: 'sales_price_memory' },
    { label: '品牌管理', file: 'Brands', store: 'brands' },
    { label: '最后发货时间', file: 'LastShipment', store: 'last_shipment' },
  ]},
  { id: 'workshop', label: '平车生产-车间', icon: 'Factory', dir: 'workshop', children: [
    { label: '发货账本', file: 'Dispatch', store: 'ws_dispatch' },
    { label: '车间报废账本', file: 'Scrap', store: 'ws_scrap' },
    { label: '车间发货任务报表', file: 'DispatchTask', store: 'ws_dispatch_task' },
    { label: '裁剪库存', file: 'CuttingStock', store: 'ws_cutting_stock' },
    { label: '发货报表', file: 'DispatchReport', store: 'ws_dispatch_report' },
    { label: '车间报废报表', file: 'ScrapReport', store: 'ws_scrap_report' },
    { label: '车间库存汇总表', file: 'StockSummary', store: 'ws_stock_summary' },
    { label: '车间库存明细表', file: 'StockDetail', store: 'ws_stock_detail' },
    { label: '每日出勤人数', file: 'Attendance', store: 'ws_daily_attendance' },
  ]},
  { id: 'postProcess', label: '平车生产-后道', icon: 'PackageCheck', dir: 'postProcess', children: [
    { label: '收货账本', file: 'Receipt', store: 'post_receipt' },
    { label: '后道报废返工账本', file: 'ScrapRework', store: 'post_scrap_rework' },
    { label: '车间收货任务报表', file: 'ReceiptTask', store: 'post_receipt_task' },
    { label: '收货报表', file: 'ReceiptReport', store: 'post_receipt_report' },
    { label: '后道报废报表', file: 'ScrapReport', store: 'post_scrap_report' },
    { label: '后道返修报表', file: 'ReworkReport', store: 'post_rework_report' },
    { label: '后道库存', file: 'Stock', store: 'post_stock' },
    { label: '收发货趋势图', file: 'Trend', store: 'post_trend' },
  ]},
  { id: 'warehouse', label: '平车生产-仓库', icon: 'Warehouse', dir: 'warehouse', children: [
    { label: '成品入库', file: 'FinishedIn', store: 'wh_finished_in' },
    { label: '成品报废/丢失/返工改码账本', file: 'Scrap', store: 'wh_finished_scrap' },
    { label: '成品测试账本', file: 'Test', store: 'wh_finished_test' },
    { label: '成品入库汇总表', file: 'InSummary', store: 'wh_in_summary' },
    { label: '成品报废/丢失/返工/改码汇总表', file: 'ScrapSummary', store: 'wh_scrap_summary' },
    { label: '成品测试汇总表', file: 'TestSummary', store: 'wh_test_summary' },
    { label: '成品库存', file: 'Stock', store: 'wh_stock' },
    { label: '后道收货任务报表', file: 'ReceiptTask', store: 'wh_receipt_task' },
  ]},
  { id: 'tasks', label: '任务中心', icon: 'ClipboardCheck', dir: 'tasks', children: [
    { label: '重要事项审批申请单', file: 'Approval', store: 'task_approvals' },
    { label: '车间发货任务单', file: 'WsDispatch', store: 'task_ws_dispatch' },
    { label: '车间收货任务单', file: 'WsReceipt', store: 'task_ws_receipt' },
    { label: '后道收货任务单', file: 'PostReceipt', store: 'task_post_receipt' },
    { label: '每日工作任务单', file: 'Daily', store: 'task_daily_work' },
  ]},
  { id: 'basic', label: '基础信息', icon: 'Database', dir: 'basic', children: [
    { label: '往来单位', file: 'Contacts', store: 'contacts' },
    { label: '往来单位汇总表', file: 'ContactSummary', store: 'contact_summary' },
    { label: '单位名称', file: 'ContactNames', store: 'contact_names' },
    { label: '颜色管理', file: 'Colors', store: 'colors' },
    { label: '部位管理', file: 'Parts', store: 'parts' },
    { label: '加工厂管理', file: 'Factories', store: 'factories' },
    { label: '外发工艺管理', file: 'OutsourceCraft', store: 'outsource_craft' },
    { label: '成分管理', file: 'Composition', store: 'composition' },
    { label: '执行标准管理', file: 'ExecStd', store: 'exec_std' },
    { label: '安全技术类别管理', file: 'SafetyCategory', store: 'safety_category' },
  ]},
  { id: 'templates', label: '样板管理', icon: 'Ruler', dir: 'templates', children: [
    { label: '版号名称', file: 'Names', store: 'tpl_names' },
    { label: '版号汇总', file: 'Summary', store: 'tpl_summary' },
  ]},
  { id: 'styles', label: '款式信息', icon: 'Shirt', dir: 'styles', children: [
    { label: '款式类型', file: 'Types', store: 'style_types' },
    { label: '款号颜色', file: 'Colors', store: 'style_colors' },
    { label: '款号信息', file: 'Info', store: 'style_info' },
    { label: '款号统计', file: 'Stats', store: 'style_stats' },
    { label: '类型统计', file: 'TypeStats', store: 'type_stats' },
    { label: '款式使用说明', file: 'Usage', store: 'style_usage' },
  ]},
  { id: 'accessories', label: '辅料仓库', icon: 'Boxes', dir: 'accessories', children: [
    { label: '辅料信息', file: 'Info', store: 'acc_info' },
    { label: '辅料订货', file: 'Order', store: 'acc_order' },
    { label: '辅料到货', file: 'Arrival', store: 'acc_arrival' },
    { label: '辅料清单', file: 'List', store: 'acc_list' },
    { label: '辅料订货报表', file: 'OrderReport', store: 'acc_order_report' },
    { label: '辅料进货汇总', file: 'InSummary', store: 'acc_in_summary' },
    { label: '辅料库存', file: 'Stock', store: 'acc_stock' },
  ]},
  { id: 'fabric', label: '面料仓库', icon: 'Scissors', dir: 'fabric', children: [
    { label: '面料信息', file: 'Info', store: 'fabric_info' },
    { label: '面料订货', file: 'Order', store: 'fabric_order' },
    { label: '面料进货', file: 'Purchase', store: 'fabric_purchase' },
    { label: '面料调拨', file: 'Transfer', store: 'fabric_transfer' },
    { label: '面料盘点', file: 'Inventory', store: 'fabric_inventory' },
  ]},
  { id: 'craft', label: '工艺管理', icon: 'BookOpen', dir: 'craft', children: [
    { label: '工艺信息', file: 'Info', store: 'craft_info' },
    { label: '工艺加工', file: 'Process', store: 'craft_process' },
  ]},
  { id: 'garment', label: '成衣管理', icon: 'Shirt', dir: 'garment', children: [
    { label: '成衣进货', file: 'Purchase', store: 'garment_purchase' },
    { label: '成衣退货', file: 'Return', store: 'garment_return' },
    { label: '成衣进货报表', file: 'PurchaseReport', store: 'garment_purchase_report' },
    { label: '成衣退货报表', file: 'ReturnReport', store: 'garment_return_report' },
    { label: '成衣进货报表-财务', file: 'Finance', store: 'garment_purchase_finance' },
  ]},
  { id: 'cutting', label: '裁剪管理', icon: 'Scissors', dir: 'cutting', children: [
    { label: '生产计划', file: 'Plan', store: 'cutting_plan' },
    { label: '裁剪领料分配', file: 'Allocation', store: 'cutting_allocation' },
    { label: '裁剪记录汇总', file: 'Summary', store: 'cutting_summary' },
    { label: '裁剪记录汇总_拷贝', file: 'SummaryCopy', store: 'cutting_summary_copy' },
  ]},
  { id: 'employee', label: '员工管理', icon: 'Users', dir: 'employee', children: [
    { label: '员工信息', file: 'Info', store: 'emp_info' },
    { label: '组别管理', file: 'Groups', store: 'emp_groups' },
    { label: '月工资单', file: 'Salary', store: 'emp_salary' },
    { label: '员工预支', file: 'Advance', store: 'emp_advance' },
    { label: '计件工资表', file: 'Piecework', store: 'emp_piecework' },
    { label: '车工计件统计表', file: 'SewingStats', store: 'emp_sewing_stats' },
    { label: '组别汇总表', file: 'GroupSummary', store: 'emp_group_summary' },
  ]},
  { id: 'finance', label: '财务管理', icon: 'DollarSign', dir: 'finance', children: [
    { label: '收款账号', file: 'Accounts', store: 'fin_accounts' },
    { label: '费用账本', file: 'Expense', store: 'fin_expense' },
    { label: '报销单', file: 'Reimburse', store: 'fin_reimburse' },
    { label: '员工薪资', file: 'Salary', store: 'fin_salary' },
    { label: '付款单', file: 'Payment', store: 'fin_payment' },
    { label: '付款申请单', file: 'PaymentApply', store: 'fin_payment_apply' },
    { label: '收款单', file: 'Receipt', store: 'fin_receipt' },
    { label: '调账单', file: 'Adjustment', store: 'fin_adjustment' },
    { label: '拨款单', file: 'Transfer', store: 'fin_transfer' },
    { label: '费用二级科目', file: 'ExpenseCategory', store: 'fin_expense_category' },
  ]},
  { id: 'inv', label: '仓库管理', icon: 'Warehouse', dir: 'inventory', children: [
    { label: '库存盘点', file: 'Check', store: 'inv_check' },
    { label: '上下限设置', file: 'Limits', store: 'inv_limits' },
  ]},
  { id: 'salesStats', label: '销售统计', icon: 'BarChart3', dir: 'salesStats', children: [
    { label: '欠货汇总表', file: 'Arrears', store: 'stats_arrears' },
    { label: '缺货报表', file: 'Shortage', store: 'stats_shortage' },
    { label: '库存报表', file: 'Stock', store: 'stats_stock' },
    { label: '现有库存', file: 'CurrentStock', store: 'stats_current_stock' },
    { label: '车间发货欠货', file: 'WsArrears', store: 'stats_ws_arrears' },
    { label: '销售款号表', file: 'Style', store: 'stats_style' },
    { label: '订货汇总表', file: 'OrderSummary', store: 'stats_order_summary' },
    { label: '订货明细表', file: 'OrderDetail', store: 'stats_order_detail' },
    { label: '销售汇总表', file: 'SalesSummary', store: 'stats_sales_summary' },
    { label: '销售明细表', file: 'SalesDetail', store: 'stats_sales_detail' },
    { label: '取消汇总表', file: 'CancelSummary', store: 'stats_cancel_summary' },
    { label: '退货明细表', file: 'ReturnDetail', store: 'stats_return_detail' },
    { label: '退货汇总表', file: 'ReturnSummary', store: 'stats_return_summary' },
  ]},
  { id: 'salesFinance', label: '销售统计-财务', icon: 'DollarSign', dir: 'salesFinance', children: [
    { label: '订货汇总表-财务', file: 'OrderSummary', store: 'stats_f_order_summary' },
    { label: '订货明细表-财务', file: 'OrderDetail', store: 'stats_f_order_detail' },
    { label: '销售汇总表-财务', file: 'SalesSummary', store: 'stats_f_sales_summary' },
    { label: '销售明细表-财务', file: 'SalesDetail', store: 'stats_f_sales_detail' },
    { label: '退货明细表-财务', file: 'ReturnDetail', store: 'stats_f_return_detail' },
    { label: '退货汇总表-财务', file: 'ReturnSummary', store: 'stats_f_return_summary' },
    { label: '服装销售-对账单', file: 'Statement', store: 'stats_f_statement' },
  ]},
  { id: 'financeStats', label: '财务统计', icon: 'PieChart', dir: 'financeStats', children: [
    { label: '客户应收款报表', file: 'Receivable', store: 'fin_stats_receivable' },
    { label: '付款申请单报表', file: 'PayApply', store: 'fin_stats_pay_apply' },
    { label: '供应商应付报表', file: 'Payable', store: 'fin_stats_payable' },
    { label: '成衣进货应付报表', file: 'GarmentPayable', store: 'fin_stats_garment_payable' },
    { label: '报销单统计', file: 'Reimburse', store: 'fin_stats_reimburse' },
    { label: '付款单统计', file: 'Payment', store: 'fin_stats_payment' },
    { label: '收款单统计', file: 'Receipt', store: 'fin_stats_receipt' },
    { label: '调账单统计', file: 'Adjustment', store: 'fin_stats_adjustment' },
    { label: '拨款单统计', file: 'Transfer', store: 'fin_stats_transfer' },
    { label: '裁剪记录汇总-财务', file: 'Cutting', store: 'fin_stats_cutting' },
  ]},
  { id: 'materialStats', label: '原料统计', icon: 'TrendingUp', dir: 'materialStats', children: [
    { label: '供应商列表', file: 'Supplier', store: 'mat_supplier' },
    { label: '面料清单', file: 'FabricList', store: 'mat_fabric_list' },
    { label: '面料库存', file: 'FabricStock', store: 'mat_fabric_stock' },
    { label: '面料订货报表', file: 'FabricOrderReport', store: 'mat_fabric_order_report' },
    { label: '面料进货汇总', file: 'FabricInSummary', store: 'mat_fabric_in_summary' },
    { label: '面料出库', file: 'FabricOut', store: 'mat_fabric_out' },
    { label: '面料入库', file: 'FabricIn', store: 'mat_fabric_in' },
    { label: '面料盘点汇总', file: 'FabricInvSummary', store: 'mat_fabric_inv_summary' },
    { label: '面料使用汇总', file: 'FabricUsage', store: 'mat_fabric_usage' },
  ]},
  { id: 'materialFinance', label: '原料统计-财务', icon: 'DollarSign', dir: 'materialFinance', children: [
    { label: '面料清单-财务', file: 'FabricList', store: 'mat_f_fabric_list' },
    { label: '面料库存-财务', file: 'FabricStock', store: 'mat_f_fabric_stock' },
    { label: '面料订货报表-财务', file: 'FabricOrderReport', store: 'mat_f_fabric_order_report' },
    { label: '面料进货汇总-财务', file: 'FabricInSummary', store: 'mat_f_fabric_in_summary' },
    { label: '面料盘点汇总-财务', file: 'FabricInvSummary', store: 'mat_f_fabric_inv_summary' },
    { label: '面料使用汇总-财务', file: 'FabricUsage', store: 'mat_f_fabric_usage' },
    { label: '辅料清单-财务', file: 'AccList', store: 'mat_f_acc_list' },
    { label: '辅料库存-财务', file: 'AccStock', store: 'mat_f_acc_stock' },
    { label: '辅料订货报表-财务', file: 'AccOrderReport', store: 'mat_f_acc_order_report' },
    { label: '辅料进货汇总-财务', file: 'AccInSummary', store: 'mat_f_acc_in_summary' },
    { label: '辅料盘点汇总-财务', file: 'AccInvSummary', store: 'mat_f_acc_inv_summary' },
    { label: '辅料使用汇总-财务', file: 'AccUsage', store: 'mat_f_acc_usage' },
  ]},
  { id: 'business', label: '经营报表', icon: 'BarChart3', dir: 'business', children: [
    { label: '生产分析', file: 'Production', store: 'biz_production' },
    { label: '定销趋势图', file: 'OrderTrend', store: 'biz_order_trend' },
    { label: '业绩分析', file: 'Performance', store: 'biz_performance' },
    { label: '营收分析', file: 'Revenue', store: 'biz_revenue' },
  ]},
  { id: 'summary', label: '统计汇总', icon: 'FileText', dir: 'summary', children: [
    { label: '进货总库存', file: 'PurchaseStock', store: 'sum_purchase_stock' },
    { label: '裁剪总库存', file: 'CuttingStock', store: 'sum_cutting_stock' },
  ]},
  { id: 'supplier', label: '供应商面料管理', icon: 'Truck', dir: 'supplier', children: [
    { label: '面料订货', file: 'FabricOrder', store: 'sup_fabric_order' },
    { label: '面料到货', file: 'FabricArrival', store: 'sup_fabric_arrival' },
    { label: '面料订货汇总', file: 'FabricOrderSummary', store: 'sup_fabric_order_summary' },
    { label: '面料到货汇总', file: 'FabricArrivalSummary', store: 'sup_fabric_arrival_summary' },
    { label: '面料欠货汇总表', file: 'FabricArrears', store: 'sup_fabric_arrears' },
  ]},
  { id: 'datascreen', label: '数据大屏', icon: 'Monitor', children: [] },
];

// ========== 生成页面文件 ==========
let pageCounter = 0;

function genCrudPage(label, store, isReport = false) {
  return `import CrudPage from '@/components/CrudPage';

const fields = [
  { key: 'name', label: '名称', required: true },
  { key: 'code', label: '编号' },
  { key: 'date', label: '日期', type: 'date' },
  { key: 'remark', label: '备注', type: 'textarea' },
];

export default function Page() {
  return (
    <CrudPage
      title="${label}"
      storeName="${store}"
      fields={fields}
      canAdd={!${isReport}}
      canEdit={!${isReport}}
      canDelete={!${isReport}}
      defaultSortKey="date"
    />
  );
}
`;
}

function genReportPage(label, store) {
  return genCrudPage(label, store, true);
}

// 判断是否是报表类页面（不可编辑，只读）
function isReport(label) {
  return /(报表|汇总|统计|趋势|分析|对账|缺货|欠货|明细|库存表|盘点)/.test(label);
}

// 遍历菜单生成页面文件
menuGroups.forEach(group => {
  if (!group.children || group.children.length === 0) return;
  const dir = path.join(BASE, 'pages', group.dir);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  group.children.forEach(child => {
    const filePath = path.join(dir, `${child.file}.tsx`);
    const report = isReport(child.label);
    const content = report
      ? genReportPage(child.label, child.store)
      : genCrudPage(child.label, child.store);
    fs.writeFileSync(filePath, content, 'utf8');
    pageCounter++;
  });
});

console.log(`Generated ${pageCounter} page files.`);

// ========== 生成 App.tsx ==========
// 收集所有懒加载 import 语句和菜单数据
const lazyImports = [];
const menuData = [];
const allRoutes = [];

menuGroups.forEach(group => {
  if (group.id === 'dashboard') {
    lazyImports.push(`const Dashboard = lazy(() => import('@/pages/Dashboard'));`);
    lazyImports.push(`const DataScreen = lazy(() => import('@/pages/DataScreen'));`);
    return;
  }
  if (!group.children || group.children.length === 0) {
    if (group.id === 'datascreen') {
      // already imported
    }
    return;
  }
  const groupDir = group.dir;

  group.children.forEach(child => {
    const importName = `${group.id}_${child.file}`;
    lazyImports.push(`const ${importName} = lazy(() => import('@/pages/${groupDir}/${child.file}'));`);
    allRoutes.push({ group: group.id, groupLabel: group.label, label: child.label, component: importName });
  });
});

// 生成菜单数据结构
const menuJson = [];
menuGroups.forEach(group => {
  const children = allRoutes.filter(r => r.group === group.id).map(r => ({
    label: r.label,
    component: r.component,
  }));
  menuJson.push({
    id: group.id,
    label: group.label,
    icon: group.icon,
    children: children,
  });
});

// 写 App.tsx
const appTsx = `import { useState, lazy, Suspense } from 'react';
import {
  LayoutDashboard, ShoppingCart, Factory, PackageCheck, Warehouse,
  ClipboardCheck, Database, Ruler, Shirt, Scissors,
  Users, DollarSign, BarChart3, TrendingUp, PieChart,
  FileText, Boxes, BookOpen, X, Menu, ChevronDown, ChevronRight,
  Monitor, Truck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

// 懒加载
${lazyImports.join('\n')}

// 加载占位
function Loading() {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="text-gray-400">加载中...</div>
    </div>
  );
}

// 菜单配置
const menuGroups = ${JSON.stringify(menuJson, null, 2)};

// 图标映射
const iconMap: Record<string, React.ElementType> = {
  LayoutDashboard, ShoppingCart, Factory, PackageCheck, Warehouse,
  ClipboardCheck, Database, Ruler, Shirt, Scissors,
  Users, DollarSign, BarChart3, TrendingUp, PieChart,
  FileText, Boxes, BookOpen, Monitor, Truck,
};

function App() {
  const [activeId, setActiveId] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());
  const [activePageLabel, setActivePageLabel] = useState('首页概览');

  const toggleGroup = (id: string) => {
    setExpandedGroups(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  // 渲染当前页面
  const renderPage = () => {
    if (activeId === 'dashboard') return <Dashboard />;
    if (activeId === 'datascreen') return <DataScreen />;

    for (const group of menuGroups) {
      const child = group.children.find(c => c.label === activeId);
      if (child) {
        const Comp = child.component as React.LazyExoticComponent<React.ComponentType>;
        return <Comp />;
      }
    }
    return <Dashboard />;
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* 侧边栏 */}
      <aside className={cn(
        "bg-slate-900 text-white transition-all duration-300 flex flex-col overflow-hidden",
        sidebarOpen ? "w-64" : "w-16"
      )}>
        {/* Logo */}
        <div className="h-14 flex items-center justify-center border-b border-slate-700 flex-shrink-0">
          {sidebarOpen ? (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">ERP</span>
              </div>
              <span className="font-semibold text-lg whitespace-nowrap">服装生产ERP</span>
            </div>
          ) : (
            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">E</span>
            </div>
          )}
        </div>

        {/* 导航菜单 */}
        <nav className="flex-1 py-2 overflow-y-auto">
          {menuGroups.map(group => {
            const Icon = iconMap[group.icon] || LayoutDashboard;
            const hasChildren = group.children.length > 0;
            const isExpanded = expandedGroups.has(group.id);
            const isActive = !hasChildren && activeId === group.id;

            if (!hasChildren) {
              return (
                <button
                  key={group.id}
                  onClick={() => { setActiveId(group.id); setActivePageLabel(group.label); }}
                  className={cn(
                    "w-full flex items-center gap-3 px-4 py-2.5 transition-colors",
                    isActive ? "bg-blue-600 text-white" : "text-slate-400 hover:bg-slate-800 hover:text-white",
                    !sidebarOpen && "justify-center px-2"
                  )}
                  title={group.label}
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  {sidebarOpen && <span className="text-sm whitespace-nowrap">{group.label}</span>}
                </button>
              );
            }

            return (
              <div key={group.id}>
                <button
                  onClick={() => sidebarOpen ? toggleGroup(group.id) : null}
                  className={cn(
                    "w-full flex items-center gap-3 px-4 py-2.5 transition-colors",
                    "text-slate-400 hover:bg-slate-800 hover:text-white",
                    !sidebarOpen && "justify-center px-2"
                  )}
                  title={group.label}
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  {sidebarOpen && (
                    <>
                      <span className="text-sm flex-1 text-left whitespace-nowrap">{group.label}</span>
                      {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                    </>
                  )}
                </button>
                {sidebarOpen && isExpanded && (
                  <div className="bg-slate-800/50">
                    {group.children.map(child => {
                      const childActive = activeId === child.label;
                      return (
                        <button
                          key={child.label}
                          onClick={() => { setActiveId(child.label); setActivePageLabel(child.label); }}
                          className={cn(
                            "w-full flex items-center gap-2 pl-12 pr-4 py-2 text-sm transition-colors",
                            childActive ? "text-white bg-blue-600/50 border-r-2 border-blue-400" : "text-slate-400 hover:bg-slate-700/50 hover:text-slate-200"
                          )}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-current opacity-50 flex-shrink-0" />
                          <span className="whitespace-nowrap">{child.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* 收起/展开 */}
        <div className="border-t border-slate-700 p-3 flex-shrink-0">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="w-full flex items-center justify-center gap-2 text-slate-400 hover:text-white transition-colors py-1"
          >
            {sidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            {sidebarOpen && <span className="text-xs">收起菜单</span>}
          </button>
        </div>
      </aside>

      {/* 主内容区 */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* 顶部栏 */}
        <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-6 flex-shrink-0">
          <h1 className="text-lg font-semibold text-gray-800">{activePageLabel}</h1>
          <div className="flex items-center gap-4">
            <div className="text-sm text-gray-500">
              {new Date().toLocaleDateString('zh-CN', {
                year: 'numeric', month: 'long', day: 'numeric', weekday: 'long'
              })}
            </div>
            <div className="w-px h-6 bg-gray-300" />
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-blue-600 font-medium text-sm">管</span>
              </div>
              <span className="text-sm text-gray-700">管理员</span>
            </div>
          </div>
        </header>

        {/* 页面内容 */}
        <div className="flex-1 overflow-auto p-6">
          <Suspense fallback={<Loading />}>
            {renderPage()}
          </Suspense>
        </div>
      </main>
    </div>
  );
}

export default App;
`;

fs.writeFileSync(path.join(BASE, 'App.tsx'), appTsx, 'utf8');
console.log('App.tsx generated.');
console.log('Done!');
