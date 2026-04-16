import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '辅料库存-财务',
  tableName: 'mf_acc_stock',
  columns: [
    { key: 'warehouse', label: '仓库', sortable: false },
    { key: 'accCode', label: '辅料编码', sortable: false },
    { key: 'accName', label: '辅料名称', sortable: false },
    { key: 'qty', label: '库存数量', sortable: false },
    { key: 'stockAmt', label: '库存金额', sortable: false },
    { key: 'unit', label: '单位', sortable: false },
  ],
  formFields: [
    { key: 'warehouse', label: '仓库',
    },
    { key: 'accCode', label: '辅料编码',
    },
    { key: 'accName', label: '辅料名称',
    },
    { key: 'qty', label: '库存数量',
    type: 'number',
    },
    { key: 'stockAmt', label: '库存金额',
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