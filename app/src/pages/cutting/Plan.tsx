import SubformPage from '@/components/SubformPage';

const mainFields = [
  { key: '日期时间', label: '日期时间', type: 'date' as const, width: 110 },
  { key: '生产工厂', label: '生产工厂', type: 'select' as const, required: true, width: 120 },
  { key: '款号', label: '款号', type: 'select' as const, required: true, width: 120 },
  { key: '生产计划编号', label: '生产计划编号', type: 'text' as const, required: true, width: 120 },
  { key: '裁剪版号', label: '裁剪版号', type: 'select' as const, required: true, width: 120 },
  { key: '等级', label: '等级', type: 'select' as const, required: true, width: 120,
    options: [
      { label: 'A', value: 'A' },
      { label: 'B', value: 'B' },
      { label: 'C', value: 'C' },
    ],
  },
  { key: '裁剪分配', label: '裁剪分配', type: 'select' as const, required: true, width: 120 },
  { key: '款式类型', label: '款式类型', type: 'select' as const, required: true, width: 120 },
  { key: '备注', label: '备注', type: 'textarea' as const },
  { key: '尺寸总合计', label: '尺寸总合计', type: 'number' as const, width: 100 },
  { key: '计划是否完成', label: '计划是否完成', type: 'select' as const, required: true, width: 120,
    options: [
      { label: '是', value: '是' },
      { label: '否', value: '否' },
    ],
  },
];

const subformConfig = {
  key: 'items',
  label: '生产计划明细',
  fields: [
    { key: '款号', label: '款号', required: true, width: 120 },
    { key: '衣服颜色', label: '衣服颜色', required: true, width: 100 },
    { key: '170/48', label: '170/48', type: 'number' as const, width: 70 },
    { key: '175/50', label: '175/50', type: 'number' as const, width: 70 },
    { key: '180/52', label: '180/52', type: 'number' as const, width: 70 },
    { key: '185/54', label: '185/54', type: 'number' as const, width: 70 },
    { key: '190/56', label: '190/56', type: 'number' as const, width: 70 },
    { key: '195/58', label: '195/58', type: 'number' as const, width: 70 },
    { key: '尺寸合计', label: '尺寸合计', type: 'number' as const, width: 80 },
  ],
};

const listFields = ['日期时间', '生产计划编号', '款号', '款式类型', '尺寸总合计', '计划是否完成'];

export default function Page() {
  return (
    <SubformPage
      title="生产计划"
      storeName="cutting_plan"
      fields={mainFields}
      subform={subformConfig}
      listFields={listFields}
    />
  );
}
