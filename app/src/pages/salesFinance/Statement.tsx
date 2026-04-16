import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '服装销售-对账单',
  tableName: 'sf_statement',
  columns: [
    { key: 'customer', label: '客户名称', sortable: false },
    { key: 'totalSales', label: '销售总额', sortable: false },
    { key: 'totalReturn', label: '退货总额', sortable: false },
    { key: 'totalReceipt', label: '收款总额', sortable: false },
    { key: 'balance', label: '应收余额', sortable: false },
    { key: 'statementDate', label: '对账日期', sortable: false },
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
    { key: 'balance', label: '应收余额',
    type: 'money',
    },
    { key: 'statementDate', label: '对账日期',
    type: 'date',
    },
  ],
  showExport: false,
};

export default function Page() {
  return <CrudPage config={config} />;
}