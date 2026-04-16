import SubformPage from '@/components/SubformPage';

const mainFields = [
  { key: '日期时间', label: '日期时间', type: 'date' as const, width: 110 },
  { key: '生产工厂', label: '生产工厂', type: 'select' as const, required: true, width: 120 },
  { key: '生产计划编号', label: '生产计划编号', type: 'select' as const, required: true, width: 120 },
  { key: '裁剪任务编号', label: '裁剪任务编号', type: 'text' as const, required: true, width: 120 },
  { key: '款号', label: '款号', type: 'select' as const, required: true, width: 120 },
  { key: '等级', label: '等级', type: 'select' as const, required: true, width: 120,
    options: [
      { label: 'A', value: 'A' },
      { label: 'B', value: 'B' },
      { label: 'C', value: 'C' },
    ],
  },
  { key: '裁剪分配', label: '裁剪分配', type: 'select' as const, required: true, width: 120 },
  { key: '执行裁剪', label: '执行裁剪', type: 'select' as const, required: true, width: 120 },
  { key: '款式类型', label: '款式类型', type: 'select' as const, required: true, width: 120 },
  { key: '裁剪版号', label: '裁剪版号', type: 'select' as const, width: 120 },
  { key: '备注', label: '备注', type: 'textarea' as const },
  { key: '裁剪总计', label: '裁剪总计', type: 'number' as const, width: 100 },
  { key: '面料耗用总计', label: '面料耗用总计', type: 'number' as const, width: 100 },
  { key: '是否裁剪完成', label: '是否裁剪完成', type: 'select' as const, required: true, width: 120,
    options: [
      { label: '是', value: '是' },
      { label: '否', value: '否' },
    ],
  },
  { key: '床号', label: '床号', width: 80 },
];

const subformConfig = {
  key: 'items',
  label: '裁剪明细',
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
    { key: '成本', label: '成本', type: 'number' as const, width: 80 },
    { key: '成本合计', label: '成本合计', type: 'number' as const, width: 90 },
  ],
};

const fabricSubformConfig = {
  key: 'fabricItems',
  label: '面料明细',
  fields: [
    { key: '面料名称', label: '面料名称', required: true, width: 120 },
    { key: '面料颜色', label: '面料颜色', required: true, width: 100 },
    { key: 'P1', label: 'P1', type: 'number' as const, width: 60 },
    { key: 'P2', label: 'P2', type: 'number' as const, width: 60 },
    { key: 'P3', label: 'P3', type: 'number' as const, width: 60 },
    { key: 'P4', label: 'P4', type: 'number' as const, width: 60 },
    { key: 'P5', label: 'P5', type: 'number' as const, width: 60 },
    { key: 'P6', label: 'P6', type: 'number' as const, width: 60 },
    { key: 'P7', label: 'P7', type: 'number' as const, width: 60 },
    { key: 'P8', label: 'P8', type: 'number' as const, width: 60 },
    { key: 'P9', label: 'P9', type: 'number' as const, width: 60 },
    { key: 'P10', label: 'P10', type: 'number' as const, width: 60 },
    { key: '面料合计', label: '面料合计', type: 'number' as const, width: 80 },
  ],
};

const listFields = ['日期时间', '生产计划编号', '裁剪任务编号', '款号', '裁剪总计', '是否裁剪完成'];

export default function Page() {
  return (
    <SubformPage
      title="裁剪领料分配"
      storeName="cutting_allocation"
      fields={mainFields}
      subform={subformConfig}
      secondSubform={fabricSubformConfig}
      listFields={listFields}
    />
  );
}
