import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '费用账本',
  tableName: '费用账本',
  columns: [
    { key: '日期时间', label: '日期时间', sortable: false },
    { key: '生产工厂', label: '生产工厂', sortable: false },
    { key: '一级科目', label: '一级科目', sortable: false },
    { key: '二级科目', label: '二级科目', sortable: false },
    { key: '内容详情', label: '内容详情', sortable: false },
    { key: '金额', label: '金额', sortable: false },
  ],
  formFields: [
    { key: '日期时间', label: '日期时间',
    type: 'date',
    required: true,
    },
    { key: '生产工厂', label: '生产工厂',
    required: true,
    },
    { key: '一级科目', label: '一级科目',
    type: 'select',
    required: true,
    },
    { key: '二级科目', label: '二级科目',
    type: 'select',
    required: true,
    },
    { key: '内容详情', label: '内容详情',
    required: true,
    },
    { key: '金额', label: '金额',
    type: 'number',
    required: true,
    },
  ],
};

export default function Page() {
  return <CrudPage config={config} />;
}