import type { 
  Employee, ProductionLine, Order, Process, ProductionRecord,
  CuttingPackage, TodayStats, EmployeePerformance, Size, Color
} from '@/types';

// 尺码数据
export const sizes: Size[] = [
  { id: 's1', name: '48', code: '48' },
  { id: 's2', name: '50', code: '50' },
  { id: 's3', name: '52', code: '52' },
  { id: 's4', name: '54', code: '54' },
  { id: 's5', name: '56', code: '56' },
  { id: 's6', name: '58', code: '58' },
];

// 颜色数据 — 从 colorStore 统一管理
import { getColors } from './colorStore';
export { getColors as colors };
// 保留命名兼容：其他地方 import { colors } 仍可用（函数调用方式）
// 实际引用请改用 import { getColors } from '@/data/colorStore'

// 生产线数据
export const productionLines: ProductionLine[] = [
  { id: 'pl1', name: 'A生产线', code: 'A', manager: '张主管', employeeCount: 25, status: 'running' },
  { id: 'pl2', name: 'B生产线', code: 'B', manager: '李主管', employeeCount: 22, status: 'running' },
  { id: 'pl3', name: 'C生产线', code: 'C', manager: '王主管', employeeCount: 20, status: 'running' },
  { id: 'pl4', name: 'D生产线', code: 'D', manager: '赵主管', employeeCount: 18, status: 'maintenance' },
];

// 员工数据
export const employees: Employee[] = [
  { id: 'e1', name: '王小明', code: 'E001', phone: '13800138001', productionLineId: 'pl1', processes: ['p1', 'p2', 'p3'], status: 'active', joinDate: '2023-03-15', dailyTarget: 80 },
  { id: 'e2', name: '李小红', code: 'E002', phone: '13800138002', productionLineId: 'pl1', processes: ['p2', 'p4', 'p5'], status: 'active', joinDate: '2023-05-20', dailyTarget: 75 },
  { id: 'e3', name: '张大力', code: 'E003', phone: '13800138003', productionLineId: 'pl1', processes: ['p1', 'p3', 'p6'], status: 'active', joinDate: '2023-06-10', dailyTarget: 85 },
  { id: 'e4', name: '刘美丽', code: 'E004', phone: '13800138004', productionLineId: 'pl1', processes: ['p4', 'p5', 'p7'], status: 'active', joinDate: '2023-08-01', dailyTarget: 70 },
  { id: 'e5', name: '陈师傅', code: 'E005', phone: '13800138005', productionLineId: 'pl1', processes: ['p2', 'p6', 'p8'], status: 'active', joinDate: '2022-12-01', dailyTarget: 90 },
  { id: 'e6', name: '赵小芳', code: 'E006', phone: '13800138006', productionLineId: 'pl2', processes: ['p1', 'p4', 'p7'], status: 'active', joinDate: '2024-01-15', dailyTarget: 72 },
  { id: 'e7', name: '孙志强', code: 'E007', phone: '13800138007', productionLineId: 'pl2', processes: ['p3', 'p5', 'p8'], status: 'active', joinDate: '2023-09-20', dailyTarget: 88 },
  { id: 'e8', name: '周秀英', code: 'E008', phone: '13800138008', productionLineId: 'pl2', processes: ['p2', 'p6', 'p9'], status: 'active', joinDate: '2023-11-05', dailyTarget: 78 },
  { id: 'e9', name: '吴建国', code: 'E009', phone: '13800138009', productionLineId: 'pl2', processes: ['p1', 'p5', 'p7'], status: 'active', joinDate: '2022-08-18', dailyTarget: 92 },
  { id: 'e10', name: '郑小华', code: 'E010', phone: '13800138010', productionLineId: 'pl2', processes: ['p4', 'p8', 'p9'], status: 'active', joinDate: '2024-02-20', dailyTarget: 68 },
  { id: 'e11', name: '钱多多', code: 'E011', phone: '13800138011', productionLineId: 'pl3', processes: ['p2', 'p3', 'p6'], status: 'active', joinDate: '2023-07-12', dailyTarget: 82 },
  { id: 'e12', name: '冯小敏', code: 'E012', phone: '13800138012', productionLineId: 'pl3', processes: ['p1', 'p5', 'p8'], status: 'active', joinDate: '2023-10-08', dailyTarget: 76 },
];

