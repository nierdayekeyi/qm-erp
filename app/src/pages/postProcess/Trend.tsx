import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '收发货趋势图',
  tableName: 'pp_trend',
  columns: [
    { key: 'month', label: '月份', sortable: false },
    { key: 'dispatchQty', label: '发货数量', sortable: false },
    { key: 'receiptQty', label: '收货数量', sortable: false },
    { key: 'trend', label: '趋势', sortable: false },
  ],
  formFields: [
    { key: 'month', label: '月份',
    },
    { key: 'dispatchQty', label: '发货数量',
    type: 'number',
    },
    { key: 'receiptQty', label: '收货数量',
    type: 'number',
    },
    { key: 'trend', label: '趋势',
    },
  ],
  showExport: false,
};

export default function Page() {
  return <CrudPage config={config} />;
}