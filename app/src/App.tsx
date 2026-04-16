import { useState, lazy, Suspense } from 'react';
import {
  LayoutDashboard, ShoppingCart, Factory, PackageCheck, Warehouse,
  ClipboardCheck, Database, Ruler, Shirt, Scissors,
  Users, DollarSign, BarChart3, TrendingUp, PieChart,
  FileText, Boxes, BookOpen, X, Menu, ChevronDown, ChevronRight,
  Monitor, Truck,
} from 'lucide-react';
import { cn } from '@/lib/utils';

// 懒加载
const Dashboard = lazy(() => import('@/pages/Dashboard'));
const DataScreen = lazy(() => import('@/pages/DataScreen'));
const sales_SalesOrders = lazy(() => import('@/pages/sales/SalesOrders'));
const sales_ClothingSales = lazy(() => import('@/pages/sales/ClothingSales'));
const sales_Returns = lazy(() => import('@/pages/sales/Returns'));
const sales_SalesStyles = lazy(() => import('@/pages/sales/SalesStyles'));
const sales_PriceMemory = lazy(() => import('@/pages/sales/PriceMemory'));
const sales_Brands = lazy(() => import('@/pages/sales/Brands'));
const sales_LastShipment = lazy(() => import('@/pages/sales/LastShipment'));
const workshop_Dispatch = lazy(() => import('@/pages/workshop/Dispatch'));
const workshop_TaokouDelivery = lazy(() => import('@/pages/workshop/TaokouDelivery'));
const workshop_TaokouReceive = lazy(() => import('@/pages/workshop/TaokouReceive'));
const workshop_SuorongDelivery = lazy(() => import('@/pages/workshop/SuorongDelivery'));
const workshop_SuorongReceive = lazy(() => import('@/pages/workshop/SuorongReceive'));
const workshop_ZhengtangDelivery = lazy(() => import('@/pages/workshop/ZhengtangDelivery'));
const workshop_ZhengtangReceive = lazy(() => import('@/pages/workshop/ZhengtangReceive'));
const workshop_Scrap = lazy(() => import('@/pages/workshop/Scrap'));
const workshop_DispatchTask = lazy(() => import('@/pages/workshop/DispatchTask'));
const workshop_CuttingStock = lazy(() => import('@/pages/workshop/CuttingStock'));
const workshop_DispatchReport = lazy(() => import('@/pages/workshop/DispatchReport'));
const workshop_ScrapReport = lazy(() => import('@/pages/workshop/ScrapReport'));
const workshop_StockSummary = lazy(() => import('@/pages/workshop/StockSummary'));
const workshop_StockDetail = lazy(() => import('@/pages/workshop/StockDetail'));
const workshop_Attendance = lazy(() => import('@/pages/workshop/Attendance'));
const postProcess_Receipt = lazy(() => import('@/pages/postProcess/Receipt'));
const postProcess_ScrapRework = lazy(() => import('@/pages/postProcess/ScrapRework'));
const postProcess_ReceiptTask = lazy(() => import('@/pages/postProcess/ReceiptTask'));
const postProcess_ReceiptReport = lazy(() => import('@/pages/postProcess/ReceiptReport'));
const postProcess_ScrapReport = lazy(() => import('@/pages/postProcess/ScrapReport'));
const postProcess_ReworkReport = lazy(() => import('@/pages/postProcess/ReworkReport'));
const postProcess_Stock = lazy(() => import('@/pages/postProcess/Stock'));
const postProcess_Trend = lazy(() => import('@/pages/postProcess/Trend'));
const warehouse_FinishedIn = lazy(() => import('@/pages/warehouse/FinishedIn'));
const warehouse_Scrap = lazy(() => import('@/pages/warehouse/Scrap'));
const warehouse_Test = lazy(() => import('@/pages/warehouse/Test'));
const warehouse_InSummary = lazy(() => import('@/pages/warehouse/InSummary'));
const warehouse_ScrapSummary = lazy(() => import('@/pages/warehouse/ScrapSummary'));
const warehouse_TestSummary = lazy(() => import('@/pages/warehouse/TestSummary'));
const warehouse_Stock = lazy(() => import('@/pages/warehouse/Stock'));
const warehouse_ReceiptTask = lazy(() => import('@/pages/warehouse/ReceiptTask'));
const tasks_Approval = lazy(() => import('@/pages/tasks/Approval'));
const tasks_WsDispatch = lazy(() => import('@/pages/tasks/WsDispatch'));
const tasks_WsReceipt = lazy(() => import('@/pages/tasks/WsReceipt'));
const tasks_PostReceipt = lazy(() => import('@/pages/tasks/PostReceipt'));
const tasks_Daily = lazy(() => import('@/pages/tasks/Daily'));
const basic_Contacts = lazy(() => import('@/pages/basic/Contacts'));
const basic_ContactNames = lazy(() => import('@/pages/basic/ContactNames'));
const basic_Colors = lazy(() => import('@/pages/basic/Colors'));
const basic_Parts = lazy(() => import('@/pages/basic/Parts'));
const basic_Factories = lazy(() => import('@/pages/basic/Factories'));
const basic_OutsourceCraft = lazy(() => import('@/pages/basic/OutsourceCraft'));
const basic_Composition = lazy(() => import('@/pages/basic/Composition'));
const basic_ExecStd = lazy(() => import('@/pages/basic/ExecStd'));
const basic_SafetyCategory = lazy(() => import('@/pages/basic/SafetyCategory'));
const templates_Names = lazy(() => import('@/pages/templates/Names'));
const styles_Types = lazy(() => import('@/pages/styles/Types'));
const styles_Colors = lazy(() => import('@/pages/styles/Colors'));

