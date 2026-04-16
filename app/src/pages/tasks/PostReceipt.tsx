import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '后道收货任务单',
  tableName: '后道收货任务单',
  columns: [
    { key: '选择工厂', label: '选择工厂', sortable: false },
    { key: '任务编号', label: '任务编号', sortable: false },
    { key: '任务开始时间', label: '任务开始时间', sortable: false },
    { key: '要求完成时间', label: '要求完成时间', sortable: false },
    { key: '任务要求', label: '任务要求', sortable: false },
    { key: '款号', label: '款号', sortable: false },
    { key: '颜色', label: '颜色', sortable: false },
    { key: '品牌', label: '品牌', sortable: false },
    { key: '尺寸合计', label: '尺寸合计', sortable: false },
    { key: '备注', label: '备注', sortable: false },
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
    { key: '款号', label: '款号',
    },
    { key: '颜色', label: '颜色',
    },
    { key: '品牌', label: '品牌',
    },
    { key: '尺寸合计', label: '尺寸合计',
    type: 'number',
    },
    { key: '备注', label: '备注',
    },
  ],
};

export default function Page() {
  return <CrudPage config={config} />;
}