// 订单数据
export const orders: Order[] = [
  {
    id: 'o1',
    orderNo: 'ORD2024001',
    customerName: '时尚服饰有限公司',
    styleName: '夏季休闲T恤',
    styleCode: 'ST-2024-001',
    totalQuantity: 5000,
    completedQuantity: 3200,
    deadline: '2024-12-25',
    status: 'producing',
    productionLineId: 'pl1',
    createTime: '2024-12-01',
    priority: 'high',
    sizes: ['s1', 's2', 's3', 's4'],
    colors: ['c1', 'c2', 'c3'],
    sizeColorQuantities: [
      { sizeId: 's1', sizeName: '48', colorId: 'c1', colorName: '黑色', quantity: 400 },
      { sizeId: 's1', sizeName: '48', colorId: 'c2', colorName: '白色', quantity: 350 },
      { sizeId: 's2', sizeName: '50', colorId: 'c1', colorName: '黑色', quantity: 500 },
      { sizeId: 's2', sizeName: '50', colorId: 'c2', colorName: '白色', quantity: 450 },
      { sizeId: 's2', sizeName: '50', colorId: 'c3', colorName: '红色', quantity: 300 },
      { sizeId: 's3', sizeName: '52', colorId: 'c1', colorName: '黑色', quantity: 600 },
      { sizeId: 's3', sizeName: '52', colorId: 'c2', colorName: '白色', quantity: 550 },
      { sizeId: 's4', sizeName: '54', colorId: 'c1', colorName: '黑色', quantity: 400 },
      { sizeId: 's4', sizeName: '54', colorId: 'c2', colorName: '白色', quantity: 350 },
      { sizeId: 's4', sizeName: '54', colorId: 'c3', colorName: '红色', quantity: 200 },
    ],
  },
  {
    id: 'o2',
    orderNo: 'ORD2024002',
    customerName: '优品服装厂',
    styleName: '商务衬衫',
    styleCode: 'ST-2024-002',
    totalQuantity: 3000,
    completedQuantity: 0,
    deadline: '2024-12-30',
    status: 'cutting',
    productionLineId: 'pl2',
    createTime: '2024-12-05',
    priority: 'normal',
    sizes: ['s2', 's3', 's4', 's5'],
    colors: ['c2', 'c4', 'c5'],
    sizeColorQuantities: [
      { sizeId: 's2', sizeName: '50', colorId: 'c2', colorName: '白色', quantity: 400 },
      { sizeId: 's2', sizeName: '50', colorId: 'c4', colorName: '蓝色', quantity: 350 },
      { sizeId: 's3', sizeName: '52', colorId: 'c2', colorName: '白色', quantity: 500 },
      { sizeId: 's3', sizeName: '52', colorId: 'c4', colorName: '蓝色', quantity: 450 },
      { sizeId: 's3', sizeName: '52', colorId: 'c5', colorName: '灰色', quantity: 300 },
      { sizeId: 's4', sizeName: '54', colorId: 'c2', colorName: '白色', quantity: 400 },
      { sizeId: 's4', sizeName: '54', colorId: 'c4', colorName: '蓝色', quantity: 350 },
      { sizeId: 's5', sizeName: '56', colorId: 'c2', colorName: '白色', quantity: 250 },
    ],
  },
  {
    id: 'o3',
    orderNo: 'ORD2024003',
    customerName: '潮流品牌店',
    styleName: '运动卫衣',
    styleCode: 'ST-2024-003',
    totalQuantity: 8000,
    completedQuantity: 6500,
    deadline: '2024-12-20',
    status: 'producing',
    productionLineId: 'pl1',
    createTime: '2024-11-28',
    priority: 'high',
    sizes: ['s1', 's2', 's3', 's4', 's5'],
    colors: ['c1', 'c3', 'c5'],
    sizeColorQuantities: [
      { sizeId: 's1', sizeName: '48', colorId: 'c1', colorName: '黑色', quantity: 600 },
      { sizeId: 's2', sizeName: '50', colorId: 'c1', colorName: '黑色', quantity: 800 },
      { sizeId: 's2', sizeName: '50', colorId: 'c3', colorName: '红色', quantity: 500 },
      { sizeId: 's3', sizeName: '52', colorId: 'c1', colorName: '黑色', quantity: 900 },
      { sizeId: 's3', sizeName: '52', colorId: 'c5', colorName: '灰色', quantity: 600 },
      { sizeId: 's4', sizeName: '54', colorId: 'c1', colorName: '黑色', quantity: 700 },
      { sizeId: 's4', sizeName: '54', colorId: 'c3', colorName: '红色', quantity: 400 },
      { sizeId: 's5', sizeName: '56', colorId: 'c1', colorName: '黑色', quantity: 500 },
    ],
  },
  {
    id: 'o4',
    orderNo: 'ORD2024004',
    customerName: '经典男装',
    styleName: '休闲夹克',
    styleCode: 'ST-2024-004',
    totalQuantity: 2000,
    completedQuantity: 2000,
    deadline: '2024-12-15',
    status: 'completed',
    productionLineId: 'pl3',
    createTime: '2024-11-20',
    priority: 'normal',
    sizes: ['s3', 's4', 's5'],
    colors: ['c1', 'c6'],
    sizeColorQuantities: [
      { sizeId: 's3', sizeName: '52', colorId: 'c1', colorName: '黑色', quantity: 500 },
      { sizeId: 's3', sizeName: '52', colorId: 'c6', colorName: '卡其', quantity: 400 },
      { sizeId: 's4', sizeName: '54', colorId: 'c1', colorName: '黑色', quantity: 600 },
      { sizeId: 's4', sizeName: '54', colorId: 'c6', colorName: '卡其', quantity: 300 },
      { sizeId: 's5', sizeName: '56', colorId: 'c1', colorName: '黑色', quantity: 200 },
    ],
  },
  {
    id: 'o5',
    orderNo: 'ORD2024005',
    customerName: '女装专卖店',
    styleName: '连衣裙',
    styleCode: 'ST-2024-005',
    totalQuantity: 4500,
    completedQuantity: 0,
    deadline: '2025-01-05',
    status: 'pending',
    productionLineId: 'pl2',
    createTime: '2024-12-08',
    priority: 'low',
    sizes: ['s1', 's2', 's3', 's4'],
    colors: ['c2', 'c3', 'c4'],
    sizeColorQuantities: [
      { sizeId: 's1', sizeName: '48', colorId: 'c2', colorName: '白色', quantity: 300 },
      { sizeId: 's1', sizeName: '48', colorId: 'c3', colorName: '红色', quantity: 400 },
      { sizeId: 's2', sizeName: '50', colorId: 'c2', colorName: '白色', quantity: 500 },
      { sizeId: 's2', sizeName: '50', colorId: 'c4', colorName: '蓝色', quantity: 500 },
      { sizeId: 's3', sizeName: '52', colorId: 'c2', colorName: '白色', quantity: 600 },
      { sizeId: 's3', sizeName: '52', colorId: 'c3', colorName: '红色', quantity: 400 },
      { sizeId: 's4', sizeName: '54', colorId: 'c2', colorName: '白色', quantity: 400 },
      { sizeId: 's4', sizeName: '54', colorId: 'c3', colorName: '红色', quantity: 300 },
    ],
  },
];

