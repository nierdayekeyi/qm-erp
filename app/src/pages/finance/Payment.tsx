import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '付款单',
  tableName: '付款单',
  columns: [
    { key: '日期时间', label: '日期时间', sortable: false },
    { key: '生产工厂', label: '生产工厂', sortable: false },
    { key: '单位类型', label: '单位类型', sortable: false },
    { key: '收款单位', label: '收款单位', sortable: false },
    { key: '事由', label: '事由', sortable: false },
    { key: '我方付款账号', label: '我方付款账号', sortable: false },
    { key: '对方收款账号', label: '对方收款账号', sortable: false },
    { key: '备注', label: '备注', sortable: false },
  ],
  formFields: [
    { key: '日期时间', label: '日期时间',
    type: 'date',
    required: true,
    },
    { key: '生产工厂', label: '生产工厂',
    type: 'select',
    required: true,
    },
    { key: '单位类型', label: '单位类型',
    type: 'select',
    required: true,
    },
    { key: '收款单位', label: '收款单位',
    type: 'select',
    required: true,
    },
    { key: '事由', label: '事由',
    required: true,
    },
    { key: '我方付款账号', label: '我方付款账号',
    type: 'select',
    required: true,
    },
    { key: '对方收款账号', label: '对方收款账号',
    required: true,
    },
    { key: '备注', label: '备注',
    },
  ],
};

export default function Page() {
  return <CrudPage config={config} />;
}