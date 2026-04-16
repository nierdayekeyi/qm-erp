import { useState, useEffect } from 'react';
import CrudPage, { CrudConfig, SubformConfig, SearchField } from '@/components/CrudPage';
import { apiGetAll } from '@/lib/api';

interface Option {
  value: string;
  label: string;
}

// 辅助：从 genericRecord 项中取字段（item.data 可能是 JSON 字符串或对象）
const getField = (item: any, key: string): string => {
  const raw = item.data;
  if (!raw) return '';
  if (typeof raw === 'object') return raw[key] || '';
  if (typeof raw === 'string') {
    try { return (JSON.parse(raw) as any)[key] || ''; } catch { return ''; }
  }
  return '';
};

const config: CrudConfig = {
  title: '款号颜色',
  tableName: '款号颜色',
  dataKey: 'data',
  // genericRecord 数据存在 item.data 里，手动提取字段（处理双重嵌套历史数据）
  normalizeItem: (item: any) => {
    const raw = item.data;
    const fields = (raw && typeof raw === 'object' && !Array.isArray(raw))
      ? (raw.data ? raw.data : raw)
      : {};
    return { id: item.id, ...fields };
  },
  searchFields: [
    { key: '年份', label: '年份', type: 'select', options: [
      { value: '', label: '全部' },
      { value: '2025年', label: '2025年' },
      { value: '2026年', label: '2026年' },
      { value: '2027年', label: '2027年' },
    ]},
    { key: '季节', label: '季节', type: 'select', options: [
      { value: '', label: '全部' },
      { value: '春装', label: '春装' },
      { value: '夏装', label: '夏装' },
      { value: '秋装', label: '秋装' },
      { value: '冬装', label: '冬装' },
    ]},
    { key: '款式类型', label: '款式类型', type: 'text' },
    { key: '款号', label: '款号', type: 'text' },
  ],
  columns: [
    { key: '年份', label: '年份', sortable: true },
    { key: '季节', label: '季节', sortable: true },
    { key: '款式类型', label: '款式类型', sortable: true },
    { key: '款号', label: '款号', sortable: true },
    { key: '成本', label: '成本', sortable: true },
    { key: '生产状态', label: '生产状态', sortable: true },
  ],
  // 下拉选项：字段key -> { apiTable, fieldKey }
  selectOptions: {
    '款式类型': { apiTable: 'basic_style_type', fieldKey: 'name' },
    '执行标准': { apiTable: 'exec_stds', fieldKey: 'name' },
    '安全技术类别': { apiTable: 'basic_safety_category', fieldKey: 'name' },
    '裁剪版号': { apiTable: 'styles', fieldKey: 'styleNo' },
  },
  formFields: [
    // === 基本信息 ===
    { key: '年份', label: '年份', type: 'select', required: true, options: [
      { value: '2025年', label: '2025年' },
      { value: '2026年', label: '2026年' },
      { value: '2027年', label: '2027年' },
    ]},
    { key: '季节', label: '季节', type: 'select', required: true, options: [
      { value: '春装', label: '春装' },
      { value: '夏装', label: '夏装' },
      { value: '秋装', label: '秋装' },
      { value: '冬装', label: '冬装' },
    ]},
    { key: '款式类型', label: '款式类型', type: 'select', required: true, options: [] },
    { key: '款号', label: '款号', type: 'text', required: true },
    // === 生产信息 ===
    { key: '生产状态', label: '生产状态', type: 'select', required: true, options: [
      { value: '在产', label: '在产' },
      { value: '停产', label: '停产' },
    ]},
    { key: '裁剪版号', label: '裁剪版号', type: 'select', options: [] },
    // === 成本 ===
    { key: '成本', label: '成本', type: 'number', required: true },
    { key: '生产工价', label: '生产工价', type: 'number', required: true },
    { key: '其他成本', label: '其他成本', type: 'number' },
    // === 图片 ===
    { key: '款式图片', label: '款式图片', type: 'image' },
    { key: '维护方法', label: '维护方法', type: 'image' },
    // === 标准 ===
    { key: '执行标准', label: '执行标准', type: 'select', required: true, options: [] },
    { key: '安全技术类别', label: '安全技术类别', type: 'select', required: true, options: [] },
    // === 供应商/分类 ===
    { key: '成衣供应商', label: '成衣供应商', type: 'select', required: true, options: [] },
    { key: '产品分类', label: '产品分类', type: 'select', required: true, options: [
      { value: '休闲T恤', label: '休闲T恤' },
      { value: '夹克外套', label: '夹克外套' },
      { value: '毛衣针织', label: '毛衣针织' },
      { value: '羽绒服饰', label: '羽绒服饰' },
      { value: '外贸出口', label: '外贸出口' },
    ]},
    // === 备注 ===
    { key: '备注', label: '备注', type: 'textarea', fullRow: true },
  ],
};

