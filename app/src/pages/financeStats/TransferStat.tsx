import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '拨款单统计',
  tableName: 'finst_transfer_stat',
  columns: [
    { key: 'transferNo', label: '拨款单号', sortable: false },
    { key: 'recipient', label: '收款人', sortable: false },
    { key: 'amount', label: '拨款金额', sortable: false },
    { key: 'purpose', label: '用途', sortable: false },
    { key: 'transferDate', label: '日期', sortable: false },
  ],
  formFields: [
    { key: 'transferNo', label: '拨款单号',
    },
    { key: 'recipient', label: '收款人',
    },
    { key: 'amount', label: '拨款金额',
    type: 'money',
    },
    { key: 'purpose', label: '用途',
    },
    { key: 'transferDate', label: '日期',
    type: 'date',
    },
  ],
  showExport: false,
};

export default function Page() {
  return <CrudPage config={config} />;
}