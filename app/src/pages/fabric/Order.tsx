import SubformPage from '@/components/SubformPage';

const mainFields = [
  { key: '日期时间', label: '日期时间', type: 'date' as const, required: true, width: 110 },
  { key: '供应商名称', label: '供应商名称', required: true, width: 120 },
  { key: '选择仓库', label: '选择仓库', required: true, width: 120 },
  { key: '订货单号', label: '订货单号', width: 120 },
  { key: '关联生产计划', label: '关联生产计划', width: 120 },
  { key: '备注', label: '备注', type: 'textarea' as const },
  { key: '数量合计', label: '数量合计', type: 'number' as const, width: 100, readOnly: true },
  { key: '金额合计', label: '金额合计', type: 'number' as const, width: 100, readOnly: true },
  { key: '制单人', label: '制单人', width: 100 },
];

const subformConfig = {
  key: 'items',
  label: '面料明细',
  fields: [
    { key: '面料名称', label: '面料名称', required: true, width: 120 },
    { key: '面料颜色', label: '面料颜色', required: true, width: 100 },
    { key: '色号', label: '色号', width: 80 },
    { key: '生产计划编号', label: '生产计划编号', width: 120 },
    { key: '单位', label: '单位', width: 70 },
    { key: '单价', label: '单价', type: 'number' as const, width: 80 },
    { key: '数量', label: '数量', type: 'number' as const, width: 80 },
    { key: '备注', label: '备注', width: 100 },
    { key: '金额', label: '金额', type: 'number' as const, width: 90 },
    { key: '是否到货', label: '是否到货', type: 'select' as const, width: 90,
      options: [
        { label: '未到', value: '未到' },
        { label: '已到', value: '已到' },
      ],
    },
    { key: '库存', label: '库存', type: 'number' as const, width: 80 },
  ],
};

const listFields = ['日期时间', '供应商名称', '选择仓库', '订货单号', '关联生产计划', '数量合计', '金额合计', '制单人'];

export default function Page() {
  return (
    <SubformPage
      title="面料订货"
      storeName="面料订货"
      fields={mainFields}
      subform={subformConfig}
      listFields={listFields}
      erpHooks={{
        noField: '订货单号',
        quantityField: '数量合计',
        amountField: '金额合计',
      }}
    />
  );
}
