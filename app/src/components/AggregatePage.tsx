import { useState, useEffect, useCallback, useMemo } from 'react';
import { getAllRecords } from '@/lib/db';
import { ArrowUpDown, ChevronDown, ChevronRight, Download } from 'lucide-react';

type FieldConfig = { key: string; label: string; width?: number; type?: 'text' | 'number' | 'money' | 'date' };

interface AggregateConfig {
  title: string;
  sourceStore: string;
  mode: 'expand' | 'aggregate';
  /** 子表展开模式：父表字段 */
  parentFields: FieldConfig[];
  /** 子表字段 */
  subformKey: string;
  subformFields: FieldConfig[];
  /** 聚合模式：分组字段 */
  groupBy?: string[];
  /** 聚合模式：求和字段 */
  sumFields?: string[];
  /** 默认排序 */
  defaultSortKey?: string;
}

function formatCell(val: unknown, type?: string): string {
  if (val === null || val === undefined || val === '') return '—';
  if (type === 'money') return Number(val).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (type === 'number') return Number(val).toLocaleString();
  return String(val);
}

function downloadCSV(rows: Record<string, unknown>[], filename: string) {
  if (rows.length === 0) return;
  const keys = Object.keys(rows[0]);
  const header = keys.join(',');
  const lines = rows.map(r => keys.map(k => `"${r[k] ?? ''}"`).join(','));
  const csv = [header, ...lines].join('\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filename}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function AggregatePage({ config }: { config: AggregateConfig }) {
  const [data, setData] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortKey, setSortKey] = useState<string>('');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  useEffect(() => {
    getAllRecords(config.sourceStore).then(records => {
      if (config.mode === 'expand') {
        // 展开：每个父记录的子表行展开为独立行
        const rows: Record<string, unknown>[] = [];
        for (const rec of records as Record<string, unknown>[]) {
          const subItems: Record<string, unknown>[] = (rec[config.subformKey] as Record<string, unknown>[]) || [];
          for (const item of subItems) {
            const row: Record<string, unknown> = { _id: `${rec.id}_${item._rowId || rows.length}` };
            for (const f of config.parentFields) {
              row[f.key] = rec[f.key];
            }
            for (const f of config.subformFields) {
              row[f.key] = item[f.key];
            }
            rows.push(row);
          }
        }
        setData(rows);
      } else {
        // 聚合：按 groupBy 分组，sumFields 求和
        const groups = new Map<string, Record<string, unknown>>();
        for (const rec of records as Record<string, unknown>[]) {
          const subItems: Record<string, unknown>[] = (rec[config.subformKey] as Record<string, unknown>[]) || [];
          for (const item of subItems) {
            const keyParts = config.groupBy!.map(k => item[k] ?? rec[k] ?? '');
            const key = keyParts.join('||');
            if (!groups.has(key)) {
              const init: Record<string, unknown> = { _id: key };
              for (const k of config.groupBy!) {
                init[k] = item[k] ?? rec[k] ?? '';
              }
              for (const s of config.sumFields || []) {
                init[s] = 0;
              }
              groups.set(key, init);
            }
            const g = groups.get(key)!;
            for (const s of config.sumFields || []) {
              g[s] = (Number(g[s]) || 0) + (Number(item[s]) || 0);
            }
          }
        }
        setData(Array.from(groups.values()));
      }
      setLoading(false);
    });
  }, [config]);

  // 所有列
  const allColumns = useMemo(() => {
    if (config.mode === 'expand') {
      return [...config.parentFields, ...config.subformFields];
    }
    const cols: FieldConfig[] = [];
    if (config.groupBy) {
      for (const k of config.groupBy) {
        cols.push({ key: k, label: k, width: 100 });
      }
    }
    if (config.sumFields) {
      for (const s of config.sumFields) {
        cols.push({ key: s, label: s, width: 100, type: 'number' });
      }
    }
    return cols;
  }, [config]);

  const sorted = useMemo(() => {
    if (!sortKey) return data;
    return [...data].sort((a, b) => {
      const va = a[sortKey] ?? '';
      const vb = b[sortKey] ?? '';
      const cmp = va < vb ? -1 : va > vb ? 1 : 0;
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [data, sortKey, sortDir]);

  const handleSort = useCallback((key: string) => {
    if (sortKey === key) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  }, [sortKey]);

  const colSpan = allColumns.length + 1;

  // 合计行
  const totals = useMemo(() => {
    const t: Record<string, unknown> = { _id: '__total__' };
    for (const col of allColumns) {
      if (col.type === 'number' || col.type === 'money') {
        t[col.key] = data.reduce((s, r) => s + (Number(r[col.key]) || 0), 0);
      }
    }
    return t;
  }, [data, allColumns]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-400">
        <span className="text-sm">加载中…</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* 表头 */}
      <div className="flex items-center justify-between px-4 py-2 border-b bg-gray-50">
        <span className="text-sm text-gray-600">{config.title}</span>
        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-400">{sorted.length} 条</span>
          <button
            onClick={() => downloadCSV(sorted, config.title)}
            className="flex items-center gap-1 px-2 py-1 text-xs text-gray-600 bg-white border border-gray-200 rounded hover:bg-gray-50"
          >
            <Download size={12} /> 导出
          </button>
        </div>
      </div>

      {/* 表格 */}
      <div className="flex-1 overflow-auto">
        <table className="w-full text-xs border-collapse">
          <thead className="sticky top-0 z-10 bg-gray-100">
            <tr>
              {allColumns.map(col => (
                <th
                  key={col.key}
                  onClick={() => handleSort(col.key)}
                  className="px-2 py-2 font-medium text-left text-gray-600 border-b border-gray-200 cursor-pointer select-none whitespace-nowrap hover:bg-gray-200"
                  style={{ minWidth: col.width }}
                >
                  <span className="inline-flex items-center gap-1">
                    {col.label}
                    <ArrowUpDown size={10} className="text-gray-400" />
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.map((row, i) => (
              <tr key={row._id as string} className={`border-b border-gray-100 hover:bg-blue-50/30 ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}`}>
                {allColumns.map(col => (
                  <td
                    key={col.key}
                    className={`px-2 py-1.5 text-gray-800 whitespace-nowrap ${col.type === 'money' || col.type === 'number' ? 'text-right font-mono' : ''}`}
                  >
                    {formatCell(row[col.key], col.type)}
                  </td>
                ))}
              </tr>
            ))}
            {/* 合计行 */}
            <tr className="font-semibold bg-blue-50 border-t-2 border-blue-200">
              <td className="px-2 py-1.5 text-gray-700">合计</td>
              {allColumns.slice(1).map(col => (
                <td key={col.key} className={`px-2 py-1.5 text-right font-mono ${col.type === 'money' || col.type === 'number' ? '' : ''}`}>
                  {col.type === 'money' || col.type === 'number'
                    ? formatCell(totals[col.key], col.type)
                    : ''}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
        {sorted.length === 0 && (
          <div className="flex items-center justify-center h-40 text-gray-400 text-sm">
            暂无数据
          </div>
        )}
      </div>
    </div>
  );
}

// ── 预定义统计配置 ─────────────────────────────────────────────────────────────

export const STAT_CONFIGS: Record<string, AggregateConfig> = {

  // ── 销售统计 ──────────────────────────────────────────────────────────────

  订货汇总表: {
    title: '订货汇总表',
    sourceStore: '销售订单',
    mode: 'aggregate',
    groupBy: ['款号2', '颜色'],
    sumFields: ['170/48', '175/50', '180/52', '185/54', '190/56', '195/58', '数量'],
    parentFields: [],
    subformKey: 'items',
    subformFields: [
      { key: '款号2', label: '生产款号', width: 100 },
      { key: '颜色', label: '颜色', width: 80 },
      { key: '170/48', label: '170/48', width: 70, type: 'number' },
      { key: '175/50', label: '175/50', width: 70, type: 'number' },
      { key: '180/52', label: '180/52', width: 70, type: 'number' },
      { key: '185/54', label: '185/54', width: 70, type: 'number' },
      { key: '190/56', label: '190/56', width: 70, type: 'number' },
      { key: '195/58', label: '195/58', width: 70, type: 'number' },
      { key: '数量', label: '数量', width: 80, type: 'number' },
    ],
  },

  订货明细表: {
    title: '订货明细表',
    sourceStore: '销售订单',
    mode: 'expand',
    parentFields: [
      { key: '录单时间', label: '录单时间', width: 140 },
      { key: '单位名称', label: '购买单位', width: 130 },
      { key: '客户品牌', label: '客户品牌', width: 90 },
      { key: '城市', label: '城市', width: 80 },
      { key: '附加说明', label: '附加说明', width: 120 },
      { key: '内部说明', label: '内部说明', width: 120 },
    ],
    subformKey: 'items',
    subformFields: [
      { key: '款号2', label: '款号', width: 100 },
      { key: '销售货号', label: '销售货号', width: 100 },
      { key: '颜色', label: '颜色', width: 80 },
      { key: '170/48', label: '170/48', width: 70, type: 'number' },
      { key: '175/50', label: '175/50', width: 70, type: 'number' },
      { key: '180/52', label: '180/52', width: 70, type: 'number' },
      { key: '185/54', label: '185/54', width: 70, type: 'number' },
      { key: '190/56', label: '190/56', width: 70, type: 'number' },
      { key: '195/58', label: '195/58', width: 70, type: 'number' },
      { key: '单价', label: '单价', width: 80, type: 'money' },
      { key: '数量', label: '数量', width: 70, type: 'number' },
      { key: '金额', label: '金额', width: 100, type: 'money' },
    ],
  },

  销售汇总表: {
    title: '销售汇总表',
    sourceStore: '服装销售',
    mode: 'aggregate',
    groupBy: ['款号', '颜色'],
    sumFields: ['170/48', '175/50', '180/52', '185/54', '190/56', '195/58', '尺寸合计', '金额'],
    parentFields: [],
    subformKey: 'items',
    subformFields: [
      { key: '款号', label: '款号', width: 100 },
      { key: '颜色', label: '颜色', width: 80 },
      { key: '170/48', label: '170/48', width: 70, type: 'number' },
      { key: '175/50', label: '175/50', width: 70, type: 'number' },
      { key: '180/52', label: '180/52', width: 70, type: 'number' },
      { key: '185/54', label: '185/54', width: 70, type: 'number' },
      { key: '190/56', label: '190/56', width: 70, type: 'number' },
      { key: '195/58', label: '195/58', width: 70, type: 'number' },
      { key: '尺寸合计', label: '尺寸合计', width: 80, type: 'number' },
      { key: '金额', label: '金额', width: 100, type: 'money' },
    ],
  },

  销售明细表: {
    title: '销售明细表',
    sourceStore: '服装销售',
    mode: 'expand',
    parentFields: [
      { key: '销售日期', label: '销售日期', width: 110 },
      { key: '订单编号', label: '订单编号', width: 130 },
      { key: '购买单位', label: '购买单位', width: 130 },
      { key: '销售单编号', label: '销售单编号', width: 130 },
      { key: '销售编号', label: '销售编号', width: 110 },
      { key: '品牌', label: '品牌', width: 90 },
      { key: '制单人', label: '提交人', width: 90 },
    ],
    subformKey: 'items',
    subformFields: [
      { key: '款号', label: '款号', width: 100 },
      { key: '销售货号', label: '销售货号', width: 100 },
      { key: '颜色', label: '颜色', width: 80 },
      { key: '170/48', label: '170/48', width: 70, type: 'number' },
      { key: '175/50', label: '175/50', width: 70, type: 'number' },
      { key: '180/52', label: '180/52', width: 70, type: 'number' },
      { key: '185/54', label: '185/54', width: 70, type: 'number' },
      { key: '190/56', label: '190/56', width: 70, type: 'number' },
      { key: '195/58', label: '195/58', width: 70, type: 'number' },
      { key: '尺寸合计', label: '尺寸合计', width: 80, type: 'number' },
      { key: '单价', label: '单价', width: 80, type: 'money' },
      { key: '金额', label: '金额', width: 100, type: 'money' },
    ],
  },

  退货明细表: {
    title: '退货明细表',
    sourceStore: '退货管理',
    mode: 'expand',
    parentFields: [
      { key: '退货日期', label: '退货日期', width: 110 },
      { key: '退货单位', label: '退货单位', width: 130 },
      { key: '品牌', label: '品牌', width: 90 },
      { key: '退货原因', label: '退货原因', width: 120 },
      { key: '附加说明', label: '附加说明', width: 120 },
      { key: '内部说明', label: '内部说明', width: 120 },
    ],
    subformKey: 'items',
    subformFields: [
      { key: '销售货号', label: '款号', width: 100 },
      { key: '颜色', label: '颜色', width: 80 },
      { key: '170/48', label: '170/48', width: 70, type: 'number' },
      { key: '175/50', label: '175/50', width: 70, type: 'number' },
      { key: '180/52', label: '180/52', width: 70, type: 'number' },
      { key: '185/54', label: '185/54', width: 70, type: 'number' },
      { key: '190/56', label: '190/56', width: 70, type: 'number' },
      { key: '195/58', label: '195/58', width: 70, type: 'number' },
      { key: '尺码合计', label: '尺码合计', width: 80, type: 'number' },
      { key: '单价', label: '单价', width: 80, type: 'money' },
      { key: '金额', label: '金额', width: 100, type: 'money' },
    ],
  },

  退货汇总表: {
    title: '退货汇总表',
    sourceStore: '退货管理',
    mode: 'aggregate',
    groupBy: ['销售货号', '颜色'],
    sumFields: ['170/48', '175/50', '180/52', '185/54', '190/56', '195/58', '尺码合计'],
    parentFields: [],
    subformKey: 'items',
    subformFields: [
      { key: '销售货号', label: '款号', width: 100 },
      { key: '颜色', label: '颜色', width: 80 },
      { key: '170/48', label: '170/48', width: 70, type: 'number' },
      { key: '175/50', label: '175/50', width: 70, type: 'number' },
      { key: '180/52', label: '180/52', width: 70, type: 'number' },
      { key: '185/54', label: '185/54', width: 70, type: 'number' },
      { key: '190/56', label: '190/56', width: 70, type: 'number' },
      { key: '195/58', label: '195/58', width: 70, type: 'number' },
      { key: '尺码合计', label: '数量', width: 80, type: 'number' },
    ],
  },

  // ── 库存报表 ──────────────────────────────────────────────────────────────

  欠货汇总表: {
    title: '欠货汇总表',
    sourceStore: '销售订单',
    mode: 'aggregate',
    groupBy: ['款号2', '颜色'],
    sumFields: ['170/48', '175/50', '180/52', '185/54', '190/56', '195/58', '数量'],
    parentFields: [],
    subformKey: 'items',
    subformFields: [
      { key: '款号2', label: '款号', width: 100 },
      { key: '颜色', label: '颜色', width: 80 },
      { key: '170/48', label: '170/48', width: 65, type: 'number' },
      { key: '175/50', label: '175/50', width: 65, type: 'number' },
      { key: '180/52', label: '180/52', width: 65, type: 'number' },
      { key: '185/54', label: '185/54', width: 65, type: 'number' },
      { key: '190/56', label: '190/56', width: 65, type: 'number' },
      { key: '195/58', label: '195/58', width: 65, type: 'number' },
      { key: '数量', label: '数量', width: 70, type: 'number' },
    ],
  },

  缺货报表: {
    title: '缺货报表',
    sourceStore: '销售订单',
    mode: 'aggregate',
    groupBy: ['款号2', '颜色'],
    sumFields: ['170/48', '175/50', '180/52', '185/54', '190/56', '195/58', '数量'],
    parentFields: [],
    subformKey: 'items',
    subformFields: [
      { key: '款号2', label: '款号', width: 100 },
      { key: '颜色', label: '颜色', width: 80 },
      { key: '170/48', label: '170/48', width: 65, type: 'number' },
      { key: '175/50', label: '175/50', width: 65, type: 'number' },
      { key: '180/52', label: '180/52', width: 65, type: 'number' },
      { key: '185/54', label: '185/54', width: 65, type: 'number' },
      { key: '190/56', label: '190/56', width: 65, type: 'number' },
      { key: '195/58', label: '195/58', width: 65, type: 'number' },
      { key: '数量', label: '数量', width: 70, type: 'number' },
    ],
  },

  库存报表: {
    title: '库存报表',
    sourceStore: '成品入库',
    mode: 'aggregate',
    groupBy: ['品牌', '款号', '颜色'],
    sumFields: ['170/48', '175/50', '180/52', '185/54', '190/56', '195/58', '数量', '金额'],
    parentFields: [],
    subformKey: 'items',
    subformFields: [
      { key: '品牌', label: '品牌', width: 90 },
      { key: '款号', label: '款号', width: 100 },
      { key: '颜色', label: '颜色', width: 80 },
      { key: '170/48', label: '170/48', width: 65, type: 'number' },
      { key: '175/50', label: '175/50', width: 65, type: 'number' },
      { key: '180/52', label: '180/52', width: 65, type: 'number' },
      { key: '185/54', label: '185/54', width: 65, type: 'number' },
      { key: '190/56', label: '190/56', width: 65, type: 'number' },
      { key: '195/58', label: '195/58', width: 65, type: 'number' },
      { key: '数量', label: '数量', width: 70, type: 'number' },
      { key: '金额', label: '金额', width: 90, type: 'money' },
    ],
  },

  现有库存: {
    title: '现有库存',
    sourceStore: '成品入库',
    mode: 'aggregate',
    groupBy: ['品牌', '款号', '颜色'],
    sumFields: ['170/48', '175/50', '180/52', '185/54', '190/56', '195/58', '数量'],
    parentFields: [],
    subformKey: 'items',
    subformFields: [
      { key: '品牌', label: '品牌', width: 90 },
      { key: '款号', label: '款号', width: 100 },
      { key: '颜色', label: '颜色', width: 80 },
      { key: '170/48', label: '170/48', width: 65, type: 'number' },
      { key: '175/50', label: '175/50', width: 65, type: 'number' },
      { key: '180/52', label: '180/52', width: 65, type: 'number' },
      { key: '185/54', label: '185/54', width: 65, type: 'number' },
      { key: '190/56', label: '190/56', width: 65, type: 'number' },
      { key: '195/58', label: '195/58', width: 65, type: 'number' },
      { key: '数量', label: '数量', width: 70, type: 'number' },
    ],
  },

  车间发货欠货: {
    title: '车间发货欠货',
    sourceStore: '发货账本',
    mode: 'aggregate',
    groupBy: ['发货工厂', '品牌', '款号', '颜色'],
    sumFields: ['170/48', '175/50', '180/52', '185/54', '190/56', '195/58', '数量'],
    parentFields: [],
    subformKey: 'items',
    subformFields: [
      { key: '发货工厂', label: '工厂', width: 100 },
      { key: '品牌', label: '品牌', width: 90 },
      { key: '款号', label: '款号', width: 100 },
      { key: '颜色', label: '颜色', width: 80 },
      { key: '170/48', label: '170/48', width: 65, type: 'number' },
      { key: '175/50', label: '175/50', width: 65, type: 'number' },
      { key: '180/52', label: '180/52', width: 65, type: 'number' },
      { key: '185/54', label: '185/54', width: 65, type: 'number' },
      { key: '190/56', label: '190/56', width: 65, type: 'number' },
      { key: '195/58', label: '195/58', width: 65, type: 'number' },
      { key: '数量', label: '数量', width: 70, type: 'number' },
    ],
  },

  销售款号表: {
    title: '销售款号表',
    sourceStore: '服装销售',
    mode: 'aggregate',
    groupBy: ['品牌', '销售货号', '颜色'],
    sumFields: ['170/48', '175/50', '180/52', '185/54', '190/56', '195/58', '尺寸合计'],
    parentFields: [],
    subformKey: 'items',
    subformFields: [
      { key: '品牌', label: '品牌', width: 90 },
      { key: '销售货号', label: '对应款号', width: 100 },
      { key: '颜色', label: '颜色', width: 80 },
      { key: '170/48', label: '170/48', width: 65, type: 'number' },
      { key: '175/50', label: '175/50', width: 65, type: 'number' },
      { key: '180/52', label: '180/52', width: 65, type: 'number' },
      { key: '185/54', label: '185/54', width: 65, type: 'number' },
      { key: '190/56', label: '190/56', width: 65, type: 'number' },
      { key: '195/58', label: '195/58', width: 65, type: 'number' },
      { key: '尺寸合计', label: '数量', width: 70, type: 'number' },
    ],
  },

  取消汇总表: {
    title: '取消汇总表',
    sourceStore: '销售订单',
    mode: 'aggregate',
    groupBy: ['订单编号', '单位名称', '客户品牌', '款号2', '颜色'],
    sumFields: ['170/48', '175/50', '180/52', '185/54', '190/56', '195/58', '数量'],
    parentFields: [],
    subformKey: 'items',
    subformFields: [
      { key: '订单编号', label: '订单编号', width: 120 },
      { key: '单位名称', label: '购买单位', width: 130 },
      { key: '客户品牌', label: '品牌', width: 90 },
      { key: '款号2', label: '款号', width: 100 },
      { key: '颜色', label: '颜色', width: 80 },
      { key: '170/48', label: '170/48', width: 65, type: 'number' },
      { key: '175/50', label: '175/50', width: 65, type: 'number' },
      { key: '180/52', label: '180/52', width: 65, type: 'number' },
      { key: '185/54', label: '185/54', width: 65, type: 'number' },
      { key: '190/56', label: '190/56', width: 65, type: 'number' },
      { key: '195/58', label: '195/58', width: 65, type: 'number' },
      { key: '数量', label: '数量', width: 70, type: 'number' },
    ],
  },
};
