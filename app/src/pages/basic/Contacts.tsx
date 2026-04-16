import CrudPage, { CrudConfig } from '@/components/CrudPage';

function pad4(n: number): string {
  return String(n).padStart(4, '0');
}

// 表格列
const TABLE_COLUMNS = [
  { key: '单位编号', label: '单位编号', sortable: true },
  { key: '单位类型', label: '单位类型', sortable: true },
  { key: '单位名称', label: '单位名称', sortable: true },
  { key: '名称缩写', label: '名称缩写', sortable: true },
  { key: '品牌', label: '品牌', sortable: true },
  { key: '手机号', label: '手机号', sortable: true },
  { key: '是否现金客户', label: '是否现金客户', sortable: true },
  { key: '城市', label: '城市', sortable: true, render: (v: any) => v?.province || v?.city ? `${v.province} ${v.city}` : '-' },
  { key: '是否拉群', label: '是否拉群', sortable: true, show: false },
  { key: '设置跟单组', label: '设置跟单组', sortable: true, show: false },
];

// 表单字段
const FORM_FIELDS = [
  { key: '单位类型', label: '单位类型', type: 'select' as const, required: true, options: [
    { value: '面料供应商', label: '面料供应商' },
    { value: '辅料供应商', label: '辅料供应商' },
    { value: '工艺加工', label: '工艺加工' },
    { value: '加工费', label: '加工费' },
    { value: '客户', label: '客户' },
    { value: '成衣供应商', label: '成衣供应商' },
    { value: '报销单', label: '报销单' }
  ]},
  { key: '品牌', label: '品牌', type: 'select' as const, required: true, options: [
    { value: '乔麦', label: '乔麦' },
    { value: '其他', label: '其他' }
  ]},
  { key: '单位名称', label: '单位名称', required: true },
  { key: '名称缩写', label: '名称缩写', required: true },
  { key: '单位编号', label: '单位编号', required: true, readOnly: true },
  { key: '手机号', label: '手机号', required: true },
  { key: '电话', label: '电话' },
  { key: '是否现金客户', label: '是否现金客户', type: 'select' as const, required: true, options: [
    { value: '现金客户', label: '现金客户' },
    { value: '欠账客户', label: '欠账客户' }
  ]},
  { key: '城市', label: '城市', type: 'city' as const, required: true, fullRow: true },
  { key: '联系地址', label: '联系地址', type: 'textarea' as const, required: true },
  { key: '基础金额', label: '基础金额', type: 'number' as const },
  { key: '累计金额', label: '累计金额', type: 'number' as const },
  { key: '设置跟单组', label: '设置跟单组', type: 'select' as const, options: [
    { value: '跟单一组', label: '跟单一组' },
    { value: '跟单二组', label: '跟单二组' },
    { value: '跟单三组', label: '跟单三组' },
    { value: '其他', label: '其他' }
  ]},
  { key: '是否拉群', label: '是否拉群', type: 'select' as const, options: [
    { value: '已拉群-小飞', label: '已拉群-小飞' },
    { value: '已拉群-小春', label: '已拉群-小春' },
    { value: '未拉群', label: '未拉群' }
  ]}
];

// 搜索字段
const SEARCH_FIELDS = [
  { key: '单位类型', label: '单位类型', type: 'select' as const, options: FORM_FIELDS.find(f => f.key === '单位类型')?.options || [] },
  { key: '单位名称', label: '单位名称', type: 'text' as const },
  { key: '城市', label: '城市', type: 'text' as const },
  { key: '手机号', label: '手机号', type: 'text' as const },
];

// 编号自动递增
function getNextCode(items: any[]): string {
  const codes = items.map(item => {
    const v = item['单位编号'];
    if (!v) return 0;
    const n = parseInt(String(v).replace(/\D/g, ''), 10);
    return isNaN(n) ? 0 : n;
  }).filter(n => n > 0);
  return pad4(codes.length > 0 ? Math.max(...codes) + 1 : 1);
}

// 自定义校验
function validateContacts(formData: Record<string, any>, editingItem: any, allItems: any[]) {
  const errors: Record<string, string> = {};
  const name = formData['单位名称'];
  if (name) {
    const dup = allItems.find(item =>
      String(item['单位名称']).trim() === String(name).trim() &&
      item.id !== editingItem?.id
    );
    if (dup) errors['单位名称'] = '该单位名称已存在，请勿重复添加';
  }
  const phone = formData['手机号'];
  if (phone && !/^1[3-9]\d{9}$/.test(phone)) {
    errors['手机号'] = '手机号格式不正确';
  }
  return errors;
}

const config: CrudConfig = {
  title: '往来单位',
  tableName: '往来单位',
  columns: TABLE_COLUMNS,
  formFields: FORM_FIELDS,
  searchFields: SEARCH_FIELDS,
  getNextId: getNextCode,
  validate: validateContacts,
  defaults: { '城市': { province: '', city: '' } },
  fieldMap: {
    '单位编号': 'recordNo',
    '单位类型': 'contactType',
    '单位名称': 'name',
    '名称缩写': 'shortName',
    '品牌': 'brand',
    '手机号': 'phone',
    '电话': 'telephone',
    '是否现金客户': 'cashCustomer',
    '城市': 'city',
    '联系地址': 'address',
    '基础金额': 'baseAmount',
    '累计金额': 'totalAmount',
    '设置跟单组': 'followupGroup',
    '是否拉群': 'groupChat',
  },
};

export default function ContactsPage() {
  return <CrudPage config={config} />;
}
