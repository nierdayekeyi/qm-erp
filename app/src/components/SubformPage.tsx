// 支持主表 + 子表（多行明细）的通用 CRUD 页面组件
import { useState, useEffect, useCallback, useMemo } from 'react';
import { Search, Plus, Download, Pencil, Trash2, ChevronLeft, ChevronRight, X, PlusCircle, Maximize2, Minimize2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerClose } from '@/components/ui/drawer';
import { dbGetAll, dbPut, dbDelete } from '@/lib/db';
import { generateBillNo, calculateSubformTotal, calculateSubformAmount, handleReturnLinkage, BILL_PREFIX } from '@/lib/erp-service';

// ── 字段类型定义 ────────────────────────────────────────────────

export interface FieldConfig {
  key: string;
  label: string;
  type?: 'text' | 'number' | 'date' | 'select' | 'textarea' | 'money' | 'button';
  width?: number;
  options?: { label: string; value: string }[];
  required?: boolean;
  readOnly?: boolean;
}

export interface SubformConfig {
  key: string;          // 存储在主记录上的 key，如 "items"
  label: string;        // 子表标题，如 "服装销售明细"
  fields: FieldConfig[];
}

// 客户/往来单位选择配置
export interface SelectCustomerConfig {
  // 选择后填充到表单的字段映射 { 表单字段名: API返回字段名 }
  fills: Record<string, string>;
}

// ── 业务钩子类型 ────────────────────────────────────────────────

export type BillType = '销售订单' | '服装销售' | '退货管理' | '发货账本' | '收货账本' | '成品入库' | '成衣进货' | '成衣退货' | '生产计划' | '裁剪领料' | '面料订货' | '面料进货' | '面料退货' | '收款单' | '付款单' | '横机发货' | '横机收货' | '套口发货' | '套口收货' | '缩绒发货' | '缩绒收货' | '整烫发货' | '整烫收货' | '后道收货' | '后道报废' | '后道返工';

export interface ErpHooks {
  // 保存前钩子：返回处理后的数据
  beforeSave?: (record: Record<string, any>) => Promise<Record<string, any>> | Record<string, any>;
  // 保存后钩子：处理联动逻辑
  afterSave?: (record: Record<string, any>, isNew: boolean) => Promise<void>;
  // 自动生成编号的字段名（默认会根据storeName自动推断）
  noField?: string;
  // 自动计算数量合计的字段名
  quantityField?: string;
  // 自动计算金额合计的字段名
  amountField?: string;
}

interface SubformPageProps {
  title: string;
  storeName: string;
  fields: FieldConfig[];          // 主表字段
  subform: SubformConfig;         // 子表配置
  // 主表列表页只显示部分字段（可选，不传则显示全部）
  listFields?: string[];
  canAdd?: boolean;
  canEdit?: boolean;
  canDelete?: boolean;
  defaultSortKey?: string;
  // 客户选择配置（传入则表单显示"选择客户"按钮）
  selectCustomerConfig?: SelectCustomerConfig;
  // ERP业务钩子
  erpHooks?: ErpHooks;
}

// ── 工具函数 ────────────────────────────────────────────────────

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  if (isNaN(d.getTime())) return String(date);
  return d.toLocaleDateString('zh-CN');
}

function formatMoney(amount: number): string {
  return `¥${(amount || 0).toFixed(2)}`;
}

function emptyRow(fields: FieldConfig[]): Record<string, any> {
  const row: Record<string, any> = { _rowId: generateId() };
  fields.forEach(f => { row[f.key] = f.type === 'number' || f.type === 'money' ? 0 : ''; });
  return row;
}

function renderValue(item: any, field: FieldConfig) {
  const v = item[field.key];
  if (field.type === 'money') return formatMoney(v || 0);
  if (field.type === 'date' && v) return formatDate(v);
  if (field.options) {
    const opt = field.options.find(o => o.value === v);
    return opt ? opt.label : (v ?? '-');
  }
  return v ?? '-';
}

// ── 单个字段输入控件 ─────────────────────────────────────────────

