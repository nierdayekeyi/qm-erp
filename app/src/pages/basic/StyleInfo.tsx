import { useState, useEffect } from 'react';
import CrudPage, { CrudConfig, SubformConfig } from '@/components/CrudPage';
import { apiGetAll } from '@/lib/api';

interface Option {
  value: string;
  label: string;
}

const config: CrudConfig = {
  title: '款号信息',
  tableName: '款号信息',
  columns: [
    { key: '生产状态', label: '生产状态', sortable: true },
    { key: '款号', label: '款号', sortable: true },
    { key: '款式类型', label: '款式类型', sortable: true },
    { key: '季节', label: '季节', sortable: true },
    { key: '成本', label: '成本', sortable: true },
    { key: '生产工价', label: '生产工价', sortable: true },
  ],
  // genericRecord 数据存在 item.data 里，手动提取字段（处理双重嵌套历史数据）
  normalizeItem: (item: any) => {
    const raw = item.data;
    const fields = (raw && typeof raw === 'object' && !Array.isArray(raw))
      ? (raw.data ? raw.data : raw)
      : {};
    return { id: item.id, ...fields };
  },
  // 下拉选项：字段key -> { apiTable, fieldKey }
  selectOptions: {
    '款号': { apiTable: '款号颜色', fieldKey: '款号' },
    '裁剪版号': { apiTable: 'styles', fieldKey: 'styleNo' },
    '款式类型': { apiTable: 'basic_style_type', fieldKey: 'name' },
    '执行标准': { apiTable: 'exec_stds', fieldKey: 'name' },
    '安全技术类别': { apiTable: 'basic_safety_category', fieldKey: 'name' },
  },
  formFields: [
    { key: '生产状态', label: '生产状态', type: 'select', required: true, options: [
      { value: '在产', label: '在产' },
      { value: '停产', label: '停产' },
    ]},
    { key: '款号', label: '款号', type: 'select', required: true, options: [] },
    { key: '裁剪版号', label: '裁剪版号', type: 'select', options: [] },
    { key: '款式类型', label: '款式类型', type: 'select', required: true, options: [] },
    { key: '年份', label: '年份', type: 'number', required: true },
    { key: '季节', label: '季节', type: 'select', required: true, options: [
      { value: '春装', label: '春装' },
      { value: '夏装', label: '夏装' },
      { value: '秋装', label: '秋装' },
      { value: '冬装', label: '冬装' },
    ]},
    { key: '款式图片', label: '款式图片', type: 'image' },
    { key: '成本', label: '成本', type: 'number', required: true },
    { key: '生产工价', label: '生产工价', type: 'number', required: true },
    { key: '执行标准', label: '执行标准', type: 'select', required: true, options: [] },
    { key: '安全技术类别', label: '安全技术类别', type: 'select', required: true, options: [] },
    { key: '维护方法', label: '维护方法', type: 'image' },
    { key: '其他成本', label: '其他成本', type: 'number' },
    { key: '备注', label: '备注', type: 'textarea', fullRow: true },
  ],
};

