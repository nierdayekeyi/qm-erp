import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '车间报废报表',
  tableName: 'ws_scrap_report',
  columns: [
    { key: 'styleNo', label: '款号', sortable: false },
    { key: 'styleName', label: '款式名称', sortable: false },
    { key: 'color', label: '颜色', sortable: false },
    { key: 'size', label: '尺码', sortable: false },
    { key: 'scrapQty', label: '报废数量', sortable: false },
    { key: 'scrapRate', label: '报废率(%)', sortable: false },
    { key: 'scrapReason', label: '主要原因', sortable: false },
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
    { key: 'scrapQty', label: '报废数量',
    type: 'number',
    },
    { key: 'scrapRate', label: '报废率(%)',
    type: 'number',
    },
    { key: 'scrapReason', label: '主要原因',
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