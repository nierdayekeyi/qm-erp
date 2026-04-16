import SubformPage from '@/components/SubformPage';

const mainFields = [
  { key: '日期时间', label: '日期时间', type: 'date' as const, required: true, width: 110 },
  { key: '供应商名称', label: '供应商名称', required: true, width: 120 },
  { key: '选择仓库', label: '选择仓库', required: true, width: 120 },
  { key: '进货单号', label: '进货单号', required: true, width: 120 },
  { key: '关联订货单', label: '关联订货单', width: 120 },
  { key: '关联生产计划', label: '关联生产计划', width: 120 },
  { key: '操作流', label: '操作流', required: true, width: 120 },
  { key: '备注', label: '备注', type: 'textarea' as const },
  { key: '数量总计', label: '数量总计', type: 'number' as const, width: 100, readOnly: true },
  { key: '金额总计', label: '金额总计', type: 'number' as const, width: 100, readOnly: true },
  { key: '确认收货', label: '确认收货', width: 100 },
  { key: '单据完成', label: '单据完成', width: 100 },
  { key: '制单人', label: '制单人', width: 100 },
];

const subformConfig = {
  key: 'items',
  label: '面料明细',
  fields: [
    { key: '面料名称', label: '面料名称', required: true, width: 120 },
    { key: '颜色', label: '颜色', required: true, width: 100 },
    { key: '色号', label: '色号', width: 80 },
    { key: '缸号', label: '缸号', required: true, width: 80 },
    { key: '单位', label: '单位', width: 70 },
    { key: '单价', label: '单价', type: 'number' as const, width: 80 },
    { key: '库存', label: '库存', type: 'number' as const, width: 80 },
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
    { key: '总计', label: '总计', type: 'number' as const, width: 80 },
    { key: '金额', label: '金额', type: 'number' as const, width: 90 },
    { key: '面料个数', label: '面料个数', type: 'number' as const, width: 80 },
  ],
};

const listFields = ['日期时间', '供应商名称', '选择仓库', '进货单号', '关联订货单', '操作流', '数量总计', '金额总计', '确认收货', '制单人'];

export default function Page() {
  return (
    <SubformPage
      title="面料进货"
      storeName="面料进货"
      fields={mainFields}
      subform={subformConfig}
      listFields={listFields}
      erpHooks={{
        noField: '进货单号',
        quantityField: '数量总计',
        amountField: '金额总计',
      }}
    />
  );
}
