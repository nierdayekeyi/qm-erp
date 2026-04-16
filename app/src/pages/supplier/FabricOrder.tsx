import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '面料订货',
  tableName: 'sup_fabric_order',
  columns: [
    { key: 'orderNo', label: '订单号', sortable: false },
    { key: 'supplier', label: '供应商', sortable: false },
    { key: 'fabricName', label: '面料名称', sortable: false },
    { key: 'color', label: '颜色', sortable: false },
    { key: 'qty', label: '订货数量', sortable: false },
    { key: 'unitPrice', label: '单价', sortable: false },
    { key: 'amount', label: '金额', sortable: false },
    { key: 'orderDate', label: '订货日期', sortable: false },
    { key: 'deliveryDate', label: '交货日期', sortable: false },
  ],
  formFields: [
    { key: 'orderNo', label: '订单号',
    },
    { key: 'supplier', label: '供应商',
    },
    { key: 'fabricName', label: '面料名称',
    },
    { key: 'color', label: '颜色',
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
    { key: 'deliveryDate', label: '交货日期',
    type: 'date',
    },
  ],
  showExport: false,
};

export default function Page() {
  return <CrudPage config={config} />;
}