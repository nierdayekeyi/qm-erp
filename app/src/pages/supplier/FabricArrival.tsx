import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '面料到货',
  tableName: 'sup_fabric_arrival',
  columns: [
    { key: 'arrivalNo', label: '到货单号', sortable: false },
    { key: 'orderNo', label: '订单号', sortable: false },
    { key: 'supplier', label: '供应商', sortable: false },
    { key: 'fabricName', label: '面料名称', sortable: false },
    { key: 'qty', label: '到货数量', sortable: false },
    { key: 'quality', label: '质量', sortable: false },
    { key: 'arrivalDate', label: '到货日期', sortable: false },
  ],
  formFields: [
    { key: 'arrivalNo', label: '到货单号',
    },
    { key: 'orderNo', label: '订单号',
    },
    { key: 'supplier', label: '供应商',
    },
    { key: 'fabricName', label: '面料名称',
    },
    { key: 'qty', label: '到货数量',
    type: 'number',
    },
    { key: 'quality', label: '质量',
    },
    { key: 'arrivalDate', label: '到货日期',
    type: 'date',
    },
  ],
  showExport: false,
};

export default function Page() {
  return <CrudPage config={config} />;
}