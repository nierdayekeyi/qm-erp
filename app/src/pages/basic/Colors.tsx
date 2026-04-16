import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '颜色管理',
  tableName: 'basic_colors',
  columns: [
    { key: '颜色', label: '颜色', sortable: false },
    { key: '色号', label: '色号', sortable: false },
  ],
  formFields: [
    { key: '颜色', label: '颜色', required: true },
    { key: '色号', label: '色号', required: true },
  ],
  fieldMap: {
    '颜色': 'color',
    '色号': 'colorCode',
  },
};

export default function Page() {
  return <CrudPage config={config} />;
}