import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '成品入库汇总表',
  tableName: 'wh_in_summary',
  columns: [
    { key: 'kuanhao', label: '款号', sortable: false },
    { key: 'color', label: '颜色', sortable: false },
    { key: 'factory', label: '加工厂', sortable: false },
    { key: 'totalIn', label: '入库数量', sortable: false },
    { key: 'totalAmt', label: '金额', sortable: false },
  ],
  formFields: [
    { key: 'kuanhao', label: '款号',
    },
    { key: 'color', label: '颜色',
    },
    { key: 'factory', label: '加工厂',
    },
    { key: 'totalIn', label: '入库数量',
    type: 'number',
    },
    { key: 'totalAmt', label: '金额',
    type: 'money',
    },
  ],
  showExport: false,
};

export default function Page() {
  return <CrudPage config={config} />;
}