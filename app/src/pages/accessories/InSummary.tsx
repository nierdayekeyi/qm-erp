import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '辅料进货汇总',
  tableName: 'acc_in_summary',
  columns: [
    { key: 'supplier', label: '供应商', sortable: false },
    { key: 'accName', label: '辅料名称', sortable: false },
    { key: 'totalIn', label: '进货总量', sortable: false },
    { key: 'totalAmt', label: '进货金额', sortable: false },
  ],
  formFields: [
    { key: 'supplier', label: '供应商',
    },
    { key: 'accName', label: '辅料名称',
    },
    { key: 'totalIn', label: '进货总量',
    type: 'number',
    },
    { key: 'totalAmt', label: '进货金额',
    type: 'money',
    },
  ],
  showExport: false,
};

export default function Page() {
  return <CrudPage config={config} />;
}