import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '辅料使用汇总-财务',
  tableName: 'mf_acc_usage',
  columns: [
    { key: 'kuanhao', label: '款号', sortable: false },
    { key: 'accName', label: '辅料名称', sortable: false },
    { key: 'totalUsed', label: '使用总量', sortable: false },
    { key: 'totalCost', label: '使用金额', sortable: false },
    { key: 'unit', label: '单位', sortable: false },
  ],
  formFields: [
    { key: 'kuanhao', label: '款号',
    },
    { key: 'accName', label: '辅料名称',
    },
    { key: 'totalUsed', label: '使用总量',
    type: 'number',
    },
    { key: 'totalCost', label: '使用金额',
    type: 'money',
    },
    { key: 'unit', label: '单位',
    },
  ],
  showExport: false,
};

export default function Page() {
  return <CrudPage config={config} />;
}