// 生成裁剪分包数据
export const generateCuttingPackages = (): CuttingPackage[] => {
  const packages: CuttingPackage[] = [];
  let packageIndex = 1;
  let bedIndex = 1;

  orders.forEach(order => {
    if (order.status === 'pending') return;
    
    // 每款衣服分配一个床号
    const bedNo = `B${String(bedIndex).padStart(2, '0')}`;
    bedIndex++;
    
    order.sizeColorQuantities.forEach(scq => {
      // 每包50-100件，根据数量分包
      const packageSize = 50;
      const numPackages = Math.ceil(scq.quantity / packageSize);
      
      for (let i = 0; i < numPackages; i++) {
        const remaining = scq.quantity - i * packageSize;
        const quantity = remaining > packageSize ? packageSize : remaining;
        const layerCount = Math.floor(Math.random() * 20) + 10;
        
        // 生成二维码数据（JSON格式，包含所有关键信息）
        const qrData = {
          pkg: `C${order.orderNo.slice(-6)}-${String(i + 1).padStart(3, '0')}`, // 包号
          style: order.styleCode, // 款号
          color: scq.colorName, // 颜色
          size: scq.sizeName, // 尺码
          qty: quantity, // 数量
          bed: bedNo, // 床号
          id: `cp${packageIndex}` // 包ID
        };
        
        packages.push({
          id: `cp${packageIndex}`,
          packageNo: `C${order.orderNo.slice(-6)}-${String(i + 1).padStart(3, '0')}`,
          orderId: order.id,
          orderNo: order.orderNo,
          styleCode: order.styleCode,
          styleName: order.styleName,
          sizeId: scq.sizeId,
          sizeName: scq.sizeName,
          colorId: scq.colorId,
          colorName: scq.colorName,
          quantity,
          layerCount,
          bedNo,
          qrCode: JSON.stringify(qrData),
          status: order.status === 'cutting' ? 'pending' : (Math.random() > 0.3 ? 'completed' : 'in_production'),
          currentProcessId: Math.random() > 0.3 ? 'p3' : undefined,
          currentProcessName: Math.random() > 0.3 ? '缝纫-上袖' : undefined,
          createTime: order.createTime,
          cutTime: order.status !== 'cutting' ? '2024-12-06' : undefined,
          printCount: Math.floor(Math.random() * 3) + 1,
        });
        packageIndex++;
      }
    });
  });

  return packages;
};

