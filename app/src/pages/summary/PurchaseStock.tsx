import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '进货总库存',
  tableName: 'sum_purchase_stock',
  columns: [
    { key: 'category', label: '物料类别', sortable: false },
    { key: 'itemName', label: '物料名称', sortable: false },
    { key: 'warehouse', label: '仓库', sortable: false },
    { key: 'qty', label: '库存数量', sortable: false },
    { key: 'unit', label: '单位', sortable: false },
  ],
  formFields: [
    { key: 'category', label: '物料类别',
    },
    { key: 'itemName', label: '物料名称',
    },
    { key: 'warehouse', label: '仓库',
    },
    { key: 'qty', label: '库存数量',
    type: 'number',
    },
    { key: 'unit', label: '单位',
    },
  ],
  showExport: false,
};

export default function Page() {
  return <CrudPage config={config} />;
}