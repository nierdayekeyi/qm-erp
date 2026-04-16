// 批量对比简道云schema和现有页面配置
const fs = require('fs');
const path = require('path');

const schemaDir = path.join(__dirname, '.workbuddy/jiandaoyun-forms/schema-extracted');
const pagesDir = path.join(__dirname, 'app/src/pages');

// 需要检查的页面映射
const pageMapping = {
  'workshop/Dispatch': '发货账本',
  'workshop/HengjiPlan': '横机生产计划',
  'workshop/HengjiReceive': '横机收货记录',
  'workshop/TaokouDelivery': '套口发货记录',
  'workshop/TaokouReceive': '套口收货记录',
  'workshop/SuorongDelivery': '缩绒发货记录',
  'workshop/SuorongReceive': '缩绒收货记录',
  'workshop/ZhengtangDelivery': '整烫发货记录',
  'workshop/ZhengtangReceive': '整烫收货记录',
  'postProcess/Receipt': '收货账本',
  'postProcess/ScrapRework': '后道报废返工账本',
  'employee/Info': '员工信息',
  'basic/Contacts': '往来单位',
  'styles/Info': '款号信息',
  'styles/Colors': '款号颜色',
  'sales/SalesOrders': '销售订单',
  'sales/ClothingSales': '服装销售',
  'sales/Returns': '退货管理',
  'warehouse/FinishedIn': '成品入库',
  'fabric/Info': '面料信息',
  'fabric/Order': '面料订货',
  'fabric/Purchase': '面料进货',
  'fabric/Inventory': '面料盘点',
  'garment/Purchase': '成衣进货',
  'garment/Return': '成衣退货',
  'inv/Check': '库存盘点',
  'cutting/Plan': '生产计划',
  'cutting/Allocation': '裁剪领料分配',
};

// 读取schema文件
function readSchema(name) {
  const file = path.join(schemaDir, name + '-schema.json');
  if (!fs.existsSync(file)) return null;
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

// 读取页面配置
function readPageConfig(pagePath) {
  const file = path.join(pagesDir, pagePath + '.tsx');
  if (!fs.existsSync(file)) return null;
  const content = fs.readFileSync(file, 'utf8');
  return content;
}

// 提取字段
function extractFields(schema) {
  if (!schema) return [];
  if (schema.fields) return schema.fields.map(f => f.label);
  if (schema.props && schema.props.fields) return schema.props.fields.map(f => f.label);
  return [];
}

console.log('=== 页面字段对比 ===\n');

Object.entries(pageMapping).forEach(([page, schemaName]) => {
  const schema = readSchema(schemaName);
  const schemaFields = extractFields(schema);

  console.log(`\n【${schemaName}】`);
  console.log(`  Schema字段: ${schemaFields.join(', ')}`);

  if (schemaFields.length > 0) {
    // 检查是否有子表
    const hasSubform = schema.fields?.some(f => f.type === 'subform') ||
                       schema.props?.fields?.some(f => f.type === 'subform');
    if (hasSubform) {
      const subform = schema.fields?.find(f => f.type === 'subform') ||
                      schema.props?.fields?.find(f => f.type === 'subform');
      if (subform && subform.props && subform.props.fields) {
        console.log(`  子表字段: ${subform.props.fields.map(f => f.label).join(', ')}`);
      }
    }
  }
});
