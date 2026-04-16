import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '收款账号',
  tableName: '收款账号',
  columns: [
    { key: '银行或微信', label: '银行或微信', sortable: false },
    { key: '卡号', label: '卡号', sortable: false },
    { key: '账号', label: '账号', sortable: false },
  ],
  formFields: [
    { key: '银行或微信', label: '银行或微信',
    type: 'select',
    required: true,
    },
    { key: '卡号', label: '卡号',
    required: true,
    },
    { key: '账号', label: '账号',
    },
  ],
};

export default function Page() {
  return <CrudPage config={config} />;
}