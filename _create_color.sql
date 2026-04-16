DROP TABLE IF EXISTS "款号颜色";
CREATE TABLE "款号颜色" (
  id SERIAL PRIMARY KEY,
  生产状态 TEXT,
  款号 TEXT,
  裁剪版号 TEXT,
  款式类型 TEXT,
  季节 TEXT,
  成本 DECIMAL(10,2),
  生产工价 DECIMAL(10,2),
  执行标准 TEXT,
  安全技术类别 TEXT,
  其他成本 DECIMAL(10,2),
  备注 TEXT,
  衣服颜色 TEXT,
  面料名称 TEXT,
  面料供应商 TEXT,
  部位 TEXT,
  成分 TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
