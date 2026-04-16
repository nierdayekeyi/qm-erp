import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '执行标准管理',
  tableName: 'exec_stds',
  columns: [
    { key: '款式类型', label: '款式类型', sortable: true },
    { key: '执行标准名称', label: '执行标准名称', sortable: true },
  ],
  formFields: [
    { key: '款式类型', label: '款式类型', type: 'select', required: true, fullRow: true,
      options: [
        { value: '上装', label: '上装' },
        { value: '下装', label: '下装' },
        { value: '套装', label: '套装' },
      ]},
    { key: '执行标准名称', label: '执行标准名称', type: 'text', required: true, fullRow: true },
  ],
  fieldMap: {
    '款式类型': 'styleType',
    '执行标准名称': 'name',
  },
};

export default function Page() {
  return <CrudPage config={config} />;
}
