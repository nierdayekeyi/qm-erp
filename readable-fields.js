// 从简道云 schema 中提取完整的、人类可读的字段结构
const fs = require('fs');
const raw = JSON.parse(fs.readFileSync('C:\\Users\\Administrator\\Desktop\\ERP-CRM\\.workbuddy\\jiandaoyun-forms\\api-schema\\销售订单-schema.json', 'utf-8'));
const items = raw.content.items;

function fieldInfo(item, depth = 0) {
  const w = item.widget;
  if (!w) return null;
  const indent = '  '.repeat(depth);
  const vis = w.visible !== false ? '' : ' [HIDDEN]';
  const req = !w.allowBlank ? ' *' : '';
  const alias = w.alias ? ` (${w.alias})` : '';
  const desc = item.description ? ` — ${item.description.replace(/<[^>]+>/g, '').trim()}` : '';
  
  const typeMap = {
    text: '文本', number: '数字', datetime: '日期时间', date: '日期',
    image: '图片', address: '地址', user: '人员', usergroup: '人员组',
    radiogroup: '单选', combo: '下拉', subform: '子表单', select: '下拉',
    textarea: '多行文本', file: '附件', map: '地图', phone: '电话',
    email: '邮箱', idcard: '身份证', barcode: '条形码', qrcode: '二维码',
    serialnumber: '流水号', formula: '公式', department: '部门'
  };
  const typeName = typeMap[w.type] || w.type;
  
  let line = `${indent}${req}${item.label}${alias}${vis} [${typeName}]`;
  if (desc) line += desc;
  
  const result = [line];
  
  // Subform children
  if (w.type === 'subform' && w.items) {
    w.items.forEach(sub => {
      const subInfo = fieldInfo(sub, depth + 2);
      if (subInfo) result.push(...subInfo);
    });
  }
  
  // Default value
  if (w.value !== undefined && w.value !== null && typeof w.value !== 'object') {
    result.push(`${indent}  默认值: ${w.value}`);
  }
  
  // Combo items
  if (w.items && Array.isArray(w.items) && w.type !== 'subform') {
    const opts = w.items.map(i => `${i.text}=${i.value}`).join(', ');
    result.push(`${indent}  选项: ${opts}`);
  }
  
  return result;
}

const lines = [];
lines.push(`表单: ${raw.name}`);
lines.push(`ID: ${raw.entryId}`);
lines.push(`布局: ${raw.content.layout}`);
lines.push('');

items.forEach(item => {
  const info = fieldInfo(item);
  if (info) lines.push(...info);
});

// Theme
const theme = raw.attr.theme;
if (theme) {
  lines.push('');
  lines.push('=== 主题 ===');
  if (theme.custom) {
    lines.push(`背景色: ${theme.custom.background?.color || '默认'}`);
    lines.push(`横幅色: ${theme.custom.banner?.color || '默认'}`);
    lines.push(`标题色: ${theme.custom.title?.color || '默认'}`);
    lines.push(`提交按钮色: ${theme.custom.submit_btn?.['background-color'] || '默认'}`);
  }
}

console.log(lines.join('\n'));
fs.writeFileSync('C:\\Users\\Administrator\\Desktop\\ERP-CRM\\.workbuddy\\jiandaoyun-forms\\parsed\\销售订单-readable.txt', lines.join('\n'));
