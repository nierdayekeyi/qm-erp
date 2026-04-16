import SubformPage from '@/components/SubformPage';

const mainFields = [
  { key: '入库编号', label: '入库编号', required: true, width: 120 },
  { key: '日期时间', label: '日期时间', type: 'date' as const, required: true, width: 140 },
  { key: '仓库', label: '仓库', required: true, width: 90 },
  { key: '加工厂', label: '加工厂', required: true, width: 100 },
  { key: '品牌', label: '品牌', width: 100 },
  { key: '关联计划', label: '关联生产计划', width: 120 },
  { key: '关联退货', label: '关联退货单', width: 120 },
  { key: '入库类型', label: '入库类型', type: 'select' as const, width: 100,
    options: [
      { label: '正常入库', value: '正常入库' },
      { label: '退货入库', value: '退货入库' },
      { label: '返工入库', value: '返工入库' },
    ],
  },
  { key: '说明', label: '说明', type: 'textarea' as const },
  { key: '数量合计', label: '数量合计', type: 'number' as const, width: 80, readOnly: true },
  { key: '金额合计', label: '金额合计', type: 'number' as const, width: 100, readOnly: true },
];

const subformConfig = {
  key: 'items',
  label: '入库明细',
  fields: [
    { key: '款号', label: '款号', required: true, width: 100 },
    { key: '颜色', label: '颜色', required: true, width: 80 },
    { key: '备注', label: '备注', width: 100 },
    { key: '170/48', label: '170/48', type: 'number' as const, width: 65 },
    { key: '175/50', label: '175/50', type: 'number' as const, width: 65 },
    { key: '180/52', label: '180/52', type: 'number' as const, width: 65 },
    { key: '185/54', label: '185/54', type: 'number' as const, width: 65 },
    { key: '190/56', label: '190/56', type: 'number' as const, width: 65 },
    { key: '195/58', label: '195/58', type: 'number' as const, width: 65 },
    { key: '单价', label: '单价', type: 'number' as const, width: 80 },
    { key: '数量', label: '数量', type: 'number' as const, width: 70 },
    { key: '金额', label: '金额', type: 'number' as const, width: 90 },
  ],
};

const listFields = ['入库编号', '日期时间', '仓库', '加工厂', '品牌', '入库类型', '数量合计', '金额合计'];

export default function Page() {
  return (
    <SubformPage
      title="成品入库"
      storeName="成品入库"
      fields={mainFields}
      subform={subformConfig}
      listFields={listFields}
      erpHooks={{
        noField: '入库编号',
        quantityField: '数量合计',
        amountField: '金额合计',
      }}
    />
  );
}
