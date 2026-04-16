import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '车间发货任务单',
  tableName: '车间发货任务单',
  columns: [
    { key: '选择工厂', label: '选择工厂', sortable: false },
    { key: '任务编号', label: '任务编号', sortable: false },
    { key: '任务开始时间', label: '任务开始时间', sortable: false },
    { key: '要求完成时间', label: '要求完成时间', sortable: false },
    { key: '任务要求', label: '任务要求', sortable: false },
    { key: '任务单是否完成', label: '任务单是否完成', sortable: false },
  ],
  formFields: [
    { key: '选择工厂', label: '选择工厂',
    required: true,
    },
    { key: '任务编号', label: '任务编号',
    required: true,
    },
    { key: '任务开始时间', label: '任务开始时间',
    type: 'date',
    required: true,
    },
    { key: '要求完成时间', label: '要求完成时间',
    type: 'date',
    required: true,
    },
    { key: '任务要求', label: '任务要求',
    type: 'textarea',
    required: true,
    },
    { key: '任务单是否完成', label: '任务单是否完成',
    type: 'select',
    required: true,
    },
  ],
};

export default function Page() {
  return <CrudPage config={config} />;
}