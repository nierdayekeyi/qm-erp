import { useState, useEffect } from 'react';
import CrudPage, { CrudConfig, SubformConfig, SearchField } from '@/components/CrudPage';
import { apiGetAll } from '@/lib/api';

const config: CrudConfig = {
  title: '款号颜色',
  tableName: '款号颜色',
  dataKey: 'data',
  fieldMap: {
    '年份': '年份',
    '季节': '季节',
    '款式类型': '款式类型',
    '款号': '款号',
    '成本': '成本',
    '生产状态': '生产状态',
    '裁剪版号': '裁剪版号',
    '执行标准': '执行标准',
    '安全技术类别': '安全技术类别',
    '款式图片': '款式图片',
    '备注': '备注',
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
    { key: '裁剪版号', label: '裁剪版号' },
    { key: '执行标准', label: '执行标准' },
    { key: '安全技术类别', label: '安全类别' },
    { key: '备注', label: '备注' },
    { key: '款式图片', label: '图片', render: (value: any) => {
      const arr = Array.isArray(value) ? value : [];
      return arr.length > 0 ? (
        <div className="flex gap-1">
          {arr.slice(0, 2).map((url: string, i: number) => (
            <img key={i} src={url} alt="" className="w-8 h-8 object-cover rounded border" />
          ))}
          {arr.length > 2 && <span className="text-xs text-gray-400 self-center">+{arr.length - 2}</span>}
        </div>
      ) : '—';
    }},
  ],
  formFields: [
    { key: '年份', label: '年份', type: 'select', required: true, options: [
      { value: '2025年', label: '2025年' },
      { value: '2026年', label: '2026年' },
      { value: '2027年', label: '2027年' },
    ] },
    { key: '季节', label: '季节', type: 'select', required: true, options: [
      { value: '春装', label: '春装' },
      { value: '夏装', label: '夏装' },
      { value: '秋装', label: '秋装' },
      { value: '冬装', label: '冬装' },
    ] },
    { key: '款式类型', label: '款式类型', type: 'select', required: true, options: [] },
    { key: '款号', label: '款号', type: 'text', required: true },
    { key: '成本', label: '成本', type: 'number', required: true },
    { key: '生产状态', label: '生产状态', type: 'select', options: [
      { value: '停产', label: '停产' },
      { value: '在产', label: '在产' },
    ]},
    { key: '裁剪版号', label: '裁剪版号', type: 'select', options: [] },
    { key: '执行标准', label: '执行标准', type: 'select', options: [] },
    { key: '安全技术类别', label: '安全技术类别', type: 'select', options: [] },
    { key: '款式图片', label: '款式图片', type: 'text' },
    { key: '备注', label: '备注', type: 'textarea' },
  ],
  selectOptions: {
    '款式类型': { apiTable: 'basic_style_type', fieldKey: 'name' },
    '裁剪版号': { apiTable: 'styles', fieldKey: 'styleNo' },
    '执行标准': { apiTable: 'exec_stds', fieldKey: 'name' },
    '安全技术类别': { apiTable: 'basic_safety_category', fieldKey: '安全技术类别名称' },
  },
  subform: {
    title: '面料成本及用料',
    tableName: '面料成本及用料',
    dataField: '面料成本及用料',
    columns: [
      { key: '衣服颜色', label: '衣服颜色' },
      { key: '面料名称', label: '面料名称' },
    ],
    fields: [
      { key: '衣服颜色', label: '衣服颜色', type: 'select', options: [] },
      { key: '面料名称', label: '面料名称', type: 'select', options: [] },
    ],
    selectOptions: {
      '衣服颜色': { apiTable: 'basic_colors', fieldKey: '颜色' },
      '面料名称': { apiTable: 'fabrics', fieldKey: 'name' },
    },
    secondSubform: {
      title: '水洗标成分',
      tableName: '水洗标成分',
      dataField: '水洗标成分',
      columns: [
        { key: '部位', label: '部位' },
        { key: '成分', label: '成分' },
      ],
      fields: [
        { key: '部位', label: '部位', type: 'select', options: [] },
        { key: '成分', label: '成分', type: 'select', options: [] },
      ],
      selectOptions: {
        '部位': { apiTable: 'parts', fieldKey: '部位' },
        '成分': { apiTable: 'basic_composition', fieldKey: '成分名称' },
      },
    },
  },
};

function ColorsPage() {
  const [formFields, setFormFields] = useState(config.formFields);
  const [searchFields, setSearchFields] = useState<SearchField[]>(config.searchFields || []);

  return (
    <CrudPage config={{ ...config, formFields, searchFields }} />
  );
}

export default ColorsPage;
