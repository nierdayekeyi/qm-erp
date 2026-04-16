import SubformPage from '@/components/SubformPage';

const mainFields = [
  { key: '选择客户', label: '选择客户', type: 'button' as const },
  { key: '单位名称', label: '单位名称', required: true, width: 120 },
  { key: '订单编号', label: '订单编号', required: true, width: 120 },
  { key: '是否现金客户', label: '是否现金客户', width: 100 },
  { key: '客户名称', label: '客户名称', required: true, width: 120 },
  { key: '门店', label: '门店', width: 100 },
  { key: '销售日期', label: '销售日期', type: 'date' as const, width: 120 },
  { key: '客户品牌', label: '客户品牌', required: true, width: 100 },
  { key: '城市', label: '城市', required: true, width: 80 },
  { key: '手机号码', label: '手机号码', width: 120 },
  { key: '附加说明', label: '附加说明', type: 'textarea' as const },
  { key: '跟单组', label: '跟单组', required: true, width: 100 },
  { key: '内部说明', label: '内部说明', type: 'textarea' as const },
  { key: '合计数量', label: '合计数量', type: 'number' as const, width: 80, readOnly: true },
  { key: '合计金额', label: '合计金额', type: 'number' as const, width: 100, readOnly: true },
  { key: '收款金额', label: '收款金额', type: 'number' as const, width: 100 },
  { key: '此前应收', label: '此前应收', type: 'number' as const, width: 100 },
  { key: '录单时间', label: '录单时间', type: 'date' as const, width: 120 },
  { key: '制单人', label: '制单人', width: 100 },
];

const subformConfig = {
  key: 'items',
  label: '销售订单明细',
  fields: [
    { key: '销售货号', label: '销售货号', required: true, width: 120 },
    { key: '款号2', label: '款号2', width: 100 },
    { key: '颜色', label: '颜色', required: true, width: 100 },
    { key: '备注', label: '备注', width: 80 },
    { key: '170/48', label: '170/48', type: 'number' as const, width: 65 },
    { key: '175/50', label: '175/50', type: 'number' as const, width: 65 },
    { key: '180/52', label: '180/52', type: 'number' as const, width: 65 },
    { key: '185/54', label: '185/54', type: 'number' as const, width: 65 },
    { key: '190/56', label: '190/56', type: 'number' as const, width: 65 },
    { key: '195/58', label: '195/58', type: 'number' as const, width: 65 },
    { key: '单价', label: '单价', type: 'number' as const, width: 80 },
    { key: '参考单价', label: '参考单价', type: 'number' as const, width: 80 },
    { key: '单位', label: '单位', type: 'select' as const, width: 70,
      options: [
        { label: '件', value: '件' },
        { label: '个', value: '个' },
        { label: '公斤', value: '公斤' },
        { label: '条', value: '条' },
        { label: '米', value: '米' },
      ],
    },
    { key: '数量', label: '数量', type: 'number' as const, width: 70 },
    { key: '金额', label: '金额', type: 'number' as const, width: 90 },
    { key: '参考金额', label: '参考金额', type: 'number' as const, width: 90 },
  ],
};

const listFields = ['订单编号', '客户名称', '销售日期', '客户品牌', '城市', '跟单组', '合计数量', '合计金额', '制单人'];

export default function Page() {
  return (
    <SubformPage
      title="销售订单"
      storeName="销售订单"
      fields={mainFields}
      subform={subformConfig}
      listFields={listFields}
      selectCustomerConfig={{
        // 数据源：往来单位（/api/crud/往来单位）
        // 过滤：单位类型 = '客户'
        contactType: '客户',
        fills: {
          '单位名称': '单位名称',    // 往来单位.单位名称
          '客户名称': '名称缩写',   // 往来单位.名称缩写（简称）
          '客户品牌': '品牌',       // 往来单位.品牌
          '城市': '城市',           // 往来单位.城市
          '手机号码': '手机号',     // 往来单位.手机号
          '是否现金客户': '是否现金客户', // 往来单位.是否现金客户
          '跟单组': '设置跟单组',   // 往来单位.设置跟单组
          '门店': '联系地址',       // 往来单位.联系地址
        },
      }}
      erpHooks={{
        noField: '订单编号',
        quantityField: '合计数量',
        amountField: '合计金额',
      }}
    />
  );
}
