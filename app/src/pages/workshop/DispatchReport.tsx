import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '发货报表',
  tableName: 'ws_dispatch_report',
  columns: [
    { key: 'styleNo', label: '款号', sortable: false },
    { key: 'styleName', label: '款式名称', sortable: false },
    { key: 'color', label: '颜色', sortable: false },
    { key: 'size', label: '尺码', sortable: false },
    { key: 'totalDispatched', label: '总发货量', sortable: false },
    { key: 'totalScrap', label: '总报废量', sortable: false },
    { key: 'netQty', label: '净数量', sortable: false },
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
    { key: 'totalDispatched', label: '总发货量',
    type: 'number',
    },
    { key: 'totalScrap', label: '总报废量',
    type: 'number',
    },
    { key: 'netQty', label: '净数量',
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