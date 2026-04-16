import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '成衣进货报表-财务',
  tableName: 'gm_purchase_finance',
  columns: [
    { key: 'purchaseNo', label: '进货单号', sortable: false },
    { key: 'supplier', label: '供应商', sortable: false },
    { key: 'kuanhao', label: '款号', sortable: false },
    { key: 'color', label: '颜色', sortable: false },
    { key: 'qty', label: '数量', sortable: false },
    { key: 'unitPrice', label: '单价', sortable: false },
    { key: 'amount', label: '进货金额', sortable: false },
    { key: 'paid', label: '已付金额', sortable: false },
    { key: 'payable', label: '应付余额', sortable: false },
    { key: 'purchaseDate', label: '进货日期', sortable: false },
  ],
  formFields: [
    { key: 'purchaseNo', label: '进货单号',
    },
    { key: 'supplier', label: '供应商',
    },
    { key: 'kuanhao', label: '款号',
    },
    { key: 'color', label: '颜色',
    },
    { key: 'qty', label: '数量',
    type: 'number',
    },
    { key: 'unitPrice', label: '单价',
    type: 'money',
    },
    { key: 'amount', label: '进货金额',
    type: 'money',
    },
    { key: 'paid', label: '已付金额',
    type: 'money',
    },
    { key: 'payable', label: '应付余额',
    type: 'money',
    },
    { key: 'purchaseDate', label: '进货日期',
    type: 'date',
    },
  ],
  showExport: false,
};

export default function Page() {
  return <CrudPage config={config} />;
}