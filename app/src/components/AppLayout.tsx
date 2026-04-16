import React, { useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore, hasPermission } from '@/store/auth';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  LayoutDashboard,
  LogOut,
  Users,
  ChevronDown,
  User as UserIcon
} from 'lucide-react';

// 菜单配置
const MENU_GROUPS = [
  {
    title: '基础信息',
    items: [
      { path: '/customer', label: '客户管理', module: 'customer_*' },
      { path: '/supplier', label: '供应商管理', module: 'supplier_*' },
      { path: '/employee', label: '员工管理', module: 'employee_*' },
      { path: '/product', label: '产品管理', module: 'product_*' },
      { path: '/system', label: '系统设置', module: 'system_*' },
    ]
  },
  {
    title: '销售管理',
    items: [
      { path: '/salesOrder', label: '销售订单', module: 'sales_*' },
      { path: '/salesGarment', label: '服装销售', module: 'sales_*' },
      { path: '/salesReturn', label: '退货管理', module: 'sales_*' },
      { path: '/shipBook', label: '发货账本', module: 'sales_*' },
    ]
  },
  {
    title: '仓库管理',
    items: [
      { path: '/warehouseFinished', label: '成品入库', module: 'warehouse_*' },
      { path: '/warehouseReject', label: '成品报废', module: 'warehouse_*' },
      { path: '/warehouseStock', label: '库存查询', module: 'warehouse_*' },
      { path: '/warehouseOut', label: '面料/辅料出库', module: 'warehouse_*' },
    ]
  },
  {
    title: '生产管理',
    items: [
      { path: '/workshop/Process', label: '工序管理', module: 'workshop_*' },
      { path: '/workshop/CuttingPackages', label: '裁剪管理', module: 'workshop_*' },
      { path: '/workshop/ProductionRecords', label: '生产记录', module: 'workshop_*' },
      { path: '/workshop/DataScreen', label: '数据看板', module: 'workshop_*' },
      { path: '/sweater/HjTask', label: '横机加工', module: 'sweater_*' },
      { path: '/sweater/TkOut', label: '套口加工', module: 'sweater_*' },
      { path: '/sweater/SrOut', label: '缩绒加工', module: 'sweater_*' },
      { path: '/sweater/Finishing', label: '整烫加工', module: 'sweater_*' },
    ]
  },
  {
    title: '面料/辅料',
    items: [
      { path: '/materialFabric', label: '面料订货', module: 'material_*' },
      { path: '/materialFabricIn', label: '面料进货', module: 'material_*' },
      { path: '/materialFabricStock', label: '面料库存', module: 'material_*' },
      { path: '/materialAcc', label: '辅料订货', module: 'material_*' },
      { path: '/materialAccIn', label: '辅料进货', module: 'material_*' },
      { path: '/materialAccStock', label: '辅料库存', module: 'material_*' },
    ]
  },
  {
    title: '财务统计',
    items: [
      { path: '/financeStats/Receivable', label: '应收统计', module: 'financeStats_*' },
      { path: '/financeStats/Payable', label: '应付统计', module: 'financeStats_*' },
      { path: '/financeStats/Payment', label: '付款单', module: 'financeStats_*' },
      { path: '/financeStats/Receipt', label: '收款单', module: 'financeStats_*' },
      { path: '/financeStats/FinanceOverview', label: '财务总览', module: 'financeStats_*' },
    ]
  },
  {
    title: '业务分析',
    items: [
      { path: '/business/Production', label: '生产分析', module: 'business_*' },
      { path: '/business/OrderTrend', label: '订单趋势', module: 'business_*' },
      { path: '/business/Performance', label: '业绩分析', module: 'business_*' },
      { path: '/business/Revenue', label: '营收分析', module: 'business_*' },
    ]
  },
  {
    title: '系统管理',
    items: [
      { path: '/system/users', label: '用户管理', module: 'system_*' },
      { path: '/system/roles', label: '角色权限', module: 'system_*' },
    ]
  }
];

export default function AppLayout() {
  const { currentUser, isAuthenticated, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [expandedGroups, setExpandedGroups] = React.useState<string[]>(['销售管理', '仓库管理']);
  const [showUserMenu, setShowUserMenu] = React.useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  if (!isAuthenticated || !currentUser) {
    return null;
  }

  const toggleGroup = (title: string) => {
    setExpandedGroups(prev =>
      prev.includes(title)
        ? prev.filter(g => g !== title)
        : [...prev, title]
    );
  };

  const getRoleBadgeColor = (role: string) => {
    const colors: Record<string, string> = {
      admin: 'bg-red-100 text-red-800',
      finance: 'bg-blue-100 text-blue-800',
      sales: 'bg-green-100 text-green-800',
      warehouse: 'bg-yellow-100 text-yellow-800',
      employee: 'bg-gray-100 text-gray-800'
    };
    return colors[role] || 'bg-gray-100';
  };

  return (
    <div className="min-h-screen flex">
      {/* 左侧菜单 */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col">
        <div className="p-4 border-b border-slate-700">
          <h1 className="text-lg font-bold">乔麦ERP</h1>
          <p className="text-sm text-slate-400">服装管理系统</p>
        </div>

        <nav className="flex-1 overflow-y-auto py-2">
          {MENU_GROUPS.map(group => {
            const visibleItems = group.items.filter(item =>
              hasPermission(currentUser.role, item.module)
            );
            
            if (visibleItems.length === 0) return null;

            const isExpanded = expandedGroups.includes(group.title);

            return (
              <div key={group.title} className="px-2 py-1">
                <button
                  onClick={() => toggleGroup(group.title)}
                  className="w-full flex items-center justify-between px-3 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800 rounded-md transition-colors"
                >
                  <span>{group.title}</span>
                  <ChevronDown className={`h-4 w-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                </button>
                
                {isExpanded && (
                  <div className="mt-1 space-y-0.5">
                    {visibleItems.map(item => (
                      <button
                        key={item.path}
                        onClick={() => navigate(item.path)}
                        className={`w-full text-left px-6 py-1.5 text-sm rounded-md transition-colors ${
                          location.pathname === item.path
                            ? 'bg-primary text-white'
                            : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-700">
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="w-full flex items-center gap-2 px-3 py-2 bg-slate-800 rounded-md hover:bg-slate-700"
            >
              <UserIcon className="h-4 w-4" />
              <span className="flex-1 text-left text-sm">{currentUser.username}</span>
              <Badge className={`text-xs ${getRoleBadgeColor(currentUser.role)}`}>
                {currentUser.role === 'admin' ? '管理员' :
                 currentUser.role === 'finance' ? '财务' :
                 currentUser.role === 'sales' ? '销售' :
                 currentUser.role === 'warehouse' ? '仓库' : '员工'}
              </Badge>
            </button>
            
            {showUserMenu && (
              <div className="absolute bottom-full left-0 right-0 mb-2 bg-slate-800 rounded-md shadow-lg overflow-hidden">
                <button
                  onClick={() => {
                    navigate('/system/users');
                    setShowUserMenu(false);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-slate-700"
                >
                  <Users className="h-4 w-4" />
                  用户管理
                </button>
                <Separator className="bg-slate-700" />
                <button
                  onClick={() => {
                    logout();
                    navigate('/login');
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-slate-700 text-red-400"
                >
                  <LogOut className="h-4 w-4" />
                  退出登录
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* 主内容区 */}
      <main className="flex-1 bg-slate-50 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
