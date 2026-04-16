/**
 * 前端页面 ↔ 数据库表名映射（2026-04-16 最终确认版）
 *
 * ⚠️ 修改页面 tableName 前，必须先查数据库确认：
 *    curl http://127.0.0.1:3000/api/crud/{表名}
 *    返回 [] = 表不存在或无数据
 *
 * generic_records.storeName 是 API 调用时的表名
 */

// generic_records 里所有有数据的表
export const GENERIC_RECORD_TABLES = [
  { storeName: 'basic_colors',         count: 4,  note: '颜色管理' },
  { storeName: 'basic_composition',     count: 2,  note: '成分管理' },
  { storeName: 'basic_safety_category',count: 2,  note: '安全技术类别' },
  { storeName: 'basic_style_type',      count: 5,  note: '款式类型（不是版号名称）' },
  { storeName: 'basic_supplier',        count: 5,  note: '供应商' },
  { storeName: 'exec_stds',            count: 3,  note: '执行标准' },
  { storeName: 'fabrics',              count: 15, note: '面料' },
  { storeName: 'styles',               count: 3,  note: '裁剪版号/styles表' },
  { storeName: 'tpl_names',            count: 2,  note: '★版号名称（不是款式类型）★' },
  { storeName: '执行标准管理',          count: 1,  note: '执行标准管理' },
  { storeName: '款号信息',              count: 1,  note: '款号信息' },
  { storeName: '款号颜色',              count: 14, note: '款号颜色' },
  { storeName: '款式类型',              count: 3,  note: '款式类型（不是版号名称）' },
  { storeName: '水洗标成分',            count: 2,  note: '水洗标成分' },
  { storeName: '部位管理',              count: 5,  note: '部位管理' },
  { storeName: '面料成本及用料',         count: 3,  note: '面料成本及用料' },
];

// 基础资料 - 页面 tableName → 数据库 storeName
export const TABLE_MAP = {
  // 已确认正确的
  '颜色管理':     { storeName: 'basic_colors',          fields: { '色号': '色号', '颜色': '颜色' } },
  '成分管理':     { storeName: 'basic_composition',      fields: { 'name': '成分名称' } },
  '安全技术类别': { storeName: 'basic_safety_category',  fields: { 'name': '安全技术类别名称' } },
  '款式类型':     { storeName: 'basic_style_type',       fields: { 'name': '款式类型' } },
  '执行标准':     { storeName: 'exec_stds',               fields: { 'name': '执行标准名称', 'styleType': '款式类型' } },
  '★版号名称★':  { storeName: 'tpl_names',              fields: { 'tplNo': '版号', 'tplType': '版号类型', 'description': '款式说明' } },
  '部位管理':     { storeName: '部位管理',               fields: { 'name': '部位' } },
  '款号颜色':     { storeName: '款号颜色',               fields: {} },
  '款号信息':     { storeName: '款号信息',               fields: {} },
  '面料成本及用料': { storeName: '面料成本及用料',       fields: {} },
  '水洗标成分':   { storeName: '水洗标成分',             fields: {} },
  '往来单位':     { storeName: '往来单位',               fields: {} },   // Prisma contacts 表
  '供应商':       { storeName: 'basic_supplier',         fields: { 'name': '名称' } },
};

export function validateTableName(name: string): boolean {
  return GENERIC_RECORD_TABLES.some(t => t.storeName === name);
}
