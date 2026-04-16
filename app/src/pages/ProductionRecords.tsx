import { useState } from 'react';
import { 
  Search, 
  Download,
  Calendar,
  Package,
  CheckCircle,
  XCircle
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { productionRecords, productionLines } from '@/data/mockData';

export default function ProductionRecords() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDate, setSelectedDate] = useState('all');
  const [selectedLine, setSelectedLine] = useState('all');

  const filteredRecords = productionRecords.filter(record => {
    const matchesSearch = 
      record.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.packageNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.styleCode.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesLine = selectedLine === 'all' || record.productionLineId === selectedLine;
    
    let matchesDate = true;
    if (selectedDate !== 'all') {
      const recordDate = new Date(record.recordTime);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (selectedDate === 'today') {
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        matchesDate = recordDate >= today && recordDate < tomorrow;
      } else if (selectedDate === 'week') {
        const weekStart = new Date(today);
        weekStart.setDate(today.getDate() - today.getDay());
        matchesDate = recordDate >= weekStart;
      } else if (selectedDate === 'month') {
        const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
        matchesDate = recordDate >= monthStart;
      }
    }
    
    return matchesSearch && matchesLine && matchesDate;
  });

  const todayTotal = filteredRecords
    .filter(r => r.recordTime.startsWith(new Date().toISOString().split('T')[0]))
    .reduce((sum, r) => sum + r.totalAmount, 0);

  const todayOutput = filteredRecords
    .filter(r => r.recordTime.startsWith(new Date().toISOString().split('T')[0]))
    .reduce((sum, r) => sum + r.quantity, 0);

  return (
    <div className="space-y-4">
      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">今日产量</p>
                <p className="text-2xl font-bold">{todayOutput.toLocaleString()}</p>
                <p className="text-xs text-gray-400">件</p>
              </div>
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Package className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">今日工资总额</p>
                <p className="text-2xl font-bold">¥{todayTotal.toFixed(2)}</p>
                <p className="text-xs text-gray-400">计件工资</p>
              </div>
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">合格数量</p>
                <p className="text-2xl font-bold">
                  {filteredRecords.reduce((sum, r) => sum + r.qualifiedQuantity, 0).toLocaleString()}
                </p>
                <p className="text-xs text-green-600">合格率 98.5%</p>
              </div>
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">不良数量</p>
                <p className="text-2xl font-bold">
                  {filteredRecords.reduce((sum, r) => sum + r.unqualifiedQuantity, 0).toLocaleString()}
                </p>
                <p className="text-xs text-red-600">不良率 1.5%</p>
              </div>
              <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                <XCircle className="w-5 h-5 text-red-600" />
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
              placeholder="搜索员工、包号、款式..."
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
          <Select value={selectedDate} onValueChange={setSelectedDate}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="日期" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部日期</SelectItem>
              <SelectItem value="today">今天</SelectItem>
              <SelectItem value="week">本周</SelectItem>
              <SelectItem value="month">本月</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button variant="outline" className="gap-2">
          <Download className="w-4 h-4" />
          导出数据
        </Button>
      </div>

      {/* 记录列表 */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>时间</TableHead>
                <TableHead>员工</TableHead>
                <TableHead>生产线</TableHead>
                <TableHead>包号</TableHead>
                <TableHead>工序</TableHead>
                <TableHead>款式信息</TableHead>
                <TableHead>数量</TableHead>
                <TableHead>单价</TableHead>
                <TableHead>金额</TableHead>
                <TableHead>备注</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRecords.map((record) => (
                <TableRow key={record.id}>
                  <TableCell>
                    <div className="flex items-center gap-1 text-sm">
                      <Calendar className="w-3.5 h-3.5 text-gray-400" />
                      {record.recordTime.split('T')[0]}
                      <span className="text-gray-400">
                        {record.recordTime.split('T')[1].slice(0, 5)}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-blue-600 font-medium text-sm">
                          {record.employeeName.charAt(0)}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium">{record.employeeName}</p>
                        <p className="text-xs text-gray-500">{record.employeeCode}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{record.productionLineName}</TableCell>
                  <TableCell className="font-medium">{record.packageNo}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{record.processName}</Badge>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="text-sm">{record.styleCode}</p>
                      <p className="text-xs text-gray-500">
                        {record.sizeName} / {record.colorName}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-semibold">{record.quantity}</p>
                      {record.unqualifiedQuantity > 0 && (
                        <p className="text-xs text-red-500">
                          不良: {record.unqualifiedQuantity}
                        </p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>¥{record.unitPrice.toFixed(2)}</TableCell>
                  <TableCell className="font-semibold text-green-600">
                    ¥{record.totalAmount.toFixed(2)}
                  </TableCell>
                  <TableCell>
                    {record.remark ? (
                      <span className="text-xs text-orange-600 bg-orange-50 px-2 py-1 rounded">
                        {record.remark}
                      </span>
                    ) : (
                      <span className="text-xs text-gray-400">-</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