function FieldInput({
  field, value, onChange,
}: {
  field: FieldConfig;
  value: any;
  onChange: (v: any) => void;
}) {
  if (field.readOnly) {
    return (
      <Input
        value={value ?? ''}
        readOnly
        className="bg-gray-50 cursor-not-allowed"
      />
    );
  }
  if (field.type === 'textarea') {
    return (
      <textarea
        className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm min-h-[72px] focus:outline-none focus:ring-2 focus:ring-ring"
        value={value ?? ''}
        onChange={e => onChange(e.target.value)}
        placeholder={`请输入${field.label}`}
      />
    );
  }
  if (field.type === 'select' && field.options) {
    return (
      <select
        className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        value={value ?? ''}
        onChange={e => onChange(e.target.value)}
      >
        <option value="">请选择</option>
        {field.options.map(o => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    );
  }
  return (
    <Input
      type={
        field.type === 'number' || field.type === 'money'
          ? 'number'
          : field.type === 'date'
          ? 'date'
          : 'text'
      }
      value={value ?? ''}
      onChange={e =>
        onChange(
          field.type === 'number' || field.type === 'money'
            ? e.target.value === '' ? '' : Number(e.target.value)
            : e.target.value
        )
      }
      step={field.type === 'money' ? '0.01' : undefined}
      placeholder={`请输入${field.label}`}
    />
  );
}

// ── 子表编辑器（内嵌在 Dialog 中） ──────────────────────────────

function SubformEditor({
  config,
  rows,
  onChange,
  onMaximize,
}: {
  config: SubformConfig;
  rows: Record<string, any>[];
  onChange: (rows: Record<string, any>[]) => void;
  onMaximize?: () => void;
}) {
  const addRow = () => onChange([...rows, emptyRow(config.fields)]);
  const removeRow = (idx: number) => onChange(rows.filter((_, i) => i !== idx));
  const updateRow = (idx: number, key: string, val: any) => {
    const next = rows.map((r, i) =>
      i === idx ? { ...r, [key]: val } : r
    );
    onChange(next);
  };

  return (
    <div className="mt-4 border rounded-md overflow-hidden">
      <div className="flex items-center justify-between bg-blue-50 px-4 py-2 border-b">
        <span className="text-sm font-semibold text-blue-700">{config.label}</span>
        <div className="flex items-center gap-1">
          {onMaximize && (
            <Button type="button" variant="ghost" size="sm" className="gap-1 h-7 text-xs px-2" onClick={onMaximize}>
              <Maximize2 className="w-3.5 h-3.5" />
              全屏
            </Button>
          )}
          <Button type="button" variant="outline" size="sm" className="gap-1 h-7 text-xs" onClick={addRow}>
            <PlusCircle className="w-3.5 h-3.5" />
            添加行
          </Button>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="px-4 py-6 text-center text-sm text-gray-400">暂无明细，点击"添加行"</div>
      ) : (
        <div className="overflow-auto max-h-64">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b">
                <th className="px-2 py-2 text-left text-gray-500 w-8 font-medium">#</th>
                {config.fields.map(f => (
                  <th key={f.key} className="px-2 py-2 text-left text-gray-500 font-medium whitespace-nowrap"
                      style={f.width ? { minWidth: f.width } : { minWidth: 80 }}>
                    {f.label}{f.required && <span className="text-red-500 ml-0.5">*</span>}
                  </th>
                ))}
                <th className="px-2 py-2 text-center text-gray-500 w-8 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, idx) => (
                <tr key={row._rowId || idx} className="border-b hover:bg-gray-50">
                  <td className="px-2 py-1.5 text-gray-400 text-center">{idx + 1}</td>
                  {config.fields.map(f => (
                    <td key={f.key} className="px-1 py-1">
                      <FieldInput
                        field={f}
                        value={row[f.key]}
                        onChange={v => updateRow(idx, f.key, v)}
                      />
                    </td>
                  ))}
                  <td className="px-2 py-1.5 text-center">
                    <button
                      type="button"
                      onClick={() => removeRow(idx)}
                      className="text-red-400 hover:text-red-600 transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ── 子表全屏抽屉 ────────────────────────────────────────────────

function SubformDrawer({ config, rows, onChange, open, onClose }: {
  config: SubformConfig;
  rows: Record<string, any>[];
  onChange: (rows: Record<string, any>[]) => void;
  open: boolean;
  onClose: () => void;
}) {
  const addRow = () => onChange([...rows, emptyRow(config.fields)]);
  const removeRow = (idx: number) => onChange(rows.filter((_, i) => i !== idx));
  const updateRow = (idx: number, key: string, val: any) => {
    const next = rows.map((r, i) => i === idx ? { ...r, [key]: val } : r);
    onChange(next);
  };

  return (
    <Drawer open={open} onOpenChange={(o) => !o && onClose()}>
      <DrawerContent direction="right" className="!fixed !inset-0 !w-full !h-full !max-w-full !m-0 !rounded-none flex flex-col">
        <DrawerHeader className="flex flex-row items-center justify-between shrink-0 border-b px-4 py-3">
          <DrawerTitle className="text-blue-700">{config.label}</DrawerTitle>
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" size="sm" className="gap-1 h-8 text-xs" onClick={addRow}>
              <PlusCircle className="w-3.5 h-3.5" />
              添加行
            </Button>
            <DrawerClose asChild>
              <Button type="button" variant="ghost" size="sm" className="h-8 text-xs">
                <X className="w-4 h-4 mr-1" />
                关闭
              </Button>
            </DrawerClose>
          </div>
        </DrawerHeader>
        <div className="flex-1 overflow-auto p-4">
          {rows.length === 0 ? (
            <div className="py-12 text-center text-gray-400">暂无明细，点击"添加行"</div>
          ) : (
            <div className="overflow-auto h-full">
              <table className="w-full text-xs border-collapse">
                <thead className="sticky top-0 bg-white z-10">
                  <tr className="bg-blue-50 border-b">
                    <th className="px-3 py-3 text-left text-gray-600 w-10 font-medium">#</th>
                    {config.fields.map(f => (
                      <th key={f.key} className="px-3 py-3 text-left text-gray-600 font-medium whitespace-nowrap"
                          style={f.width ? { minWidth: f.width } : { minWidth: 100 }}>
                        {f.label}{f.required && <span className="text-red-500 ml-0.5">*</span>}
                      </th>
                    ))}
                    <th className="px-3 py-3 text-center text-gray-600 w-10 font-medium"></th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, idx) => (
                    <tr key={row._rowId || idx} className="border-b hover:bg-gray-50">
                      <td className="px-3 py-2 text-gray-400 text-center">{idx + 1}</td>
                      {config.fields.map(f => (
                        <td key={f.key} className="px-2 py-2">
                          <FieldInput field={f} value={row[f.key]} onChange={v => updateRow(idx, f.key, v)} />
                        </td>
                      ))}
                      <td className="px-3 py-2 text-center">
                        <button type="button" onClick={() => removeRow(idx)} className="text-red-400 hover:text-red-600">
                          <X className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </DrawerContent>
    </Drawer>
  );
}

// ── 主组件 ──────────────────────────────────────────────────────

export default function SubformPage({
  title, storeName, fields, subform,
  listFields,
  canAdd = true, canEdit = true, canDelete = true,
  defaultSortKey,
  selectCustomerConfig,
  erpHooks,
}: SubformPageProps) {
  const {
    beforeSave,
    afterSave,
    noField: customNoField,
    quantityField: customQuantityField,
    amountField: customAmountField,
  } = erpHooks || {};
  const [data, setData] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [subRows, setSubRows] = useState<Record<string, any>>([]);
  const [subformMaximized, setSubformMaximized] = useState(false);
  const [page, setPage] = useState(1);
  const pageSize = 20;

  // 客户选择弹窗
  const [customerOpen, setCustomerOpen] = useState(false);
  const [customerList, setCustomerList] = useState<any[]>([]);
  const [customerLoading, setCustomerLoading] = useState(false);
  const [customerSearch, setCustomerSearch] = useState('');

  const openCustomerPicker = async () => {
    setCustomerOpen(true);
    setCustomerSearch('');
    setCustomerLoading(true);
    try {
      const res = await fetch('/api/crud/往来单位?pageSize=999');
      const json = await res.json();
      // 过滤出客户类型（单位类型 = '客户'，可配置）
      const customers = (Array.isArray(json) ? json : []).filter(
        (c: any) => c['单位类型'] === (selectCustomerConfig?.contactType ?? '客户')
      );
      setCustomerList(customers);
    } catch {
      setCustomerList([]);
    } finally {
      setCustomerLoading(false);
    }
  };

  const handleSelectCustomer = (c: any) => {
    if (selectCustomerConfig?.fills) {
      setFormData(prev => {
        const next = { ...prev };
        Object.entries(selectCustomerConfig.fills).forEach(([formKey, apiKey]) => {
          let val = c[apiKey] ?? '';
          // 城市字段是 {province, city} 对象，取 city 字段
          if (formKey === '城市' && typeof val === 'object' && val !== null) {
            val = val.city ?? val.province ?? '';
          }
          next[formKey] = val;
        });
        return next;
      });
    }
    setCustomerOpen(false);
  };

  const filteredCustomers = customerSearch.trim()
    ? customerList.filter((c: any) =>
        c.name?.toLowerCase().includes(customerSearch.toLowerCase())
      )
    : customerList;

  // 列表中显示的主表字段
  const displayFields = useMemo(() => {
    if (!listFields || listFields.length === 0) return fields;
    return fields.filter(f => listFields.includes(f.key));
  }, [fields, listFields]);

  const loadData = useCallback(async () => {
    try {
      const items = await dbGetAll(storeName);
      setData(items || []);
    } catch (e) {
      console.error('加载数据失败:', e);
      setData([]);
    }
  }, [storeName]);

  useEffect(() => { loadData(); }, [loadData]);

  const filtered = useMemo(() => {
    if (!search.trim()) return data;
    const s = search.toLowerCase();
    return data.filter((item: any) =>
      fields.some(f => {
        const v = item[f.key];
        return v !== undefined && v !== null && String(v).toLowerCase().includes(s);
      })
    );
  }, [data, search, fields]);

  const sorted = useMemo(() => {
    const arr = [...filtered];
    if (defaultSortKey) {
      arr.sort((a, b) => String(a[defaultSortKey] || '').localeCompare(String(b[defaultSortKey] || ''), 'zh-CN'));
    }
    return arr;
  }, [filtered, defaultSortKey]);

  const totalPages = Math.ceil(sorted.length / pageSize) || 1;
  const paged = sorted.slice((page - 1) * pageSize, page * pageSize);

  // 自动生成编号字段名
  const getNoFieldName = () => {
    if (customNoField) return customNoField;
    // 根据storeName推断
    const noFieldMap: Record<string, string> = {
      '销售订单': '订单编号', '服装销售': '销售单编号', '退货管理': '退单编号',
      '发货账本': '发货编号', '收货账本': '收货编号', '成品入库': '入库编号',
      '成衣进货': '进货编号', '成衣退货': '退货编号', '生产计划': '计划编号',
      '裁剪领料': '领料单号', '面料订货': '订货单号', '面料进货': '进货单号',
      '面料退货': '退货单号', '收款单': '收款编号', '付款单': '付款编号',
    };
    return noFieldMap[storeName] || '编号';
  };

  const openAdd = async () => {
    setEditingItem(null);
    const init: Record<string, any> = { id: generateId() };
    fields.forEach(f => { init[f.key] = f.type === 'number' || f.type === 'money' ? 0 : ''; });
    
    // 自动生成编号
    const noFieldName = getNoFieldName();
    if (BILL_PREFIX[storeName] && !init[noFieldName]) {
      try {
        init[noFieldName] = await generateBillNo(storeName);
      } catch (e) {
        console.warn('编号生成失败:', e);
      }
    }
    
    setFormData(init);
    setSubRows([emptyRow(subform.fields)]);
    setDialogOpen(true);
  };

  const openEdit = (item: any) => {
    setEditingItem(item);
    setFormData({ ...item });
    // 子表数据存在主记录的 subform.key 字段里
    const existing = item[subform.key];
    setSubRows(Array.isArray(existing) && existing.length > 0
      ? existing
      : [emptyRow(subform.fields)]);
    setDialogOpen(true);
  };

  const handleSave = async () => {
    try {
      let record = { ...formData, [subform.key]: subRows };
      const isNew = !editingItem;

      // 自动计算数量合计
      if (customQuantityField || record['数量合计'] !== undefined) {
        const qtyField = customQuantityField || '数量合计';
        record[qtyField] = calculateSubformTotal(subRows);
      }

      // 自动计算金额合计
      if (customAmountField || record['金额合计'] !== undefined) {
        const amtField = customAmountField || '金额合计';
        record[amtField] = calculateSubformAmount(subRows);
      }

      // 调用保存前钩子
      if (beforeSave) {
        record = await beforeSave(record);
      }

      await dbPut(storeName, record);

      // 调用保存后钩子
      if (afterSave) {
        await afterSave(record, isNew);
      }

      setDialogOpen(false);
      loadData();
    } catch (e) {
      console.error('保存失败:', e);
    }
  };

  const handleDelete = async (item: any) => {
    if (!confirm('确定删除此记录？')) return;
    try {
      await dbDelete(storeName, item.id);
      loadData();
    } catch (e) {
      console.error('删除失败:', e);
    }
  };

  const handleExport = () => {
    // 导出主表 + 子表展开行
    const mainHeaders = displayFields.map(f => f.label);
    const subHeaders = subform.fields.map(f => f.label);
    const header = [...mainHeaders, ...subHeaders].join(',');
    const rows: string[] = [];
    sorted.forEach(item => {
      const mainCells = displayFields.map(f => {
        const v = item[f.key];
        if (f.type === 'money') return formatMoney(v || 0);
        if (f.type === 'date' && v) return formatDate(v);
        return `"${String(v ?? '').replace(/"/g, '""')}"`;
      });
      const subItems: any[] = Array.isArray(item[subform.key]) ? item[subform.key] : [];
      if (subItems.length === 0) {
        rows.push(mainCells.concat(subform.fields.map(() => '')).join(','));
      } else {
        subItems.forEach((row, i) => {
          const subCells = subform.fields.map(f => {
            const v = row[f.key];
            if (f.type === 'money') return formatMoney(v || 0);
            return `"${String(v ?? '').replace(/"/g, '""')}"`;
          });
          // 第一行显示主表，后续行主表留空
          rows.push(i === 0
            ? mainCells.concat(subCells).join(',')
            : mainCells.map(() => '').concat(subCells).join(',')
          );
        });
      }
    });
    const csv = '\uFEFF' + header + '\n' + rows.join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `${title}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      {/* 搜索 & 操作栏 */}
      <div className="flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="搜索..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            className="pl-10"
          />
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="gap-2" onClick={handleExport}>
            <Download className="w-4 h-4" />
            导出
          </Button>
          {canAdd && (
            <Button className="gap-2" onClick={openAdd}>
              <Plus className="w-4 h-4" />
              新建
            </Button>
          )}
        </div>
      </div>

      {/* 主表列表 */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-gray-50">
                  <th className="px-4 py-3 text-left font-medium text-gray-600 w-12">序号</th>
                  {displayFields.map(f => (
                    <th key={f.key}
                        className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap"
                        style={f.width ? { width: f.width, minWidth: f.width } : undefined}>
                      {f.label}
                    </th>
                  ))}
                  <th className="px-4 py-3 text-center font-medium text-gray-600 whitespace-nowrap">
                    明细行数
                  </th>
                  {(canEdit || canDelete) && (
                    <th className="px-4 py-3 text-center font-medium text-gray-600 w-28">操作</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {paged.length === 0 ? (
                  <tr>
                    <td colSpan={displayFields.length + 3} className="px-4 py-12 text-center text-gray-400">
                      暂无数据
                    </td>
                  </tr>
                ) : (
                  paged.map((item, idx) => {
                    const subItems = Array.isArray(item[subform.key]) ? item[subform.key] : [];
                    return (
                      <tr key={item.id || idx} className="border-b hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3 text-gray-500">{(page - 1) * pageSize + idx + 1}</td>
                        {displayFields.map(f => (
                          <td key={f.key} className="px-4 py-3 whitespace-nowrap">
                            {renderValue(item, f)}
                          </td>
                        ))}
                        <td className="px-4 py-3 text-center">
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 text-blue-700 text-xs font-semibold">
                            {subItems.length}
                          </span>
                        </td>
                        {(canEdit || canDelete) && (
                          <td className="px-4 py-3">
                            <div className="flex items-center justify-center gap-1">
                              {canEdit && (
                                <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => openEdit(item)}>
                                  <Pencil className="w-4 h-4 text-blue-600" />
                                </Button>
                              )}
                              {canDelete && (
                                <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => handleDelete(item)}>
                                  <Trash2 className="w-4 h-4 text-red-500" />
                                </Button>
                              )}
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t">
              <span className="text-sm text-gray-500">
                共 {sorted.length} 条，第 {page}/{totalPages} 页
              </span>
              <div className="flex items-center gap-1">
                <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 客户选择弹窗 */}
      <Dialog open={customerOpen} onOpenChange={setCustomerOpen}>
        <DialogContent className="max-w-2xl max-h-[70vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>选择客户</DialogTitle>
          </DialogHeader>
          <div className="relative flex-1 min-h-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="搜索客户名称..."
              value={customerSearch}
              onChange={e => setCustomerSearch(e.target.value)}
              className="pl-10 mb-3"
              autoFocus
            />
            {customerLoading ? (
              <div className="text-center py-8 text-gray-400">加载中...</div>
            ) : filteredCustomers.length === 0 ? (
              <div className="text-center py-8 text-gray-400">暂无客户数据</div>
            ) : (
              <div className="overflow-auto max-h-[50vh] border rounded-md">
                <table className="w-full text-sm">
                  <thead className="sticky top-0 bg-gray-50">
                    <tr className="border-b">
                      <th className="px-3 py-2 text-left text-gray-500 font-medium">客户名称</th>
                      <th className="px-3 py-2 text-left text-gray-500 font-medium">品牌</th>
                      <th className="px-3 py-2 text-left text-gray-500 font-medium">城市</th>
                      <th className="px-3 py-2 text-left text-gray-500 font-medium">手机</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCustomers.map((c: any) => (
                      <tr
                        key={c.id}
                        className="border-b cursor-pointer hover:bg-blue-50 transition-colors"
                        onClick={() => handleSelectCustomer(c)}
                      >
                        <td className="px-3 py-2 font-medium">{c.name ?? '-'}</td>
                        <td className="px-3 py-2">{c.brand ?? '-'}</td>
                        <td className="px-3 py-2">{c.city ?? '-'}</td>
                        <td className="px-3 py-2">{c.phone ?? '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* 新建/编辑 Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-[95vw] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingItem ? `编辑${title}` : `新建${title}`}</DialogTitle>
          </DialogHeader>

          {/* 主表字段 */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 py-2">
            {fields.map(f => (
              f.type === 'button' ? (
                <div key={f.key} className="flex items-end">
                  <Button
                    type="button"
                    variant="outline"
                    className="h-9"
                    onClick={openCustomerPicker}
                  >
                    {f.label}
                  </Button>
                </div>
              ) : (
                <div key={f.key} className={f.type === 'textarea' ? 'sm:col-span-2' : ''}>
                  <Label className="mb-1.5 block text-sm font-medium">
                    {f.label}{f.required && <span className="text-red-500 ml-0.5">*</span>}
                  </Label>
                  <FieldInput
                    field={f}
                    value={formData[f.key]}
                    onChange={v => setFormData(prev => ({ ...prev, [f.key]: v }))}
                  />
                </div>
              )
            ))}
          </div>

          {/* 子表 */}
          <SubformEditor
            config={subform}
            rows={subRows}
            onChange={setSubRows}
            onMaximize={() => setSubformMaximized(true)}
          />

          {/* 子表全屏抽屉 */}
          <SubformDrawer
            config={subform}
            rows={subRows}
            onChange={setSubRows}
            open={subformMaximized}
            onClose={() => setSubformMaximized(false)}
          />

          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>取消</Button>
            <Button onClick={handleSave}>保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
