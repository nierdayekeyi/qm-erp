import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '后道收货任务报表',
  tableName: 'wh_receipt_task',
  columns: [
    { key: 'taskNo', label: '任务单号', sortable: false },
    { key: 'factory', label: '工厂', sortable: false },
    { key: 'kuanhao', label: '款号', sortable: false },
    { key: 'color', label: '颜色', sortable: false },
    { key: 'totalIn', label: '已收货', sortable: false },
    { key: 'pending', label: '待收货', sortable: false },
    { key: 'taskDate', label: '任务日期', sortable: false },
    { key: 'status', label: '状态', sortable: false },
  ],
  formFields: [
    { key: 'taskNo', label: '任务单号',
    },
    { key: 'factory', label: '工厂',
    },
    { key: 'kuanhao', label: '款号',
    },
    { key: 'color', label: '颜色',
    },
    { key: 'totalIn', label: '已收货',
    type: 'number',
    },
    { key: 'pending', label: '待收货',
    type: 'number',
    },
    { key: 'taskDate', label: '任务日期',
    type: 'date',
    },
    { key: 'status', label: '状态',
    },
  ],
  showExport: false,
};

export default function Page() {
  return <CrudPage config={config} />;
}