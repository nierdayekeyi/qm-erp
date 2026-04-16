**工作背景**
用户是 WorkBuddy 微信自动化系统的开发者，系统昵称"大爷"。该系统管理约 2000 个联系人（其中 300 个活跃），集成了 OCR 识别、UI 自动控制及自动回复功能。后台维护一套自动回复知识库系统，包含 `knowledge-sync`（拉取文档）与 `knowledge-build`（生成快照）的工作流。系统采用静默执行策略，成功时无通知，仅在任务失败时触发报警。

**个人背景**
用户偏好简洁的中文指令和直接的技术说明，要求逻辑分层清晰。在技术决策上极为严谨，习惯质疑假设，要求提供精确的技术论证及可行性挑战分析。用户善于发现逻辑漏洞并能提出精确的修正方案。在交互中，接受 AI 称呼其为"大爷"，并习惯使用直接数字坐标（如"350 改成 190"）来指导定位，偏好简短的确认式反馈，无需详细解释。

**ERP 系统关键修复记录**
- API 路径双斜杠：`VITE_API_URL=` 置空，request path 写 `/api/crud/xxx`
- CrudPage props 格式：157 个页面需用 `<CrudPage config={config} />`，不能用 `title/storeName/fields` props
- ContactNames.tsx 废弃字段已移除（groupChat 保留）
- Prisma 中文字段不兼容：字段名用英文，`@@map("中文表名")`，前端通过 fieldMap 映射
- genericRecord 双重嵌套：旧数据曾被错误保存为 `data: { data: {...} }`，normalizeItem 需自动解套
- fieldMap 版本 normalizeItem：从 `item.data` 取字段（不是 `item[backKey]`），且编辑弹窗不重复 normalize
- 下拉数据源配置：`selectOptions: { fieldKey: { apiTable: '表名', fieldKey: '字段' } }`，CrudPage 自动处理
- 款号颜色/款号信息合并（2026-04-16）：基于 Colors.tsx 合并所有字段，Info.tsx 和 Stats.tsx 已删除

**服务器前端部署（2026-04-16）**
- 目录：`/opt/erp/frontend/`
- 部署命令：先 `sudo rm -rf /opt/erp/frontend` 清空，再 `scp -r app/dist/. ubuntu:/opt/erp/frontend/`，最后 `sudo chown -R www-data:www-data /opt/erp/frontend && sudo chmod -R 755 /opt/erp/frontend`
- **禁止**分段复制 assets，会导致权限混乱和旧 chunk 残留
- **正确流程**：本地 `npm run build` → 全量 scp → 一次性授权
- 正确的 git commit：`baseline-20260416`（首次提交）
- 修复权限后 curl http://127.0.0.1:80/ 应返回 200

**SubformPage 客户选择弹窗（2026-04-16）**
- 往来单位 API：`/api/crud/往来单位`（表名中文）
- 过滤条件：字段名是 `contactType`（不是`单位类型`），过滤值为 `'客户'`
- 搜索字段：`o.name`（API返回的字段是 `name`/`单位名称`，前端用 `name`）
- 选中后填充映射通过 `selectCustomerConfig.fills` 配置
- 表单字段 `城市` 对应的 API 字段是 `city`（字符串，非对象）

**generic_records 表名对照（2026-04-16 最终确认）**
⚠️ 修改前端 tableName 前必须先验证：curl http://127.0.0.1:3000/api/crud/{表名}

| generic_records.storeName | 条数 | 说明 |
|---|---|---|
| basic_colors | 4 | 颜色管理 ✓ |
| basic_composition | 2 | 成分管理 ✓ |
| basic_safety_category | 2 | 安全技术类别 ✓ |
| basic_style_type | 5 | 款式类型（不是版号名称）✓ |
| basic_supplier | 5 | 供应商 ✓ |
| exec_stds | 3 | 执行标准 ✓ |
| fabrics | 15 | 面料 ✓ |
| styles | 3 | 裁剪版号（Prisma表）✓ |
| **tpl_names** | 2 | **★版号名称★（不是款式类型）** |
| 款号颜色 | 14 | 款号颜色 ✓ |
| 款号信息 | 1 | 款号信息 ✓ |
| 款式类型 | 3 | 款式类型（不是版号名称）✓ |
| 部位管理 | 5 | 部位管理 ✓ |
| 面料成本及用料 | 3 | 面料成本及用料 ✓ |
| 水洗标成分 | 2 | 水洗标成分 ✓ |
| 执行标准管理 | 1 | 执行标准管理 ✓ |

表名映射文件：`app/src/_tableMap.ts`

**已知问题 & 解决方案**
- nginx 返回 403：执行 chown www-data 即可
- ImageUpload 导致白屏：暂时用 `type: 'text'`，图片功能待解决
- 版号名称 = `tpl_names`（不是款式类型，不是版号名称 literal 字符串）
- 往来单位：Prisma 表 `contacts`，API path `/api/crud/往来单位`，过滤字段 `contactType`（值 `'客户'`）

**简道云表单复制进度（2026-04-13）**
- `basic_composition` (成分管理)：字段 `name` -> 前端映射 `成分名称`
- `basic_safety_category` (安全技术类别管理)：字段 `name` -> 前端映射 `安全技术类别名称`
- `部位管理`：字段 `name` -> 前端映射 `部位`（表名本身就是中文）
- `exec_stds` (执行标准管理)：字段 `styleType`(款式类型) + `name`(执行标准名称)
- 部署脚本：`_deploy_schema.py`（Prisma迁移）、`_deploy_frontend.py`（前端部署）

**简道云表单复制进度（2026-04-13）**
- 简道云「乔麦_26年夏」共63个表单 schema，全部完成字段对齐
- 62个表单对应 TSX 页面已完成（1个是纯展示分隔线表单）
- 关键：服装销售/销售订单/退货管理/面料订货/面料进货 等含子表（多行明细），现有 CrudPage 无法完整渲染子表数据
- 简道云 API schema 存放目录：`.workbuddy/jiandaoyun-forms/api-schema/`
- 已解析字段存放目录：`.workbuddy/jiandaoyun-forms/schema-extracted/`

**简道云账号**
- 登录地址：https://www.jiandaoyun.com/signin
- 账号：15558918886
- 密码：liwr1045
- 应用：乔麦_26年夏
