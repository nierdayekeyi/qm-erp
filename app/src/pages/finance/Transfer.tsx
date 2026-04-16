import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '调账单',
  tableName: '调账单',
  columns: [
    { key: '日期时间', label: '日期时间', sortable: false },
    { key: '单位类型', label: '单位类型', sortable: false },
    { key: '往来单位', label: '往来单位', sortable: false },
    { key: '事由', label: '事由', sortable: false },
    { key: '调账方式', label: '调账方式', sortable: false },
    { key: '调账金额', label: '调账金额', sortable: false },
    { key: '实际金额', label: '实际金额', sortable: false },
    { key: '备注', label: '备注', sortable: false },
  ],
  formFields: [
    { key: '日期时间', label: '日期时间',
    type: 'date',
    required: true,
    },
    { key: '单位类型', label: '单位类型',
    type: 'select',
    required: true,
    },
    { key: '往来单位', label: '往来单位',
    required: true,
    },
    { key: '事由', label: '事由',
    type: 'textarea',
    required: true,
    },
    { key: '调账方式', label: '调账方式',
    type: 'select',
    required: true,
    },
    { key: '调账金额', label: '调账金额',
    type: 'number',
    required: true,
    },
    { key: '实际金额', label: '实际金额',
    type: 'number',
    },
    { key: '备注', label: '备注',
    type: 'textarea',
    },
  ],
};

export default function Page() {
  return <CrudPage config={config} />;
}