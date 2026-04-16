import { useState } from 'react';
import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export interface ColumnDef {
  key: string;
  label: string;
  sortable?: boolean;
  show?: boolean;  // 默认 true，设为 false 隐藏列
  render?: (value: any, item: any) => React.ReactNode;
}

export interface DataTableProps {
  columns: ColumnDef[];
  data: any[];
  pageSize?: number;
  renderActions?: (item: any) => React.ReactNode;
  emptyText?: string;
  /** 数据字段路径，如 'data' 表示从 item.data 取值 */
  dataKey?: string;
  /** 展开行渲染：返回展开区域的内容，传入当前行数据 */
  expandedRowRender?: (item: any) => React.ReactNode;
}

const PAGE_SIZE_OPTIONS = [20, 40, 60, 80, 100, 120, 140, 160, 180, 200];

export function DataTable({ columns, data, pageSize: defaultPageSize = 20, renderActions, emptyText = '暂无数据', dataKey, expandedRowRender }: DataTableProps) {
  // 获取字段值
  const getValue = (item: any, key: string) => {
    if (dataKey) {
      return item[dataKey]?.[key] ?? item[key] ?? '-';
    }
    return item[key] ?? '-';
  };
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const sorted = [...data].sort((a, b) => {
    if (!sortKey) return 0;
    const va = getValue(a, sortKey);
    const vb = getValue(b, sortKey);
    if (typeof va === 'object' && typeof vb === 'object') {
      const cmp = String(va?.province || va?.city || '').localeCompare(String(vb?.province || vb?.city || ''), 'zh-CN');
      return sortDir === 'asc' ? cmp : -cmp;
    }
    const cmp = String(va ?? '').localeCompare(String(vb ?? ''), 'zh-CN');
    return sortDir === 'asc' ? cmp : -cmp;
  });

  const totalPages = Math.ceil(sorted.length / pageSize) || 1;
  const paged = sorted.slice((page - 1) * pageSize, page * pageSize);

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
    setPage(1);
  };

  const handlePageSizeChange = (val: string) => {
    setPageSize(Number(val));
    setPage(1);
  };

  return (
    <Card className="rounded-none">
      <CardContent className="p-0">
        <div className="overflow-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-gray-50">
                <th className="px-4 py-2 text-left font-medium text-gray-600 w-12">序号</th>
                {columns.filter(col => col.show !== false).map(col => (
                  <th
                    key={col.key}
                    className={`px-4 py-2 text-left font-medium text-gray-600 whitespace-nowrap ${col.sortable ? 'cursor-pointer hover:text-gray-900 select-none group' : ''}`}
                    onClick={() => col.sortable && handleSort(col.key)}
                  >
                    <div className="flex items-center gap-1">
                      <span>{col.label}</span>
                      {col.sortable && (
                        <span className="opacity-40 group-hover:opacity-100 transition-opacity">
                          {sortKey === col.key
                            ? sortDir === 'asc' ? <ArrowUp className="w-3 h-3 text-teal-600" /> : <ArrowDown className="w-3 h-3 text-teal-600" />
                            : <ArrowUpDown className="w-3 h-3" />}
                        </span>
                      )}
                    </div>
                  </th>
                ))}
                {renderActions && <th className="px-4 py-2 text-center font-medium text-gray-600 w-28">操作</th>}
              </tr>
            </thead>
            <tbody>
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={columns.length + (renderActions ? 2 : 1)} className="px-4 py-12 text-center text-gray-400">
                    {emptyText}
                  </td>
                </tr>
              ) : (
                paged.map((item, idx) => {
                  const rowId = item.id || idx;
                  const isExpanded = expandedId === rowId;
                  return (
                    <>
                      <tr
                        key={rowId}
                        className={`border-b transition-colors ${expandedRowRender ? 'cursor-pointer hover:bg-gray-50' : ''} ${isExpanded ? 'bg-teal-50' : ''}`}
                        onClick={() => expandedRowRender && setExpandedId(isExpanded ? null : rowId)}
                      >
                        <td className="px-4 py-2 text-gray-500">
                          <div className="flex items-center gap-2">
                            {expandedRowRender && (
                              <span className={`text-gray-400 transition-transform ${isExpanded ? 'rotate-90' : ''}`}>▶</span>
                            )}
                            {(page - 1) * pageSize + idx + 1}
                          </div>
                        </td>
                        {columns.filter(col => col.show !== false).map(col => (
                          <td key={col.key} className="px-4 py-2 whitespace-nowrap">
                            {col.render ? col.render(getValue(item, col.key), item) : getValue(item, col.key)}
                          </td>
                        ))}
                        {renderActions && (
                          <td className="px-4 py-2" onClick={e => e.stopPropagation()}>
                            <div className="flex items-center justify-center gap-1">
                              {renderActions(item)}
                            </div>
                          </td>
                        )}
                      </tr>
                      {isExpanded && expandedRowRender && (
                        <tr key={`${rowId}-expanded`} className="bg-teal-50/30">
                          <td colSpan={columns.length + (renderActions ? 2 : 1)} className="px-4 py-3">
                            {expandedRowRender(item)}
                          </td>
                        </tr>
                      )}
                    </>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {sorted.length > 0 && (
          <div className="flex items-center justify-between px-4 py-2 border-t">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">共 {sorted.length} 条</span>
              <Select value={String(pageSize)} onValueChange={handlePageSizeChange}>
                <SelectTrigger className="w-24 h-8 rounded-none text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-none">
                  {PAGE_SIZE_OPTIONS.map(n => (
                    <SelectItem key={n} value={String(n)}>{n} 条/页</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="sm"
                className="w-8 h-8 p-0 rounded-none"
                disabled={page <= 1}
                onClick={() => setPage(p => p - 1)}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <span className="text-sm text-gray-700 px-1">
                {page} / {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                className="w-8 h-8 p-0 rounded-none"
                disabled={page >= totalPages}
                onClick={() => setPage(p => p + 1)}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