function StyleColorPage() {
  const [formFields, setFormFields] = useState(config.formFields);
  const [searchFields, setSearchFields] = useState<SearchField[]>(config.searchFields || []);
  const [subform, setSubform] = useState<SubformConfig[] | undefined>(undefined);

  useEffect(() => {
    // 款式类型动态加载
    apiGetAll('basic_style_type').then((data: any[]) => {
      const options: Option[] = (data || []).map(item => ({
        value: item.name || '',
        label: item.name || '',
      }));
      setFormFields(prev => prev.map(field =>
        field.key === '款式类型' ? { ...field, options } : field
      ));
      setSearchFields(prev => prev.map(field =>
        field.key === '款式类型' ? { ...field, options: [{ value: '', label: '全部' }, ...options] } : field
      ));
    });

    // 执行标准动态加载
    apiGetAll('exec_stds').then((data: any[]) => {
      const options: Option[] = (data || []).map(item => ({
        value: item.name || '',
        label: item.name || '',
      }));
      setFormFields(prev => prev.map(field =>
        field.key === '执行标准' ? { ...field, options } : field
      ));
    });

    // 安全技术类别动态加载
    apiGetAll('basic_safety_category').then((data: any[]) => {
      const options: Option[] = (data || []).map(item => ({
        value: item.name || '',
        label: item.name || '',
      }));
      setFormFields(prev => prev.map(field =>
        field.key === '安全技术类别' ? { ...field, options } : field
      ));
    });

    // 裁剪版号动态加载
    apiGetAll('styles').then((data: any[]) => {
      const options: Option[] = (data || []).map(item => ({
        value: item.styleNo || '',
        label: item.styleNo || '',
      })).filter(o => o.value);
      setFormFields(prev => prev.map(field =>
        field.key === '裁剪版号' ? { ...field, options } : field
      ));
    });

    // 成衣供应商动态加载
    apiGetAll('basic_supplier').then((data: any[]) => {
      const options: Option[] = (data || []).map(item => ({
        value: item.name || item.data?.name || getField(item, 'name') || '',
        label: item.name || item.data?.name || getField(item, 'name') || '',
      })).filter(o => o.value);
      setFormFields(prev => prev.map(field =>
        field.key === '成衣供应商' ? { ...field, options } : field
      ));
    });

    // 子表单数据并行加载
    Promise.all([
      apiGetAll('basic_colors'),
      apiGetAll('fabrics'),
      apiGetAll('basic_supplier'),
      apiGetAll('basic_part'),
      apiGetAll('basic_composition'),
    ]).then(([colorData, fabricData, supplierData, partData, compData]) => {
      const colorOptions: Option[] = (colorData || []).map((item: any) => ({
        value: item.color || '',
        label: item.color || '',
      }));
      const colorCodeOptions: Option[] = (colorData || []).map((item: any) => ({
        value: item.colorCode || '',
        label: item.colorCode || '',
      }));
      const fabricOptions: Option[] = (fabricData || []).map((item: any) => ({
        value: getField(item, 'name') || '',
        label: getField(item, 'name') || '',
      })).filter(o => o.value);
      const supplierOptions: Option[] = (supplierData || []).map((item: any) => ({
        value: item.name || item.data?.name || getField(item, 'name') || '',
        label: item.name || item.data?.name || getField(item, 'name') || '',
      })).filter(o => o.value);
      const partOptions: Option[] = (partData || []).map((item: any) => ({
        value: item.name || '',
        label: item.name || '',
      })).filter(o => o.value);
      const compOptions: Option[] = (compData || []).map((item: any) => ({
        value: item.name || '',
        label: item.name || '',
      })).filter(o => o.value);

      setSubform([
        {
          title: '款号详情',
          tableName: '款号颜色_详情',
          dataField: '款号详情',
          columns: [
            { key: '颜色名称', label: '颜色名称' },
            { key: '色号', label: '色号' },
          ],
          fields: [
            { key: '颜色名称', label: '颜色名称', type: 'select', options: colorOptions },
            { key: '色号', label: '色号', type: 'select', options: colorCodeOptions },
          ],
        },
        {
          title: '面料成本及用料',
          tableName: '款号面料_详情',
          dataField: '面料详情',
          columns: [
            { key: '衣服颜色', label: '衣服颜色' },
            { key: '面料名称', label: '面料名称' },
            { key: '面料供应商', label: '面料供应商' },
          ],
          fields: [
            { key: '衣服颜色', label: '衣服颜色', type: 'select', options: colorOptions },
            { key: '面料名称', label: '面料名称', type: 'select', options: fabricOptions },
            { key: '面料供应商', label: '面料供应商', type: 'select', options: supplierOptions },
          ],
        },
        {
          title: '水洗标成分',
          tableName: '款号成分_详情',
          dataField: '成分详情',
          columns: [
            { key: '部位', label: '部位' },
            { key: '成分', label: '成分' },
          ],
          fields: [
            { key: '部位', label: '部位', type: 'select', options: partOptions },
            { key: '成分', label: '成分', type: 'select', options: compOptions },
          ],
        },
      ]);
    });
  }, []);

  return (
    <CrudPage config={{ ...config, formFields, searchFields, subform }} />
  );
}

export default StyleColorPage;
