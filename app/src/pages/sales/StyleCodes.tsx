import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '销售款号',
  tableName: '销售款号',
  columns: [
    { key: '成衣供应商', label: '成衣供应商', sortable: false },
    { key: '对应款号', label: '对应款号', sortable: false },
    { key: '生产款号', label: '生产款号', sortable: false },
    { key: '价格', label: '价格', sortable: false },
    { key: '产品分类', label: '产品分类', sortable: false },
    { key: '款式类型', label: '款式类型', sortable: false },
    { key: '季节', label: '季节', sortable: false },
  ],
  formFields: [
    { key: '成衣供应商', label: '成衣供应商',
    type: 'select',
    },
    { key: '对应款号', label: '对应款号',
    type: 'select',
    required: true,
    },
    { key: '生产款号', label: '生产款号',
    type: 'select',
    required: true,
    },
    { key: '价格', label: '价格',
    type: 'number',
    },
    { key: '产品分类', label: '产品分类',
    type: 'select',
    required: true,
    },
    { key: '款式类型', label: '款式类型',
    required: true,
    },
    { key: '季节', label: '季节',
    required: true,
    },
  ],
};

export default function Page() {
  return <CrudPage config={config} />;
}