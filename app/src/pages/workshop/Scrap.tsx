import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '车间报废账本',
  tableName: 'ws_scrap',
  columns: [
    { key: 'scrapNo', label: '报废单号', sortable: false },
    { key: 'scrapDate', label: '报废日期', sortable: false },
    { key: 'styleNo', label: '款号', sortable: false },
    { key: 'styleName', label: '款式名称', sortable: false },
    { key: 'color', label: '颜色', sortable: false },
    { key: 'size', label: '尺码', sortable: false },
    { key: 'quantity', label: '报废数量', sortable: false },
    { key: 'scrapReason', label: '报废原因', sortable: false },
    { key: 'operator', label: '操作人', sortable: false },
    { key: 'remark', label: '备注', sortable: false },
  ],
  formFields: [
    { key: 'scrapNo', label: '报废单号',
    required: true,
    },
    { key: 'scrapDate', label: '报废日期',
    type: 'date',
    },
    { key: 'styleNo', label: '款号',
    },
    { key: 'styleName', label: '款式名称',
    },
    { key: 'color', label: '颜色',
    },
    { key: 'size', label: '尺码',
    },
    { key: 'quantity', label: '报废数量',
    type: 'number',
    },
    { key: 'scrapReason', label: '报废原因',
    type: 'select',
    },
    { key: 'operator', label: '操作人',
    },
    { key: 'remark', label: '备注',
    type: 'textarea',
    },
  ],
  defaultSortKey: "scrapDate",
};

export default function Page() {
  return <CrudPage config={config} />;
}