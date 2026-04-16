import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '面料订货汇总',
  tableName: 'sup_fabric_order_summary',
  columns: [
    { key: 'supplier', label: '供应商', sortable: false },
    { key: 'fabricName', label: '面料名称', sortable: false },
    { key: 'totalOrder', label: '订货总量', sortable: false },
    { key: 'totalDelivered', label: '已交货量', sortable: false },
    { key: 'pending', label: '待交货量', sortable: false },
  ],
  formFields: [
    { key: 'supplier', label: '供应商',
    },
    { key: 'fabricName', label: '面料名称',
    },
    { key: 'totalOrder', label: '订货总量',
    type: 'number',
    },
    { key: 'totalDelivered', label: '已交货量',
    type: 'number',
    },
    { key: 'pending', label: '待交货量',
    type: 'number',
    },
  ],
  showExport: false,
};

export default function Page() {
  return <CrudPage config={config} />;
}