import SubformPage from '@/components/SubformPage';

const mainFields = [
  { key: '日期时间', label: '日期时间', type: 'date' as const, required: true, width: 110 },
  { key: '发货编号扫码', label: '发货编号（扫码）', type: 'text' as const, width: 140 },
  { key: '发货编号手动', label: '发货编号（手动）', type: 'select' as const, width: 140 },
  { key: '发货编号', label: '发货编号', type: 'text' as const, width: 130 },
  { key: '收货工厂', label: '收货工厂', type: 'text' as const, required: true, width: 120,
    options: [],
  },
  { key: '是否收货完成', label: '是否收货完成', type: 'select' as const, width: 110,
    options: [
      { label: '是', value: '是' },
      { label: '否', value: '否' },
    ],
  },
  { key: '数量合计', label: '数量合计', type: 'number' as const, width: 90 },
  { key: '金额合计', label: '金额合计', type: 'number' as const, width: 100 },
];

const subformConfig = {
  key: 'items',
  label: '收货明细',
  fields: [
    { key: '款号', label: '款号', required: true, width: 120 },
    { key: '颜色', label: '颜色', required: true, width: 100 },
    { key: '170/48', label: '170/48', type: 'number' as const, width: 70 },
    { key: '175/50', label: '175/50', type: 'number' as const, width: 70 },
    { key: '180/52', label: '180/52', type: 'number' as const, width: 70 },
    { key: '185/54', label: '185/54', type: 'number' as const, width: 70 },
    { key: '190/56', label: '190/56', type: 'number' as const, width: 70 },
    { key: '195/58', label: '195/58', type: 'number' as const, width: 70 },
    { key: '数量', label: '数量', type: 'number' as const, width: 80 },
    { key: '单价', label: '单价', type: 'number' as const, width: 80 },
    { key: '金额', label: '金额', type: 'number' as const, width: 90 },
  ],
};

const listFields = ['日期时间', '发货编号', '收货工厂', '是否收货完成', '数量合计', '金额合计'];

export default function Page() {
  return (
    <SubformPage
      title="收货账本"
      storeName="postprocess_receipt"
      fields={mainFields}
      subform={subformConfig}
      listFields={listFields}
    />
  );
}
