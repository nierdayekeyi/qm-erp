import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowUpRight, ArrowDownRight, TrendingUp, TrendingDown,
  Receipt, CreditCard, Package, Shirt, Factory, Users, DollarSign, PieChart
} from 'lucide-react';
import { db } from '@/lib/db';
import { format } from 'date-fns';

type BizModule = 'sales' | 'fabric' | 'accessory' | 'production' | 'employee' | 'cutting';

interface ModuleSummary {
  name: string;
  icon: React.ReactNode;
  color: string;
  income: number;
  expense: number;
  receivable: number;
  payable: number;
  count: number;
  trend: 'up' | 'down' | 'stable';
}

// 业务板块配置
const MODULE_CONFIG: Record<BizModule, {
  label: string;
  color: string;
  icon: string;
  incomeStores: string[];
  expenseStores: string[];
  receivableStores: string[];
  payableStores: string[];
}> = {
  sales: {
    label: '销售板块',
    color: 'bg-blue-500',
    icon: '🛒',
    incomeStores: ['salesrecord'],           // 服装销售 → 收入
    expenseStores: ['salesreturn'],           // 销售退货 → 支出
    receivableStores: ['salesrecord'],        // 应收
    payableStores: ['salesreturn'],           // 应付（退货退款）
  },
  fabric: {
    label: '面料板块',
    color: 'bg-amber-500',
    icon: '🧵',
    incomeStores: [],                         // 面料一般不产生收入
    expenseStores: ['fabricorder', 'fabricin'], // 面料订货/进货 → 支出
    receivableStores: [],
    payableStores: ['fabricorder', 'fabricin'],
  },
  accessory: {
    label: '辅料板块',
    color: 'bg-purple-500',
    icon: '🔘',
    incomeStores: [],
    expenseStores: ['accessoryorder', 'accessoryin'],
    receivableStores: [],
    payableStores: ['accessoryorder', 'accessoryin'],
  },
  production: {
    label: '生产板块',
    color: 'bg-green-500',
    icon: '🏭',
    incomeStores: ['finishedproduct'],         // 成品入库 → 资产增加
    expenseStores: ['cuttingrecord', 'sweaterplan', 'workshoporder'], // 生产消耗
    receivableStores: [],
    payableStores: ['cuttingrecord', 'sweaterplan', 'workshoporder'],
  },
  employee: {
    label: '员工板块',
    color: 'bg-teal-500',
    icon: '👷',
    incomeStores: [],
    expenseStores: ['employeepayment', 'piecework', 'employeeadvance', 'employeereimburse'],
    receivableStores: [],
    payableStores: ['employeepayment', 'piecework', 'employeeadvance', 'employeereimburse'],
  },
  cutting: {
    label: '裁剪板块',
    color: 'bg-orange-500',
    icon: '✂️',
    incomeStores: [],
    expenseStores: ['cuttingrecord', 'cuttingallocate'],
    receivableStores: [],
    payableStores: ['cuttingrecord', 'cuttingallocate'],
  },
};

