import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '库存盘点',
  tableName: '库存盘点',
  columns: [
    { key: '款号', label: '款号', sortable: false },
    { key: '备注', label: '备注', sortable: false },
    { key: '合计', label: '合计', sortable: false },
  ],
  formFields: [
    { key: '款号', label: '款号',
    type: 'select',
    required: true,
    },
    { key: '备注', label: '备注',
    },
    { key: '合计', label: '合计',
    type: 'number',
    },
  ],
};

export default function Page() {
  return <CrudPage config={config} />;
}