import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '上下限设置',
  tableName: 'inv_limits',
  columns: [
    { key: 'itemCode', label: '物料编码', sortable: false },
    { key: 'itemName', label: '物料名称', sortable: false },
    { key: 'category', label: '物料类别', sortable: false },
    { key: 'minQty', label: '最低库存', sortable: false },
    { key: 'maxQty', label: '最高库存', sortable: false },
    { key: 'currentQty', label: '当前库存', sortable: false },
    { key: 'unit', label: '单位', sortable: false },
    { key: 'warehouse', label: '仓库', sortable: false },
    { key: 'remark', label: '备注', sortable: false },
  ],
  formFields: [
    { key: 'itemCode', label: '物料编码',
    required: true,
    },
    { key: 'itemName', label: '物料名称',
    required: true,
    },
    { key: 'category', label: '物料类别',
    },
    { key: 'minQty', label: '最低库存',
    type: 'number',
    required: true,
    },
    { key: 'maxQty', label: '最高库存',
    type: 'number',
    required: true,
    },
    { key: 'currentQty', label: '当前库存',
    type: 'number',
    },
    { key: 'unit', label: '单位',
    },
    { key: 'warehouse', label: '仓库',
    },
    { key: 'remark', label: '备注',
    type: 'textarea',
    },
  ],
};

export default function Page() {
  return <CrudPage config={config} />;
}