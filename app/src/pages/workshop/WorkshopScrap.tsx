import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '车间报废账本',
  tableName: '车间报废账本',
  columns: [
    { key: '日期时间', label: '日期时间', sortable: false },
    { key: '发货编号', label: '发货编号', sortable: false },
    { key: '报废工厂', label: '报废工厂', sortable: false },
    { key: '报废原因', label: '报废原因', sortable: false },
    { key: '是否收货完成', label: '是否收货完成', sortable: false },
    { key: '数量合计', label: '数量合计', sortable: false },
    { key: '金额合计', label: '金额合计', sortable: false },
  ],
  formFields: [
    { key: '日期时间', label: '日期时间',
    type: 'date',
    required: true,
    },
    { key: '发货编号', label: '发货编号',
    type: 'select',
    required: true,
    },
    { key: '报废工厂', label: '报废工厂',
    required: true,
    },
    { key: '报废原因', label: '报废原因',
    required: true,
    },
    { key: '是否收货完成', label: '是否收货完成',
    type: 'select',
    required: true,
    },
    { key: '数量合计', label: '数量合计',
    type: 'number',
    },
    { key: '金额合计', label: '金额合计',
    type: 'number',
    },
  ],
};

export default function Page() {
  return <CrudPage config={config} />;
}