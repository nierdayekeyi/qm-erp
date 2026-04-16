import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '付款单统计',
  tableName: 'finst_payment',
  columns: [
    { key: 'payNo', label: '付款单号', sortable: false },
    { key: 'supplier', label: '供应商', sortable: false },
    { key: 'amount', label: '付款金额', sortable: false },
    { key: 'payMethod', label: '付款方式', sortable: false },
    { key: 'payDate', label: '付款日期', sortable: false },
  ],
  formFields: [
    { key: 'payNo', label: '付款单号',
    },
    { key: 'supplier', label: '供应商',
    },
    { key: 'amount', label: '付款金额',
    type: 'money',
    },
    { key: 'payMethod', label: '付款方式',
    },
    { key: 'payDate', label: '付款日期',
    type: 'date',
    },
  ],
  showExport: false,
};

export default function Page() {
  return <CrudPage config={config} />;
}