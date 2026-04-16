import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '拨款单',
  tableName: '拨款单',
  columns: [
    { key: '日期时间', label: '日期时间', sortable: false },
    { key: '事由', label: '事由', sortable: false },
    { key: '付款账号', label: '付款账号', sortable: false },
    { key: '收款账号', label: '收款账号', sortable: false },
    { key: '付款金额', label: '付款金额', sortable: false },
    { key: '备注', label: '备注', sortable: false },
  ],
  formFields: [
    { key: '日期时间', label: '日期时间',
    type: 'date',
    required: true,
    },
    { key: '事由', label: '事由',
    type: 'select',
    required: true,
    },
    { key: '付款账号', label: '付款账号',
    type: 'select',
    required: true,
    },
    { key: '收款账号', label: '收款账号',
    type: 'select',
    required: true,
    },
    { key: '付款金额', label: '付款金额',
    type: 'number',
    required: true,
    },
    { key: '备注', label: '备注',
    },
  ],
};

export default function Page() {
  return <CrudPage config={config} />;
}