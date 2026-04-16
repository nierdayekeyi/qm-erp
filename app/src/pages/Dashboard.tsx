import { 
  Users, 
  Package, 
  ClipboardList, 
  TrendingUp
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { todayStats, orders, employeePerformance, productionRecords } from '@/data/mockData';

const orderStatusData = [
  { name: '待生产', value: orders.filter(o => o.status === 'pending').length, color: '#94a3b8' },
  { name: '裁剪中', value: orders.filter(o => o.status === 'cutting').length, color: '#f59e0b' },
  { name: '生产中', value: orders.filter(o => o.status === 'producing').length, color: '#3b82f6' },
  { name: '已完成', value: orders.filter(o => o.status === 'completed').length, color: '#10b981' },
  { name: '延期', value: orders.filter(o => o.status === 'delayed').length, color: '#ef4444' },
];

const weeklyOutput = [
  { day: '周一', output: 2100, target: 2300 },
  { day: '周二', output: 2350, target: 2300 },
  { day: '周三', output: 2200, target: 2300 },
  { day: '周四', output: 2480, target: 2300 },
  { day: '周五', output: 2600, target: 2300 },
  { day: '周六', output: 1800, target: 2000 },
  { day: '周日', output: 1200, target: 1500 },
];

const topEmployees = employeePerformance.slice(0, 5);

const recentRecords = productionRecords.slice(0, 8);

export default function Dashboard() {
  return (
    <div className="space-y-6">
      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">今日产量</p>
                <p className="text-3xl font-bold text-gray-900">{todayStats.todayOutput.toLocaleString()}</p>
                <p className="text-xs text-green-600 mt-1">达成率 {todayStats.completionRate}%</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Package className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">在岗员工</p>
                <p className="text-3xl font-bold text-gray-900">{todayStats.workingEmployees}</p>
                <p className="text-xs text-gray-500 mt-1">/ {todayStats.totalEmployees} 人</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">生产中订单</p>
                <p className="text-3xl font-bold text-gray-900">{todayStats.producingOrders}</p>
                <p className="text-xs text-gray-500 mt-1">/ {todayStats.totalOrders} 个订单</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <ClipboardList className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">平均效率</p>
                <p className="text-3xl font-bold text-gray-900">{todayStats.avgEfficiency}%</p>
                <p className="text-xs text-green-600 mt-1">+5% 较昨日</p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 图表区域 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 周产量趋势 */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">周产量趋势</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={weeklyOutput}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="day" stroke="#6b7280" fontSize={12} />
                <YAxis stroke="#6b7280" fontSize={12} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#fff', 
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px'
                  }} 
                />
                <Bar dataKey="output" name="实际产量" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="target" name="目标产量" fill="#e5e7eb" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* 订单状态分布 */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">订单状态分布</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={orderStatusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {orderStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-2 gap-2 mt-4">
              {orderStatusData.map((item) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-xs text-gray-600">{item.name}: {item.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 底部区域 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 员工效率排行 */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">今日员工效率排行 TOP5</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topEmployees.map((emp, index) => (
                <div key={emp.employeeId} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                  <div className={`
                    w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold
                    ${index === 0 ? 'bg-yellow-100 text-yellow-700' : 
                      index === 1 ? 'bg-gray-200 text-gray-700' : 
                      index === 2 ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-600'}
                  `}>
                    {emp.rank}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{emp.employeeName}</p>
                    <p className="text-xs text-gray-500">{emp.productionLineName}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">{emp.todayOutput} 件</p>
                    <p className="text-xs text-green-600">效率 {emp.efficiency}%</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 最新生产记录 */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">最新生产记录</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentRecords.map((record) => (
                <div key={record.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-blue-600 font-medium text-sm">
                      {record.employeeName.charAt(0)}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate">
                      {record.employeeName} - {record.processName}
                    </p>
                    <p className="text-xs text-gray-500 truncate">
                      {record.styleCode} | {record.sizeName} | {record.colorName}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="font-semibold text-gray-900">+{record.quantity}</p>
                    <p className="text-xs text-gray-400">
                      {record.recordTime.split('T')[1].slice(0, 5)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
