import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '车间库存汇总表',
  tableName: 'ws_stock_summary',
  columns: [
    { key: 'styleNo', label: '款号', sortable: false },
    { key: 'styleName', label: '款式名称', sortable: false },
    { key: 'color', label: '颜色', sortable: false },
    { key: 'totalIn', label: '总收货', sortable: false },
    { key: 'totalDispatch', label: '总发货', sortable: false },
    { key: 'totalScrap', label: '总报废', sortable: false },
    { key: 'currentStock', label: '当前库存', sortable: false },
    { key: 'reportDate', label: '日期', sortable: false },
  ],
  formFields: [
    { key: 'styleNo', label: '款号',
    },
    { key: 'styleName', label: '款式名称',
    },
    { key: 'color', label: '颜色',
    },
    { key: 'totalIn', label: '总收货',
    type: 'number',
    },
    { key: 'totalDispatch', label: '总发货',
    type: 'number',
    },
    { key: 'totalScrap', label: '总报废',
    type: 'number',
    },
    { key: 'currentStock', label: '当前库存',
    type: 'number',
    },
    { key: 'reportDate', label: '日期',
    type: 'date',
    },
  ],
  showExport: false,
  defaultSortKey: "reportDate",
};

export default function Page() {
  return <CrudPage config={config} />;
}