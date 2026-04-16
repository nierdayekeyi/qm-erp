import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '成品测试账本',
  tableName: 'wh_test',
  columns: [
    { key: 'testNo', label: '测试单号', sortable: false },
    { key: 'dateTime', label: '日期时间', sortable: false },
    { key: 'kuanhao', label: '款号', sortable: false },
    { key: 'color', label: '颜色', sortable: false },
    { key: 'result', label: '结果', sortable: false },
    { key: 'qty', label: '数量', sortable: false },
  ],
  formFields: [
    { key: 'testNo', label: '测试单号',
    },
    { key: 'dateTime', label: '日期时间',
    type: 'date',
    },
    { key: 'kuanhao', label: '款号',
    },
    { key: 'color', label: '颜色',
    },
    { key: 'result', label: '结果',
    },
    { key: 'qty', label: '数量',
    type: 'number',
    },
  ],
  showExport: false,
};

export default function Page() {
  return <CrudPage config={config} />;
}