function StyleInfoPage() {
  const [formFields, setFormFields] = useState(config.formFields);
  const [subform, setSubform] = useState<SubformConfig | undefined>(undefined);

  useEffect(() => {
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

    // 先初始化子表结构（参考 Colors.tsx 写法）
    setSubform([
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
          { key: '衣服颜色', label: '衣服颜色', type: 'select', options: [] },
          { key: '面料名称', label: '面料名称', type: 'select', options: [] },
          { key: '面料供应商', label: '面料供应商', type: 'select', options: [] },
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
          { key: '部位', label: '部位', type: 'select', options: [] },
          { key: '成分', label: '成分', type: 'select', options: [] },
        ],
      },
    ]);

    // 加载款号下拉（款号颜色是 genericRecord，item.data 可能是 JSON 字符串）
    apiGetAll('款号颜色').then((data: any[]) => {
      const options: Option[] = (data || []).map(item => {
        const val = getField(item, '款号');
        return { value: val, label: val };
      }).filter(o => o.value);
      console.log('[款号] options:', options);
      setFormFields(prev => prev.map(f =>
        f.key === '款号' ? { ...f, options } : f
      ));
    });

    // 加载裁剪版号下拉
    apiGetAll('styles').then((data: any[]) => {
      const options: Option[] = (data || []).map(item => ({
        value: item.styleNo || '',
        label: item.styleNo || '',
      })).filter(o => o.value);
      console.log('[裁剪版号] options:', options);
      setFormFields(prev => prev.map(f =>
        f.key === '裁剪版号' ? { ...f, options } : f
      ));
    });

    // 加载款式类型下拉
    apiGetAll('basic_style_type').then((data: any[]) => {
      const options: Option[] = (data || []).map(item => ({
        value: item.name || '',
        label: item.name || '',
      })).filter(o => o.value);
      console.log('[款式类型] options:', options);
      setFormFields(prev => prev.map(f =>
        f.key === '款式类型' ? { ...f, options } : f
      ));
    });

    // 加载执行标准下拉
    apiGetAll('exec_stds').then((data: any[]) => {
      const options: Option[] = (data || []).map(item => ({
        value: item.name || '',
        label: item.name || '',
      })).filter(o => o.value);
      console.log('[执行标准] options:', options);
      setFormFields(prev => prev.map(f =>
        f.key === '执行标准' ? { ...f, options } : f
      ));
    });

    // 加载安全技术类别下拉
    apiGetAll('basic_safety_category').then((data: any[]) => {
      const options: Option[] = (data || []).map(item => ({
        value: item.name || '',
        label: item.name || '',
      })).filter(o => o.value);
      console.log('[安全技术类别] options:', options);
      setFormFields(prev => prev.map(f =>
        f.key === '安全技术类别' ? { ...f, options } : f
      ));
    });

    // 加载子表下拉
    apiGetAll('basic_colors').then((data: any[]) => {
      const colorOptions: Option[] = (data || []).map(item => ({
        value: item.color || '',
        label: item.color || '',
      })).filter(o => o.value);
      setSubform(prev => prev ? prev.map(sf => {
        if (sf.title === '面料成本及用料') {
          return { ...sf, fields: sf.fields.map(f =>
            f.key === '衣服颜色' ? { ...f, options: colorOptions } : f
          )};
        }
        return sf;
      }) : undefined);
    });

    apiGetAll('fabrics').then((data: any[]) => {
      const fabricOptions: Option[] = (data || []).map(item => {
        const val = getField(item, 'name');
        return { value: val, label: val };
      }).filter(o => o.value);
      setSubform(prev => prev ? prev.map(sf => {
        if (sf.title === '面料成本及用料') {
          return { ...sf, fields: sf.fields.map(f =>
            f.key === '面料名称' ? { ...f, options: fabricOptions } : f
          )};
        }
        return sf;
      }) : undefined);
    });

    apiGetAll('basic_supplier').then((data: any[]) => {
      const supplierOptions: Option[] = (data || []).map(item => ({
        value: item.name || item.data?.name || '',
        label: item.name || item.data?.name || '',
      })).filter(o => o.value);
      setSubform(prev => prev ? prev.map(sf => {
        if (sf.title === '面料成本及用料') {
          return { ...sf, fields: sf.fields.map(f =>
            f.key === '面料供应商' ? { ...f, options: supplierOptions } : f
          )};
        }
        return sf;
      }) : undefined);
    });

    apiGetAll('basic_part').then((data: any[]) => {
      const partOptions: Option[] = (data || []).map(item => ({
        value: item.name || '',
        label: item.name || '',
      })).filter(o => o.value);
      setSubform(prev => prev ? prev.map(sf => {
        if (sf.title === '水洗标成分') {
          return { ...sf, fields: sf.fields.map(f =>
            f.key === '部位' ? { ...f, options: partOptions } : f
          )};
        }
        return sf;
      }) : undefined);
    });

    apiGetAll('basic_composition').then((data: any[]) => {
      const compOptions: Option[] = (data || []).map(item => ({
        value: item.name || '',
        label: item.name || '',
      })).filter(o => o.value);
      setSubform(prev => prev ? prev.map(sf => {
        if (sf.title === '水洗标成分') {
          return { ...sf, fields: sf.fields.map(f =>
            f.key === '成分' ? { ...f, options: compOptions } : f
          )};
        }
        return sf;
      }) : undefined);
    });
  }, []);

  return (
    <CrudPage config={{ ...config, formFields, subform }} />
  );
}

export default StyleInfoPage;
