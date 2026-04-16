import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '面料库存-财务',
  tableName: 'mf_fabric_stock',
  columns: [
    { key: 'warehouse', label: '仓库', sortable: false },
    { key: 'fabricCode', label: '面料编码', sortable: false },
    { key: 'fabricName', label: '面料名称', sortable: false },
    { key: 'color', label: '颜色', sortable: false },
    { key: 'qty', label: '库存数量', sortable: false },
    { key: 'stockAmt', label: '库存金额', sortable: false },
    { key: 'unit', label: '单位', sortable: false },
  ],
  formFields: [
    { key: 'warehouse', label: '仓库',
    },
    { key: 'fabricCode', label: '面料编码',
    },
    { key: 'fabricName', label: '面料名称',
    },
    { key: 'color', label: '颜色',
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