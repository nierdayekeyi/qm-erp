import { useState, useEffect } from 'react';
import { getAllRecords } from '@/lib/db';
import { Download } from 'lucide-react';

interface ChartPageProps {
  title: string;
  /** 数据来源 store 名 */
  storeName?: string;
  /** 图表类型: line | bar | pie */
  chartType?: 'line' | 'bar' | 'pie';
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

export default function ChartPage({ title, storeName, chartType = 'line' }: ChartPageProps) {
  const [data, setData] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!storeName) {
      setLoading(false);
      return;
    }
    getAllRecords(storeName).then(records => {
      setData(records as Record<string, unknown>[]);
      setLoading(false);
    }).catch(() => {
      setLoading(false);
    });
  }, [storeName]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-400">
        <span className="text-sm">加载中...</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-2 border-b bg-gray-50">
        <span className="text-sm text-gray-600 font-medium">{title}</span>
        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-400">{data.length} 条</span>
          <button
            onClick={() => downloadCSV(data, title)}
            className="flex items-center gap-1 px-2 py-1 text-xs text-gray-600 bg-white border border-gray-200 rounded hover:bg-gray-50"
          >
            <Download size={12} /> 导出
          </button>
        </div>
      </div>
      <div className="flex-1 flex items-center justify-center p-8">
        {storeName ? (
          <div className="text-center text-gray-400">
            <div className="text-4xl mb-2">{chartType === 'line' ? '📈' : chartType === 'bar' ? '📊' : '🥧'}</div>
            <p className="text-sm">图表组件待集成 ECharts</p>
            <p className="text-xs text-gray-400 mt-1">数据源: {storeName} ({data.length} 条)</p>
            {data.length > 0 && (
              <div className="mt-4 text-xs text-left bg-gray-50 rounded p-2 max-w-md mx-auto max-h-48 overflow-auto">
                <pre className="whitespace-pre-wrap">{JSON.stringify(data.slice(0, 3), null, 2)}</pre>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center text-gray-400">
            <div className="text-4xl mb-2">📈</div>
            <p className="text-sm">图表页面 - 数据源待配置</p>
          </div>
        )}
      </div>
    </div>
  );
}