const accessories_Info = lazy(() => import('@/pages/accessories/Info'));
const accessories_Order = lazy(() => import('@/pages/accessories/Order'));
const accessories_Arrival = lazy(() => import('@/pages/accessories/Arrival'));
const accessories_List = lazy(() => import('@/pages/accessories/List'));
const accessories_OrderReport = lazy(() => import('@/pages/accessories/OrderReport'));
const accessories_InSummary = lazy(() => import('@/pages/accessories/InSummary'));
const accessories_Stock = lazy(() => import('@/pages/accessories/Stock'));
const fabric_Info = lazy(() => import('@/pages/fabric/Info'));
const fabric_Order = lazy(() => import('@/pages/fabric/Order'));
const fabric_Purchase = lazy(() => import('@/pages/fabric/Purchase'));
const fabric_Transfer = lazy(() => import('@/pages/fabric/Transfer'));
const fabric_Inventory = lazy(() => import('@/pages/fabric/Inventory'));
const craft_Info = lazy(() => import('@/pages/craft/Info'));
const craft_Process = lazy(() => import('@/pages/craft/Process'));
const garment_Purchase = lazy(() => import('@/pages/garment/Purchase'));
const garment_Return = lazy(() => import('@/pages/garment/Return'));
const garment_PurchaseReport = lazy(() => import('@/pages/garment/PurchaseReport'));
const garment_ReturnReport = lazy(() => import('@/pages/garment/ReturnReport'));
const garment_Finance = lazy(() => import('@/pages/garment/Finance'));
const cutting_Plan = lazy(() => import('@/pages/cutting/Plan'));
const cutting_Allocation = lazy(() => import('@/pages/cutting/Allocation'));
const cutting_Summary = lazy(() => import('@/pages/cutting/Summary'));
const cutting_SummaryCopy = lazy(() => import('@/pages/cutting/SummaryCopy'));
const employee_Info = lazy(() => import('@/pages/employee/Info'));
const employee_Groups = lazy(() => import('@/pages/employee/Groups'));
const employee_Salary = lazy(() => import('@/pages/employee/Salary'));
const employee_Advance = lazy(() => import('@/pages/employee/Advance'));
const employee_Piecework = lazy(() => import('@/pages/employee/Piecework'));
const employee_SewingStats = lazy(() => import('@/pages/employee/SewingStats'));
const employee_GroupSummary = lazy(() => import('@/pages/employee/GroupSummary'));
const finance_Accounts = lazy(() => import('@/pages/finance/Accounts'));
const finance_Expense = lazy(() => import('@/pages/finance/Expense'));
const finance_Reimburse = lazy(() => import('@/pages/finance/Reimburse'));
const finance_Salary = lazy(() => import('@/pages/finance/Salary'));
const finance_Payment = lazy(() => import('@/pages/finance/Payment'));
const finance_PaymentApply = lazy(() => import('@/pages/finance/PaymentApply'));
const finance_Receipt = lazy(() => import('@/pages/finance/Receipt'));
const finance_Adjustment = lazy(() => import('@/pages/finance/Adjustment'));
const finance_Transfer = lazy(() => import('@/pages/finance/Transfer'));
const finance_ExpenseCategory = lazy(() => import('@/pages/finance/ExpenseCategory'));
const inv_Check = lazy(() => import('@/pages/inventory/Check'));
const inv_Limits = lazy(() => import('@/pages/inventory/Limits'));
const salesStats_Arrears = lazy(() => import('@/pages/salesStats/Arrears'));
const salesStats_Shortage = lazy(() => import('@/pages/salesStats/Shortage'));
const salesStats_Stock = lazy(() => import('@/pages/salesStats/Stock'));
const salesStats_CurrentStock = lazy(() => import('@/pages/salesStats/CurrentStock'));
const salesStats_WsArrears = lazy(() => import('@/pages/salesStats/WsArrears'));
const salesStats_Style = lazy(() => import('@/pages/salesStats/Style'));
const salesStats_CancelSummary = lazy(() => import('@/pages/salesStats/CancelSummary'));
const salesStats_SalesSummaryFinance = lazy(() => import('@/pages/salesStats/SalesSummaryFinance'));
const salesStats_SalesDetailFinance = lazy(() => import('@/pages/salesStats/SalesDetailFinance'));
const salesStats_OrderSummaryFinance = lazy(() => import('@/pages/salesStats/OrderSummaryFinance'));
const salesStats_OrderDetailFinance = lazy(() => import('@/pages/salesStats/OrderDetailFinance'));
const salesStats_ReturnSummaryFinance = lazy(() => import('@/pages/salesStats/ReturnSummaryFinance'));
const salesStats_ReturnDetailFinance = lazy(() => import('@/pages/salesStats/ReturnDetailFinance'));
const salesFinance_Statement = lazy(() => import('@/pages/salesFinance/Statement'));
const financeStats_Receivable = lazy(() => import('@/pages/financeStats/Receivable'));
const financeStats_PayApply = lazy(() => import('@/pages/financeStats/PayApply'));
const financeStats_Payable = lazy(() => import('@/pages/financeStats/Payable'));
const financeStats_GarmentPayable = lazy(() => import('@/pages/financeStats/GarmentPayable'));
const financeStats_Reimburse = lazy(() => import('@/pages/financeStats/Reimburse'));
const financeStats_Payment = lazy(() => import('@/pages/financeStats/Payment'));
const financeStats_Receipt = lazy(() => import('@/pages/financeStats/Receipt'));
const financeStats_Adjustment = lazy(() => import('@/pages/financeStats/Adjustment'));
const financeStats_Transfer = lazy(() => import('@/pages/financeStats/Transfer'));
const financeStats_Cutting = lazy(() => import('@/pages/financeStats/Cutting'));
const financeStats_FinanceOverview = lazy(() => import('@/pages/financeStats/FinanceOverview'));
const materialStats_Supplier = lazy(() => import('@/pages/materialStats/Supplier'));
const materialStats_FabricList = lazy(() => import('@/pages/materialStats/FabricList'));
const materialStats_FabricStock = lazy(() => import('@/pages/materialStats/FabricStock'));
const materialStats_FabricOrderReport = lazy(() => import('@/pages/materialStats/FabricOrderReport'));
const materialStats_FabricInSummary = lazy(() => import('@/pages/materialStats/FabricInSummary'));
const materialStats_FabricOut = lazy(() => import('@/pages/materialStats/FabricOut'));
const materialStats_FabricIn = lazy(() => import('@/pages/materialStats/FabricIn'));
const materialStats_FabricInvSummary = lazy(() => import('@/pages/materialStats/FabricInvSummary'));
const materialStats_FabricUsage = lazy(() => import('@/pages/materialStats/FabricUsage'));
const materialFinance_FabricList = lazy(() => import('@/pages/materialFinance/FabricList'));
const materialFinance_FabricStock = lazy(() => import('@/pages/materialFinance/FabricStock'));
const materialFinance_FabricOrderReport = lazy(() => import('@/pages/materialFinance/FabricOrderReport'));
const materialFinance_FabricInSummary = lazy(() => import('@/pages/materialFinance/FabricInSummary'));
const materialFinance_FabricInvSummary = lazy(() => import('@/pages/materialFinance/FabricInvSummary'));
const materialFinance_FabricUsage = lazy(() => import('@/pages/materialFinance/FabricUsage'));
const materialFinance_AccList = lazy(() => import('@/pages/materialFinance/AccList'));
const materialFinance_AccStock = lazy(() => import('@/pages/materialFinance/AccStock'));
const materialFinance_AccOrderReport = lazy(() => import('@/pages/materialFinance/AccOrderReport'));
const materialFinance_AccInSummary = lazy(() => import('@/pages/materialFinance/AccInSummary'));
const materialFinance_AccInvSummary = lazy(() => import('@/pages/materialFinance/AccInvSummary'));
const materialFinance_AccUsage = lazy(() => import('@/pages/materialFinance/AccUsage'));
const business_Production = lazy(() => import('@/pages/business/Production'));
const business_OrderTrend = lazy(() => import('@/pages/business/OrderTrend'));
const business_Performance = lazy(() => import('@/pages/business/Performance'));
const business_Revenue = lazy(() => import('@/pages/business/Revenue'));
const summary_PurchaseStock = lazy(() => import('@/pages/summary/PurchaseStock'));
const summary_CuttingStock = lazy(() => import('@/pages/summary/CuttingStock'));
const supplier_FabricOrder = lazy(() => import('@/pages/supplier/FabricOrder'));
const supplier_FabricArrival = lazy(() => import('@/pages/supplier/FabricArrival'));
const supplier_FabricOrderSummary = lazy(() => import('@/pages/supplier/FabricOrderSummary'));
const supplier_FabricArrivalSummary = lazy(() => import('@/pages/supplier/FabricArrivalSummary'));
const supplier_FabricArrears = lazy(() => import('@/pages/supplier/FabricArrears'));
const employee_InfoReport = lazy(() => import('@/pages/employee/InfoReport'));