export default function FinanceOverview() {
  const [activeModule, setActiveModule] = useState<BizModule>('sales');
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<ModuleSummary[]>([]);
  const [detailData, setDetailData] = useState<any[]>([]);
  const [dateRange, setDateRange] = useState<'week' | 'month' | 'quarter' | 'year'>('month');

  // 加载汇总数据
  useEffect(() => {
    loadSummary();
  }, []);

  // 加载板块详情
  useEffect(() => {
    loadModuleDetail(activeModule);
  }, [activeModule, dateRange]);

  async function loadSummary() {
    setLoading(true);
    try {
      const summaries: ModuleSummary[] = [];
      
      for (const [key, config] of Object.entries(MODULE_CONFIG)) {
        const module = key as BizModule;
        
        // 计算收入
        let income = 0;
        for (const store of config.incomeStores) {
          const records = await db[store]?.toArray() || [];
          income += records.reduce((sum: number, r: any) => sum + (r.amount || r.totalAmount || 0), 0);
        }
        
        // 计算支出
        let expense = 0;
        for (const store of config.expenseStores) {
          const records = await db[store]?.toArray() || [];
          expense += records.reduce((sum: number, r: any) => sum + (r.amount || r.totalAmount || 0), 0);
        }
        
        // 计算应收
        let receivable = 0;
        for (const store of config.receivableStores) {
          const records = await db[store]?.toArray() || [];
          receivable += records
            .filter((r: any) => r.paymentStatus !== 'paid')
            .reduce((sum: number, r: any) => sum + (r.unpaidAmount || r.amount || r.totalAmount || 0), 0);
        }
        
        // 计算应付
        let payable = 0;
        for (const store of config.payableStores) {
          const records = await db[store]?.toArray() || [];
          payable += records
            .filter((r: any) => r.paymentStatus !== 'paid')
            .reduce((sum: number, r: any) => sum + (r.unpaidAmount || r.amount || 0), 0);
        }
        
        // 总单据数
        let count = 0;
        for (const store of [...config.incomeStores, ...config.expenseStores]) {
          const records = await db[store]?.toArray() || [];
          count += records.length;
        }
        
        summaries.push({
          name: config.label,
          icon: config.icon,
          color: config.color,
          income,
          expense,
          receivable,
          payable,
          count,
          trend: income > expense ? 'up' : income < expense ? 'down' : 'stable',
        });
      }
      
      setSummary(summaries);
    } catch (error) {
      console.error('加载汇总失败:', error);
    }
    setLoading(false);
  }

  async function loadModuleDetail(module: BizModule) {
    setLoading(true);
    try {
      const config = MODULE_CONFIG[module];
      const records: any[] = [];
      
      // 收集所有相关记录
      for (const store of [...config.incomeStores, ...config.expenseStores]) {
        const data = await db[store]?.toArray() || [];
        records.push(...data.map((r: any) => ({
          ...r,
          _store: store,
          _type: config.incomeStores.includes(store) ? 'income' : 'expense',
        })));
      }
      
      // 按日期排序
      records.sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime());
      
      setDetailData(records.slice(0, 50)); // 最新50条
    } catch (error) {
      console.error('加载详情失败:', error);
    }
    setLoading(false);
  }

  // 格式化金额
  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat('zh-CN', {
      style: 'currency',
      currency: 'CNY',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // 获当前板块配置
  const currentConfig = MODULE_CONFIG[activeModule];

  return (
    <div className="p-6 space-y-6">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <PieChart className="h-6 w-6" />
            财务总览
          </h1>
          <p className="text-muted-foreground">分板块独立核算 · 实时统计</p>
        </div>
        <div className="flex gap-2">
          <Badge variant={dateRange === 'week' ? 'default' : 'outline'} 
                 className="cursor-pointer" onClick={() => setDateRange('week')}>本周</Badge>
          <Badge variant={dateRange === 'month' ? 'default' : 'outline'} 
                 className="cursor-pointer" onClick={() => setDateRange('month')}>本月</Badge>
          <Badge variant={dateRange === 'quarter' ? 'default' : 'outline'} 
                 className="cursor-pointer" onClick={() => setDateRange('quarter')}>本季</Badge>
          <Badge variant={dateRange === 'year' ? 'default' : 'outline'} 
                 className="cursor-pointer" onClick={() => setDateRange('year')}>本年</Badge>
        </div>
      </div>

      {/* 板块汇总卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {summary.map((item) => (
          <Card 
            key={item.name}
            className={`cursor-pointer transition-all hover:shadow-lg ${
              activeModule === item.name.replace('板块', '') as BizModule 
                ? 'ring-2 ring-primary' 
                : ''
            }`}
            onClick={() => setActiveModule(item.name.replace('板块', '') as BizModule)}
          >
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">
                {item.icon} {item.name}
              </CardTitle>
              <Badge variant={item.trend === 'up' ? 'default' : item.trend === 'down' ? 'destructive' : 'secondary'}>
                {item.count}单
              </Badge>
            </CardHeader>
            <CardContent>
              <div className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">收入</span>
                  <span className="text-green-600 font-medium">{formatMoney(item.income)}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">支出</span>
                  <span className="text-red-600 font-medium">{formatMoney(item.expense)}</span>
                </div>
                <div className="border-t pt-1 mt-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">应收</span>
                    <span className="text-blue-600">{formatMoney(item.receivable)}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">应付</span>
                    <span className="text-orange-600">{formatMoney(item.payable)}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 板块详细视图 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span className="text-2xl">{currentConfig.icon}</span>
            {currentConfig.label} - 收支明细
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* 汇总指标 */}
          <div className="grid grid-cols-4 gap-4 mb-6">
            <div className="bg-green-50 rounded-lg p-4 border border-green-200">
              <div className="flex items-center gap-2 text-green-700">
                <ArrowUpRight className="h-4 w-4" />
                <span className="text-sm">收入总额</span>
              </div>
              <p className="text-2xl font-bold text-green-700 mt-1">
                {formatMoney(summary.find(s => s.name === currentConfig.label)?.income || 0)}
              </p>
            </div>
            <div className="bg-red-50 rounded-lg p-4 border border-red-200">
              <div className="flex items-center gap-2 text-red-700">
                <ArrowDownRight className="h-4 w-4" />
                <span className="text-sm">支出总额</span>
              </div>
              <p className="text-2xl font-bold text-red-700 mt-1">
                {formatMoney(summary.find(s => s.name === currentConfig.label)?.expense || 0)}
              </p>
            </div>
            <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
              <div className="flex items-center gap-2 text-blue-700">
                <CreditCard className="h-4 w-4" />
                <span className="text-sm">应收余额</span>
              </div>
              <p className="text-2xl font-bold text-blue-700 mt-1">
                {formatMoney(summary.find(s => s.name === currentConfig.label)?.receivable || 0)}
              </p>
            </div>
            <div className="bg-orange-50 rounded-lg p-4 border border-orange-200">
              <div className="flex items-center gap-2 text-orange-700">
                <Receipt className="h-4 w-4" />
                <span className="text-sm">应付余额</span>
              </div>
              <p className="text-2xl font-bold text-orange-700 mt-1">
                {formatMoney(summary.find(s => s.name === currentConfig.label)?.payable || 0)}
              </p>
            </div>
          </div>

          {/* 板块净盈亏 */}
          <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {summary.find(s => s.name === currentConfig.label)?.trend === 'up' ? (
                  <TrendingUp className="h-8 w-8 text-green-600" />
                ) : summary.find(s => s.name === currentConfig.label)?.trend === 'down' ? (
                  <TrendingDown className="h-8 w-8 text-red-600" />
                ) : (
                  <DollarSign className="h-8 w-8 text-gray-600" />
                )}
                <div>
                  <p className="text-sm text-muted-foreground">板块净盈亏</p>
                  <p className={`text-3xl font-bold ${
                    (summary.find(s => s.name === currentConfig.label)?.income || 0) >= 
                    (summary.find(s => s.name === currentConfig.label)?.expense || 0)
                      ? 'text-green-600'
                      : 'text-red-600'
                  }`}>
                    {formatMoney(
                      (summary.find(s => s.name === currentConfig.label)?.income || 0) -
                      (summary.find(s => s.name === currentConfig.label)?.expense || 0)
                    )}
                  </p>
                </div>
              </div>
              <div className="text-right text-sm text-muted-foreground">
                <p>毛利率：{
                  summary.find(s => s.name === currentConfig.label)?.income
                    ? (((summary.find(s => s.name === currentConfig.label)?.income || 0) - 
                        (summary.find(s => s.name === currentConfig.label)?.expense || 0)) / 
                       (summary.find(s => s.name === currentConfig.label)?.income || 1) * 100).toFixed(1)
                    : '0'
                }%</p>
              </div>
            </div>
          </div>

          {/* 收支明细列表 */}
          <div className="border rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">日期</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">单据编号</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">单据类型</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">客户/供应商</th>
                  <th className="px-4 py-3 text-right text-sm font-medium">收入</th>
                  <th className="px-4 py-3 text-right text-sm font-medium">支出</th>
                  <th className="px-4 py-3 text-right text-sm font-medium">结余</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                      加载中...
                    </td>
                  </tr>
                ) : detailData.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                      暂无数据
                    </td>
                  </tr>
                ) : (
                  detailData.map((record, idx) => (
                    <tr key={record.id || idx} className="hover:bg-muted/30">
                      <td className="px-4 py-3 text-sm">
                        {record.date ? format(new Date(record.date), 'yyyy-MM-dd') : '-'}
                      </td>
                      <td className="px-4 py-3 text-sm font-mono">
                        {record.billNo || record.orderNo || record.id?.slice(0, 8) || '-'}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <Badge variant={record._type === 'income' ? 'default' : 'secondary'}>
                          {record._type === 'income' ? '收入' : '支出'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {record.customer || record.supplier || record.client || record.employee || '-'}
                      </td>
                      <td className="px-4 py-3 text-sm text-right text-green-600">
                        {record._type === 'income' ? formatMoney(record.amount || record.totalAmount || 0) : '-'}
                      </td>
                      <td className="px-4 py-3 text-sm text-right text-red-600">
                        {record._type === 'expense' ? formatMoney(record.amount || record.totalAmount || 0) : '-'}
                      </td>
                      <td className="px-4 py-3 text-sm text-right font-medium">
                        {record._type === 'income' ? '+' : '-'}
                        {formatMoney(record.amount || record.totalAmount || 0)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
