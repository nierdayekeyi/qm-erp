import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '安全技术类别管理',
  tableName: 'basic_safety_category',
  columns: [
    { key: '安全技术类别名称', label: '安全技术类别名称', sortable: false },
  ],
  formFields: [
    { key: '安全技术类别名称', label: '安全技术类别名称', type: 'text', required: true, fullRow: true },
  ],
  fieldMap: {
    '安全技术类别名称': 'name',
  },
};

export default function Page() {
  return <CrudPage config={config} />;
}
