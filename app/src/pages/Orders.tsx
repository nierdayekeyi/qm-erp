import { useState } from 'react';
import { 
  Search, 
  Plus, 
  Filter, 
  Calendar,
  ChevronDown,
  ChevronUp,
  Trash2,
  X
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { orders, productionLines, sizes, colors } from '@/data/mockData';
import type { Order, SizeColorQuantity } from '@/types';

const statusMap: Record<string, { label: string; color: string }> = {
  pending: { label: '待生产', color: 'bg-gray-100 text-gray-700' },
  cutting: { label: '裁剪中', color: 'bg-yellow-100 text-yellow-700' },
  producing: { label: '生产中', color: 'bg-blue-100 text-blue-700' },
  completed: { label: '已完成', color: 'bg-green-100 text-green-700' },
  delayed: { label: '延期', color: 'bg-red-100 text-red-700' },
};

const priorityMap: Record<string, { label: string; color: string }> = {
  high: { label: '高', color: 'bg-red-100 text-red-700' },
  normal: { label: '中', color: 'bg-blue-100 text-blue-700' },
  low: { label: '低', color: 'bg-gray-100 text-gray-700' },
};

export default function Orders() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // 新建订单表单状态
  const [newOrder, setNewOrder] = useState({
    customerName: '',
    styleName: '',
    styleCode: '',
    productionLineId: '',
    deadline: '',
    priority: 'normal' as 'high' | 'normal' | 'low',
    selectedSizes: [] as string[],
    selectedColors: [] as string[],
  });
  const [sizeColorQty, setSizeColorQty] = useState<Record<string, number>>({});

  // 计算新订单总数量
  const newOrderTotal = Object.values(sizeColorQty).reduce((s, v) => s + v, 0);

  const toggleSize = (sizeId: string) => {
    setNewOrder(prev => {
      const next = prev.selectedSizes.includes(sizeId)
        ? prev.selectedSizes.filter(id => id !== sizeId)
        : [...prev.selectedSizes, sizeId];
      return { ...prev, selectedSizes: next };
    });
  };

  const toggleColor = (colorId: string) => {
    setNewOrder(prev => {
      const next = prev.selectedColors.includes(colorId)
        ? prev.selectedColors.filter(id => id !== colorId)
        : [...prev.selectedColors, colorId];
      return { ...prev, selectedColors: next };
    });
  };

  const getSizeColorKey = (sizeId: string, colorId: string) => `${sizeId}__${colorId}`;

  const handleSubmitOrder = () => {
    if (!newOrder.customerName || !newOrder.styleName || !newOrder.styleCode) {
      alert('请填写客户名称、款式名称和款式编号');
      return;
    }
    if (newOrder.selectedSizes.length === 0 || newOrder.selectedColors.length === 0) {
      alert('请至少选择一个尺码和一个颜色');
      return;
    }
    if (newOrderTotal === 0) {
      alert('请填写各尺码颜色的数量');
      return;
    }
    // 实际项目中这里调用API保存
    alert(`订单创建成功！\n客户: ${newOrder.customerName}\n款式: ${newOrder.styleName}\n总数量: ${newOrderTotal} 件`);
    setShowCreateDialog(false);
    resetCreateForm();
  };

  const resetCreateForm = () => {
    setNewOrder({
      customerName: '', styleName: '', styleCode: '',
      productionLineId: '', deadline: '', priority: 'normal',
      selectedSizes: [], selectedColors: [],
    });
    setSizeColorQty({});
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch =
      order.orderNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.styleCode.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const toggleExpand = (orderId: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(orderId)) {
      newExpanded.delete(orderId);
    } else {
      newExpanded.add(orderId);
    }
    setExpandedRows(newExpanded);
  };

  return (
    <div className="space-y-4">
      {/* 操作栏 */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input 
              placeholder="搜索订单号、客户名称、款式编号..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-36">
              <SelectValue placeholder="全部状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="pending">待生产</SelectItem>
              <SelectItem value="cutting">裁剪中</SelectItem>
              <SelectItem value="producing">生产中</SelectItem>
              <SelectItem value="completed">已完成</SelectItem>
              <SelectItem value="delayed">延期</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" className="gap-2">
            <Filter className="w-4 h-4" />
            筛选
          </Button>
        </div>
        <Button className="gap-2" onClick={() => setShowCreateDialog(true)}>
          <Plus className="w-4 h-4" />
          新建订单
        </Button>
      </div>

      {/* 订单列表 */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10"></TableHead>
                <TableHead>订单号</TableHead>
                <TableHead>客户名称</TableHead>
                <TableHead>款式信息</TableHead>
                <TableHead>数量</TableHead>
                <TableHead>生产线</TableHead>
                <TableHead>交期</TableHead>
                <TableHead>优先级</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredOrders.map((order) => {
                const productionLine = productionLines.find(pl => pl.id === order.productionLineId);
                const isExpanded = expandedRows.has(order.id);
                const progress = Math.round((order.completedQuantity / order.totalQuantity) * 100);
                
                return (
                  <>
                    <TableRow key={order.id} className="cursor-pointer hover:bg-gray-50">
                      <TableCell>
                        <button 
                          onClick={() => toggleExpand(order.id)}
                          className="p-1 hover:bg-gray-200 rounded"
                        >
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4 text-gray-500" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-gray-500" />
                          )}
                        </button>
                      </TableCell>
                      <TableCell className="font-medium">{order.orderNo}</TableCell>
                      <TableCell>{order.customerName}</TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{order.styleName}</p>
                          <p className="text-xs text-gray-500">{order.styleCode}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{order.totalQuantity.toLocaleString()}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <div className="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-blue-500 rounded-full"
                                style={{ width: `${progress}%` }}
                              />
                            </div>
                            <span className="text-xs text-gray-500">{progress}%</span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{productionLine?.name || '-'}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-sm">
                          <Calendar className="w-3.5 h-3.5 text-gray-400" />
                          {order.deadline}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={priorityMap[order.priority].color}>
                          {priorityMap[order.priority].label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={statusMap[order.status].color}>
                          {statusMap[order.status].label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => setSelectedOrder(order)}
                        >
                          详情
                        </Button>
                      </TableCell>
                    </TableRow>
                    
                    {/* 展开详情 */}
                    {isExpanded && (
                      <TableRow className="bg-gray-50">
                        <TableCell colSpan={10} className="p-4">
                          <div className="grid grid-cols-4 gap-4">
                            <div className="bg-white p-3 rounded-lg">
                              <p className="text-sm text-gray-500 mb-1">尺码分布</p>
                              <div className="flex flex-wrap gap-1">
                                {order.sizes.map(sizeId => {
                                  const sizeQty = order.sizeColorQuantities.filter(scq => scq.sizeId === sizeId);
                                  const totalQty = sizeQty.reduce((sum, scq) => sum + scq.quantity, 0);
                                  const sizeName = sizeQty[0]?.sizeName || sizeId;
                                  return (
                                    <span key={sizeId} className="text-xs bg-gray-100 px-2 py-1 rounded">
                                      {sizeName}: {totalQty}
                                    </span>
                                  );
                                })}
                              </div>
                            </div>
                            <div className="bg-white p-3 rounded-lg">
                              <p className="text-sm text-gray-500 mb-1">颜色分布</p>
                              <div className="flex flex-wrap gap-1">
                                {order.colors.map(colorId => {
                                  const colorQty = order.sizeColorQuantities.filter(scq => scq.colorId === colorId);
                                  const totalQty = colorQty.reduce((sum, scq) => sum + scq.quantity, 0);
                                  const colorName = colorQty[0]?.colorName || colorId;
                                  return (
                                    <span key={colorId} className="text-xs bg-gray-100 px-2 py-1 rounded">
                                      {colorName}: {totalQty}
                                    </span>
                                  );
                                })}
                              </div>
                            </div>
                            <div className="bg-white p-3 rounded-lg">
                              <p className="text-sm text-gray-500 mb-1">创建时间</p>
                              <p className="text-sm font-medium">{order.createTime}</p>
                            </div>
                            <div className="bg-white p-3 rounded-lg">
                              <p className="text-sm text-gray-500 mb-1">已完成数量</p>
                              <p className="text-sm font-medium">{order.completedQuantity.toLocaleString()} / {order.totalQuantity.toLocaleString()}</p>
                            </div>
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* 订单详情弹窗 */}
      <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>订单详情 - {selectedOrder?.orderNo}</DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">客户名称</p>
                  <p className="font-medium">{selectedOrder.customerName}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">款式信息</p>
                  <p className="font-medium">{selectedOrder.styleName} ({selectedOrder.styleCode})</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">订单数量</p>
                  <p className="font-medium">{selectedOrder.totalQuantity.toLocaleString()} 件</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">完成数量</p>
                  <p className="font-medium">{selectedOrder.completedQuantity.toLocaleString()} 件</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">交期</p>
                  <p className="font-medium">{selectedOrder.deadline}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">生产线</p>
                  <p className="font-medium">
                    {productionLines.find(pl => pl.id === selectedOrder.productionLineId)?.name}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-sm text-gray-500 mb-2">尺码颜色明细</p>
                <div className="border rounded-lg overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 text-left">尺码</th>
                        <th className="px-4 py-2 text-left">颜色</th>
                        <th className="px-4 py-2 text-right">数量</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedOrder.sizeColorQuantities.map((scq, idx) => (
                        <tr key={idx} className="border-t">
                          <td className="px-4 py-2">{scq.sizeName}</td>
                          <td className="px-4 py-2">{scq.colorName}</td>
                          <td className="px-4 py-2 text-right">{scq.quantity}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* 新建订单弹窗 */}
      <Dialog open={showCreateDialog} onOpenChange={(open) => { setShowCreateDialog(open); if (!open) resetCreateForm(); }}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>新建订单</DialogTitle>
          </DialogHeader>
          <div className="space-y-5">
            {/* 基本信息 */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">客户名称 <span className="text-red-500">*</span></label>
                <Input
                  placeholder="请输入客户名称"
                  value={newOrder.customerName}
                  onChange={e => setNewOrder(p => ({ ...p, customerName: e.target.value }))}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">款式名称 <span className="text-red-500">*</span></label>
                <Input
                  placeholder="如：夏季休闲T恤"
                  value={newOrder.styleName}
                  onChange={e => setNewOrder(p => ({ ...p, styleName: e.target.value }))}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">款式编号 <span className="text-red-500">*</span></label>
                <Input
                  placeholder="如：ST-2024-006"
                  value={newOrder.styleCode}
                  onChange={e => setNewOrder(p => ({ ...p, styleCode: e.target.value }))}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">交货日期</label>
                <Input
                  type="date"
                  value={newOrder.deadline}
                  onChange={e => setNewOrder(p => ({ ...p, deadline: e.target.value }))}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">所属生产线</label>
                <Select value={newOrder.productionLineId} onValueChange={v => setNewOrder(p => ({ ...p, productionLineId: v }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="请选择生产线" />
                  </SelectTrigger>
                  <SelectContent>
                    {productionLines.map(line => (
                      <SelectItem key={line.id} value={line.id}>{line.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">优先级</label>
                <Select value={newOrder.priority} onValueChange={v => setNewOrder(p => ({ ...p, priority: v as 'high' | 'normal' | 'low' }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="high">高优先级</SelectItem>
                    <SelectItem value="normal">普通</SelectItem>
                    <SelectItem value="low">低优先级</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* 尺码选择 */}
            <div className="bg-blue-50 p-4 rounded-lg">
              <label className="text-sm font-medium mb-2 block">选择尺码 <span className="text-red-500">*</span></label>
              <div className="flex flex-wrap gap-2">
                {sizes.map(size => (
                  <button
                    key={size.id}
                    onClick={() => toggleSize(size.id)}
                    className={`px-4 py-2 rounded-lg border-2 text-sm font-medium transition-all ${
                      newOrder.selectedSizes.includes(size.id)
                        ? 'border-blue-500 bg-blue-500 text-white'
                        : 'border-gray-300 bg-white text-gray-700 hover:border-blue-300'
                    }`}
                  >
                    {size.name}
                  </button>
                ))}
              </div>
            </div>

            {/* 颜色选择 */}
            <div className="bg-green-50 p-4 rounded-lg">
              <label className="text-sm font-medium mb-2 block">选择颜色 <span className="text-red-500">*</span></label>
              <div className="flex flex-wrap gap-2">
                {colors.map(color => (
                  <button
                    key={color.id}
                    onClick={() => toggleColor(color.id)}
                    className={`px-4 py-2 rounded-lg border-2 text-sm font-medium transition-all flex items-center gap-2 ${
                      newOrder.selectedColors.includes(color.id)
                        ? 'border-green-500 bg-green-500 text-white'
                        : 'border-gray-300 bg-white text-gray-700 hover:border-green-300'
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-full border border-gray-300"
                      style={{ backgroundColor: color.code }}
                    />
                    {color.name}
                  </button>
                ))}
              </div>
            </div>

            {/* 尺码颜色数量表格 */}
            {newOrder.selectedSizes.length > 0 && newOrder.selectedColors.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium">各尺码颜色数量</label>
                  <span className="text-sm text-gray-500">
                    总计: <span className="font-bold text-blue-600">{newOrderTotal.toLocaleString()} 件</span>
                  </span>
                </div>
                <div className="border rounded-lg overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-3 py-2 text-left text-gray-600">颜色 / 尺码</th>
                        {newOrder.selectedSizes.map(sizeId => {
                          const size = sizes.find(s => s.id === sizeId);
                          return (
                            <th key={sizeId} className="px-3 py-2 text-center text-gray-600">
                              {size?.name}
                            </th>
                          );
                        })}
                        <th className="px-3 py-2 text-right text-gray-600">小计</th>
                      </tr>
                    </thead>
                    <tbody>
                      {newOrder.selectedColors.map(colorId => {
                        const color = colors.find(c => c.id === colorId);
                        const rowTotal = newOrder.selectedSizes.reduce((sum, sizeId) => {
                          return sum + (sizeColorQty[getSizeColorKey(sizeId, colorId)] || 0);
                        }, 0);
                        return (
                          <tr key={colorId} className="border-t">
                            <td className="px-3 py-2">
                              <div className="flex items-center gap-2">
                                <span
                                  className="w-4 h-4 rounded-full border border-gray-300 flex-shrink-0"
                                  style={{ backgroundColor: color?.code }}
                                />
                                <span className="font-medium">{color?.name}</span>
                              </div>
                            </td>
                            {newOrder.selectedSizes.map(sizeId => {
                              const key = getSizeColorKey(sizeId, colorId);
                              return (
                                <td key={sizeId} className="px-3 py-2">
                                  <Input
                                    type="number"
                                    min={0}
                                    value={sizeColorQty[key] || ''}
                                    onChange={e => {
                                      const val = parseInt(e.target.value) || 0;
                                      setSizeColorQty(prev => ({ ...prev, [key]: val }));
                                    }}
                                    className="w-20 text-center h-8 text-sm"
                                    placeholder="0"
                                  />
                                </td>
                              );
                            })}
                            <td className="px-3 py-2 text-right font-medium text-blue-600">
                              {rowTotal.toLocaleString()}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot className="bg-gray-50">
                      <tr className="border-t">
                        <td className="px-3 py-2 font-medium text-gray-600">合计</td>
                        {newOrder.selectedSizes.map(sizeId => {
                          const colTotal = newOrder.selectedColors.reduce((sum, colorId) => {
                            return sum + (sizeColorQty[getSizeColorKey(sizeId, colorId)] || 0);
                          }, 0);
                          return (
                            <td key={sizeId} className="px-3 py-2 text-center font-medium text-blue-600">
                              {colTotal.toLocaleString()}
                            </td>
                          );
                        })}
                        <td className="px-3 py-2 text-right font-bold text-blue-700">
                          {newOrderTotal.toLocaleString()}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <Button variant="outline" className="flex-1" onClick={() => { setShowCreateDialog(false); resetCreateForm(); }}>
                取消
              </Button>
              <Button
                className="flex-1"
                onClick={handleSubmitOrder}
                disabled={!newOrder.customerName || !newOrder.styleName || !newOrder.styleCode || newOrderTotal === 0}
              >
                创建订单（{newOrderTotal.toLocaleString()} 件）
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
