const fs = require('fs');
const path = require('path');

const schemas = [
  '发货账本', '收货账本', '套口发货记录', '套口收货记录',
  '整烫发货记录', '整烫收货记录', '缩绒发货记录', '缩绒收货记录',
  '横机发货记录', '横机收货记录', '后道报废返工账本', '后道收货任务单',
  '裁剪领料分配', '车间发货任务单', '车间收货任务单', '车间报废账本',
  '员工信息', '往来单位', '款号信息', '款号颜色',
  '生产计划', '横机生产计划', '服装销售', '销售订单',
  '退货管理', '成品入库', '面料进货', '面料订货',
  '成衣进货', '成衣退货', '库存盘点', '面料盘点'
];

schemas.forEach(name => {
  const file = path.join(__dirname, '.workbuddy/jiandaoyun-forms/schema-extracted', name + '-schema.json');
  if (fs.existsSync(file)) {
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    console.log(`=== ${name} ===`);
    if (data.fields) {
      data.fields.forEach(f => console.log(`  ${f.label} (${f.type})`));
    } else if (data.props && data.props.fields) {
      data.props.fields.forEach(f => console.log(`  ${f.label} (${f.type})`));
    }
    console.log();
  }
});
