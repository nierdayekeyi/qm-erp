import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Plus, Download, Pencil, Trash2, Upload, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { apiGetAll, apiCreate, apiUpdate, apiDelete } from '@/lib/api';
import CityField from '@/components/CityField';
import { DataTable, ColumnDef } from './DataTable';
import { SearchBar, SearchField } from './SearchBar';

// ============ 类型定义 ============

export interface FormField {
  key: string;
  label: string;
  type?: 'text' | 'number' | 'select' | 'textarea' | 'city' | 'date' | 'image';
  required?: boolean;
  readOnly?: boolean;
  fullRow?: boolean;
  options?: { value: string; label: string }[];
  /** 图片上传最大数量（仅 type=image 时有效） */
  maxImages?: number;
}

export interface SubformField {
  key: string;
  label: string;
  type?: 'text' | 'number' | 'select';
  options?: { value: string; label: string }[];
}

export interface SubformConfig {
  title: string;
  tableName: string;
  columns: { key: string; label: string }[];
  fields: SubformField[];
  /** 子表数据存到主表记录的哪个字段里 */
  dataField?: string;
  /** 子表下拉选项自动加载配置：字段key -> { apiTable, fieldKey } */
  selectOptions?: Record<string, { apiTable: string; fieldKey: string }>;
  /** 第二层子表 */
  secondSubform?: SubformConfig;
  /** 第三层子表（挂载在 secondSubform 下） */
  thirdSubform?: SubformConfig;
}

export interface CrudConfig {
  title: string;
  tableName: string;
  columns: ColumnDef[];
  formFields: FormField[];
  searchFields?: SearchField[];
  /** 新建时的默认值 */
  defaults?: Record<string, any>;
  /** 自定义ID生成（如编号自动递增），返回要设置的字段值 */
  getNextId?: (items: any[]) => string;
  /** 保存前校验，返回错误 map */
  validate?: (formData: Record<string, any>, editingItem: any, allItems: any[]) => Record<string, string>;
  /** 是否显示导出/新建按钮，默认 true */
  showExport?: boolean;
  /** 新建按钮文字 */
  addLabel?: string;
  /** 字段变化时回调，可在此修改 formData（如自动生成字段） */
  onFieldChange?: (key: string, value: any, formData: Record<string, any>, setFormData: (fn: (prev: Record<string, any>) => Record<string, any>) => void) => void;
  /** 字段映射：前端列名 -> 后端字段名 */
  fieldMap?: Record<string, string>;
  /** 自定义数据规范化函数，接收原始 item，返回前端展示用的对象 */
  normalizeItem?: (item: any) => any;
  /** 子表配置（多行明细） */
  subform?: SubformConfig;
  /** 下拉选项自动加载配置：字段key -> { apiTable, fieldKey } */
  selectOptions?: Record<string, { apiTable: string; fieldKey: string }>;
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

// ============ 图片上传组件（内联避免tree-shaking） ============
interface ImageUploadProps {
  value: string[];
  onChange: (urls: string[]) => void;
  maxImages?: number;
}

function ImageUpload({ value, onChange, maxImages = 4 }: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const images = Array.isArray(value) ? value : [];

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const remaining = maxImages - images.length;
    const toUpload = files.slice(0, remaining);
    if (toUpload.length === 0) return;

    const formData = new FormData();
    toUpload.forEach(f => formData.append('files', f));

    try {
      const res = await fetch('/api/upload/images', {
        method: 'POST',
        body: formData,
      });
      if (!res.ok) throw new Error('上传失败');
      const data = await res.json();
      onChange([...images, ...data.urls]);
    } catch (err) {
      console.error('图片上传失败:', err);
    }

    if (inputRef.current) inputRef.current.value = '';
  };