export const cuttingPackages: CuttingPackage[] = generateCuttingPackages();

// 工序数据（以订单1为例）
export const processes: Process[] = [
  { id: 'p1', name: '裁剪', code: 'CUT', orderId: 'o1', sequence: 1, unitPrice: 0.5, standardTime: 30, targetQuantity: 5000, completedQuantity: 5000, status: 'completed' },
  { id: 'p2', name: '缝纫-前片', code: 'SEW-01', orderId: 'o1', sequence: 2, unitPrice: 0.8, standardTime: 25, targetQuantity: 5000, completedQuantity: 4800, status: 'processing' },
  { id: 'p3', name: '缝纫-上袖', code: 'SEW-02', orderId: 'o1', sequence: 3, unitPrice: 1.2, standardTime: 35, targetQuantity: 5000, completedQuantity: 4200, status: 'processing' },
  { id: 'p4', name: '缝纫-锁边', code: 'SEW-03', orderId: 'o1', sequence: 4, unitPrice: 0.6, standardTime: 20, targetQuantity: 5000, completedQuantity: 3800, status: 'processing' },
  { id: 'p5', name: '整烫', code: 'IRON', orderId: 'o1', sequence: 5, unitPrice: 0.4, standardTime: 15, targetQuantity: 5000, completedQuantity: 3500, status: 'processing' },
  { id: 'p6', name: '质检', code: 'QC', orderId: 'o1', sequence: 6, unitPrice: 0.3, standardTime: 10, targetQuantity: 5000, completedQuantity: 3400, status: 'processing' },
  { id: 'p7', name: '包装', code: 'PACK', orderId: 'o1', sequence: 7, unitPrice: 0.2, standardTime: 8, targetQuantity: 5000, completedQuantity: 3200, status: 'processing' },
  { id: 'p8', name: '装箱', code: 'BOX', orderId: 'o1', sequence: 8, unitPrice: 0.15, standardTime: 5, targetQuantity: 5000, completedQuantity: 0, status: 'pending' },
  { id: 'p9', name: '贴标', code: 'LABEL', orderId: 'o1', sequence: 9, unitPrice: 0.1, standardTime: 3, targetQuantity: 5000, completedQuantity: 0, status: 'pending' },
];

