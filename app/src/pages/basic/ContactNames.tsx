import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '产品类型',
  tableName: '单位名称',
  columns: [
    { key: 'productType', label: '产品类型', sortable: true },
    { key: 'unit', label: '单位', sortable: true },
  ],
  formFields: [
    {
      key: 'productType',
      label: '产品类型',
      type: 'select',
      required: true,
      fullRow: true,
      options: [
        { value: '面料', label: '面料' },
        { value: '辅料', label: '辅料' },
        { value: '工艺', label: '工艺' },
      ],
    },
    {
      key: 'unit',
      label: '单位',
      type: 'select',
      required: true,
      fullRow: true,
      options: [
        { value: '公斤', label: '公斤' },
        { value: '米', label: '米' },
        { value: '个', label: '个' },
        { value: '件', label: '件' },
        { value: '条', label: '条' },
        { value: '套', label: '套' },
        { value: '箱', label: '箱' },
      ],
    },
  ],
};

export default function Page() {
  return <CrudPage config={config} />;
}