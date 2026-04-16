import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '版号名称',
  tableName: 'tpl_names',
  columns: [
    { key: 'tplType', label: '版号类型', sortable: false },
    { key: 'tplNo', label: '版号', sortable: false },
    { key: 'description', label: '款式说明', sortable: false },
  ],
  formFields: [
    { key: 'tplType', label: '版号类型',
    type: 'select',
    required: true,
    },
    { key: 'tplNo', label: '版号',
    required: true,
    },
    { key: 'description', label: '款式说明',
    },
  ],
};

export default function Page() {
  return <CrudPage config={config} />;
}