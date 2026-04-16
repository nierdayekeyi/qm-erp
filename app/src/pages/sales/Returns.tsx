import SubformPage from '@/components/SubformPage';
import { handleReturnLinkage } from '@/lib/erp-service';

const mainFields = [
  { key: '退货单位', label: '退货单位', required: true, width: 120 },
  { key: '退单编号', label: '退单编号', required: true, width: 120 },
  { key: '关联单据', label: '关联销售单', width: 120 },
  { key: '品牌', label: '品牌', required: true, width: 100 },
  { key: '按钮', label: '按钮', width: 100 },
  { key: '城市', label: '城市', required: true, width: 80 },
  { key: '门店', label: '门店', width: 100 },
  { key: '联系方式', label: '联系方式', required: true, width: 120 },
  { key: '退货日期', label: '退货日期', type: 'date' as const, required: true, width: 120 },
  { key: '收货工厂', label: '收货工厂', width: 100 },
  { key: '退货原因', label: '退货原因', type: 'select' as const, required: true, width: 100,
    options: [
      { label: '开单错误', value: '开单错误' },
      { label: '客户退货', value: '客户退货' },
      { label: '仓库少发', value: '仓库少发' },
      { label: '铺货退货', value: '铺货退货' },
      { label: '次品退货', value: '次品退货' },
    ],
  },
  { key: '附加说明', label: '附加说明', type: 'textarea' as const },
  { key: '内部说明', label: '内部说明', type: 'textarea' as const },
  { key: '跟单组', label: '跟单组', required: true, width: 100 },
  { key: '数量合计', label: '数量合计', type: 'number' as const, width: 80, readOnly: true },
  { key: '金额合计', label: '金额合计', type: 'number' as const, width: 100, readOnly: true },
  { key: '制单人', label: '制单人', width: 100 },
];

const subformConfig = {
  key: 'items',
  label: '退货内容明细',
  fields: [
    { key: '销售货号', label: '销售货号', required: true, width: 120 },
    { key: '颜色', label: '颜色', required: true, width: 100 },
    { key: '170/48', label: '170/48', type: 'number' as const, width: 70 },
    { key: '175/50', label: '175/50', type: 'number' as const, width: 70 },
    { key: '180/52', label: '180/52', type: 'number' as const, width: 70 },
    { key: '185/54', label: '185/54', type: 'number' as const, width: 70 },
    { key: '190/56', label: '190/56', type: 'number' as const, width: 70 },
    { key: '195/58', label: '195/58', type: 'number' as const, width: 70 },
    { key: '尺码合计', label: '尺码合计', type: 'number' as const, width: 80, readOnly: true },
    { key: '单价', label: '单价', type: 'number' as const, width: 80 },
    { key: '参考单价', label: '参考单价', type: 'number' as const, width: 80 },
    { key: '金额', label: '金额', type: 'number' as const, width: 90 },
    { key: '参考金额', label: '参考金额', type: 'number' as const, width: 90 },
    { key: '利润合计', label: '利润合计', type: 'number' as const, width: 90 },
  ],
};

const listFields = ['退单编号', '退货单位', '品牌', '退货日期', '城市', '退货原因', '跟单组', '数量合计', '金额合计', '制单人'];

export default function Page() {
  return (
    <SubformPage
      title="退货管理"
      storeName="退货管理"
      fields={mainFields}
      subform={subformConfig}
      listFields={listFields}
      erpHooks={{
        noField: '退单编号',
        quantityField: '数量合计',
        amountField: '金额合计',
        afterSave: async (record, isNew) => {
          if (isNew) {
            // 退货联动：自动生成退款记录
            await handleReturnLinkage({
              退单编号: record['退单编号'],
              退货单位: record['退货单位'],
              退货日期: record['退货日期'],
              退货原因: record['退货原因'],
              关联单据: record['关联单据'],
              items: record['items'] || [],
              金额合计: record['金额合计'] || 0,
            });
          }
        },
      }}
    />
  );
}
