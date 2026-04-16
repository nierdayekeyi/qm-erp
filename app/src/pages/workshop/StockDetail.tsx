import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '车间库存明细表',
  tableName: 'ws_stock_detail',
  columns: [
    { key: 'styleNo', label: '款号', sortable: false },
    { key: 'styleName', label: '款式名称', sortable: false },
    { key: 'color', label: '颜色', sortable: false },
    { key: 'size', label: '尺码', sortable: false },
    { key: 'inQty', label: '收货数', sortable: false },
    { key: 'outQty', label: '发货数', sortable: false },
    { key: 'scrapQty', label: '报废数', sortable: false },
    { key: 'stockQty', label: '库存数', sortable: false },
    { key: 'reportDate', label: '日期', sortable: false },
  ],
  formFields: [
    { key: 'styleNo', label: '款号',
    },
    { key: 'styleName', label: '款式名称',
    },
    { key: 'color', label: '颜色',
    },
    { key: 'size', label: '尺码',
    },
    { key: 'inQty', label: '收货数',
    type: 'number',
    },
    { key: 'outQty', label: '发货数',
    type: 'number',
    },
    { key: 'scrapQty', label: '报废数',
    type: 'number',
    },
    { key: 'stockQty', label: '库存数',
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