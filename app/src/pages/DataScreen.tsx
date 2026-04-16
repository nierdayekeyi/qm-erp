import { useEffect, useState } from 'react';
import { 
  TrendingUp, 
  Users, 
  Package, 
  Clock,
  AlertCircle,
  Zap,
  Target,
  Award
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area,
  Line,
  Cell
} from 'recharts';
import { todayStats, employeePerformance, orders, productionLines } from '@/data/mockData';

// 数字动画组件
const AnimatedNumber = ({ value, duration = 2000 }: { value: number; duration?: number }) => {
  const [displayValue, setDisplayValue] = useState(0);
  
  useEffect(() => {
    let startTime: number;
    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / duration, 1);
      setDisplayValue(Math.floor(progress * value));
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    requestAnimationFrame(animate);
  }, [value, duration]);
  
  return <span>{displayValue.toLocaleString()}</span>;
};

// 实时时间组件
const RealTimeClock = () => {
  const [time, setTime] = useState(new Date());
  
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  
  return (
    <div className="text-right">
      <div className="text-3xl font-bold text-cyan-400">
        {time.toLocaleTimeString('zh-CN', { hour12: false })}
      </div>
      <div className="text-sm text-gray-400">
        {time.toLocaleDateString('zh-CN', { 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric',
          weekday: 'long'
        })}
      </div>
    </div>
  );
};

// 模拟实时数据
const hourlyData = [
  { hour: '08:00', output: 120, target: 150 },
  { hour: '09:00', output: 280, target: 300 },
  { hour: '10:00', output: 450, target: 450 },
  { hour: '11:00', output: 620, target: 600 },
  { hour: '12:00', output: 750, target: 750 },
  { hour: '13:00', output: 780, target: 900 },
  { hour: '14:00', output: 950, target: 1050 },
  { hour: '15:00', output: 1150, target: 1200 },
  { hour: '16:00', output: 1320, target: 1350 },
  { hour: '17:00', output: 1480, target: 1500 },
];

const lineEfficiency = productionLines.map(line => ({
  name: line.name,
  efficiency: Math.floor(Math.random() * 30) + 70,
  output: Math.floor(Math.random() * 500) + 300,
}));

const orderProgress = orders
  .filter(o => o.status === 'producing')
  .map(o => ({
    name: o.orderNo.slice(-6),
    progress: Math.round((o.completedQuantity / o.totalQuantity) * 100),
    total: o.totalQuantity,
    completed: o.completedQuantity,
  }));

