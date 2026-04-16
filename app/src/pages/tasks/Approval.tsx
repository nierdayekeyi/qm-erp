import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '重要事项审批申请单',
  tableName: '重要事项审批申请单',
  columns: [
    { key: '标题', label: '标题', sortable: false },
    { key: '内容说明', label: '内容说明', sortable: false },
    { key: '附件', label: '附件', sortable: false },
    { key: '审批结果', label: '审批结果', sortable: false },
    { key: '审批说明', label: '审批说明', sortable: false },
  ],
  formFields: [
    { key: '标题', label: '标题',
    required: true,
    },
    { key: '内容说明', label: '内容说明',
    type: 'textarea',
    required: true,
    },
    { key: '附件', label: '附件',
    },
    { key: '审批结果', label: '审批结果',
    },
    { key: '审批说明', label: '审批说明',
    type: 'textarea',
    required: true,
    },
  ],
};

export default function Page() {
  return <CrudPage config={config} />;
}