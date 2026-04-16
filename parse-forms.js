const fs = require('fs');
const path = require('path');

const BASE_DIR = 'C:\\Users\\Administrator\\Desktop\\ERP-CRM\\.workbuddy\\jiandaoyun-forms';
const data = JSON.parse(fs.readFileSync(path.join(BASE_DIR, 'all-form-structures.json'), 'utf-8'));

const SKIP_WORDS = new Set([
  '表单设计', '流程设定', '扩展功能', '表单发布', '数据管理', '查看', '新手引导', '预览', '保存',
  '常用', '推荐字段', '单行文本', '多行文本', '数字', '日期时间', '单选按钮组', '复选框组',
  '下拉框', '下拉复选框', '成员单选', '成员多选', '部门单选', '部门多选', '分割线', '多标签页',
  '高级', '图片', '附件', '地址', '定位', '子表单', '查询选择数据', '手写签名', '流水号', '手机',
  '文字识别', '按钮', '计算', '富文本', '关联', '关联数据', '关联子表', '字段回收站',
  '字段属性', '表单属性', '点击选择字段来设置属性', '请选择地址',
  '选择拖拽或单击后粘贴图片，单张20MB以内', '在财务信息内，新建一个收款账户，输入收款信息，在这个项目内调用。',
  'window.jdy_config', '林',
]);

// Parse raw text into structured fields
function parseForm(rawText, formName) {
  if (!rawText) return { fields: [], subforms: [] };
  
  // Remove everything after 'window.jdy_config'
  const cleanText = rawText.split('window.jdy_config')[0];
  // Remove left panel (field add pane)
  const designIdx = cleanText.indexOf('字段回收站');
  const bodyText = designIdx > -1 ? cleanText.substring(designIdx + '字段回收站'.length) : cleanText;
  
  // Find subforms - they appear as "表单名1", "表单名2" followed by field lists
  const subforms = [];
  let currentSubform = null;
  
  // Split by known patterns
  // Subform pattern: Chinese chars + digit at end like "销售订单1", "服装销售1", "退货内容1"
  const subformRegex = /^(.+?)(\d+)$/;
  
  const fields = [];
  const subformMarkers = new Set();
  
  // Find potential subform headers
  const segments = bodyText.split(/(?=[*\n])/).filter(s => s.trim());
  
  for (const seg of segments) {
    const trimmed = seg.trim();
    if (!trimmed || trimmed.length < 1) continue;
    
    // Check if it's a subform header (ends with a number)
    const subMatch = trimmed.match(/^(.+?)(\d+)$/);
    if (subMatch && !trimmed.startsWith('*')) {
      const name = subMatch[1];
      // Only treat as subform if what follows has field-like content
      if (name.length >= 2 && name.length <= 20) {
        currentSubform = { name: trimmed, fields: [] };
        subforms.push(currentSubform);
        subformMarkers.add(trimmed);
        continue;
      }
    }
    
    // Clean the field text
    let fieldText = trimmed
      .replace(/^[*_]/g, '') // Remove leading * and _
      .replace(/\s+/g, ' ') // Normalize spaces
      .trim();
    
    // Skip UI-only text
    if (SKIP_WORDS.has(fieldText)) continue;
    if (fieldText.startsWith('选择--请选择')) continue;
    if (fieldText.includes('则品牌为默认品牌')) continue;
    if (fieldText === '当前用户' || fieldText === '是') continue;
    if (fieldText.startsWith('拖拽或单击后粘贴')) continue;
    if (fieldText.includes('按住') && fieldText.includes('可选择')) continue;
    
    // Determine if required (had leading *)
    const required = trimmed.startsWith('*');
    
    // Determine field type hints
    let type = 'text';
    if (fieldText.includes('选择数据') || fieldText.includes('选择成员')) type = 'select';
    if (fieldText.includes('当前用户')) type = 'user';
    if (fieldText.includes('请选择地址')) type = 'address';
    if (fieldText.match(/^\d{3}\/\d{2}/)) type = 'size'; // like 170/48
    if (fieldText === '图片') type = 'image';
    
    // Try to extract the actual field name
    let fieldName = fieldText;
    
    // Remove trailing type hints
    fieldName = fieldName.replace(/选择数据.*/, '').trim();
    fieldName = fieldName.replace(/选择成员.*/, '').trim();
    fieldName = fieldName.replace(/请选择地址$/, '').trim();
    fieldName = fieldName.replace(/当前用户$/, '').trim();
    fieldName = fieldName.replace(/按钮.*/, '').trim();
    fieldName = fieldName.replace(/重复点击$/, '').trim();
    fieldName = fieldName.replace(/修改.*/, '').trim();
    fieldName = fieldName.replace(/选择--请选择--.*/, '').trim();
    
    if (fieldName.length === 0) continue;
    if (fieldName.length > 40) continue;
    
    const fieldObj = { name: fieldName, required, type };
    
    if (currentSubform) {
      currentSubform.fields.push(fieldObj);
    } else {
      fields.push(fieldObj);
    }
  }
  
  // Check if currentSubform was never closed
  // Reset for non-subform fields that come after
  if (subforms.length > 0) {
    // Fields after the last subform marker are hidden/system fields
    // They typically start with _ and are aggregation fields
  }
  
  return { fields, subforms };
}

const result = {};

for (const [formName, formData] of Object.entries(data)) {
  if (formData.error) {
    result[formName] = { error: formData.error };
    continue;
  }
  
  const parsed = parseForm(formData.rawText, formName);
  result[formName] = {
    group: formData.group,
    id: formData.id,
    fields: parsed.fields,
    subforms: parsed.subforms,
  };
}

// Save clean result
fs.writeFileSync(path.join(BASE_DIR, 'form-fields-clean.json'), JSON.stringify(result, null, 2));
console.log('Done! Saved clean form fields.');

// Print summary
for (const [name, data] of Object.entries(result)) {
  if (data.error) {
    console.log(`❌ ${name}: ERROR - ${data.error}`);
  } else {
    const totalFields = data.fields.length + data.subforms.reduce((s, sf) => s + sf.fields.length, 0);
    console.log(`✅ ${name}: ${data.fields.length} fields, ${data.subforms.length} subforms (${totalFields} total)`);
  }
}
