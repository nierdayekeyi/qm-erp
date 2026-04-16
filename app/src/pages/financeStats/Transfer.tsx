import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '拨款单统计',
  tableName: 'finst_transfer',
  columns: [
    { key: 'fromAccount', label: '拨出账户', sortable: false },
    { key: 'toAccount', label: '拨入账户', sortable: false },
    { key: 'totalAmount', label: '拨款总额', sortable: false },
    { key: 'count', label: '拨款笔数', sortable: false },
    { key: 'reportDate', label: '日期', sortable: false },
  ],
  formFields: [
    { key: 'fromAccount', label: '拨出账户',
    },
    { key: 'toAccount', label: '拨入账户',
    },
    { key: 'totalAmount', label: '拨款总额',
    type: 'money',
    },
    { key: 'count', label: '拨款笔数',
    type: 'number',
    },
    { key: 'reportDate', label: '日期',
    type: 'date',
    },
  ],
  showExport: false,
  defaultSortKey: "fromAccount",
};

export default function Page() {
  return <CrudPage config={config} />;
}