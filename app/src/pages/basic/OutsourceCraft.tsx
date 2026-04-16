import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '外发工艺管理',
  tableName: '外发工艺管理',
  columns: [
    { key: '工艺名称', label: '工艺名称', sortable: false },
    { key: '供应商', label: '供应商', sortable: false },
    { key: '单价', label: '单价', sortable: false },
  ],
  formFields: [
    { key: '工艺名称', label: '工艺名称',
    required: true,
    },
    { key: '供应商', label: '供应商',
    type: 'select',
    required: true,
    },
    { key: '单价', label: '单价',
    type: 'number',
    },
  ],
};

export default function Page() {
  return <CrudPage config={config} />;
}