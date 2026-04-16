import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '款式类型',
  tableName: 'basic_style_type',
  columns: [
    { key: '款式类型', label: '款式类型', sortable: false },
  ],
  formFields: [
    { key: '款式类型', label: '款式类型', required: true },
  ],
  fieldMap: {
    '款式类型': 'name',
  },
};

export default function Page() {
  return <CrudPage config={config} />;
}