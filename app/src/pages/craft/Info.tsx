import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '版号名称',
  tableName: 'tpl_names',
  columns: [
    { key: '版号类型', label: '版号类型', sortable: false },
    { key: '版号', label: '版号', sortable: false },
    { key: '款式说明', label: '款式说明', sortable: false },
  ],
  formFields: [
    { key: '版号类型', label: '版号类型',
    type: 'select',
    required: true,
    },
    { key: '版号', label: '版号',
    required: true,
    },
    { key: '款式说明', label: '款式说明',
    },
  ],
};

export default function Page() {
  return <CrudPage config={config} />;
}