import SubformPage from '@/components/SubformPage';

const mainFields = [
  { key: '成衣供应商', label: '成衣供应商', required: true, width: 120 },
  { key: '进货编号', label: '进货编号', required: true, width: 120 },
  { key: '仓库区', label: '仓库区', width: 120 },
  { key: '加工厂', label: '加工厂', type: 'select' as const, required: true, width: 120,
    options: [
      { label: '酷玛尼', value: '酷玛尼' },
      { label: '淇源', value: '淇源' },
      { label: '瑞安', value: '瑞安' },
    ],
  },
  { key: '联系方式', label: '联系方式', width: 120 },
  { key: '经手人', label: '经手人', width: 100 },
  { key: '收货日期', label: '收货日期', type: 'date' as const, required: true, width: 110 },
  { key: '附加说明', label: '附加说明', type: 'textarea' as const },
  { key: '合计数量', label: '合计数量', type: 'number' as const, width: 100, readOnly: true },
  { key: '合计金额', label: '合计金额', type: 'number' as const, width: 100, readOnly: true },
];

const subformConfig = {
  key: 'items',
  label: '成衣进货明细',
  fields: [
    { key: '款号', label: '款号', required: true, width: 120 },
    { key: '颜色', label: '颜色', required: true, width: 100 },
    { key: '170/48', label: '170/48', type: 'number' as const, width: 70 },
    { key: '175/50', label: '175/50', type: 'number' as const, width: 70 },
    { key: '180/52', label: '180/52', type: 'number' as const, width: 70 },
    { key: '185/54', label: '185/54', type: 'number' as const, width: 70 },
    { key: '190/56', label: '190/56', type: 'number' as const, width: 70 },
    { key: '195/58', label: '195/58', type: 'number' as const, width: 70 },
    { key: '进货价', label: '进货价', type: 'number' as const, width: 80 },
    { key: '尺寸合计', label: '尺寸合计', type: 'number' as const, width: 80, readOnly: true },
    { key: '金额', label: '金额', type: 'number' as const, width: 90 },
  ],
};

const listFields = ['成衣供应商', '进货编号', '仓库区', '加工厂', '收货日期', '合计数量', '合计金额'];

export default function Page() {
  return (
    <SubformPage
      title="成衣进货"
      storeName="成衣进货"
      fields={mainFields}
      subform={subformConfig}
      listFields={listFields}
    />
  );
}
