import SubformPage from '@/components/SubformPage';

const mainFields = [
  { key: '完成判断', label: '完成判断', type: 'number' as const, width: 80 },
  { key: '订单编号', label: '订单编号', required: true, width: 120 },
  { key: '销售单编号', label: '销售单编号', width: 120 },
  { key: '关联订单', label: '关联订单', width: 120 },
  { key: '购买单位', label: '购买单位', width: 120 },
  { key: '销售编号', label: '销售编号', width: 120 },
  { key: '联系方式', label: '联系方式', width: 120 },
  { key: '销售日期', label: '销售日期', type: 'date' as const, required: true, width: 110 },
  { key: '品牌', label: '品牌', required: true, width: 100 },
  { key: '销售工厂', label: '销售工厂', width: 100 },
  { key: '物流方式', label: '物流方式', type: 'select' as const, required: true, width: 120,
    options: [
      { label: '送货', value: '送货' },
      { label: '航空-直航', value: '航空-直航' },
      { label: '航空-转航', value: '航空-转航' },
      { label: '铁路', value: '铁路' },
      { label: '汽运', value: '汽运' },
      { label: '自提', value: '自提' },
      { label: '其它', value: '其它' },
    ],
  },
  { key: '附加说明', label: '附加说明', type: 'textarea' as const },
  { key: '门店', label: '门店', width: 100 },
  { key: '内部说明', label: '内部说明', type: 'textarea' as const },
  { key: '跟单组', label: '跟单组', required: true, width: 100 },
  { key: '城市', label: '城市', required: true, width: 80 },
  { key: '收款金额', label: '收款金额', type: 'number' as const, width: 100 },
  { key: '累计金额', label: '累计金额', type: 'number' as const, width: 100 },
  { key: '数量合计', label: '数量合计', type: 'number' as const, width: 80, readOnly: true },
  { key: '金额合计', label: '金额合计', type: 'number' as const, width: 100, readOnly: true },
  { key: '利润合计', label: '利润合计', type: 'number' as const, width: 100 },
  { key: '制单人', label: '制单人', width: 100 },
];

const subformConfig = {
  key: 'items',
  label: '服装销售明细',
  fields: [
    { key: '销售货号', label: '销售货号', required: true, width: 120 },
    { key: '颜色', label: '颜色', required: true, width: 100 },
    { key: '备注', label: '备注', width: 100 },
    { key: '170/48', label: '170/48', type: 'number' as const, width: 70 },
    { key: '175/50', label: '175/50', type: 'number' as const, width: 70 },
    { key: '180/52', label: '180/52', type: 'number' as const, width: 70 },
    { key: '185/54', label: '185/54', type: 'number' as const, width: 70 },
    { key: '190/56', label: '190/56', type: 'number' as const, width: 70 },
    { key: '195/58', label: '195/58', type: 'number' as const, width: 70 },
    { key: '单价', label: '单价', type: 'number' as const, width: 80 },
    { key: '尺寸合计', label: '尺寸合计', type: 'number' as const, width: 80, readOnly: true },
    { key: '金额', label: '金额', type: 'number' as const, width: 90 },
    { key: '利润合计', label: '利润合计', type: 'number' as const, width: 90 },
    {
      key: '状态', label: '状态', type: 'select' as const, width: 80,
      options: [
        { label: '厂发', value: '厂发' },
        { label: '订货', value: '订货' },
        { label: '补货', value: '补货' },
      ],
    },
    {
      key: '剩余未发订单是否保存', label: '剩余未发是否保存', type: 'select' as const, width: 120,
      options: [
        { label: '是', value: '是' },
        { label: '否', value: '否' },
      ],
    },
  ],
};

const listFields = ['销售单编号', '订单编号', '购买单位', '销售日期', '品牌', '城市', '跟单组', '数量合计', '金额合计', '制单人'];

export default function Page() {
  return (
    <SubformPage
      title="服装销售"
      storeName="服装销售"
      fields={mainFields}
      subform={subformConfig}
      listFields={listFields}
      erpHooks={{
        noField: '销售单编号',
        quantityField: '数量合计',
        amountField: '金额合计',
      }}
    />
  );
}
