import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '收款单统计',
  tableName: 'finst_receipt_stat',
  columns: [
    { key: 'receiptNo', label: '收款单号', sortable: false },
    { key: 'customer', label: '客户', sortable: false },
    { key: 'amount', label: '收款金额', sortable: false },
    { key: 'receiptMethod', label: '收款方式', sortable: false },
    { key: 'receiptDate', label: '收款日期', sortable: false },
  ],
  formFields: [
    { key: 'receiptNo', label: '收款单号',
    },
    { key: 'customer', label: '客户',
    },
    { key: 'amount', label: '收款金额',
    type: 'money',
    },
    { key: 'receiptMethod', label: '收款方式',
    },
    { key: 'receiptDate', label: '收款日期',
    type: 'date',
    },
  ],
  showExport: false,
};

export default function Page() {
  return <CrudPage config={config} />;
}