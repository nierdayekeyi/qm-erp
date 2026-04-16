import SubformPage from '@/components/SubformPage';

const mainFields = [
  { key: '日期时间', label: '日期时间', type: 'date' as const, required: true, width: 120 },
  { key: '发货编号', label: '发货编号', width: 120 },
  { key: '发货编号重复时点击', label: '发货编号重复时点击', type: 'select' as const, width: 120 },
  { key: '发货工厂', label: '发货工厂', type: 'select' as const, required: true, width: 120 },
  { key: '床号', label: '床号', width: 120 },
  { key: '品牌', label: '品牌', width: 100 },
  { key: '组名', label: '组名', width: 100 },
  { key: '二维码', label: '二维码', width: 120 },
  { key: '订单编号', label: '订单编号', type: 'select' as const, width: 120 },
  { key: '关联销售单', label: '关联销售单', width: 120 },
  { key: '关联生产计划', label: '关联生产计划', width: 120 },
  { key: '客户名称', label: '客户名称', width: 120 },
  { key: '客户缩写', label: '客户缩写', width: 100 },
  { key: '备注', label: '备注', type: 'textarea' as const },
  { key: '交货时间', label: '交货时间', type: 'date' as const, width: 120 },
  { key: '数量合计', label: '数量合计', type: 'number' as const, width: 80, readOnly: true },
  { key: '金额合计', label: '金额合计', type: 'number' as const, width: 100, readOnly: true },
  { key: '水洗标成分', label: '水洗标成分', width: 120 },
  { key: '完成判断', label: '完成判断', type: 'number' as const, width: 80 },
];

const subformConfig = {
  key: 'items',
  label: '发货明细',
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

const listFields = ['发货编号', '日期时间', '发货工厂', '品牌', '订单编号', '客户名称', '数量合计', '金额合计'];

export default function Page() {
  return (
    <SubformPage
      title="发货账本"
      storeName="发货账本"
      fields={mainFields}
      subform={subformConfig}
      listFields={listFields}
      erpHooks={{
        noField: '发货编号',
        quantityField: '数量合计',
        amountField: '金额合计',
      }}
    />
  );
}
