-- 迁移 exec_stds 表的中文字段到英文字段
UPDATE "exec_stds" 
SET data = jsonb_build_object(
  'styleType', data->>'款式类型',
  'name', data->>'执行标准名称'
) 
WHERE data ? '款式类型';