  const removeImage = (index: number) => {
    onChange(images.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {images.map((url, idx) => (
          <div key={idx} className="relative group">
            <img src={url} alt={`图片${idx + 1}`} className="w-20 h-20 object-cover rounded border" />
            <button
              type="button"
              onClick={() => removeImage(idx)}
              className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ))}
        {images.length < maxImages && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="w-20 h-20 border-2 border-dashed border-gray-300 rounded flex flex-col items-center justify-center text-gray-400 hover:border-gray-400 hover:text-gray-500 transition-colors"
          >
            <Upload className="w-5 h-5 mb-1" />
            <span className="text-xs">{images.length}/{maxImages}</span>
          </button>
        )}
      </div>
      {images.length === 0 && (
        <p className="text-xs text-gray-400">点击上传，最多 {maxImages} 张</p>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
}

// ============ 展开行子表单视图 ============
function SubformView({ subform, data }: { subform: SubformConfig; data: any }) {
  const { title, columns: subColumns, fields, secondSubform, dataField } = subform;
  const subData = dataField ? (Array.isArray(data[dataField]) ? data[dataField] : []) : [];

  return (
    <div className="bg-white rounded border">
      {/* 主子表 */}
      <div className="p-3 border-b">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">{title}</span>
          <span className="text-xs text-gray-400">{subData.length} 条</span>
        </div>
        {subData.length > 0 ? (
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-gray-50">
                {subColumns.map(col => (
                  <th key={col.key} className="px-3 py-1.5 text-left font-medium text-gray-600 whitespace-nowrap">
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {subData.map((row: any, idx: number) => (
                <tr key={idx} className="border-t">
                  {subColumns.map(col => (
                    <td key={col.key} className="px-3 py-1.5 text-gray-800 whitespace-nowrap">
                      {row[col.key] ?? '-'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-xs text-gray-400 text-center py-2">暂无数据</p>
        )}
      </div>

      {/* 第二层子表 */}
      {secondSubform && (() => {
        const sub2Data = secondSubform.dataField ? (Array.isArray(data[secondSubform.dataField]) ? data[secondSubform.dataField] : []) : [];
        return (
          <div className="p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">{secondSubform.title}</span>
              <span className="text-xs text-gray-400">{sub2Data.length} 条</span>
            </div>
            {sub2Data.length > 0 ? (
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-gray-50">
                    {secondSubform.columns.map(col => (
                      <th key={col.key} className="px-3 py-1.5 text-left font-medium text-gray-600 whitespace-nowrap">
                        {col.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sub2Data.map((row: any, idx: number) => (
                    <tr key={idx} className="border-t">
                      {secondSubform.columns.map(col => (
                        <td key={col.key} className="px-3 py-1.5 text-gray-800 whitespace-nowrap">
                          {row[col.key] ?? '-'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="text-xs text-gray-400 text-center py-2">暂无数据</p>
            )}
          </div>
        );
      })()}
    </div>
  );
}

export default function CrudPage({ config }: { config: CrudConfig }) {
  const {
    title,
    tableName,
    columns,
    searchFields = [],
    defaults = {},
    getNextId,
    validate,
    showExport = true,
    addLabel = '新建',
    onFieldChange,
    fieldMap = {},
    normalizeItem: customNormalize,
    dataKey,
  } = config;

  // 规范化 API 数据：后端字段名 -> 前端列名
  const normalizeItem = (item: any) => {
    if (Object.keys(fieldMap).length > 0) {
      // 有 fieldMap：从 item.data 取值（有 data 字段 = genericRecord），没有则直接用 item（Prisma 模型）
      const raw = item.data;
      const fields = (raw && typeof raw === 'object' && !Array.isArray(raw))
        ? (raw.data ? raw.data : raw)  // 解套双重嵌套
        : item;  // Prisma 模型直接用 item
      const normalized: any = { id: item.id };
      for (const [frontKey, backKey] of Object.entries(fieldMap)) {
        if (frontKey === '城市') {
          normalized[frontKey] = { province: fields.province ?? '', city: fields.city ?? '' };
        } else {
          let val = fields[backKey] ?? fields[frontKey];
          // 尝试解析 JSON 字符串（如图片数组）
          if (typeof val === 'string') {
            try { val = JSON.parse(val); } catch { /* keep as string */ }
          }
          normalized[frontKey] = val;
        }
      }
      return normalized;
    }
    // 无 fieldMap：直接返回所有字段
    return { ...item };
  };

  // 保存时：前端字段名 -> 后端字段名
  const toBackData = (formData: any) => {
    const { id, ...rest } = formData;
    if (Object.keys(fieldMap).length > 0) {
      // 有 fieldMap：字段映射（如 Colors.tsx）
      const back: any = { id };
      for (const [frontKey, backKey] of Object.entries(fieldMap)) {
        if (frontKey === '城市') {
          back.province = rest[frontKey]?.province ?? '';
          back.city = rest[frontKey]?.city ?? '';
        } else {
          back[backKey] = rest[frontKey] ?? rest[backKey];
        }
      }
      return back;
    }
    // 无 fieldMap：数据直接返回，后端会存入 genericRecord 的 data 字段
    return rest;
  };

  const [data, setData] = useState<any[]>([]);
  const [searchValues, setSearchValues] = useState<Record<string, string>>({});
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  // 子表状态
  const [subformData, setSubformData] = useState<any[]>([]);
  const [subform2Data, setSubform2Data] = useState<any[]>([]);
  const [subform3Data, setSubform3Data] = useState<any[]>([]);
  // 子表下拉选项（自动加载）
  const [subformOptions, setSubformOptions] = useState<Record<string, { value: string; label: string }[]>>({});
  // formFields 作为本地状态，以便自动加载下拉选项
  const [formFieldsState, setFormFieldsState] = useState<FormField[]>(config.formFields || []);
  // 当外部 formFields 更新时同步（支持父组件动态传入 options）
  useEffect(() => {
    setFormFieldsState(config.formFields || []);
  }, [config.formFields]);

  const [loadError, setLoadError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      setLoadError(null);
      const items = await apiGetAll(tableName);
      setData((items || []).map(customNormalize || normalizeItem));
    } catch (e: any) {
      console.error(`加载 ${title} 数据失败:`, e);
      setLoadError('加载数据失败，请检查网络或联系管理员');
      setData([]);
    }
  }, [tableName, title]);

  useEffect(() => { loadData(); }, [loadData]);

  // 自动加载下拉选项（selectOptions 配置）
  useEffect(() => {
    if (!config.selectOptions) return;
    const keys = Object.keys(config.selectOptions);
    if (keys.length === 0) return;

    // 收集所有需要加载的表
    const tableMap: Record<string, string[]> = {};
    keys.forEach(fieldKey => {
      const { apiTable, fieldKey: fk } = config.selectOptions![fieldKey];
      if (!tableMap[apiTable]) tableMap[apiTable] = [];
      tableMap[apiTable].push(fieldKey + '||' + fk);
    });

    // 加载每个表的数据
    Promise.all(
      Object.entries(tableMap).map(async ([apiTable, fieldMappings]) => {
        const items = await apiGetAll(apiTable);
        const newOptions: Record<string, { value: string; label: string }[]> = {};
        fieldMappings.forEach(mapping => {
          const [fieldKey, fk] = mapping.split('||');
          newOptions[fieldKey] = [];
        });
        (items || []).forEach((item: any) => {
          fieldMappings.forEach(mapping => {
            const [fieldKey, fk] = mapping.split('||');
            // genericRecord: item.data 是对象或 JSON 字符串
            let val = '';
            if (item.data !== undefined) {
              const raw = item.data;
              if (raw && typeof raw === 'object') val = raw[fk] || '';
              else if (typeof raw === 'string') {
                try { val = (JSON.parse(raw) as any)[fk] || ''; } catch { val = ''; }
              }
            } else {
              val = item[fk] || '';
            }
            if (val) newOptions[fieldKey].push({ value: val, label: val });
          });
        });
        return newOptions;
      })
    ).then(allOptions => {
      const merged: Record<string, { value: string; label: string }[]> = {};
      allOptions.forEach(opts => {
        Object.entries(opts).forEach(([k, v]) => {
          if (!merged[k]) merged[k] = [];
          merged[k].push(...v);
        });
      });
      // 更新 formFieldsState 中的 options
      setFormFieldsState((prev: FormField[]) =>
        prev.map(f => merged[f.key] ? { ...f, options: merged[f.key] } : f)
      );
    });
  }, [config.selectOptions]);

  // 自动加载子表下拉选项（包括嵌套子表）
  useEffect(() => {
    const allSelectOptions: Record<string, { apiTable: string; fieldKey: string }>[] = [];
    if (config.subform?.selectOptions) allSelectOptions.push(config.subform.selectOptions);
    if (config.subform?.secondSubform?.selectOptions) allSelectOptions.push(config.subform.secondSubform.selectOptions);
    if (config.subform?.secondSubform?.thirdSubform?.selectOptions) allSelectOptions.push(config.subform.secondSubform.thirdSubform.selectOptions);

    const tableMap: Record<string, string[]> = {};
    allSelectOptions.forEach(opts => {
      Object.entries(opts).forEach(([fieldKey, cfg]) => {
        const { apiTable, fieldKey: fk } = cfg;
        if (!tableMap[apiTable]) tableMap[apiTable] = [];
        tableMap[apiTable].push(fieldKey + '||' + fk);
      });
    });

    const keys = Object.keys(tableMap);
    if (keys.length === 0) return;

    Promise.all(
      Object.entries(tableMap).map(async ([apiTable, fieldMappings]) => {
        const items = await apiGetAll(apiTable);
        const newOptions: Record<string, { value: string; label: string }[]> = {};
        fieldMappings.forEach(mapping => {
          const [fieldKey] = mapping.split('||');
          newOptions[fieldKey] = [];
        });
        (items || []).forEach((item: any) => {
          fieldMappings.forEach(mapping => {
            const [fieldKey, fk] = mapping.split('||');
            let val = '';
            if (item.data !== undefined) {
              const raw = item.data;
              if (raw && typeof raw === 'object') val = raw[fk] || '';
              else if (typeof raw === 'string') {
                try { val = (JSON.parse(raw) as any)[fk] || ''; } catch { val = ''; }
              }
            } else {
              val = item[fk] || '';
            }
            if (val) newOptions[fieldKey].push({ value: val, label: val });
          });
        });
        return newOptions;
      })
    ).then(allOptions => {
      const merged: Record<string, { value: string; label: string }[]> = {};
      allOptions.forEach(opts => {
        Object.entries(opts).forEach(([k, v]) => {
          if (!merged[k]) merged[k] = [];
          merged[k].push(...v);
        });
      });
      setSubformOptions(merged);
    });
  }, [config.subform?.selectOptions, config.subform?.secondSubform?.selectOptions, config.subform?.secondSubform?.thirdSubform?.selectOptions]);

  // ============ 增删改 ============

  const handleAdd = () => {
    console.log('handleAdd called, dialogOpen before:', dialogOpen);
    setEditingItem(null);
    const init: Record<string, any> = { id: generateId(), ...defaults };
    formFieldsState.forEach(f => {
      if (f.type === 'number') init[f.key] = 0;
      else if (f.type !== 'city' && init[f.key] === undefined) init[f.key] = '';
    });
    if (getNextId) {
      const codeField = formFieldsState.find(f => f.readOnly && f.key.includes('编号'));
      if (codeField) init[codeField.key] = getNextId(data);
    }
    setFormData(init);
    setFieldErrors({});
    // 初始化子表
    setSubformData([]);
    setSubform2Data([]);
    setSubform3Data([]);
    setDialogOpen(true);
    console.log('handleAdd done, dialogOpen after:', true);
  };

  const handleEdit = (item: any) => {
    setEditingItem(item);
    setFormData({ ...item });  // item 已经是 normalize 后的，勿重复 normalize
    setFieldErrors({});
    // 初始化子表数据
    if (config.subform) {
      const subItem = item[config.subform.dataField || 'subItems'] || [];
      setSubformData(Array.isArray(subItem) ? subItem : []);
      // secondSubform
      if (config.subform.secondSubform) {
        const sub2Item = item[config.subform.secondSubform.dataField || 'subItems2'] || [];
        setSubform2Data(Array.isArray(sub2Item) ? sub2Item : []);
        // thirdSubform
        if (config.subform.secondSubform.thirdSubform) {
          const sub3Item = item[config.subform.secondSubform.thirdSubform.dataField || 'subItems3'] || [];
          setSubform3Data(Array.isArray(sub3Item) ? sub3Item : []);
        } else {
          setSubform3Data([]);
        }
      } else {
        setSubform2Data([]);
        setSubform3Data([]);
      }
    } else {
      setSubformData([]);
      setSubform2Data([]);
      setSubform3Data([]);
    }
    setDialogOpen(true);
  };

  const handleDelete = async (item: any) => {
    if (!confirm('确定删除此记录？')) return;
    try {
      await apiDelete(tableName, item.id);
      loadData();
    } catch (e: any) {
      alert('删除失败：' + (e?.message || '网络错误'));
    }
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};
    formFieldsState.forEach(field => {
      if (field.required && !field.readOnly) {
        const val = formData[field.key];
        if (field.type === 'city') {
          if (!val || !val.province || !val.city) errors[field.key] = '请选择完整的城市信息';
        } else if (!val || String(val).trim() === '') {
          errors[field.key] = `请填写${field.label}`;
        }
      }
    });
    if (validate) {
      const customErrors = validate(formData, editingItem, data);
      Object.assign(errors, customErrors);
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;
    try {
      const { id, ...rest } = formData;
      // 如果有子表，把子表数据合并到主数据中
      if (config.subform) {
        if (subformData.length > 0) {
          rest[config.subform.dataField || 'subItems'] = subformData;
        }
        if (config.subform.secondSubform && subform2Data.length > 0) {
          rest[config.subform.secondSubform.dataField || 'subItems2'] = subform2Data;
          if (config.subform.secondSubform.thirdSubform && subform3Data.length > 0) {
            rest[config.subform.secondSubform.thirdSubform.dataField || 'subItems3'] = subform3Data;
          }
        }
      }
      const backData = toBackData(rest);
      console.log('[handleSave] tableName:', tableName, 'formData:', formData, 'backData:', backData);
      if (editingItem) {
        await apiUpdate(tableName, editingItem.id, backData);
      } else {
        await apiCreate(tableName, backData);
      }
      setDialogOpen(false);
      setFieldErrors({});
      loadData();
    } catch (e: any) {
      alert('保存失败：' + (e?.message || '网络错误'));
    }
  };

  // ============ 导出 ============

  const handleExport = () => {
    const headers = columns.map(c => c.label).join(',');
    const rows = filtered.map(item =>
      columns.map(col => {
        const v = item[col.key];
        if (typeof v === 'object' && v !== null) {
          return `"${(v.province && v.city ? `${v.province} ${v.city}` : '').replace(/"/g, '""')}"`;
        }
        return `"${String(v ?? '').replace(/"/g, '""')}"`;
      }).join(',')
    );
    const csv = '\uFEFF' + headers + '\n' + rows.join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${title}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  // ============ 搜索过滤 ============

  const filtered = useMemo(() => {
    return data.filter((item: any) => {
      for (const field of searchFields) {
        const searchVal = searchValues[field.key];
        if (searchVal) {
          // 城市存的是对象 {province, city}，取 city 字段来匹配
          const raw = item[field.key];
          const itemVal = typeof raw === 'object' && raw !== null
            ? `${raw.province || ''} ${raw.city || ''}`.trim()
            : String(raw ?? '');
          if (!itemVal.toLowerCase().includes(searchVal.toLowerCase())) return false;
        }
      }
      return true;
    });
  }, [data, searchValues, searchFields]);

  // ============ 渲染子表 ============
  const renderSubformTable = (
    subCfg: NonNullable<typeof config.subform>,
    rows: any[],
    setRows: React.Dispatch<React.SetStateAction<any[]>>,
    opts: Record<string, { value: string; label: string }[]>
  ) => {
    const { title, columns: subColumns, fields } = subCfg;
    return (
      <div className="mt-4 border-t pt-4 first:mt-0 first:border-0 first:pt-0">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-medium">{title}</h3>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              const newRow: Record<string, any> = { _id: generateId() };
              fields.forEach(f => {
                newRow[f.key] = f.type === 'number' ? 0 : '';
              });
              setRows(prev => [...prev, newRow]);
            }}
          >
            <Plus className="w-4 h-4 mr-1" />
            添加行
          </Button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-muted/50">
                <th className="border px-3 py-2 text-left font-medium w-12">#</th>
                {subColumns.map(col => (
                  <th key={col.key} className="border px-3 py-2 text-left font-medium">
                    {col.label}
                  </th>
                ))}
                <th className="border px-3 py-2 w-12"></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, idx) => (
                <tr key={row._id || idx}>
                  <td className="border px-2 py-1 text-center text-muted-foreground">{idx + 1}</td>
                  {fields.map(field => (
                    <td key={field.key} className="border px-2 py-1">
                      {field.type === 'select' ? (
                        <select
                          className="w-full h-9 rounded border border-input bg-background px-2 text-sm"
                          value={row[field.key] || ''}
                          onChange={e => {
                            const newData = [...rows];
                            newData[idx] = { ...newData[idx], [field.key]: e.target.value };
                            setRows(newData);
                          }}
                        >
                          <option value="">请选择</option>
                          {(field.options?.length ? field.options : (opts[field.key] || [])).map(opt => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type={field.type === 'number' ? 'number' : 'text'}
                          className="w-full h-9 rounded border border-input bg-background px-2 text-sm"
                          value={row[field.key] ?? ''}
                          onChange={e => {
                            const newData = [...rows];
                            newData[idx] = {
                              ...newData[idx],
                              [field.key]: field.type === 'number' ? Number(e.target.value) : e.target.value,
                            };
                            setRows(newData);
                          }}
                        />
                      )}
                    </td>
                  ))}
                  <td className="border px-2 py-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 text-red-500"
                      onClick={() => setRows(prev => prev.filter((_, i) => i !== idx))}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={fields.length + 1} className="border px-3 py-6 text-center text-muted-foreground">
                    暂无数据，点击上方"添加行"按钮新增
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderSubform = () => {
    if (!config.subform) return null;
    const { secondSubform } = config.subform;
    return (
      <div>
        {renderSubformTable(config.subform, subformData, setSubformData, subformOptions)}
        {secondSubform && (
          <>
            {renderSubformTable(secondSubform, subform2Data, setSubform2Data, subformOptions)}
            {secondSubform.thirdSubform && renderSubformTable(secondSubform.thirdSubform, subform3Data, setSubform3Data, subformOptions)}
          </>
        )}
      </div>
    );
  };

  // ============ 渲染表单字段 ============

  const renderField = (field: FormField, value: any, onChange: (v: any) => void) => {
    if (field.type === 'city') {
      return <CityField value={value} onChange={onChange} required={field.required} />;
    }
    if (field.type === 'textarea') {
      return (
        <textarea
          className="flex w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm min-h-[100px] focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1"
          value={value || ''}
          onChange={e => onChange(e.target.value)}
          readOnly={field.readOnly}
          placeholder={`请输入${field.label}`}
        />
      );
    }
    if (field.type === 'select' && field.options) {
      return (
        <select
          className="flex h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1"
          value={value || ''}
          onChange={e => onChange(e.target.value)}
          disabled={field.readOnly}
        >
          <option value="">请选择</option>
          {field.options.map(o => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      );
    }
    if (field.type === 'image') {
      return (
        <ImageUpload
          value={Array.isArray(value) ? value : []}
          onChange={onChange}
          maxImages={field.maxImages ?? 4}
        />
      );
    }
    return (
      <Input
        type={field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : 'text'}
        value={value ?? ''}
        onChange={e => onChange(field.type === 'number' ? Number(e.target.value) : e.target.value)}
        readOnly={field.readOnly}
        placeholder={`请输入${field.label}`}
        className={`h-11 ${field.readOnly ? 'pointer-events-none cursor-not-allowed opacity-60' : ''}`}
      />
    );
  };

  // ============ 渲染 ============

  const ActionButtons = () => (
    <div className="flex gap-2 ml-auto">
      {showExport && (
        <Button variant="outline" className="gap-1 h-9" onClick={handleExport}>
          <Download className="w-4 h-4" />
          导出
        </Button>
      )}
      <Button className="gap-1 h-9" onClick={handleAdd}>
        <Plus className="w-4 h-4" />
        {addLabel}
      </Button>
    </div>
  );

  return (
    <div className="space-y-2">
      {searchFields.length > 0 ? (
        <SearchBar
          fields={searchFields}
          values={searchValues}
          onChange={(key, value) => { setSearchValues(prev => ({ ...prev, [key]: value })); }}
          actions={<ActionButtons />}
        />
      ) : (
        <div className="flex justify-end">
          <ActionButtons />
        </div>
      )}

      {loadError && (
        <div className="rounded border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
          {loadError}
        </div>
      )}
      <DataTable
        columns={columns}
        data={filtered}
        dataKey={dataKey}
        expandedRowRender={config.subform ? (item) => {
          const subData = item[dataKey] || item;
          return (
            <div className="space-y-4">
              <SubformView
                subform={config.subform!}
                data={subData}
              />
            </div>
          );
        } : undefined}
        renderActions={(item) => (
          <>
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => handleEdit(item)}>
              <Pencil className="w-4 h-4 text-blue-600" />
            </Button>
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => handleDelete(item)}>
              <Trash2 className="w-4 h-4 text-red-500" />
            </Button>
          </>
        )}
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-6xl w-[90vw] max-h-[85vh] flex flex-col">
          <DialogHeader className="shrink-0">
            <DialogTitle>{editingItem ? `编辑${title}` : `新建${title}`}</DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto min-h-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 py-4 pr-1">
              {formFieldsState.map(field => (
                <div
                  key={field.key}
                  className={`space-y-1.5 ${field.type === 'textarea' || field.fullRow ? 'sm:col-span-2' : ''}`}
                >
                  <Label className="text-sm font-medium text-foreground/80">
                    {field.label}
                    {field.required && <span className="text-red-500 ml-0.5">*</span>}
                    {field.readOnly && <span className="text-gray-400 text-xs ml-1 font-normal">（自动）</span>}
                  </Label>
                  {renderField(field, formData[field.key], (v) => {
                    if (onFieldChange) {
                      onFieldChange(field.key, v, formData, setFormData);
                    } else {
                      setFormData(prev => ({ ...prev, [field.key]: v }));
                    }
                    if (fieldErrors[field.key]) {
                      setFieldErrors(prev => { const n = {...prev}; delete n[field.key]; return n; });
                    }
                  })}
                  {fieldErrors[field.key] && !field.readOnly && (
                    <p className="text-xs text-red-500 mt-1">{fieldErrors[field.key]}</p>
                  )}
                </div>
              ))}
            </div>
            {/* 子表渲染 */}
            {renderSubform()}
          </div>
          <DialogFooter className="shrink-0 py-4 border-t bg-background">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>取消</Button>
            <Button onClick={handleSave}>保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
