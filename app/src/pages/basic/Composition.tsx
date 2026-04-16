import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '成分管理',
  tableName: 'basic_composition',
  columns: [
    { key: '成分名称', label: '成分名称', sortable: false },
  ],
  formFields: [
    { key: '成分名称', label: '成分名称', type: 'text', required: true, fullRow: true },
  ],
  fieldMap: {
    '成分名称': 'name',
  },
};

export default function Page() {
  return <CrudPage config={config} />;
}
