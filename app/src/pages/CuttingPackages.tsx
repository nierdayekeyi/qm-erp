import { useState, useRef, useEffect } from 'react';
import { 
  Search, 
  Plus, 
  Printer, 
  QrCode,
  Package,
  CheckCircle,
  Clock,
  Download,
  Copy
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
import { cuttingPackages, orders } from '@/data/mockData';
import type { CuttingPackage } from '@/types';

const statusMap: Record<string, { label: string; color: string }> = {
  pending: { label: '待裁剪', color: 'bg-gray-100 text-gray-700' },
  cutted: { label: '已裁剪', color: 'bg-yellow-100 text-yellow-700' },
  in_production: { label: '生产中', color: 'bg-blue-100 text-blue-700' },
  completed: { label: '已完成', color: 'bg-green-100 text-green-700' },
};

// 生成二维码SVG
const generateQRCode = (data: string) => {
  // 简化的二维码模拟（实际项目中使用qrcode库）
  return `data:image/svg+xml,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
      <rect fill="white" width="100" height="100"/>
      <rect fill="black" x="10" y="10" width="25" height="25"/>
      <rect fill="black" x="65" y="10" width="25" height="25"/>
      <rect fill="black" x="10" y="65" width="25" height="25"/>
      <rect fill="black" x="20" y="20" width="5" height="5"/>
      <rect fill="black" x="30" y="20" width="5" height="5"/>
      <rect fill="black" x="75" y="20" width="5" height="5"/>
      <rect fill="black" x="20" y="30" width="5" height="5"/>
      <rect fill="black" x="40" y="30" width="5" height="5"/>
      <rect fill="black" x="50" y="30" width="5" height="5"/>
      <rect fill="black" x="70" y="30" width="5" height="5"/>
      <rect fill="black" x="85" y="30" width="5" height="5"/>
      <rect fill="black" x="20" y="75" width="5" height="5"/>
      <rect fill="black" x="30" y="75" width="5" height="5"/>
      <rect fill="black" x="40" y="75" width="5" height="5"/>
      <rect fill="black" x="50" y="75" width="5" height="5"/>
      <rect fill="black" x="65" y="65" width="25" height="25"/>
      <rect fill="black" x="75" y="75" width="5" height="5"/>
      <rect fill="black" x="40" y="40" width="20" height="20"/>
      <rect fill="white" x="45" y="45" width="10" height="10"/>
      <rect fill="black" x="47" y="47" width="6" height="6"/>
      <text x="50" y="96" font-size="6" text-anchor="middle" fill="black">${data.slice(-8)}</text>
    </svg>
  `)}`;
};

// 打印标签组件
const PrintLabel = ({ pkg }: { pkg: CuttingPackage }) => {
  const qrCode = generateQRCode(pkg.qrCode);
  
  return (
    <div className="print-label bg-white p-4 border-2 border-dashed border-gray-300 rounded-lg" style={{ width: '280px' }}>
      <div className="text-center mb-3">
        <p className="text-lg font-bold text-gray-900">{pkg.orderNo}</p>
        <p className="text-sm text-gray-600">{pkg.styleCode}</p>
      </div>
      
      <div className="flex justify-center mb-3">
        <img src={qrCode} alt="QR Code" className="w-32 h-32" />
      </div>
      
      <div className="space-y-1 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-500">包号:</span>
          <span className="font-medium">{pkg.packageNo}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">款号:</span>
          <span className="font-medium">{pkg.styleCode}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">尺码:</span>
          <span className="font-medium">{pkg.sizeName}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">颜色:</span>
          <span className="font-medium">{pkg.colorName}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">数量:</span>
          <span className="font-bold text-lg text-blue-600">{pkg.quantity} 件</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">床号:</span>
          <span className="font-bold text-orange-600">{pkg.bedNo}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">层数:</span>
          <span className="font-medium">{pkg.layerCount} 层</span>
        </div>
      </div>
      
      <div className="mt-3 pt-2 border-t border-gray-200 text-center">
        <p className="text-xs text-gray-400">扫码进行工序汇报</p>
      </div>
    </div>
  );
};

// 固定尺码列表
const FIXED_SIZES = ['48', '50', '52', '54', '56', '58'];

// 布（颜色）配置
interface FabricConfig {
  id: string;
  colorId: string;
  colorName: string;
  layerCount: number; // 该布的层数
}

// 尺码比例
interface SizeRatio {
  sizeName: string;
  ratio: number;
}

// 部位
interface Part {
  id: string;
  name: string;
}

export default function CuttingPackages() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<string>('all');
  const [selectedPackage, setSelectedPackage] = useState<CuttingPackage | null>(null);
  const [printPackage, setPrintPackage] = useState<CuttingPackage | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [createStyleCode, setCreateStyleCode] = useState<string>(''); // 选择的款号
  const [bedNo, setBedNo] = useState<string>('');
  const [fabrics, setFabrics] = useState<FabricConfig[]>([]); // 布列表
  const [customColors, setCustomColors] = useState<{id: string, name: string}[]>([]); // 自定义颜色
  const [newColorName, setNewColorName] = useState<string>(''); // 新颜色名称
  const [showAddColorInput, setShowAddColorInput] = useState(false); // 是否显示添加颜色输入框
  const [parts, setParts] = useState<Part[]>([]); // 部位列表
  const [newPartName, setNewPartName] = useState<string>(''); // 新部位名称
  const [showAddPartInput, setShowAddPartInput] = useState(false); // 是否显示添加部位输入框
  const [sizeRatios, setSizeRatios] = useState<SizeRatio[]>(
    FIXED_SIZES.map(size => ({ sizeName: size, ratio: 1 }))
  );
  const printRef = useRef<HTMLDivElement>(null);

  // 提取所有款号列表（去重）
  const styleList = [...new Map(orders.map(o => [o.styleCode, { 
    styleCode: o.styleCode, 
    styleName: o.styleName,
    colors: [...new Map(o.sizeColorQuantities.map(scq => [scq.colorId, { 
      id: scq.colorId, 
      name: scq.colorName 
    }])).values()]
  }])).values()];

  // 获取选中的款号详情
  const selectedStyle = styleList.find(s => s.styleCode === createStyleCode);

  // 获取款号可用的颜色列表 + 自定义颜色
  const availableColors = [...(selectedStyle?.colors || []), ...customColors];

  // 选择款号时清空布列表和自定义颜色
  useEffect(() => {
    if (createStyleCode) {
      setFabrics([]);
      setCustomColors([]);
    }
  }, [createStyleCode]);

  // 添加自定义颜色
  const addCustomColor = () => {
    if (newColorName.trim()) {
      const newColor = {
        id: `custom-${Date.now()}`,
        name: newColorName.trim()
      };
      setCustomColors([...customColors, newColor]);
      setNewColorName('');
      setShowAddColorInput(false);
    }
  };

  // 添加部位
  const addPart = () => {
    if (newPartName.trim()) {
      const newPart: Part = {
        id: `part-${Date.now()}`,
        name: newPartName.trim()
      };
      setParts([...parts, newPart]);
      setNewPartName('');
      setShowAddPartInput(false);
    }
  };

  // 删除部位
  const removePart = (partId: string) => {
    setParts(parts.filter(p => p.id !== partId));
  };

  // 处理生成分包按钮点击 - 直接生成打印文件
  const handleGeneratePackages = () => {
    // 这里执行实际的分包生成逻辑
    alert(`已生成打印文件！\n款号: ${createStyleCode}\n床号: ${bedNo}\n部位: ${parts.map(p => p.name).join(', ')}\n每床: ${totalPerBed} 件`);
    setShowCreateDialog(false);
    // 重置表单
    setCreateStyleCode('');
    setBedNo('');
    setFabrics([]);
    setCustomColors([]);
    setParts([]);
    setSizeRatios(FIXED_SIZES.map(size => ({ sizeName: size, ratio: 1 })));
  };

  // 添加布
  const addFabric = (colorId: string, colorName: string) => {
    const newFabric: FabricConfig = {
      id: `fabric-${Date.now()}`,
      colorId,
      colorName,
      layerCount: 10
    };
    setFabrics([...fabrics, newFabric]);
  };

  // 删除布
  const removeFabric = (fabricId: string) => {
    setFabrics(fabrics.filter(f => f.id !== fabricId));
  };

  // 更新布的层数
  const updateFabricLayer = (fabricId: string, layerCount: number) => {
    setFabrics(fabrics.map(f => f.id === fabricId ? { ...f, layerCount } : f));
  };

  // 获取布的显示名称（按颜色编号）
  const getFabricDisplayName = (fabric: FabricConfig, index: number): string => {
    // 统计该颜色在当前索引之前出现的次数
    const sameColorCountBefore = fabrics.slice(0, index).filter(f => f.colorName === fabric.colorName).length;
    // 序号 = 之前同颜色的数量 + 1
    const number = sameColorCountBefore + 1;
    return `${fabric.colorName}${number}`;
  };

  // 计算每床总数
  const calculateTotalPerBed = () => {
    if (fabrics.length === 0 || sizeRatios.length === 0) return 0;
    
    const sizeRatioSum = sizeRatios.reduce((sum, s) => sum + s.ratio, 0);
    
    // 每个布的件数 = 层数 × 尺码比例之和
    // 总数 = 所有布的件数相加
    return fabrics.reduce((total, fabric) => {
      return total + fabric.layerCount * sizeRatioSum;
    }, 0);
  };

  // 计算每床各尺码颜色分布
  const calculateBedDistribution = () => {
    if (fabrics.length === 0 || sizeRatios.length === 0) return [];
    
    const distribution: { sizeName: string; colorName: string; quantity: number }[] = [];

    fabrics.forEach(fabric => {
      sizeRatios.forEach(size => {
        // 该尺码在该布中的数量 = 布的层数 × 该尺码比例
        const quantity = fabric.layerCount * size.ratio;
        if (quantity > 0) {
          distribution.push({
            sizeName: size.sizeName,
            colorName: fabric.colorName,
            quantity
          });
        }
      });
    });

    return distribution;
  };

  const totalPerBed = calculateTotalPerBed();
  const bedDistribution = calculateBedDistribution();

  const filteredPackages = cuttingPackages.filter(pkg => {
    const matchesSearch = 
      pkg.packageNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pkg.orderNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pkg.styleCode.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesOrder = selectedOrder === 'all' || pkg.orderId === selectedOrder;
    return matchesSearch && matchesOrder;
  });

  const handlePrint = () => {
    if (printRef.current) {
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>打印标签 - ${printPackage?.packageNo}</title>
              <style>
                @media print {
                  body { margin: 0; padding: 10px; }
                  .print-label { page-break-inside: avoid; }
                }
              </style>
            </head>
            <body>
              ${printRef.current.innerHTML}
            </body>
          </html>
        `);
        printWindow.document.close();
        printWindow.print();
      }
    }
  };

  const copyQRCode = (qrData: string) => {
    navigator.clipboard.writeText(qrData);
    alert('二维码数据已复制到剪贴板');
  };

  return (
    <div className="space-y-4">
      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">总包数</p>
                <p className="text-2xl font-bold">{cuttingPackages.length}</p>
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
                <p className="text-sm text-gray-500">待裁剪</p>
                <p className="text-2xl font-bold">{cuttingPackages.filter(p => p.status === 'pending').length}</p>
              </div>
              <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                <Clock className="w-5 h-5 text-gray-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">生产中</p>
                <p className="text-2xl font-bold">{cuttingPackages.filter(p => p.status === 'in_production').length}</p>
              </div>
              <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                <QrCode className="w-5 h-5 text-yellow-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">已完成</p>
                <p className="text-2xl font-bold">{cuttingPackages.filter(p => p.status === 'completed').length}</p>
              </div>
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-green-600" />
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
              placeholder="搜索包号、订单号、款式编号..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={selectedOrder} onValueChange={setSelectedOrder}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="选择订单" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部订单</SelectItem>
              {orders.map(order => (
                <SelectItem key={order.id} value={order.id}>{order.orderNo}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button className="gap-2" onClick={() => setShowCreateDialog(true)}>
          <Plus className="w-4 h-4" />
          生成分包
        </Button>
      </div>

      {/* 分包列表 */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>包号</TableHead>
                <TableHead>订单号</TableHead>
                <TableHead>款式</TableHead>
                <TableHead>尺码/颜色</TableHead>
                <TableHead>数量</TableHead>
                <TableHead>床号</TableHead>
                <TableHead>层数</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>打印次数</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPackages.map((pkg) => (
                <TableRow key={pkg.id}>
                  <TableCell className="font-medium">{pkg.packageNo}</TableCell>
                  <TableCell>{pkg.orderNo}</TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium">{pkg.styleName}</p>
                      <p className="text-xs text-gray-500">{pkg.styleCode}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Badge variant="outline">{pkg.sizeName}</Badge>
                      <Badge variant="outline">{pkg.colorName}</Badge>
                    </div>
                  </TableCell>
                  <TableCell className="font-semibold">{pkg.quantity} 件</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="font-bold text-orange-600">
                      {pkg.bedNo}
                    </Badge>
                  </TableCell>
                  <TableCell>{pkg.layerCount} 层</TableCell>
                  <TableCell>
                    <Badge className={statusMap[pkg.status].color}>
                      {statusMap[pkg.status].label}
                    </Badge>
                  </TableCell>
                  <TableCell>{pkg.printCount} 次</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => setSelectedPackage(pkg)}
                      >
                        <QrCode className="w-4 h-4 mr-1" />
                        二维码
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => setPrintPackage(pkg)}
                      >
                        <Printer className="w-4 h-4 mr-1" />
                        打印
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* 二维码弹窗 */}
      <Dialog open={!!selectedPackage} onOpenChange={() => setSelectedPackage(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>分包二维码 - {selectedPackage?.packageNo}</DialogTitle>
          </DialogHeader>
          {selectedPackage && (
            <div className="space-y-4">
              <div className="flex justify-center">
                <img 
                  src={generateQRCode(selectedPackage.qrCode)} 
                  alt="QR Code" 
                  className="w-48 h-48"
                />
              </div>
              
              {/* 数据信息卡片 */}
              <div className="bg-blue-50 p-4 rounded-lg space-y-2">
                <p className="text-sm font-medium text-blue-900 mb-2">二维码包含信息:</p>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-gray-500">款号:</span>
                    <span className="ml-2 font-medium">{selectedPackage.styleCode}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">颜色:</span>
                    <span className="ml-2 font-medium">{selectedPackage.colorName}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">尺码:</span>
                    <span className="ml-2 font-medium">{selectedPackage.sizeName}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">数量:</span>
                    <span className="ml-2 font-medium">{selectedPackage.quantity} 件</span>
                  </div>
                  <div>
                    <span className="text-gray-500">床号:</span>
                    <span className="ml-2 font-medium text-orange-600">{selectedPackage.bedNo}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">包号:</span>
                    <span className="ml-2 font-medium">{selectedPackage.packageNo}</span>
                  </div>
                </div>
              </div>
              
              <div className="bg-gray-100 p-3 rounded-lg">
                <p className="text-xs text-gray-500 mb-1">二维码原始数据 (JSON):</p>
                <code className="text-xs break-all block">{selectedPackage.qrCode}</code>
              </div>
              
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  className="flex-1 gap-2"
                  onClick={() => copyQRCode(selectedPackage.qrCode)}
                >
                  <Copy className="w-4 h-4" />
                  复制数据
                </Button>
                <Button 
                  variant="outline" 
                  className="flex-1 gap-2"
                >
                  <Download className="w-4 h-4" />
                  下载图片
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* 打印弹窗 */}
      <Dialog open={!!printPackage} onOpenChange={() => setPrintPackage(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>打印标签 - {printPackage?.packageNo}</DialogTitle>
          </DialogHeader>
          {printPackage && (
            <div className="space-y-4">
              <div className="flex justify-center bg-gray-100 p-4 rounded-lg">
                <div ref={printRef}>
                  <PrintLabel pkg={printPackage} />
                </div>
              </div>
              <div className="flex gap-2">
                <Button 
                  className="flex-1 gap-2"
                  onClick={handlePrint}
                >
                  <Printer className="w-4 h-4" />
                  打印标签
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* 生成分包弹窗 */}
      <Dialog open={showCreateDialog} onOpenChange={(open) => {
        setShowCreateDialog(open);
        if (!open) {
          setCreateStyleCode('');
          setBedNo('');
          setFabrics([]);
          setCustomColors([]);
          setNewColorName('');
          setShowAddColorInput(false);
          setParts([]);
          setNewPartName('');
          setShowAddPartInput(false);
          setSizeRatios(FIXED_SIZES.map(size => ({ sizeName: size, ratio: 1 })));
        }
      }}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>生成分包 - 设置裁剪比例</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {/* 选择款号 */}
            <div>
              <label className="text-sm font-medium mb-2 block">选择款号</label>
              <Select value={createStyleCode} onValueChange={setCreateStyleCode}>
                <SelectTrigger>
                  <SelectValue placeholder="请选择款号" />
                </SelectTrigger>
                <SelectContent>
                  {styleList.map(style => (
                    <SelectItem key={style.styleCode} value={style.styleCode}>
                      {style.styleCode} - {style.styleName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedStyle && (
              <>
                {/* 款号基本信息 */}
                <div className="bg-gray-50 p-3 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-sm text-gray-500">款式：</span>
                      <span className="font-medium">{selectedStyle.styleName}</span>
                      <span className="text-xs text-gray-500 ml-2">({selectedStyle.styleCode})</span>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">可用颜色：</span>
                      <span className="font-bold">{selectedStyle.colors.map(c => c.name).join('、')}</span>
                    </div>
                  </div>
                </div>

                {/* 床号 */}
                <div>
                  <label className="text-sm font-medium mb-2 block">床号</label>
                  <Input 
                    placeholder="如: B01" 
                    value={bedNo}
                    onChange={(e) => setBedNo(e.target.value)}
                  />
                </div>

                {/* 尺码比例设置 */}
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-sm font-medium">尺码比例</label>
                    <span className="text-xs text-blue-600">输入比例数字，如 2:3:2</span>
                  </div>
                  <div className="flex gap-2">
                    {sizeRatios.map((size, idx) => (
                      <div key={size.sizeName} className="flex-1">
                        <div className="text-center mb-1">
                          <Badge variant="outline" className="text-sm px-2">{size.sizeName}</Badge>
                        </div>
                        <Input
                          type="number"
                          min={0}
                          value={size.ratio}
                          onChange={(e) => {
                            const newRatios = [...sizeRatios];
                            newRatios[idx].ratio = Number(e.target.value) || 0;
                            setSizeRatios(newRatios);
                          }}
                          className="text-center"
                        />
                      </div>
                    ))}
                  </div>
                  <div className="mt-2 text-right text-sm text-gray-500">
                    尺码比例之和: <span className="font-bold text-blue-600">{sizeRatios.reduce((sum, s) => sum + s.ratio, 0)}</span>
                  </div>
                </div>

                {/* 布（颜色）设置 */}
                <div className="bg-green-50 p-4 rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-sm font-medium">布配置（每个布 = 一个颜色）</label>
                    <span className="text-xs text-green-600">添加多个布，每个布可设置不同层数</span>
                  </div>
                  
                  {/* 添加布按钮 */}
                  <div className="flex flex-wrap gap-2 mb-4 items-center">
                    <span className="text-sm text-gray-600">添加布:</span>
                    {availableColors.map((color: any) => (
                      <Button
                        key={color.id}
                        variant="outline"
                        size="sm"
                        onClick={() => addFabric(color.id, color.name)}
                        style={{ 
                          backgroundColor: color.name === '黑色' ? '#000' : 
                            color.name === '白色' ? '#fff' : 
                            color.name === '红色' ? '#fee2e2' :
                            color.name === '蓝色' ? '#dbeafe' :
                            color.name === '灰色' ? '#f3f4f6' :
                            color.name === '卡其' ? '#fef3c7' : '#f3f4f6',
                          color: color.name === '黑色' ? '#fff' : '#374151',
                          borderColor: '#e5e7eb'
                        }}
                      >
                        + {color.name}
                      </Button>
                    ))}
                    
                    {/* 添加颜色按钮 */}
                    {!showAddColorInput ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowAddColorInput(true)}
                        className="border-dashed border-gray-400 text-gray-600"
                      >
                        + 添加颜色
                      </Button>
                    ) : (
                      <div className="flex items-center gap-2">
                        <Input
                          placeholder="输入颜色名称"
                          value={newColorName}
                          onChange={(e) => setNewColorName(e.target.value)}
                          className="w-28 h-8 text-sm"
                          onKeyDown={(e) => e.key === 'Enter' && addCustomColor()}
                          autoFocus
                        />
                        <Button
                          size="sm"
                          className="h-8 px-2"
                          onClick={addCustomColor}
                        >
                          确定
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 px-2"
                          onClick={() => {
                            setShowAddColorInput(false);
                            setNewColorName('');
                          }}
                        >
                          取消
                        </Button>
                      </div>
                    )}
                  </div>

                  {/* 布列表 */}
                  {fabrics.length > 0 && (
                    <div className="space-y-2">
                      {fabrics.map((fabric, idx) => (
                        <div key={fabric.id} className="flex items-center gap-3 bg-white p-3 rounded-lg">
                          <span className="text-sm font-medium text-gray-700 w-16">{getFabricDisplayName(fabric, idx)}</span>
                          <div className="flex items-center gap-2 flex-1">
                            <span className="text-sm text-gray-500">层数:</span>
                            <Input
                              type="number"
                              min={1}
                              value={fabric.layerCount}
                              onChange={(e) => updateFabricLayer(fabric.id, Number(e.target.value))}
                              className="w-20 text-center"
                            />
                          </div>
                          <div className="text-sm text-gray-600">
                            = {fabric.layerCount * sizeRatios.reduce((sum, s) => sum + s.ratio, 0)} 件
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeFabric(fabric.id)}
                            className="text-red-500 hover:text-red-700"
                          >
                            删除
                          </Button>
                        </div>
                      ))}
                      <div className="text-right text-sm font-medium text-green-700 pt-2 border-t">
                        每床合计: {totalPerBed} 件
                      </div>
                    </div>
                  )}
                </div>

                {/* 预览 - 每床分布 */}
                <div className="border rounded-lg overflow-hidden">
                  <div className="bg-gray-100 px-4 py-2 font-medium text-sm">
                    每床分布预览（共 {totalPerBed} 件）
                  </div>
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-3 py-2 text-left">尺码</th>
                        <th className="px-3 py-2 text-left">颜色</th>
                        <th className="px-3 py-2 text-right">数量</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bedDistribution.map((item, idx) => (
                        <tr key={idx} className="border-t">
                          <td className="px-3 py-2">
                            <Badge variant="outline">{item.sizeName}</Badge>
                          </td>
                          <td className="px-3 py-2">
                            <Badge variant="outline">{item.colorName}</Badge>
                          </td>
                          <td className="px-3 py-2 text-right font-medium">{item.quantity}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-gray-50">
                      <tr className="border-t">
                        <td className="px-3 py-2 font-medium" colSpan={2}>每床合计</td>
                        <td className="px-3 py-2 text-right font-bold">{totalPerBed} 件</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>

                {/* 部位设置 */}
                <div className="bg-orange-50 p-4 rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-sm font-medium">部位</label>
                    <span className="text-xs text-orange-600">添加部位后点击生成分包</span>
                  </div>
                  
                  {/* 已添加的部位 */}
                  {parts.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-3">
                      {parts.map((part) => (
                        <Badge 
                          key={part.id} 
                          variant="secondary"
                          className="px-3 py-1 text-sm flex items-center gap-2"
                        >
                          {part.name}
                          <button
                            onClick={() => removePart(part.id)}
                            className="text-gray-500 hover:text-red-500 ml-1"
                          >
                            ×
                          </button>
                        </Badge>
                      ))}
                    </div>
                  )}
                  
                  {/* 添加部位 */}
                  {!showAddPartInput ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowAddPartInput(true)}
                      className="border-dashed border-gray-400 text-gray-600"
                    >
                      + 添加部位
                    </Button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <Input
                        placeholder="输入部位名称，如前片、后片、袖子..."
                        value={newPartName}
                        onChange={(e) => setNewPartName(e.target.value)}
                        className="flex-1 h-9"
                        onKeyDown={(e) => e.key === 'Enter' && addPart()}
                        autoFocus
                      />
                      <Button
                        size="sm"
                        className="h-9"
                        onClick={addPart}
                      >
                        添加
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-9"
                        onClick={() => {
                          setShowAddPartInput(false);
                          setNewPartName('');
                        }}
                      >
                        取消
                      </Button>
                    </div>
                  )}
                </div>
              </>
            )}

            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-sm text-blue-700">
                系统将根据您设置的尺码比例和颜色比例生成分包，每床生成一个分包。
                <br />
                二维码将包含：款号、颜色、尺码、数量、床号、包号。
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setShowCreateDialog(false)}>
                取消
              </Button>
              <Button 
                className="flex-1" 
                disabled={!createStyleCode || !bedNo || totalPerBed === 0 || parts.length === 0}
                onClick={handleGeneratePackages}
              >
                生成分包
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