// 加载占位
function Loading() {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="text-gray-400">加载中...</div>
    </div>
  );
}

// 菜单配置
const menuGroups = [
  {
    "id": "basic",
    "label": "基础信息",
    "icon": "Database",
    "children": [
      { "label": "往来单位", "component": "basic_Contacts" },
      { "label": "单位名称", "component": "basic_ContactNames" },
      { "label": "颜色管理", "component": "basic_Colors" },
      { "label": "部位管理", "component": "basic_Parts" },
      { "label": "成分管理", "component": "basic_Composition" },
      { "label": "执行标准管理", "component": "basic_ExecStd" },
      { "label": "安全技术类别管理", "component": "basic_SafetyCategory" }
    ]
  },
  {
    "id": "styles",
    "label": "款式信息",
    "icon": "Shirt",
    "children": [
      { "label": "款式类型", "component": "styles_Types" },
      { "label": "版号名称", "component": "templates_Names" },
      { "label": "款号颜色", "component": "styles_Colors" },
    ]
  },
  {
    "id": "fabric",
    "label": "面料仓库",
    "icon": "Scissors",
    "children": [
      { "label": "面料信息", "component": "fabric_Info" },
      { "label": "面料订货", "component": "fabric_Order" },
      { "label": "面料进货", "component": "fabric_Purchase" },
      { "label": "面料调拨", "component": "fabric_Transfer" },
      { "label": "面料盘点", "component": "fabric_Inventory" }
    ]
  },
  {
    "id": "accessories",
    "label": "辅料仓库",
    "icon": "Boxes",
    "children": [
      { "label": "辅料信息", "component": "accessories_Info" },
      { "label": "辅料订货", "component": "accessories_Order" },
      { "label": "辅料到货", "component": "accessories_Arrival" },
      { "label": "辅料清单", "component": "accessories_List" },
      { "label": "辅料订货报表", "component": "accessories_OrderReport" },
      { "label": "辅料进货汇总", "component": "accessories_InSummary" },
      { "label": "辅料库存", "component": "accessories_Stock" }
    ]
  },
  {
    "id": "craft",
    "label": "工艺外发",
    "icon": "BookOpen",
    "children": [
      { "label": "工艺信息", "component": "craft_Info" },
      { "label": "工艺加工", "component": "craft_Process" },
      { "label": "加工厂管理", "component": "basic_Factories" },
      { "label": "外发工艺管理", "component": "basic_OutsourceCraft" }
    ]
  },
  {
    "id": "cutting",
    "label": "裁剪管理",
    "icon": "Scissors",
    "children": [
      { "label": "生产计划", "component": "cutting_Plan" },
      { "label": "裁剪领料分配", "component": "cutting_Allocation" },
      { "label": "裁剪记录汇总", "component": "cutting_Summary" },
      { "label": "裁剪记录汇总_拷贝", "component": "cutting_SummaryCopy" }
    ]
  },
  {
    "id": "sales",
    "label": "销售管理",
    "icon": "ShoppingCart",
    "children": [
      { "label": "销售订单", "component": "sales_SalesOrders" },
      { "label": "服装销售", "component": "sales_ClothingSales" },
      { "label": "退货管理", "component": "sales_Returns" },
      { "label": "销售款号", "component": "sales_SalesStyles" },
      { "label": "价格记忆", "component": "sales_PriceMemory" },
      { "label": "品牌管理", "component": "sales_Brands" },
      { "label": "最后发货时间", "component": "sales_LastShipment" }
    ]
  },
  {
    "id": "warehouse",
    "label": "仓库管理",
    "icon": "Warehouse",
    "children": [
      { "label": "成品入库", "component": "warehouse_FinishedIn" },
      { "label": "成品报废/丢失/返工改码账本", "component": "warehouse_Scrap" },
      { "label": "成品测试账本", "component": "warehouse_Test" },
      { "label": "成品入库汇总表", "component": "warehouse_InSummary" },
      { "label": "成品报废/丢失/返工/改码汇总表", "component": "warehouse_ScrapSummary" },
      { "label": "成品测试汇总表", "component": "warehouse_TestSummary" },
      { "label": "成品库存", "component": "warehouse_Stock" },
      { "label": "后道收货任务报表", "component": "warehouse_ReceiptTask" },
      { "label": "库存盘点", "component": "inv_Check" },
      { "label": "上下限设置", "component": "inv_Limits" }
    ]
  },
  {
    "id": "postProcess",
    "label": "后道管理",
    "icon": "PackageCheck",
    "children": [
      { "label": "收货账本", "component": "postProcess_Receipt" },
      { "label": "后道报废返工账本", "component": "postProcess_ScrapRework" },
      { "label": "车间收货任务报表", "component": "postProcess_ReceiptTask" },
      { "label": "收货报表", "component": "postProcess_ReceiptReport" },
      { "label": "后道报废报表", "component": "postProcess_ScrapReport" },
      { "label": "后道返修报表", "component": "postProcess_ReworkReport" },
      { "label": "后道库存", "component": "postProcess_Stock" },
      { "label": "收发货趋势图", "component": "postProcess_Trend" }
    ]
  },
  {
    "id": "garment",
    "label": "成衣管理",
    "icon": "Shirt",
    "children": [
      { "label": "成衣进货", "component": "garment_Purchase" },
      { "label": "成衣退货", "component": "garment_Return" },
      { "label": "成衣进货报表", "component": "garment_PurchaseReport" },
      { "label": "成衣退货报表", "component": "garment_ReturnReport" },
      { "label": "成衣进货报表-财务", "component": "garment_Finance" }
    ]
  },
  {
    "id": "employee",
    "label": "员工管理",
    "icon": "Users",
    "children": [
      { "label": "员工信息", "component": "employee_Info" },
      { "label": "员工信息-报表", "component": "employee_InfoReport" },
      { "label": "组别管理", "component": "employee_Groups" },
      { "label": "月工资单", "component": "employee_Salary" },
      { "label": "员工预支", "component": "employee_Advance" },
      { "label": "计件工资表", "component": "employee_Piecework" },
      { "label": "车工计件统计表", "component": "employee_SewingStats" },
      { "label": "组别汇总表", "component": "employee_GroupSummary" }
    ]
  },
  {
    "id": "finance",
    "label": "财务管理",
    "icon": "DollarSign",
    "children": [
      { "label": "收款账号", "component": "finance_Accounts" },
      { "label": "费用账本", "component": "finance_Expense" },
      { "label": "报销单", "component": "finance_Reimburse" },
      { "label": "员工薪资", "component": "finance_Salary" },
      { "label": "付款单", "component": "finance_Payment" },
      { "label": "付款申请单", "component": "finance_PaymentApply" },
      { "label": "收款单", "component": "finance_Receipt" },
      { "label": "调账单", "component": "finance_Adjustment" },
      { "label": "拨款单", "component": "finance_Transfer" },
      { "label": "费用二级科目", "component": "finance_ExpenseCategory" }
    ]
  },
  {
    "id": "salesStats",
    "label": "销售统计",
    "icon": "BarChart3",
    "children": [
      { "label": "欠货汇总表", "component": "salesStats_Arrears" },
      { "label": "缺货报表", "component": "salesStats_Shortage" },
      { "label": "库存报表", "component": "salesStats_Stock" },
      { "label": "现有库存", "component": "salesStats_CurrentStock" },
      { "label": "车间发货欠货", "component": "salesStats_WsArrears" },
      { "label": "销售款号表", "component": "salesStats_Style" },
      { "label": "订货汇总表", "component": "salesStats_OrderSummaryFinance" },
      { "label": "订货明细表", "component": "salesStats_OrderDetailFinance" },
      { "label": "销售汇总表", "component": "salesStats_SalesSummaryFinance" },
      { "label": "销售明细表", "component": "salesStats_SalesDetailFinance" },
      { "label": "取消汇总表", "component": "salesStats_CancelSummary" },
      { "label": "退货汇总表", "component": "salesStats_ReturnSummaryFinance" },
      { "label": "退货明细表", "component": "salesStats_ReturnDetailFinance" },
      { "label": "服装销售-对账单", "component": "salesFinance_Statement" }
    ]
  },
  {
    "id": "materialStats",
    "label": "原料统计",
    "icon": "TrendingUp",
    "children": [
      { "label": "供应商列表", "component": "materialStats_Supplier" },
      { "label": "面料清单", "component": "materialStats_FabricList" },
      { "label": "面料库存", "component": "materialStats_FabricStock" },
      { "label": "面料订货报表", "component": "materialStats_FabricOrderReport" },
      { "label": "面料进货汇总", "component": "materialStats_FabricInSummary" },
      { "label": "面料出库", "component": "materialStats_FabricOut" },
      { "label": "面料入库", "component": "materialStats_FabricIn" },
      { "label": "面料盘点汇总", "component": "materialStats_FabricInvSummary" },
      { "label": "面料使用汇总", "component": "materialStats_FabricUsage" }
    ]
  },
  {
    "id": "financeStats",
    "label": "财务统计",
    "icon": "PieChart",
    "children": [
      { "label": "财务总览", "component": "financeStats_FinanceOverview" },
      { "label": "客户应收款报表", "component": "financeStats_Receivable" },
      { "label": "付款申请单报表", "component": "financeStats_PayApply" },
      { "label": "供应商应付报表", "component": "financeStats_Payable" },
      { "label": "成衣进货应付报表", "component": "financeStats_GarmentPayable" },
      { "label": "报销单统计", "component": "financeStats_Reimburse" },
      { "label": "付款单统计", "component": "financeStats_Payment" },
      { "label": "收款单统计", "component": "financeStats_Receipt" },
      { "label": "调账单统计", "component": "financeStats_Adjustment" },
      { "label": "拨款单统计", "component": "financeStats_Transfer" },
      { "label": "裁剪记录汇总-财务", "component": "financeStats_Cutting" }
    ]
  },
  {
    "id": "materialFinance",
    "label": "原料统计-财务",
    "icon": "DollarSign",
    "children": [
      { "label": "面料清单-财务", "component": "materialFinance_FabricList" },
      { "label": "面料库存-财务", "component": "materialFinance_FabricStock" },
      { "label": "面料订货报表-财务", "component": "materialFinance_FabricOrderReport" },
      { "label": "面料进货汇总-财务", "component": "materialFinance_FabricInSummary" },
      { "label": "面料盘点汇总-财务", "component": "materialFinance_FabricInvSummary" },
      { "label": "面料使用汇总-财务", "component": "materialFinance_FabricUsage" },
      { "label": "辅料清单-财务", "component": "materialFinance_AccList" },
      { "label": "辅料库存-财务", "component": "materialFinance_AccStock" },
      { "label": "辅料订货报表-财务", "component": "materialFinance_AccOrderReport" },
      { "label": "辅料进货汇总-财务", "component": "materialFinance_AccInSummary" },
      { "label": "辅料盘点汇总-财务", "component": "materialFinance_AccInvSummary" },
      { "label": "辅料使用汇总-财务", "component": "materialFinance_AccUsage" }
    ]
  },
  {
    "id": "business",
    "label": "经营报表",
    "icon": "BarChart3",
    "children": [
      { "label": "生产分析", "component": "business_Production" },
      { "label": "定销趋势图", "component": "business_OrderTrend" },
      { "label": "业绩分析", "component": "business_Performance" },
      { "label": "营收分析", "component": "business_Revenue" }
    ]
  },
  {
    "id": "summary",
    "label": "统计汇总",
    "icon": "FileText",
    "children": [
      { "label": "进货总库存", "component": "summary_PurchaseStock" },
      { "label": "裁剪总库存", "component": "summary_CuttingStock" }
    ]
  },
  {
    "id": "supplier",
    "label": "供应商面料管理",
    "icon": "Truck",
    "children": [
      { "label": "面料订货", "component": "supplier_FabricOrder" },
      { "label": "面料到货", "component": "supplier_FabricArrival" },
      { "label": "面料订货汇总", "component": "supplier_FabricOrderSummary" },
      { "label": "面料到货汇总", "component": "supplier_FabricArrivalSummary" },
      { "label": "面料欠货汇总表", "component": "supplier_FabricArrears" }
    ]
  },
  {
    "id": "tasks",
    "label": "任务中心",
    "icon": "ClipboardCheck",
    "children": [
      { "label": "重要事项审批申请单", "component": "tasks_Approval" },
      { "label": "车间发货任务单", "component": "tasks_WsDispatch" },
      { "label": "车间收货任务单", "component": "tasks_WsReceipt" },
      { "label": "后道收货任务单", "component": "tasks_PostReceipt" },
      { "label": "每日工作任务单", "component": "tasks_Daily" }
    ]
  },
  {
    "id": "datascreen",
    "label": "数据大屏",
    "icon": "Monitor",
    "children": []
  }
];

