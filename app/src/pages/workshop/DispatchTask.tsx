import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '车间发货任务报表',
  tableName: 'ws_dispatch_task',
  columns: [
    { key: 'styleNo', label: '款号', sortable: false },
    { key: 'styleName', label: '款式名称', sortable: false },
    { key: 'color', label: '颜色', sortable: false },
    { key: 'size', label: '尺码', sortable: false },
    { key: 'taskQty', label: '任务数量', sortable: false },
    { key: 'dispatchedQty', label: '已发货数量', sortable: false },
    { key: 'pendingQty', label: '待发货数量', sortable: false },
    { key: 'taskDate', label: '任务日期', sortable: false },
    { key: 'status', label: '状态', sortable: false },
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
    { key: 'taskQty', label: '任务数量',
    type: 'number',
    },
    { key: 'dispatchedQty', label: '已发货数量',
    type: 'number',
    },
    { key: 'pendingQty', label: '待发货数量',
    type: 'number',
    },
    { key: 'taskDate', label: '任务日期',
    type: 'date',
    },
    { key: 'status', label: '状态',
    type: 'select',
    },
  ],
  showExport: false,
  defaultSortKey: "taskDate",
};

export default function Page() {
  return <CrudPage config={config} />;
}