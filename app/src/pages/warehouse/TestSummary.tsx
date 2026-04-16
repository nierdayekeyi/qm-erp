import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '成品测试汇总表',
  tableName: 'wh_test_summary',
  columns: [
    { key: 'kuanhao', label: '款号', sortable: false },
    { key: 'color', label: '颜色', sortable: false },
    { key: 'totalPass', label: '合格数量', sortable: false },
    { key: 'totalFail', label: '不合格数量', sortable: false },
  ],
  formFields: [
    { key: 'kuanhao', label: '款号',
    },
    { key: 'color', label: '颜色',
    },
    { key: 'totalPass', label: '合格数量',
    type: 'number',
    },
    { key: 'totalFail', label: '不合格数量',
    type: 'number',
    },
  ],
  showExport: false,
};

export default function Page() {
  return <CrudPage config={config} />;
}