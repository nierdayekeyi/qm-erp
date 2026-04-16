import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '部位管理',
  tableName: 'basic_part',
  columns: [
    { key: '部位', label: '部位', sortable: false },
  ],
  formFields: [
    { key: '部位', label: '部位', type: 'text', required: true, fullRow: true },
  ],
  fieldMap: {
    '部位': 'name',
  },
};

export default function Page() {
  return <CrudPage config={config} />;
}
