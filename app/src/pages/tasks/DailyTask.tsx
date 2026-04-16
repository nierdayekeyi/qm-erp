import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '每日工作任务单',
  tableName: '每日工作任务单',
  columns: [
    { key: '任务标题', label: '任务标题', sortable: false },
    { key: '任务类型', label: '任务类型', sortable: false },
    { key: '任务说明', label: '任务说明', sortable: false },
    { key: '上传附件', label: '上传附件', sortable: false },
    { key: '完成任务', label: '完成任务', sortable: false },
    { key: '完成结果', label: '完成结果', sortable: false },
    { key: '上传附件', label: '上传附件', sortable: false },
  ],
  formFields: [
    { key: '任务标题', label: '任务标题',
    required: true,
    },
    { key: '任务类型', label: '任务类型',
    type: 'select',
    required: true,
    },
    { key: '任务说明', label: '任务说明',
    type: 'textarea',
    required: true,
    },
    { key: '上传附件', label: '上传附件',
    },
    { key: '完成任务', label: '完成任务',
    },
    { key: '完成结果', label: '完成结果',
    type: 'textarea',
    required: true,
    },
    { key: '上传附件', label: '上传附件',
    },
  ],
};

export default function Page() {
  return <CrudPage config={config} />;
}