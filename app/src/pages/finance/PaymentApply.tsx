import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '付款申请单',
  tableName: '付款申请单',
  columns: [
    { key: '申请日期', label: '申请日期', sortable: false },
    { key: '单位类型', label: '单位类型', sortable: false },
    { key: '收款单位', label: '收款单位', sortable: false },
    { key: '付款说明', label: '付款说明', sortable: false },
    { key: '我方付款账号', label: '我方付款账号', sortable: false },
    { key: '对方收款账号', label: '对方收款账号', sortable: false },
    { key: '应付金额元', label: '应付金额（元）', sortable: false },
    { key: '实付金额元', label: '实付金额（元）', sortable: false },
  ],
  formFields: [
    { key: '申请日期', label: '申请日期',
    type: 'date',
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
    { key: '付款说明', label: '付款说明',
    type: 'textarea',
    required: true,
    },
    { key: '我方付款账号', label: '我方付款账号',
    type: 'select',
    required: true,
    },
    { key: '对方收款账号', label: '对方收款账号',
    required: true,
    },
    { key: '应付金额元', label: '应付金额（元）',
    type: 'number',
    required: true,
    },
    { key: '实付金额元', label: '实付金额（元）',
    type: 'number',
    required: true,
    },
  ],
};

export default function Page() {
  return <CrudPage config={config} />;
}