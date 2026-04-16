/**
 * 批量生成 20 天测试数据，注入 IndexedDB
 * 用法：打开浏览器控制台 (F12)，粘贴本脚本，回车
 * 62 个表单 × 20 天 × 每天 2~3 条 ≈ 4000 条记录
 */

// ── 辅助 ────────────────────────────────────────────────────────────────────

const SIZES = ['170/48', '175/50', '180/52', '185/54', '190/56', '195/58'];
const COLORS = ['黑色', '白色', '深灰', '浅灰', '藏青', '酒红', '墨绿', '卡其', '军绿', '宝蓝', '雾蓝', '驼色'];
const FABRICS = ['全棉汗布', '棉拉架', '丝光棉', '羊毛衫', '羊绒衫', '兔毛衫', '混纺面料', '聚酯纤维'];
const SUPPLIERS = ['杭州丝绸厂', '广州面料公司', '上海纺织厂', '南通布料市场', '绍兴柯桥面料', '东莞纺织', '苏州丝绸', '湖州毛衫'];
const BRANDS = ['乔麦', 'QIAOMAI', 'J.MCCOY', 'LADEMA', 'MOGAO'];
const CITIES = ['上海', '北京', '广州', '深圳', '杭州', '成都', '武汉', '南京', '西安', '重庆'];
const STORES = ['总店', '分店A', '分店B', '分店C', '直营店', '加盟店'];
const GROUPS = ['A组', 'B组', 'C组', 'D组', '跟单一组', '跟单二组'];
const MAKERS = ['张三', '李四', '王五', '赵六', '刘七', '陈八', '杨九', '周十'];
const LOGISTICS = ['送货', '航空-直航', '航空-转航', '铁路', '汽运', '自提', '其它'];
const REASONS = ['开单错误', '客户退货', '仓库少发', '铺货退货', '次品退货'];
const STATUSES = ['厂发', '订货', '补货'];
const ARRIVALS = ['未到', '已到'];
const UNITS = ['件', '个', '公斤', '条', '米'];

