import { useState } from 'react';
import { 
  Search, 
  Plus, 
  Edit2,
  Phone,
  MapPin,
  Calendar,
  TrendingUp,
  User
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
import { employees, productionLines, productionRecords, processes } from '@/data/mockData';
import type { Employee } from '@/types';

const statusMap: Record<string, { label: string; color: string }> = {
  active: { label: '在职', color: 'bg-green-100 text-green-700' },
  inactive: { label: '离职', color: 'bg-gray-100 text-gray-700' },
};

export default function Employees() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLine, setSelectedLine] = useState('all');
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  const filteredEmployees = employees.filter(emp => {
    const matchesSearch = 
      emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.phone.includes(searchTerm);
    const matchesLine = selectedLine === 'all' || emp.productionLineId === selectedLine;
    return matchesSearch && matchesLine;
  });

  const getEmployeeStats = (employeeId: string) => {
    const records = productionRecords.filter(r => r.employeeId === employeeId);
    const todayRecords = records.filter(r => 
      r.recordTime.startsWith(new Date().toISOString().split('T')[0])
    );
    return {
      totalOutput: records.reduce((sum, r) => sum + r.quantity, 0),
      todayOutput: todayRecords.reduce((sum, r) => sum + r.quantity, 0),
      totalAmount: records.reduce((sum, r) => sum + r.totalAmount, 0),
      todayAmount: todayRecords.reduce((sum, r) => sum + r.totalAmount, 0),
    };
  };

  return (
    <div className="space-y-4">
      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">总员工数</p>
                <p className="text-2xl font-bold">{employees.length}</p>
              </div>
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <User className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">在职员工</p>
                <p className="text-2xl font-bold">{employees.filter(e => e.status === 'active').length}</p>
              </div>
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">今日总产出</p>
                <p className="text-2xl font-bold">
                  {productionRecords
                    .filter(r => r.recordTime.startsWith(new Date().toISOString().split('T')[0]))
                    .reduce((sum, r) => sum + r.quantity, 0)
                    .toLocaleString()}
                </p>
                <p className="text-xs text-gray-400">件</p>
              </div>
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">今日总工资</p>
                <p className="text-2xl font-bold">
                  ¥{productionRecords
                    .filter(r => r.recordTime.startsWith(new Date().toISOString().split('T')[0]))
                    .reduce((sum, r) => sum + r.totalAmount, 0)
                    .toFixed(0)}
                </p>
              </div>
              <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 操作栏 */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input 
              placeholder="搜索员工姓名、编号、手机号..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={selectedLine} onValueChange={setSelectedLine}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="生产线" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部生产线</SelectItem>
              {productionLines.map(line => (
                <SelectItem key={line.id} value={line.id}>{line.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button className="gap-2" onClick={() => setShowCreateDialog(true)}>
          <Plus className="w-4 h-4" />
          添加员工
        </Button>
      </div>

      {/* 员工列表 */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>员工信息</TableHead>
                <TableHead>生产线</TableHead>
                <TableHead>可做工序</TableHead>
                <TableHead>日目标</TableHead>
                <TableHead>今日产出</TableHead>
                <TableHead>累计产出</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEmployees.map((emp) => {
                const productionLine = productionLines.find(pl => pl.id === emp.productionLineId);
                const stats = getEmployeeStats(emp.id);
                
                return (
                  <TableRow key={emp.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <span className="text-blue-600 font-medium">
                            {emp.name.charAt(0)}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium">{emp.name}</p>
                          <p className="text-xs text-gray-500">{emp.code}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{productionLine?.name || '-'}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {emp.processes.slice(0, 3).map((processId) => {
                          const process = processes.find(p => p.id === processId);
                          return (
                            <Badge key={processId} variant="outline" className="text-xs">
                              {process?.name || processId}
                            </Badge>
                          );
                        })}
                        {emp.processes.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{emp.processes.length - 3}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{emp.dailyTarget} 件</TableCell>
                    <TableCell>
                      <div>
                        <p className="font-semibold">{stats.todayOutput}</p>
                        <p className="text-xs text-gray-500">
                          ¥{stats.todayAmount.toFixed(2)}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-semibold">{stats.totalOutput}</p>
                        <p className="text-xs text-gray-500">
                          ¥{stats.totalAmount.toFixed(2)}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={statusMap[emp.status].color}>
                        {statusMap[emp.status].label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => setSelectedEmployee(emp)}
                      >
                        <Edit2 className="w-4 h-4 mr-1" />
                        详情
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* 员工详情弹窗 */}
      <Dialog open={!!selectedEmployee} onOpenChange={() => setSelectedEmployee(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>员工详情 - {selectedEmployee?.name}</DialogTitle>
          </DialogHeader>
          {selectedEmployee && (
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-blue-600 font-bold text-xl">
                    {selectedEmployee.name.charAt(0)}
                  </span>
                </div>
                <div>
                  <p className="text-xl font-semibold">{selectedEmployee.name}</p>
                  <p className="text-gray-500">{selectedEmployee.code}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500 mb-1">手机号</p>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-gray-400" />
                    <span>{selectedEmployee.phone}</span>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">生产线</p>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <span>{productionLines.find(pl => pl.id === selectedEmployee.productionLineId)?.name}</span>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">入职日期</p>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span>{selectedEmployee.joinDate}</span>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">日目标</p>
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-gray-400" />
                    <span>{selectedEmployee.dailyTarget} 件</span>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-sm text-gray-500 mb-2">可做工序</p>
                <div className="flex flex-wrap gap-2">
                  {selectedEmployee.processes.map((processId) => {
                    const process = processes.find(p => p.id === processId);
                    return (
                      <Badge key={processId} variant="secondary">
                        {process?.name || processId}
                      </Badge>
                    );
                  })}
                </div>
              </div>

              {(() => {
                const stats = getEmployeeStats(selectedEmployee.id);
                return (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm font-medium mb-3">绩效统计</p>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-gray-500">今日产出</p>
                        <p className="text-lg font-semibold">{stats.todayOutput} 件</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">今日工资</p>
                        <p className="text-lg font-semibold text-green-600">
                          ¥{stats.todayAmount.toFixed(2)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">累计产出</p>
                        <p className="text-lg font-semibold">{stats.totalOutput} 件</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">累计工资</p>
                        <p className="text-lg font-semibold text-green-600">
                          ¥{stats.totalAmount.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* 添加员工弹窗 */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>添加员工</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">员工姓名</label>
                <Input placeholder="请输入姓名" />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">员工编号</label>
                <Input placeholder="如: E013" />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">手机号</label>
              <Input placeholder="请输入手机号" />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">所属生产线</label>
              <Select>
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
              <label className="text-sm font-medium mb-2 block">可做工序</label>
              <div className="flex flex-wrap gap-2">
                {['裁剪', '缝纫-前片', '缝纫-上袖', '缝纫-锁边', '整烫', '质检', '包装'].map((process, idx) => (
                  <Badge key={idx} variant="outline" className="cursor-pointer hover:bg-blue-50">
                    {process}
                  </Badge>
                ))}
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">日目标产量</label>
              <Input type="number" placeholder="默认80件" defaultValue={80} />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setShowCreateDialog(false)}>
                取消
              </Button>
              <Button className="flex-1">
                保存
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
