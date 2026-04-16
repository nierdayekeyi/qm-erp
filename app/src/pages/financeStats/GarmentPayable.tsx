import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '成衣进货应付报表',
  tableName: 'finst_garment_payable',
  columns: [
    { key: 'supplier', label: '供应商', sortable: false },
    { key: 'totalPurchase', label: '进货总额', sortable: false },
    { key: 'totalReturn', label: '退货总额', sortable: false },
    { key: 'totalPaid', label: '已付金额', sortable: false },
    { key: 'payable', label: '应付金额', sortable: false },
    { key: 'reportDate', label: '日期', sortable: false },
  ],
  formFields: [
    { key: 'supplier', label: '供应商',
    },
    { key: 'totalPurchase', label: '进货总额',
    type: 'money',
    },
    { key: 'totalReturn', label: '退货总额',
    type: 'money',
    },
    { key: 'totalPaid', label: '已付金额',
    type: 'money',
    },
    { key: 'payable', label: '应付金额',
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