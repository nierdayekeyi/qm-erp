import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '客户应收款报表',
  tableName: 'finst_receivable',
  columns: [
    { key: 'customer', label: '客户名称', sortable: false },
    { key: 'totalSales', label: '销售总额', sortable: false },
    { key: 'totalReturn', label: '退货总额', sortable: false },
    { key: 'totalReceipt', label: '收款总额', sortable: false },
    { key: 'receivable', label: '应收金额', sortable: false },
    { key: 'overdue', label: '逾期金额', sortable: false },
    { key: 'reportDate', label: '日期', sortable: false },
  ],
  formFields: [
    { key: 'customer', label: '客户名称',
    },
    { key: 'totalSales', label: '销售总额',
    type: 'money',
    },
    { key: 'totalReturn', label: '退货总额',
    type: 'money',
    },
    { key: 'totalReceipt', label: '收款总额',
    type: 'money',
    },
    { key: 'receivable', label: '应收金额',
    type: 'money',
    },
    { key: 'overdue', label: '逾期金额',
    type: 'money',
    },
    { key: 'reportDate', label: '日期',
    type: 'date',
    },
  ],
  showExport: false,
};

export default function Page() {
  return <CrudPage config={config} />;
}