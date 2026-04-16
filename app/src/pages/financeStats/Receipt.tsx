import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '收款单统计',
  tableName: 'finst_receipt',
  columns: [
    { key: 'payer', label: '付款方', sortable: false },
    { key: 'category', label: '收款类别', sortable: false },
    { key: 'totalAmount', label: '收款总额', sortable: false },
    { key: 'count', label: '收款笔数', sortable: false },
    { key: 'reportDate', label: '日期', sortable: false },
  ],
  formFields: [
    { key: 'payer', label: '付款方',
    },
    { key: 'category', label: '收款类别',
    },
    { key: 'totalAmount', label: '收款总额',
    type: 'money',
    },
    { key: 'count', label: '收款笔数',
    type: 'number',
    },
    { key: 'reportDate', label: '日期',
    type: 'date',
    },
  ],
  showExport: false,
  defaultSortKey: "payer",
};

export default function Page() {
  return <CrudPage config={config} />;
}