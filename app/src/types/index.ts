// 服装生产ERP系统类型定义

// 尺码
export interface Size {
  id: string;
  name: string; // S, M, L, XL, XXL
  code: string;
}

// 颜色
export interface Color {
  id: string;
  name: string; // 红色, 蓝色
  code: string;
}

// 员工
export interface Employee {
  id: string;
  name: string;
  code: string; // 员工编号
  avatar?: string;
  phone: string;
  productionLineId: string;
  processes: string[]; // 可操作的工序ID列表
  status: 'active' | 'inactive';
  joinDate: string;
  dailyTarget: number; // 日目标件数
}

// 生产线
export interface ProductionLine {
  id: string;
  name: string;
  code: string;
  manager: string;
  employeeCount: number;
  status: 'running' | 'stopped' | 'maintenance';
}

// 订单
export interface Order {
  id: string;
  orderNo: string;
  customerName: string;
  styleName: string;
  styleCode: string;
  styleImage?: string;
  totalQuantity: number;
  completedQuantity: number;
  deadline: string;
  status: 'pending' | 'cutting' | 'producing' | 'completed' | 'delayed';
  productionLineId: string;
  createTime: string;
  priority: 'high' | 'normal' | 'low';
  sizes: string[]; // 尺码列表
  colors: string[]; // 颜色列表
  sizeColorQuantities: SizeColorQuantity[]; // 各尺码颜色数量
}

// 尺码颜色数量
export interface SizeColorQuantity {
  sizeId: string;
  sizeName: string;
  colorId: string;
  colorName: string;
  quantity: number;
}

// 裁剪分包
export interface CuttingPackage {
  id: string;
  packageNo: string; // 包号：如 C2024001-001
  orderId: string;
  orderNo: string;
  styleCode: string; // 款号
  styleName: string;
  sizeId: string;
  sizeName: string; // 尺码
  colorId: string;
  colorName: string; // 颜色
  quantity: number; // 每包件数（数量）
  layerCount: number; // 层数（床号）
  bedNo: string; // 床号（如：B01）
  qrCode: string; // 二维码数据（JSON格式）
  qrCodeImage?: string; // 二维码图片URL
  status: 'pending' | 'cutted' | 'in_production' | 'completed';
  currentProcessId?: string;
  currentProcessName?: string;
  createTime: string;
  cutTime?: string;
  printCount: number; // 打印次数
}

// 工序
export interface Process {
  id: string;
  name: string;
  code: string;
  orderId: string;
  sequence: number; // 工序顺序
  unitPrice: number; // 计件单价
  standardTime: number; // 标准工时（分钟）
  targetQuantity: number;
  completedQuantity: number;
  status: 'pending' | 'processing' | 'completed';
}

// 生产记录
export interface ProductionRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  employeeCode: string;
  packageId: string;
  packageNo: string;
  orderId: string;
  orderNo: string;
  processId: string;
  processName: string;
  styleCode: string;
  styleName: string;
  sizeName: string;
  colorName: string;
  quantity: number;
  qualifiedQuantity: number;
  unqualifiedQuantity: number;
  unitPrice: number;
  totalAmount: number;
  recordTime: string;
  productionLineId: string;
  productionLineName: string;
  remark?: string;
  images?: string[];
}

// 今日实时数据
export interface TodayStats {
  totalEmployees: number;
  workingEmployees: number;
  totalOrders: number;
  producingOrders: number;
  todayOutput: number;
  todayTarget: number;
  completionRate: number;
  avgEfficiency: number;
  cuttingPackages: number;
  completedPackages: number;
}

// 工序实时状态
export interface ProcessRealtime {
  processId: string;
  processName: string;
  workingCount: number;
  todayOutput: number;
  avgEfficiency: number;
}

// 员工绩效
export interface EmployeePerformance {
  employeeId: string;
  employeeName: string;
  employeeCode: string;
  avatar?: string;
  productionLineName: string;
  todayOutput: number;
  todayAmount: number;
  efficiency: number;
  rank: number;
}

// 扫码汇报表单
export interface ScanReportForm {
  employeeId: string;
  packageId: string;
  processId: string;
  quantity: number;
  qualifiedQuantity: number;
  unqualifiedQuantity: number;
  remark: string;
  images: string[];
}

// 扫码结果
export interface ScanResult {
  packageId: string;
  packageNo: string;
  orderNo: string;
  styleCode: string;
  styleName: string;
  sizeName: string;
  colorName: string;
  quantity: number;
  currentProcessId?: string;
  currentProcessName?: string;
  availableProcesses: Process[];
}
