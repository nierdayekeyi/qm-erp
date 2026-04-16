import SubformPage from '@/components/SubformPage';

const mainFields = [
  { key: '横机生产计划编号', label: '横机生产计划编号', type: 'select' as const, required: true, width: 140 },
  { key: '整烫发货编号', label: '整烫发货编号', type: 'select' as const, required: true, width: 130 },
  { key: '整烫收货编号', label: '整烫收货编号', type: 'text' as const, required: true, width: 130 },
  { key: '发货日期', label: '发货日期', type: 'date' as const, required: true, width: 110 },
  { key: '交货日期', label: '交货日期', type: 'date' as const, required: true, width: 110 },
  { key: '加工厂家', label: '加工厂家', type: 'select' as const, required: true, width: 120,
    options: [],
  },
  { key: '货号', label: '货号/款号', type: 'text' as const, required: true, width: 100 },
  { key: '衣服颜色', label: '衣服颜色', width: 80 },
  { key: '工价', label: '工价', type: 'number' as const, width: 80 },
  { key: '其它约定', label: '其它约定', type: 'textarea' as const },
  { key: '是否完成', label: '是否完成', type: 'select' as const, width: 80,
    options: [
      { label: '是', value: '是' },
      { label: '否', value: '否' },
    ],
  },
];

const subformConfig = {
  key: 'items',
  label: '整烫收货明细',
  fields: [
    { key: '款号', label: '款号', required: true, width: 120 },
    { key: '颜色', label: '颜色', required: true, width: 100 },
    { key: '105/48', label: '105/48', type: 'number' as const, width: 70 },
    { key: '110/50', label: '110/50', type: 'number' as const, width: 70 },
    { key: '115/52', label: '115/52', type: 'number' as const, width: 70 },
    { key: '120/54', label: '120/54', type: 'number' as const, width: 70 },
    { key: '125/56', label: '125/56', type: 'number' as const, width: 70 },
    { key: '130/58', label: '130/58', type: 'number' as const, width: 70 },
    { key: '135/60', label: '135/60', type: 'number' as const, width: 70 },
    { key: '数量', label: '数量', type: 'number' as const, width: 80 },
    { key: '单价', label: '单价', type: 'number' as const, width: 80 },
    { key: '金额', label: '金额', type: 'number' as const, width: 90 },
  ],
};

const listFields = ['横机生产计划编号', '整烫发货编号', '整烫收货编号', '发货日期', '交货日期', '加工厂家', '货号', '是否完成'];

export default function Page() {
  return (
    <SubformPage
      title="整烫收货记录"
      storeName="zhengtang_receive"
      fields={mainFields}
      subform={subformConfig}
      listFields={listFields}
    />
  );
}
