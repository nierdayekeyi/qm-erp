import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '辅料订货报表',
  tableName: 'acc_order_report',
  columns: [
    { key: 'orderNo', label: '订单号', sortable: false },
    { key: 'supplier', label: '供应商', sortable: false },
    { key: 'accName', label: '辅料名称', sortable: false },
    { key: 'qty', label: '订货数量', sortable: false },
    { key: 'unitPrice', label: '单价', sortable: false },
    { key: 'amount', label: '金额', sortable: false },
    { key: 'orderDate', label: '订货日期', sortable: false },
  ],
  formFields: [
    { key: 'orderNo', label: '订单号',
    },
    { key: 'supplier', label: '供应商',
    },
    { key: 'accName', label: '辅料名称',
    },
    { key: 'qty', label: '订货数量',
    type: 'number',
    },
    { key: 'unitPrice', label: '单价',
    type: 'money',
    },
    { key: 'amount', label: '金额',
    type: 'money',
    },
    { key: 'orderDate', label: '订货日期',
    type: 'date',
    },
  ],
  showExport: false,
};

export default function Page() {
  return <CrudPage config={config} />;
}