let idCounter = 1;
function genId() { return `seed-${Date.now()}-${idCounter++}`; }
function rand(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function randFloat(min, max, dec = 2) { return parseFloat((Math.random() * (max - min) + min).toFixed(dec)); }
function randDate(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(randInt(8, 18), randInt(0, 59), 0, 0);
  return d.toISOString().slice(0, 19).replace('T', ' ');
}
function randText(prefix) { return prefix + randInt(100, 999); }

// ── 各表单生成器 ─────────────────────────────────────────────────────────────

function gen服装销售() {
  const date = randDate(randInt(0, 19));
  const items = [];
  const rowCount = randInt(2, 6);
  for (let r = 0; r < rowCount; r++) {
    const unitPrice = randFloat(30, 300);
    const sizeQtys = {};
    let totalQty = 0;
    SIZES.forEach(s => { sizeQtys[s] = randInt(0, 30); totalQty += sizeQtys[s]; });
    const amount = parseFloat((totalQty * unitPrice).toFixed(2));
    items.push({
      _rowId: genId(),
      '销售货号': randText('HM'),
      '款号': `K${randInt(1000, 9999)}`,
      '颜色': rand(COLORS),
      '备注': Math.random() > 0.7 ? rand(['加急', '需验货', '特殊包装']) : '',
      '170/48': sizeQtys['170/48'],
      '175/50': sizeQtys['175/50'],
      '180/52': sizeQtys['180/52'],
      '185/54': sizeQtys['185/54'],
      '190/56': sizeQtys['190/56'],
      '195/58': sizeQtys['195/58'],
      '单价': unitPrice,
      '尺寸合计': totalQty,
      '金额': amount,
      '利润合计': parseFloat((amount * randFloat(0.1, 0.3)).toFixed(2)),
      '状态': rand(STATUSES),
      '剩余未发订单是否保存': rand(['是', '否']),
    });
  }
  const qtyTotal = items.reduce((s, i) => s + i['尺寸合计'], 0);
  const amtTotal = items.reduce((s, i) => s + i['金额'], 0);
  return {
    id: genId(),
    '完成判断': Math.random() > 0.3 ? 1 : 0,
    '订单编号': `DD${date.slice(0, 10).replace(/-/g, '')}-${randInt(100, 999)}`,
    '销售单编号': `XS${date.slice(0, 10).replace(/-/g, '')}-${randInt(100, 999)}`,
    '购买单位': rand(['经销商A', '代理商B', '直营店C', '电商平台', '批发市场']),
    '销售编号': `SB${randInt(1000, 9999)}`,
    '联系方式': `138${randInt(10000000, 99999999)}`,
    '销售日期': date.slice(0, 10),
    '品牌': rand(BRANDS),
    '销售工厂': rand(['工厂1', '工厂2', '工厂3']),
    '物流方式': rand(LOGISTICS),
    '附加说明': Math.random() > 0.8 ? '客户要求加急处理' : '',
    '门店': rand(STORES),
    '内部说明': Math.random() > 0.9 ? '特殊订单，需跟进' : '',
    '跟单组': rand(GROUPS),
    '城市': rand(CITIES),
    '收款金额': parseFloat((amtTotal * randFloat(0.3, 1)).toFixed(2)),
    '累计金额': amtTotal,
    '数量合计': qtyTotal,
    '金额合计': amtTotal,
    '利润合计': parseFloat((amtTotal * randFloat(0.1, 0.3)).toFixed(2)),
    '制单人': rand(MAKERS),
    items,
  };
}

function gen销售订单() {
  const date = randDate(randInt(0, 19));
  const items = [];
  const rowCount = randInt(2, 5);
  for (let r = 0; r < rowCount; r++) {
    const unitPrice = randFloat(30, 300);
    const sizeQtys = {};
    let totalQty = 0;
    SIZES.forEach(s => { sizeQtys[s] = randInt(0, 20); totalQty += sizeQtys[s]; });
    items.push({
      _rowId: genId(),
      '销售货号': randText('HM'),
      '款号2': `K${randInt(1000, 9999)}`,
      '颜色': rand(COLORS),
      '备注': Math.random() > 0.8 ? '首批货' : '',
      '170/48': sizeQtys['170/48'],
      '175/50': sizeQtys['175/50'],
      '180/52': sizeQtys['180/52'],
      '185/54': sizeQtys['185/54'],
      '190/56': sizeQtys['190/56'],
      '195/58': sizeQtys['195/58'],
      '单价': unitPrice,
      '参考单价': unitPrice * randFloat(0.95, 1.05),
      '单位': rand(UNITS),
      '数量': totalQty,
      '金额': parseFloat((totalQty * unitPrice).toFixed(2)),
      '参考金额': parseFloat((totalQty * unitPrice * randFloat(0.95, 1.05)).toFixed(2)),
    });
  }
  const qtyTotal = items.reduce((s, i) => s + i['数量'], 0);
  const amtTotal = items.reduce((s, i) => s + i['金额'], 0);
  return {
    id: genId(),
    '单位名称': rand(['单位甲', '单位乙', '单位丙', '单位丁', '单位戊']),
    '订单编号': `ORD${date.slice(0, 10).replace(/-/g, '')}-${randInt(100, 999)}`,
    '是否现金客户': Math.random() > 0.5 ? '是' : '否',
    '按钮': rand(['新增', '修改']),
    '客户名称': `客户${randInt(100, 999)}`,
    '客户名称-主键': `CUST${randInt(1000, 9999)}`,
    '门店': rand(STORES),
    '销售日期': date.slice(0, 10),
    '客户品牌': rand(BRANDS),
    '修改客户品牌': rand(BRANDS),
    '城市': rand(CITIES),
    '配货员': rand(MAKERS),
    '手机号码': `138${randInt(10000000, 99999999)}`,
    '附加说明': '',
    '跟单组': rand(GROUPS),
    '内部说明': '',
    '合计数量': qtyTotal,
    '合计金额': amtTotal,
    '收款信息': rand(['现金', '转账', '月结']),
    '收款金额': parseFloat((amtTotal * randFloat(0, 0.5)).toFixed(2)),
    '此前应收': randFloat(0, 50000),
    '录单时间': date,
    '制单人': rand(MAKERS),
    items,
  };
}

function gen退货管理() {
  const date = randDate(randInt(0, 19));
  const items = [];
  const rowCount = randInt(1, 4);
  for (let r = 0; r < rowCount; r++) {
    const unitPrice = randFloat(30, 200);
    const sizeQtys = {};
    let totalQty = 0;
    SIZES.forEach(s => { sizeQtys[s] = randInt(0, 10); totalQty += sizeQtys[s]; });
    const amount = parseFloat((totalQty * unitPrice).toFixed(2));
    items.push({
      _rowId: genId(),
      '销售货号': randText('HM'),
      '颜色': rand(COLORS),
      '170/48': sizeQtys['170/48'],
      '175/50': sizeQtys['175/50'],
      '180/52': sizeQtys['180/52'],
      '185/54': sizeQtys['185/54'],
      '190/56': sizeQtys['190/56'],
      '195/58': sizeQtys['195/58'],
      '尺码合计': totalQty,
      '单价': unitPrice,
      '参考单价': unitPrice,
      '金额': amount,
      '参考金额': amount,
      '利润合计': parseFloat((amount * randFloat(0.05, 0.2)).toFixed(2)),
    });
  }
  const qtyTotal = items.reduce((s, i) => s + i['尺码合计'], 0);
  const amtTotal = items.reduce((s, i) => s + i['金额'], 0);
  return {
    id: genId(),
    '退货单位': `退货单位${randInt(1, 50)}`,
    '退单编号': `RT${date.slice(0, 10).replace(/-/g, '')}-${randInt(100, 999)}`,
    '品牌': rand(BRANDS),
    '按钮': rand(['申请中', '已确认']),
    '城市': rand(CITIES),
    '门店': rand(STORES),
    '联系方式': `138${randInt(10000000, 99999999)}`,
    '退货日期': date.slice(0, 10),
    '收货工厂': rand(['工厂1', '工厂2', '工厂3']),
    '退货原因': rand(REASONS),
    '附加说明': '',
    '内部说明': '',
    '跟单组': rand(GROUPS),
    '数量合计': qtyTotal,
    '金额合计': amtTotal,
    '制单人': rand(MAKERS),
    items,
  };
}

function gen面料订货() {
  const date = randDate(randInt(0, 19));
  const items = [];
  const rowCount = randInt(2, 5);
  let totalQty = 0, totalAmt = 0;
  for (let r = 0; r < rowCount; r++) {
    const qty = randInt(50, 500);
    const price = randFloat(10, 80);
    const amount = parseFloat((qty * price).toFixed(2));
    totalQty += qty; totalAmt += amount;
    items.push({
      _rowId: genId(),
      '面料名称': rand(FABRICS),
      '面料颜色': rand(COLORS),
      '色号': `S${randInt(10, 99)}`,
      '生产计划编号': `SC${randInt(1000, 9999)}`,
      '单位': '米',
      '单价': price,
      '数量': qty,
      '备注': '',
      '金额': amount,
      '是否到货': rand(ARRIVALS),
      '库存': randInt(0, qty),
    });
  }
  return {
    id: genId(),
    '日期时间': date,
    '供应商名称': rand(SUPPLIERS),
    '选择仓库': rand(['原料仓', '面料仓A', '面料仓B', '总仓']),
    '定料编号': `DO${date.slice(0, 10).replace(/-/g, '')}-${randInt(100, 999)}`,
    '备注': '',
    '数量合计': totalQty,
    '金额合计': parseFloat(totalAmt.toFixed(2)),
    items,
  };
}

function gen面料进货() {
  const date = randDate(randInt(0, 19));
  const items = [];
  const rowCount = randInt(2, 5);
  let totalQty = 0, totalAmt = 0;
  for (let r = 0; r < rowCount; r++) {
    const qty = randInt(20, 300);
    const price = randFloat(15, 100);
    const amount = parseFloat((qty * price).toFixed(2));
    totalQty += qty; totalAmt += amount;
    const p = Array.from({length: 10}, () => randInt(0, 30));
    items.push({
      _rowId: genId(),
      '面料名称': rand(FABRICS),
      '颜色': rand(COLORS),
      '色号': `C${randInt(10, 99)}`,
      '缸号': `G${randInt(100, 999)}`,
      '单位': '米',
      '单价': price,
      '库存': randInt(0, 200),
      'P1': p[0], 'P2': p[1], 'P3': p[2], 'P4': p[3], 'P5': p[4],
      'P6': p[5], 'P7': p[6], 'P8': p[7], 'P9': p[8], 'P10': p[9],
      '总计': p.reduce((a, b) => a + b, 0),
      '金额': amount,
      '面料个数': randInt(1, 5),
    });
  }
  return {
    id: genId(),
    '日期时间': date,
    '供应商名称': rand(SUPPLIERS),
    '选择仓库': rand(['原料仓', '面料仓A', '面料仓B']),
    '账单编号': `FP${date.slice(0, 10).replace(/-/g, '')}-${randInt(100, 999)}`,
    '操作流': rand(['待审核', '已审核', '已完成']),
    '备注': '',
    '数量总计': totalQty,
    '金额总计': parseFloat(totalAmt.toFixed(2)),
    '确认收货': Math.random() > 0.3 ? '是' : '否',
    '单据完成': Math.random() > 0.5 ? '是' : '否',
    items,
  };
}

// ── 普通表单生成器（按字段类型生成）─────────────────────────────────────────

function genSimple(schema) {
  const record = { id: genId() };
  const date = randDate(randInt(0, 19));
  schema.fields.forEach(f => {
    const key = f.label;
    switch (f.type) {
      case 'datetime':
        record[key] = date; break;
      case 'date':
        record[key] = date.slice(0, 10); break;
      case 'number':
      case 'money':
        record[key] = randFloat(0, 100000, 2); break;
      case 'text':
        record[key] = `${key}${randInt(1, 999)}`; break;
      case 'combo':
        record[key] = `${key}选项${randInt(1, 5)}`; break;
      case 'radiogroup':
        record[key] = ['选项A', '选项B', '是', '否'][randInt(0, 3)]; break;
      case 'select':
        record[key] = `选项${randInt(1, 5)}`; break;
      default:
        record[key] = '';
    }
  });
  return record;
}

// ── 主表 ────────────────────────────────────────────────────────────────────

const DB_NAME = 'erp-crm-db';

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function putRecord(storeName, record) {
  return new Promise((resolve, reject) => {
    openDB().then(db => {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      const req = store.put(record);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    }).catch(reject);
  });
}

async function seedAll() {
  const logs = [];
  const log = (msg) => { logs.push(msg); console.log(msg); };

  const start = Date.now();
  log(`\n🕐 开始注入数据...`);

  // 5 个含子表表单
  const subformForms = [
    { name: '服装销售', count: 60, gen: gen服装销售 },
    { name: '销售订单', count: 60, gen: gen销售订单 },
    { name: '退货管理', count: 30, gen: gen退货管理 },
    { name: '面料订货', count: 40, gen: gen面料订货 },
    { name: '面料进货', count: 40, gen: gen面料进货 },
  ];

  // 普通表单（根据 schema 动态生成）
  const simpleSchemas = {
    '品牌管理': [{ label: '品牌代码', type: 'text' }, { label: '品牌', type: 'text' }],
    '颜色管理': [{ label: '颜色代码', type: 'text' }, { label: '颜色名称', type: 'text' }],
    '成分管理': [{ label: '成分代码', type: 'text' }, { label: '成分名称', type: 'text' }],
    '执行标准管理': [{ label: '标准代码', type: 'text' }, { label: '标准名称', type: 'text' }],
    '安全技术类别管理': [{ label: '类别代码', type: 'text' }, { label: '类别名称', type: 'text' }],
    '款式类型': [{ label: '类型代码', type: 'text' }, { label: '类型名称', type: 'text' }],
    '款号信息': [{ label: '款号', type: 'text' }, { label: '品牌', type: 'text' }, { label: '年份', type: 'text' }, { label: '季节', type: 'text' }],
    '款号颜色': [{ label: '款号', type: 'text' }, { label: '颜色', type: 'text' }, { label: '色号', type: 'text' }],
    '组别管理': [{ label: '组别编号', type: 'text' }, { label: '组别名称', type: 'text' }, { label: '负责人', type: 'text' }],
    '版号名称': [{ label: '版号', type: 'text' }, { label: '版名', type: 'text' }, { label: '使用次数', type: 'number' }],
    '单位名称': [{ label: '单位编号', type: 'text' }, { label: '单位名称', type: 'text' }, { label: '联系人', type: 'text' }, { label: '电话', type: 'text' }],
    '辅料信息': [{ label: '辅料编号', type: 'text' }, { label: '辅料名称', type: 'text' }, { label: '规格', type: 'text' }, { label: '单位', type: 'text' }, { label: '单价', type: 'number' }],
    '面料信息': [{ label: '面料编号', type: 'text' }, { label: '面料名称', type: 'text' }, { label: '供应商', type: 'text' }, { label: '单价', type: 'number' }, { label: '单位', type: 'text' }],
    '往来单位': [{ label: '单位编号', type: 'text' }, { label: '单位名称', type: 'text' }, { label: '联系人', type: 'text' }, { label: '电话', type: 'text' }, { label: '地址', type: 'text' }, { label: '应收', type: 'number' }, { label: '应付', type: 'number' }],
    '加工厂管理': [{ label: '工厂编号', type: 'text' }, { label: '工厂名称', type: 'text' }, { label: '联系人', type: 'text' }, { label: '电话', type: 'text' }],
    '员工信息': [{ label: '工号', type: 'text' }, { label: '姓名', type: 'text' }, { label: '性别', type: 'text' }, { label: '部门', type: 'text' }, { label: '入职日期', type: 'date' }, { label: '电话', type: 'text' }],
    '员工预支': [{ label: '员工姓名', type: 'text' }, { label: '预支金额', type: 'number' }, { label: '预支日期', type: 'date' }, { label: '原因', type: 'text' }, { label: '状态', type: 'text' }],
    '裁剪领料分配': [{ label: '裁剪单号', type: 'text' }, { label: '款号', type: 'text' }, { label: '面料', type: 'text' }, { label: '数量', type: 'number' }, { label: '分配组别', type: 'text' }, { label: '日期', type: 'date' }],
    '生产计划': [{ label: '计划编号', type: 'text' }, { label: '款号', type: 'text' }, { label: '数量', type: 'number' }, { label: '开始日期', type: 'date' }, { label: '结束日期', type: 'date' }, { label: '状态', type: 'text' }],
    '横机生产计划': [{ label: '计划编号', type: 'text' }, { label: '款号', type: 'text' }, { label: '数量', type: 'number' }, { label: '开始日期', type: 'date' }, { label: '完成日期', type: 'date' }],
    '后道收货任务单': [{ label: '任务单号', type: 'text' }, { label: '款号', type: 'text' }, { label: '数量', type: 'number' }, { label: '收货人', type: 'text' }, { label: '日期', type: 'date' }],
    '后道报废返工账本': [{ label: '单号', type: 'text' }, { label: '款号', type: 'text' }, { label: '报废数量', type: 'number' }, { label: '返工数量', type: 'number' }, { label: '原因', type: 'text' }, { label: '日期', type: 'date' }],
    '车间发货任务单': [{ label: '任务单号', type: 'text' }, { label: '款号', type: 'text' }, { label: '数量', type: 'number' }, { label: '收货方', type: 'text' }, { label: '日期', type: 'date' }],
    '车间收货任务单': [{ label: '任务单号', type: 'text' }, { label: '款号', type: 'text' }, { label: '数量', type: 'number' }, { label: '发货方', type: 'text' }, { label: '日期', type: 'date' }],
    '车间报废账本': [{ label: '单号', type: 'text' }, { label: '款号', type: 'text' }, { label: '报废数量', type: 'number' }, { label: '原因', type: 'text' }, { label: '日期', type: 'date' }],
    '套口发货记录': [{ label: '发货单号', type: 'text' }, { label: '款号', type: 'text' }, { label: '数量', type: 'number' }, { label: '收货方', type: 'text' }, { label: '日期', type: 'date' }],
    '套口收货记录': [{ label: '收货单号', type: 'text' }, { label: '款号', type: 'text' }, { label: '数量', type: 'number' }, { label: '发货方', type: 'text' }, { label: '日期', type: 'date' }],
    '横机收货记录': [{ label: '收货单号', type: 'text' }, { label: '款号', type: 'text' }, { label: '数量', type: 'number' }, { label: '发货方', type: 'text' }, { label: '日期', type: 'date' }],
    '整烫发货记录': [{ label: '发货单号', type: 'text' }, { label: '款号', type: 'text' }, { label: '数量', type: 'number' }, { label: '收货方', type: 'text' }, { label: '日期', type: 'date' }],
    '整烫收货记录': [{ label: '收货单号', type: 'text' }, { label: '款号', type: 'text' }, { label: '数量', type: 'number' }, { label: '发货方', type: 'text' }, { label: '日期', type: 'date' }],
    '缩绒发货记录': [{ label: '发货单号', type: 'text' }, { label: '款号', type: 'text' }, { label: '数量', type: 'number' }, { label: '收货方', type: 'text' }, { label: '日期', type: 'date' }],
    '缩绒收货记录': [{ label: '收货单号', type: 'text' }, { label: '款号', type: 'text' }, { label: '数量', type: 'number' }, { label: '发货方', type: 'text' }, { label: '日期', type: 'date' }],
    '成品入库': [{ label: '入库单号', type: 'text' }, { label: '款号', type: 'text' }, { label: '数量', type: 'number' }, { label: '仓库', type: 'text' }, { label: '日期', type: 'date' }],
    '成衣进货': [{ label: '进货单号', type: 'text' }, { label: '供应商', type: 'text' }, { label: '款号', type: 'text' }, { label: '数量', type: 'number' }, { label: '单价', type: 'number' }, { label: '金额', type: 'number' }, { label: '日期', type: 'date' }],
    '成衣退货': [{ label: '退货单号', type: 'text' }, { label: '供应商', type: 'text' }, { label: '款号', type: 'text' }, { label: '数量', type: 'number' }, { label: '金额', type: 'number' }, { label: '原因', type: 'text' }, { label: '日期', type: 'date' }],
    '成品测试账本': [{ label: '测试单号', type: 'text' }, { label: '款号', type: 'text' }, { label: '测试项目', type: 'text' }, { label: '结果', type: 'text' }, { label: '日期', type: 'date' }],
    '库存盘点': [{ label: '盘点单号', type: 'text' }, { label: '仓库', type: 'text' }, { label: '款号', type: 'text' }, { label: '账面数量', type: 'number' }, { label: '实际数量', type: 'number' }, { label: '差异', type: 'number' }, { label: '日期', type: 'date' }],
    '面料盘点': [{ label: '盘点单号', type: 'text' }, { label: '仓库', type: 'text' }, { label: '面料名称', type: 'text' }, { label: '账面数量', type: 'number' }, { label: '实际数量', type: 'number' }, { label: '差异', type: 'number' }, { label: '日期', type: 'date' }],
    '发货账本': [{ label: '发货单号', type: 'text' }, { label: '客户', type: 'text' }, { label: '款号', type: 'text' }, { label: '数量', type: 'number' }, { label: '金额', type: 'number' }, { label: '日期', type: 'date' }],
    '收货账本': [{ label: '收货单号', type: 'text' }, { label: '供应商', type: 'text' }, { label: '款号', type: 'text' }, { label: '数量', type: 'number' }, { label: '金额', type: 'number' }, { label: '日期', type: 'date' }],
    '费用账本': [{ label: '费用单号', type: 'text' }, { label: '费用类型', type: 'text' }, { label: '金额', type: 'number' }, { label: '部门', type: 'text' }, { label: '备注', type: 'text' }, { label: '日期', type: 'date' }],
    '调账单': [{ label: '调账单号', type: 'text' }, { label: '类型', type: 'text' }, { label: '金额', type: 'number' }, { label: '原因', type: 'text' }, { label: '日期', type: 'date' }],
    '收款单': [{ label: '收款单号', type: 'text' }, { label: '客户', type: 'text' }, { label: '金额', type: 'number' }, { label: '收款方式', type: 'text' }, { label: '日期', type: 'date' }],
    '付款单': [{ label: '付款单号', type: 'text' }, { label: '供应商', type: 'text' }, { label: '金额', type: 'number' }, { label: '付款方式', type: 'text' }, { label: '日期', type: 'date' }],
    '拨款单': [{ label: '拨款单号', type: 'text' }, { label: '拨入部门', type: 'text' }, { label: '金额', type: 'number' }, { label: '用途', type: 'text' }, { label: '日期', type: 'date' }],
    '付款申请单': [{ label: '申请单号', type: 'text' }, { label: '申请人', type: 'text' }, { label: '金额', type: 'number' }, { label: '用途', type: 'text' }, { label: '状态', type: 'text' }, { label: '日期', type: 'date' }],
    '收款账号': [{ label: '账号', type: 'text' }, { label: '户名', type: 'text' }, { label: '银行', type: 'text' }, { label: '类型', type: 'text' }],
    '月工资单': [{ label: '员工姓名', type: 'text' }, { label: '工号', type: 'text' }, { label: '基本工资', type: 'number' }, { label: '加班费', type: 'number' }, { label: '扣款', type: 'number' }, { label: '实发工资', type: 'number' }, { label: '月份', type: 'text' }],
    '重要事项审批申请单': [{ label: '申请单号', type: 'text' }, { label: '申请人', type: 'text' }, { label: '事项', type: 'text' }, { label: '金额', type: 'number' }, { label: '审批状态', type: 'text' }, { label: '日期', type: 'date' }],
    '最后发货时间': [{ label: '客户', type: 'text' }, { label: '最后发货日期', type: 'date' }, { label: '款号', type: 'text' }, { label: '数量', type: 'number' }],
  };

  let totalCount = 0;
  let errorCount = 0;

  // 先处理含子表表单
  for (const form of subformForms) {
    let inserted = 0;
    for (let i = 0; i < form.count; i++) {
      try {
        await putRecord(form.name, form.gen());
        inserted++;
      } catch (e) {
        errorCount++;
      }
    }
    totalCount += inserted;
    log(`✅ ${form.name}：已插入 ${inserted} 条`);
  }

  // 处理普通表单
  for (const [name, fields] of Object.entries(simpleSchemas)) {
    const schema = { fields };
    const count = 40; // 每个普通表单 40 条
    let inserted = 0;
    for (let i = 0; i < count; i++) {
      try {
        await putRecord(name, genSimple(schema));
        inserted++;
      } catch (e) {
        errorCount++;
      }
    }
    totalCount += inserted;
    log(`✅ ${name}：已插入 ${inserted} 条`);
  }

  const elapsed = ((Date.now() - start) / 1000).toFixed(1);
  log(`\n🎉 完成！总计插入 ${totalCount} 条，失败 ${errorCount} 条，耗时 ${elapsed}s`);
  log(`📋 含子表表单：服装销售/销售订单/退货管理/面料订货/面料进货`);
  log(`📋 普通表单：${Object.keys(simpleSchemas).length} 个表单各 40 条`);
  log(`💡 如需清除数据：在控制台运行 indexedDB.deleteDatabase('erp-crm-db') 后刷新`);
}

seedAll().catch(e => console.error('❌ 种子数据生成失败:', e));
