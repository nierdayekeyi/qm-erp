import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '单位名称',
  tableName: '单位名称',
  columns: [
    { key: '产品类型', label: '产品类型', sortable: false },
    { key: '单位', label: '单位', sortable: false },
  ],
  formFields: [
    { key: '产品类型', label: '产品类型',
    type: 'select',
    required: true,
    },
    { key: '单位', label: '单位',
    type: 'select',
    required: true,
    },
  ],
};

export default function Page() {
  return <CrudPage config={config} />;
}