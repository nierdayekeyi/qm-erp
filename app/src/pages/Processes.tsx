import { useState } from 'react';
import {
  Search, Plus, Edit2, Save, X, ChevronUp, ChevronDown
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from '@/components/ui/table';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle
} from '@/components/ui/dialog';
import { processes, orders, productionRecords } from '@/data/mockData';
import type { Process } from '@/types';

const statusMap: Record<string, { label: string; color: string }> = {
  pending:    { label: '待开始', color: 'bg-gray-100 text-gray-700' },
  processing: { label: '进行中', color: 'bg-blue-100 text-blue-700' },
  completed:  { label: '已完成', color: 'bg-green-100 text-green-700' },
};

export default function Processes() {
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPrice, setEditPrice] = useState<number>(0);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newProcess, setNewProcess] = useState({ name: '', code: '', unitPrice: 0, standardTime: 0 });

  // 本地维护工序列表（含新增）
  const [localProcesses, setLocalProcesses] = useState<Process[]>(processes);

  const filtered = localProcesses.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // 各工序今日产量
  const getProcessStats = (processId: string) => {
    const today = new Date().toISOString().split('T')[0];
    const recs = productionRecords.filter(r => r.processId === processId);
    const todayRecs = recs.filter(r => r.recordTime.startsWith(today));
    return {
      totalOutput: recs.reduce((s, r) => s + r.quantity, 0),
      todayOutput: todayRecs.reduce((s, r) => s + r.quantity, 0),
      workerCount: new Set(todayRecs.map(r => r.employeeId)).size,
    };
  };

  const savePrice = (id: string) => {
    setLocalProcesses(prev => prev.map(p => p.id === id ? { ...p, unitPrice: editPrice } : p));
    setEditingId(null);
  };

  const moveProcess = (id: string, dir: 'up' | 'down') => {
    setLocalProcesses(prev => {
      const idx = prev.findIndex(p => p.id === id);
      if (idx < 0) return prev;
      const next = [...prev];
      const swap = dir === 'up' ? idx - 1 : idx + 1;
      if (swap < 0 || swap >= next.length) return prev;
      [next[idx], next[swap]] = [next[swap], next[idx]];
      return next.map((p, i) => ({ ...p, sequence: i + 1 }));
    });
  };

  const handleCreate = () => {
    if (!newProcess.name || !newProcess.code) { alert('请填写工序名称和编码'); return; }
    const created: Process = {
      id: `p${Date.now()}`,
      name: newProcess.name,
      code: newProcess.code,
      orderId: 'o1',
      sequence: localProcesses.length + 1,
      unitPrice: newProcess.unitPrice,
      standardTime: newProcess.standardTime,
      targetQuantity: 0,
      completedQuantity: 0,
      status: 'pending',
    };
    setLocalProcesses(prev => [...prev, created]);
    setShowCreateDialog(false);
    setNewProcess({ name: '', code: '', unitPrice: 0, standardTime: 0 });
  };

  // 汇总
  const totalWorkers = new Set(
    productionRecords
      .filter(r => r.recordTime.startsWith(new Date().toISOString().split('T')[0]))
      .map(r => r.employeeId)
  ).size;
  const totalToday = productionRecords
    .filter(r => r.recordTime.startsWith(new Date().toISOString().split('T')[0]))
    .reduce((s, r) => s + r.quantity, 0);
  const avgPrice = (localProcesses.reduce((s, p) => s + p.unitPrice, 0) / localProcesses.length).toFixed(2);

  return (
    <div className="space-y-4">
      {/* 统计卡片 */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: '工序总数', value: localProcesses.length, sub: `进行中 ${localProcesses.filter(p => p.status === 'processing').length}`, color: 'blue' },
          { label: '今日在岗', value: totalWorkers, sub: '人', color: 'green' },
          { label: '今日产量', value: totalToday.toLocaleString(), sub: '件', color: 'purple' },
          { label: '平均单价', value: `¥${avgPrice}`, sub: '元/件', color: 'orange' },
        ].map((card, i) => (
          <Card key={i}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{card.label}</p>
                  <p className="text-2xl font-bold">{card.value}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{card.sub}</p>
                </div>
                <div className={`w-10 h-10 bg-${card.color}-100 rounded-lg flex items-center justify-center`}>
                  <div className={`w-5 h-5 bg-${card.color}-500 rounded`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 操作栏 */}
      <div className="flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="搜索工序名称、编码..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button className="gap-2" onClick={() => setShowCreateDialog(true)}>
          <Plus className="w-4 h-4" />
          新增工序
        </Button>
      </div>

      {/* 工序表格 */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">排序</TableHead>
                <TableHead>工序名称</TableHead>
                <TableHead>编码</TableHead>
                <TableHead>计件单价</TableHead>
                <TableHead>标准工时(分钟)</TableHead>
                <TableHead>今日在岗</TableHead>
                <TableHead>今日产量</TableHead>
                <TableHead>完成进度</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((proc) => {
                const stats = getProcessStats(proc.id);
                const progress = proc.targetQuantity > 0
                  ? Math.min(Math.round((proc.completedQuantity / proc.targetQuantity) * 100), 100)
                  : 0;
                const isEditing = editingId === proc.id;
                return (
                  <TableRow key={proc.id}>
                    <TableCell>
                      <div className="flex flex-col gap-0.5">
                        <button onClick={() => moveProcess(proc.id, 'up')} className="p-0.5 hover:bg-gray-100 rounded">
                          <ChevronUp className="w-3.5 h-3.5 text-gray-400" />
                        </button>
                        <span className="text-center text-xs text-gray-500">{proc.sequence}</span>
                        <button onClick={() => moveProcess(proc.id, 'down')} className="p-0.5 hover:bg-gray-100 rounded">
                          <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
                        </button>
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">{proc.name}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="font-mono text-xs">{proc.code}</Badge>
                    </TableCell>
                    <TableCell>
                      {isEditing ? (
                        <div className="flex items-center gap-1">
                          <span className="text-gray-500">¥</span>
                          <Input
                            type="number"
                            step={0.01}
                            value={editPrice}
                            onChange={e => setEditPrice(parseFloat(e.target.value) || 0)}
                            className="w-20 h-7 text-sm"
                            autoFocus
                          />
                        </div>
                      ) : (
                        <span className="font-medium text-green-700">¥{proc.unitPrice.toFixed(2)}</span>
                      )}
                    </TableCell>
                    <TableCell>{proc.standardTime} 分钟</TableCell>
                    <TableCell>{stats.workerCount} 人</TableCell>
                    <TableCell className="font-semibold">{stats.todayOutput}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${progress >= 100 ? 'bg-green-500' : 'bg-blue-500'}`}
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                        <span className="text-xs text-gray-500">{progress}%</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={statusMap[proc.status].color}>
                        {statusMap[proc.status].label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {isEditing ? (
                        <div className="flex items-center justify-end gap-1">
                          <Button size="sm" className="h-7 px-2 gap-1" onClick={() => savePrice(proc.id)}>
                            <Save className="w-3.5 h-3.5" />
                            保存
                          </Button>
                          <Button variant="ghost" size="sm" className="h-7 px-2" onClick={() => setEditingId(null)}>
                            <X className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      ) : (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => { setEditingId(proc.id); setEditPrice(proc.unitPrice); }}
                        >
                          <Edit2 className="w-4 h-4 mr-1" />
                          改价
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* 新增工序弹窗 */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>新增工序</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">工序名称 <span className="text-red-500">*</span></label>
                <Input
                  placeholder="如：缝纫-领口"
                  value={newProcess.name}
                  onChange={e => setNewProcess(p => ({ ...p, name: e.target.value }))}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">工序编码 <span className="text-red-500">*</span></label>
                <Input
                  placeholder="如：SEW-04"
                  value={newProcess.code}
                  onChange={e => setNewProcess(p => ({ ...p, code: e.target.value }))}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">计件单价（元）</label>
                <Input
                  type="number"
                  step={0.01}
                  min={0}
                  placeholder="0.00"
                  value={newProcess.unitPrice || ''}
                  onChange={e => setNewProcess(p => ({ ...p, unitPrice: parseFloat(e.target.value) || 0 }))}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">标准工时（分钟）</label>
                <Input
                  type="number"
                  min={0}
                  placeholder="0"
                  value={newProcess.standardTime || ''}
                  onChange={e => setNewProcess(p => ({ ...p, standardTime: parseInt(e.target.value) || 0 }))}
                />
              </div>
            </div>
            <div className="bg-blue-50 p-3 rounded-lg text-sm text-blue-700">
              新工序将添加到列表末尾，可通过排序箭头调整顺序。
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setShowCreateDialog(false)}>取消</Button>
              <Button className="flex-1" onClick={handleCreate}>创建工序</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