export default function DataScreen() {
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6 overflow-hidden">
      {/* 顶部标题栏 */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
            <Zap className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent">
              服装生产智能看板
            </h1>
            <p className="text-gray-400 text-sm">Real-time Production Dashboard</p>
          </div>
        </div>
        <RealTimeClock />
      </div>

      {/* 核心指标卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-6">
        <div className="bg-gradient-to-br from-blue-900/50 to-blue-800/30 border border-blue-700/50 rounded-xl p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
              <Package className="w-5 h-5 text-blue-400" />
            </div>
            <span className="text-gray-400 text-sm">今日产量</span>
          </div>
          <p className="text-3xl font-bold text-white">
            <AnimatedNumber value={todayStats.todayOutput} />
          </p>
          <p className="text-xs text-green-400 mt-1">↑ 12% 较昨日</p>
        </div>

        <div className="bg-gradient-to-br from-green-900/50 to-green-800/30 border border-green-700/50 rounded-xl p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
              <Target className="w-5 h-5 text-green-400" />
            </div>
            <span className="text-gray-400 text-sm">达成率</span>
          </div>
          <p className="text-3xl font-bold text-white">{todayStats.completionRate}%</p>
          <p className="text-xs text-green-400 mt-1">目标 {todayStats.todayTarget}</p>
        </div>

        <div className="bg-gradient-to-br from-purple-900/50 to-purple-800/30 border border-purple-700/50 rounded-xl p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 text-purple-400" />
            </div>
            <span className="text-gray-400 text-sm">在岗员工</span>
          </div>
          <p className="text-3xl font-bold text-white">{todayStats.workingEmployees}</p>
          <p className="text-xs text-gray-400 mt-1">/ {todayStats.totalEmployees} 人</p>
        </div>

        <div className="bg-gradient-to-br from-orange-900/50 to-orange-800/30 border border-orange-700/50 rounded-xl p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-orange-500/20 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-orange-400" />
            </div>
            <span className="text-gray-400 text-sm">平均效率</span>
          </div>
          <p className="text-3xl font-bold text-white">{todayStats.avgEfficiency}%</p>
          <p className="text-xs text-green-400 mt-1">↑ 5% 较昨日</p>
        </div>

        <div className="bg-gradient-to-br from-cyan-900/50 to-cyan-800/30 border border-cyan-700/50 rounded-xl p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-cyan-500/20 rounded-lg flex items-center justify-center">
              <Package className="w-5 h-5 text-cyan-400" />
            </div>
            <span className="text-gray-400 text-sm">分包总数</span>
          </div>
          <p className="text-3xl font-bold text-white">{todayStats.cuttingPackages}</p>
          <p className="text-xs text-gray-400 mt-1">已完成 {todayStats.completedPackages}</p>
        </div>

        <div className="bg-gradient-to-br from-red-900/50 to-red-800/30 border border-red-700/50 rounded-xl p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-red-500/20 rounded-lg flex items-center justify-center">
              <AlertCircle className="w-5 h-5 text-red-400" />
            </div>
            <span className="text-gray-400 text-sm">延期订单</span>
          </div>
          <p className="text-3xl font-bold text-white">
            {orders.filter(o => o.status === 'delayed').length}
          </p>
          <p className="text-xs text-red-400 mt-1">需关注</p>
        </div>
      </div>

      {/* 主内容区 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 左侧：实时产量趋势 */}
        <div className="lg:col-span-2 space-y-6">
          {/* 小时产量趋势 */}
          <div className="bg-slate-900/50 border border-slate-700/50 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-cyan-400" />
                实时产量趋势
              </h3>
              <div className="flex items-center gap-4 text-sm">
                <span className="flex items-center gap-2">
                  <span className="w-3 h-3 bg-cyan-500 rounded-full"></span>
                  实际产量
                </span>
                <span className="flex items-center gap-2">
                  <span className="w-3 h-3 bg-gray-600 rounded-full"></span>
                  目标产量
                </span>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={hourlyData}>
                <defs>
                  <linearGradient id="colorOutput" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="hour" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#0f172a', 
                    border: '1px solid #334155',
                    borderRadius: '8px'
                  }}
                  labelStyle={{ color: '#94a3b8' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="output" 
                  stroke="#06b6d4" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorOutput)" 
                />
                <Line 
                  type="monotone" 
                  dataKey="target" 
                  stroke="#475569" 
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* 生产线效率 */}
          <div className="bg-slate-900/50 border border-slate-700/50 rounded-xl p-5">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Zap className="w-5 h-5 text-yellow-400" />
              生产线效率对比
            </h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={lineEfficiency} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
                <XAxis type="number" stroke="#64748b" fontSize={12} domain={[0, 100]} />
                <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={12} width={80} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#0f172a', 
                    border: '1px solid #334155',
                    borderRadius: '8px'
                  }}
                  formatter={(value: number) => [`${value}%`, '效率']}
                />
                <Bar dataKey="efficiency" fill="#3b82f6" radius={[0, 4, 4, 0]}>
                  {lineEfficiency.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={entry.efficiency >= 90 ? '#10b981' : entry.efficiency >= 75 ? '#3b82f6' : '#f59e0b'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 右侧：排行榜和订单进度 */}
        <div className="space-y-6">
          {/* 员工效率排行 */}
          <div className="bg-slate-900/50 border border-slate-700/50 rounded-xl p-5">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Award className="w-5 h-5 text-yellow-400" />
              今日效率排行 TOP10
            </h3>
            <div className="space-y-3">
              {employeePerformance.slice(0, 10).map((emp, index) => (
                <div key={emp.employeeId} className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-800/50 transition-colors">
                  <div className={`
                    w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold
                    ${index === 0 ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/50' : 
                      index === 1 ? 'bg-gray-400/20 text-gray-300 border border-gray-400/50' : 
                      index === 2 ? 'bg-orange-500/20 text-orange-400 border border-orange-500/50' : 
                      'bg-slate-700 text-slate-400'}
                  `}>
                    {emp.rank}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{emp.employeeName}</p>
                    <p className="text-xs text-gray-500">{emp.productionLineName}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-sm">{emp.todayOutput}</p>
                    <p className="text-xs text-green-400">{emp.efficiency}%</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 订单进度 */}
          <div className="bg-slate-900/50 border border-slate-700/50 rounded-xl p-5">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-400" />
              订单生产进度
            </h3>
            <div className="space-y-4">
              {orderProgress.map((order) => (
                <div key={order.name}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-300">{order.name}</span>
                    <span className="text-cyan-400">{order.progress}%</span>
                  </div>
                  <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full transition-all duration-1000"
                      style={{ width: `${order.progress}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {order.completed.toLocaleString()} / {order.total.toLocaleString()} 件
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 底部滚动信息 */}
      <div className="mt-6 bg-slate-900/50 border border-slate-700/50 rounded-xl p-4">
        <div className="flex items-center gap-8 overflow-hidden">
          <div className="flex items-center gap-2 text-green-400 flex-shrink-0">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
            <span className="text-sm">系统运行正常</span>
          </div>
          <div className="h-4 w-px bg-slate-700 flex-shrink-0"></div>
          <div className="flex items-center gap-4 text-sm text-gray-400 flex-shrink-0">
            <span>最新汇报: 王小明 - 缝纫-上袖 +15件 (14:32)</span>
            <span>|</span>
            <span>李小红 - 整烫 +12件 (14:30)</span>
            <span>|</span>
            <span>张大力 - 质检 +20件 (14:28)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
