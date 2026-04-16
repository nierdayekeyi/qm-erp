import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '成品测试账本',
  tableName: '成品测试账本',
  columns: [
    { key: '日期时间', label: '日期时间', sortable: false },
    { key: '生产工厂', label: '生产工厂', sortable: false },
    { key: '用途', label: '用途', sortable: false },
    { key: '说明', label: '说明', sortable: false },
    { key: '数量合计', label: '数量合计', sortable: false },
  ],
  formFields: [
    { key: '日期时间', label: '日期时间',
    type: 'date',
    required: true,
    },
    { key: '生产工厂', label: '生产工厂',
    required: true,
    },
    { key: '用途', label: '用途',
    type: 'select',
    required: true,
    },
    { key: '说明', label: '说明',
    },
    { key: '数量合计', label: '数量合计',
    type: 'number',
    },
  ],
};

export default function Page() {
  return <CrudPage config={config} />;
}