// 生产记录数据
export const generateProductionRecords = (): ProductionRecord[] => {
  const records: ProductionRecord[] = [];
  const today = new Date().toISOString().split('T')[0];
  
  for (let i = 1; i <= 200; i++) {
    const employee = employees[Math.floor(Math.random() * employees.length)];
    const pkg = cuttingPackages[Math.floor(Math.random() * cuttingPackages.length)];
    const process = processes[Math.floor(Math.random() * processes.length)];
    const productionLine = productionLines.find(pl => pl.id === employee.productionLineId);
    
    if (!pkg || !process || pkg.status === 'pending') continue;
    
    const quantity = Math.floor(Math.random() * 20) + 5;
    const qualifiedQuantity = Math.floor(quantity * (0.9 + Math.random() * 0.1));
    const unqualifiedQuantity = quantity - qualifiedQuantity;
    
    records.push({
      id: `r${i}`,
      employeeId: employee.id,
      employeeName: employee.name,
      employeeCode: employee.code,
      packageId: pkg.id,
      packageNo: pkg.packageNo,
      orderId: pkg.orderId,
      orderNo: pkg.orderNo,
      processId: process.id,
      processName: process.name,
      styleCode: pkg.styleCode,
      styleName: pkg.styleName,
      sizeName: pkg.sizeName,
      colorName: pkg.colorName,
      quantity,
      qualifiedQuantity,
      unqualifiedQuantity,
      unitPrice: process.unitPrice,
      totalAmount: quantity * process.unitPrice,
      recordTime: `${today}T${String(Math.floor(Math.random() * 8) + 8).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}:00`,
      productionLineId: employee.productionLineId,
      productionLineName: productionLine?.name || '',
      remark: unqualifiedQuantity > 0 ? '有轻微瑕疵' : undefined,
    });
  }
  
  return records.sort((a, b) => new Date(b.recordTime).getTime() - new Date(a.recordTime).getTime());
};

export const productionRecords: ProductionRecord[] = generateProductionRecords();

// 今日统计数据
export const todayStats: TodayStats = {
  totalEmployees: employees.length,
  workingEmployees: Math.floor(employees.length * 0.85),
  totalOrders: orders.length,
  producingOrders: orders.filter(o => o.status === 'producing').length,
  todayOutput: productionRecords.filter(r => r.recordTime.startsWith(new Date().toISOString().split('T')[0])).reduce((sum, r) => sum + r.quantity, 0),
  todayTarget: 2500,
  completionRate: 86,
  avgEfficiency: 92,
  cuttingPackages: cuttingPackages.length,
  completedPackages: cuttingPackages.filter(p => p.status === 'completed').length,
};

// 员工绩效数据
export const employeePerformance: EmployeePerformance[] = employees.map((emp) => {
  const empRecords = productionRecords.filter(r => r.employeeId === emp.id);
  const todayOutput = empRecords.reduce((sum, r) => sum + r.quantity, 0);
  const todayAmount = empRecords.reduce((sum, r) => sum + r.totalAmount, 0);
  const efficiency = Math.floor((todayOutput / emp.dailyTarget) * 100);
  const productionLine = productionLines.find(pl => pl.id === emp.productionLineId);
  
  return {
    employeeId: emp.id,
    employeeName: emp.name,
    employeeCode: emp.code,
    productionLineName: productionLine?.name || '',
    todayOutput,
    todayAmount,
    efficiency,
    rank: 0, // 稍后计算
  };
}).sort((a, b) => b.todayOutput - a.todayOutput).map((emp, index) => ({ ...emp, rank: index + 1 }));

// 工序实时状态
export const processRealtime: { processId: string; processName: string; workingCount: number; todayOutput: number; avgEfficiency: number }[] = processes
  .filter(p => p.status !== 'pending')
  .map(p => {
    const processRecords = productionRecords.filter(r => r.processId === p.id);
    const todayOutput = processRecords.reduce((sum, r) => sum + r.quantity, 0);
    const workingEmployees = new Set(processRecords.map(r => r.employeeId)).size;
    
    return {
      processId: p.id,
      processName: p.name,
      workingCount: workingEmployees,
      todayOutput,
      avgEfficiency: Math.floor((todayOutput / p.targetQuantity) * 100),
    };
  });
