import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '后道报废返工账本',
  tableName: '后道报废返工账本',
  columns: [
    { key: '日期时间', label: '日期时间', sortable: false },
    { key: '选择处理方式', label: '选择处理方式', sortable: false },
    { key: '报废工厂', label: '报废工厂', sortable: false },
    { key: '说明原因', label: '说明原因', sortable: false },
    { key: '数量合计', label: '数量合计', sortable: false },
    { key: '金额合计', label: '金额合计', sortable: false },
  ],
  formFields: [
    { key: '日期时间', label: '日期时间',
    type: 'date',
    required: true,
    },
    { key: '选择处理方式', label: '选择处理方式',
    type: 'select',
    required: true,
    },
    { key: '报废工厂', label: '报废工厂',
    required: true,
    },
    { key: '说明原因', label: '说明原因',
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