import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '面料欠货汇总表',
  tableName: 'sup_fabric_arrears',
  columns: [
    { key: 'supplier', label: '供应商', sortable: false },
    { key: 'fabricName', label: '面料名称', sortable: false },
    { key: 'totalOrder', label: '订货总量', sortable: false },
    { key: 'totalDelivered', label: '已到货量', sortable: false },
    { key: 'arrears', label: '欠货量', sortable: false },
    { key: 'expectedDate', label: '预计到货', sortable: false },
  ],
  formFields: [
    { key: 'supplier', label: '供应商',
    },
    { key: 'fabricName', label: '面料名称',
    },
    { key: 'totalOrder', label: '订货总量',
    type: 'number',
    },
    { key: 'totalDelivered', label: '已到货量',
    type: 'number',
    },
    { key: 'arrears', label: '欠货量',
    type: 'number',
    },
    { key: 'expectedDate', label: '预计到货',
    type: 'date',
    },
  ],
  showExport: false,
};

export default function Page() {
  return <CrudPage config={config} />;
}