// 图标映射
const iconMap: Record<string, React.ElementType> = {
  LayoutDashboard, ShoppingCart, Factory, PackageCheck, Warehouse,
  ClipboardCheck, Database, Ruler, Shirt, Scissors,
  Users, DollarSign, BarChart3, TrendingUp, PieChart,
  FileText, Boxes, BookOpen, Monitor, Truck,
};

import { useAuthStore, hasPermission, getRoleName } from '@/store/auth';
import LoginPage from '@/pages/auth/LoginPage';

function App() {
  const [activeId, setActiveId] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());
  const [activePageLabel, setActivePageLabel] = useState('首页概览');
  
  // 权限检查
  const { currentUser, isAuthenticated, logout } = useAuthStore();

  const toggleGroup = (id: string) => {
    setExpandedGroups(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  // 组件映射表
  const componentMap: Record<string, React.LazyExoticComponent<React.ComponentType>> = {
    sales_SalesOrders, sales_ClothingSales, sales_Returns, sales_SalesStyles, sales_PriceMemory, sales_Brands, sales_LastShipment,
    workshop_Dispatch, workshop_TaokouDelivery, workshop_TaokouReceive, workshop_SuorongDelivery, workshop_SuorongReceive, workshop_ZhengtangDelivery, workshop_ZhengtangReceive, workshop_Scrap, workshop_DispatchTask, workshop_CuttingStock, workshop_DispatchReport, workshop_ScrapReport, workshop_StockSummary, workshop_StockDetail, workshop_Attendance,
    postProcess_Receipt, postProcess_ScrapRework, postProcess_ReceiptTask, postProcess_ReceiptReport, postProcess_ScrapReport, postProcess_ReworkReport, postProcess_Stock, postProcess_Trend,
    warehouse_FinishedIn, warehouse_Scrap, warehouse_Test, warehouse_InSummary, warehouse_ScrapSummary, warehouse_TestSummary, warehouse_Stock, warehouse_ReceiptTask,
    tasks_Approval, tasks_WsDispatch, tasks_WsReceipt, tasks_PostReceipt, tasks_Daily,
    basic_Contacts, basic_ContactNames,
 basic_Colors, basic_Parts, basic_Factories, basic_OutsourceCraft, basic_Composition, basic_ExecStd, basic_SafetyCategory,
    templates_Names,
    styles_Types, styles_Colors,
    accessories_Info, accessories_Order, accessories_Arrival, accessories_List, accessories_OrderReport, accessories_InSummary, accessories_Stock,
    fabric_Info, fabric_Order, fabric_Purchase, fabric_Transfer, fabric_Inventory,
    craft_Info, craft_Process,
    garment_Purchase, garment_Return, garment_PurchaseReport, garment_ReturnReport, garment_Finance,
    cutting_Plan, cutting_Allocation, cutting_Summary, cutting_SummaryCopy,
    employee_Info, employee_Groups, employee_Salary, employee_Advance, employee_Piecework, employee_SewingStats, employee_GroupSummary,
    finance_Accounts, finance_Expense, finance_Reimburse, finance_Salary, finance_Payment, finance_PaymentApply, finance_Receipt, finance_Adjustment, finance_Transfer, finance_ExpenseCategory,
    inv_Check, inv_Limits,
    salesStats_Arrears, salesStats_Shortage, salesStats_Stock, salesStats_CurrentStock, salesStats_WsArrears, salesStats_Style,
    salesStats_OrderSummaryFinance, salesStats_OrderDetailFinance,
    salesStats_SalesSummaryFinance, salesStats_SalesDetailFinance,
    salesStats_CancelSummary, salesStats_ReturnSummaryFinance, salesStats_ReturnDetailFinance,
    salesFinance_Statement,
    financeStats_Receivable, financeStats_PayApply, financeStats_Payable, financeStats_GarmentPayable, financeStats_Reimburse, financeStats_Payment, financeStats_Receipt, financeStats_Adjustment, financeStats_Transfer, financeStats_Cutting, financeStats_FinanceOverview,
    materialStats_Supplier, materialStats_FabricList, materialStats_FabricStock, materialStats_FabricOrderReport, materialStats_FabricInSummary, materialStats_FabricOut, materialStats_FabricIn, materialStats_FabricInvSummary, materialStats_FabricUsage,
    materialFinance_FabricList, materialFinance_FabricStock, materialFinance_FabricOrderReport, materialFinance_FabricInSummary, materialFinance_FabricInvSummary, materialFinance_FabricUsage, materialFinance_AccList, materialFinance_AccStock, materialFinance_AccOrderReport, materialFinance_AccInSummary, materialFinance_AccInvSummary, materialFinance_AccUsage,
    business_Production, business_OrderTrend, business_Performance, business_Revenue,
    summary_PurchaseStock, summary_CuttingStock,
    supplier_FabricOrder, supplier_FabricArrival, supplier_FabricOrderSummary, supplier_FabricArrivalSummary, supplier_FabricArrears,
    employee_InfoReport,
  };

  // 渲染当前页面
  const renderPage = () => {
    if (activeId === 'dashboard') return <Dashboard />;
    if (activeId === 'datascreen') return <DataScreen />;

    for (const group of menuGroups) {
      const child = group.children.find(c => c.label === activeId);
      if (child) {
        const Comp = componentMap[child.component as string];
        if (Comp) return <Comp />;
      }
    }
    return <Dashboard />;
  };

  // 未登录显示登录页面
  if (!isAuthenticated) {
    return <LoginPage />;
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* 侧边栏 */}
      <aside className={cn(
        "bg-slate-900 text-white transition-all duration-300 flex flex-col overflow-hidden",
        sidebarOpen ? "w-64" : "w-16"
      )}>
        {/* Logo */}
        <div 
          className="h-14 flex items-center justify-center border-b border-slate-700 flex-shrink-0 cursor-pointer"
          onClick={() => { setActiveId('dashboard'); setActivePageLabel('首页概览'); }}
        >
          {sidebarOpen ? (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">ERP</span>
              </div>
              <span className="font-semibold text-lg whitespace-nowrap">乔麦智能ERP</span>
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
