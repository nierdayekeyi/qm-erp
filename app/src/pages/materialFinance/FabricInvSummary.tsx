import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '面料盘点汇总-财务',
  tableName: 'mf_fabric_inv',
  columns: [
    { key: 'warehouse', label: '仓库', sortable: false },
    { key: 'fabricName', label: '面料名称', sortable: false },
    { key: 'bookQty', label: '账面数量', sortable: false },
    { key: 'actualQty', label: '实盘数量', sortable: false },
    { key: 'diff', label: '差异', sortable: false },
    { key: 'diffAmt', label: '差异金额', sortable: false },
    { key: 'checkDate', label: '盘点日期', sortable: false },
  ],
  formFields: [
    { key: 'warehouse', label: '仓库',
    },
    { key: 'fabricName', label: '面料名称',
    },
    { key: 'bookQty', label: '账面数量',
    type: 'number',
    },
    { key: 'actualQty', label: '实盘数量',
    type: 'number',
    },
    { key: 'diff', label: '差异',
    type: 'number',
    },
    { key: 'diffAmt', label: '差异金额',
    type: 'money',
    },
    { key: 'checkDate', label: '盘点日期',
    type: 'date',
    },
  ],
  showExport: false,
};

export default function Page() {
  return <CrudPage config={config} />;
}