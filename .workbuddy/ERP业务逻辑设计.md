# 服装ERP业务逻辑设计

## 一、单据编码规则

| 单据类型 | 编号前缀 | 示例 |
|---------|---------|------|
| 销售订单 | SO | SO20260413001 |
| 服装销售 | SS | SS20260413001 |
| 退货管理 | SR | SR20260413001 |
| 成品入库 | PI | PI20260413001 |
| 发货账本 | DG | DG20260413001 |
| 生产计划 | PP | PP20260413001 |
| 裁剪领料 | CA | CA20260413001 |
| 面料订货 | FO | FO20260413001 |
| 面料进货 | FP | FP20260413001 |
| 收款单 | RV | RV20260413001 |
| 付款单 | PV | PV20260413001 |

## 二、业务链路

### 2.1 销售主链路

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│  销售订单   │───→│  服装销售   │───→│  发货账本   │───→│  收款单    │
│ SalesOrder  │    │ClothingSales│    │DeliveryBook │    │ Receipt    │
└─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘
      │                   │                                    │
      ↓                   ↓                                    ↓
  订货汇总表         销售汇总表                            应收统计
  欠货汇总表         库存扣减                              对账单
```

**关联字段**：
- 服装销售.relatedOrder → 销售订单.订单编号
- 发货账本.relatedSales → 服装销售.销售编号
- 收款单.relatedDocument → 销售订单.订单编号 或 服装销售.销售编号

### 2.2 生产主链路

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│  生产计划   │───→│ 裁剪领料    │───→│  成品入库   │───→│  发货账本  │
│ Plan        │    │Allocation   │    │ FinishedIn  │    │DeliveryBook│
└─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘
      │                                    ↑
      │           ┌─────────────┐           │
      └─────────→│ 横机/套口等 │───────────┘
                  │ 加工记录    │
                  └─────────────┘
```

**关联字段**：
- 裁剪领料.planNo → 生产计划.计划编号
- 成品入库.planNo → 生产计划.计划编号
- 横机收货记录.planNo → 生产计划.计划编号
- 发货账本.planNo → 生产计划.计划编号

### 2.3 采购链路

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│  面料订货   │───→│  面料进货   │───→│  面料出库   │
│FabricOrder  │    │FabricPurchase│   │FabricOut    │
└─────────────┘    └─────────────┘    └─────────────┘
      │                   │                   │
      ↓                   ↓                   ↓
  订货汇总表          入库汇总表           面料使用统计
  欠货汇总表          面料库存            生产计划关联
```

**关联字段**：
- 面料进货.relatedOrder → 面料订货.订货单号
- 面料出库.planNo → 生产计划.计划编号

### 2.4 财务链路

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│  应收统计   │───→│  对账单      │───→│  收款单     │
└─────────────┘    └─────────────┘    └─────────────┘
      │                                    │
      ↓                                    ↓
┌─────────────┐                    ┌─────────────┐
│  应付款统计 │                    │  付款单     │
└─────────────┘                    └─────────────┘
```

## 三、核心关联字段设计

### 3.1 销售模块

```typescript
// 销售订单
interface SalesOrder {
  id: string;
  orderNo: string;          // 订单编号 SO20260413001
  customer: string;         // 购买单位
  brand: string;            // 客户品牌
  items: OrderItem[];       // 订货明细
  totalAmount: number;      // 订单总金额
  paidAmount: number;       // 已收款
  status: 'pending' | 'partial' | 'completed' | 'cancelled';
}

// 服装销售
interface ClothingSales {
  id: string;
  salesNo: string;         // 销售编号 SS20260413001
  relatedOrder: string;     // 关联订单编号 ← 关键关联
  orderNo: string;         // 订单编号（兼容）
  customer: string;
  items: SalesItem[];
  totalAmount: number;
}

// 发货账本
interface DeliveryBook {
  id: string;
  deliveryNo: string;      // 发货编号 DG20260413001
  relatedSales: string;     // 关联销售单 ← 关键关联
  salesNo: string;         // 销售单编号
  planNo: string;          // 关联生产计划
  items: DeliveryItem[];
}
```

### 3.2 生产模块

```typescript
// 生产计划
interface ProductionPlan {
  id: string;
  planNo: string;          // 计划编号 PP20260413001
  brand: string;           // 品牌
  items: PlanItem[];
  status: 'planning' | 'cutting' | 'processing' | 'finished';
}

// 裁剪领料
interface CuttingAllocate {
  id: string;
  allocateNo: string;      // 领料单号 CA20260413001
  planNo: string;          // 关联计划编号 ← 关键关联
  cuttingItems: CuttingItem[];
  fabricItems: FabricUse[];
}

// 成品入库
interface FinishedIn {
  id: string;
  inNo: string;            // 入库编号 PI20260413001
  planNo: string;          // 关联计划编号 ← 关键关联
  relatedDelivery: string;  // 关联发货单
  items: InItem[];
}
```

### 3.3 采购模块

```typescript
// 面料订货
interface FabricOrder {
  id: string;
  orderNo: string;         // 订货单号 FO20260413001
  supplier: string;
  items: OrderFabricItem[];
  totalAmount: number;
  status: 'ordered' | 'partial' | 'received';
}

// 面料进货
interface FabricPurchase {
  id: string;
  purchaseNo: string;      // 进货编号 FP20260413001
  relatedOrder: string;     // 关联订货单 ← 关键关联
  orderNo: string;         // 订货单号
  items: PurchaseFabricItem[];
  totalAmount: number;
}
```

## 四、数据流转示例

### 场景：客户下单100件 → 生产 → 销售出库 → 收款

```
1. 创建销售订单
   订单编号: SO20260413001
   客户: 上海经销商
   款号A: 100件 (6尺码各若干)
   订单金额: ¥50,000

2. 创建生产计划
   计划编号: PP20260413002
   关联订单: SO20260413001 ← 关联
   款号A: 100件

3. 裁剪领料
   领料单号: CA20260413001
   关联计划: PP20260413002 ← 关联

4. 成品入库
   入库编号: PI20260413001
   关联计划: PP20260413002 ← 关联
   入库数量: 100件

5. 服装销售（出库）
   销售编号: SS20260413001
   关联订单: SO20260413001 ← 关联
   关联入库: PI20260413001 ← 关联（库存扣减）
   出库数量: 100件

6. 发货账本
   发货编号: DG20260413001
   关联销售: SS20260413001 ← 关联

7. 收款单
   收款编号: RV20260413001
   关联单据: SO20260413001 / SS20260413001 ← 关联
   收款金额: ¥50,000
```

## 五、报表数据来源

| 报表 | 数据来源 | 关联关系 |
|-----|---------|---------|
| 订货汇总表 | 销售订单 | 按款号+颜色汇总 |
| 销售汇总表 | 服装销售 | 按款号+颜色汇总 |
| 库存报表 | 成品入库 - 服装销售 | 入库-出库=库存 |
| 欠货汇总表 | 销售订单 - 服装销售 | 订货-销售=欠货 |
| 生产进度表 | 生产计划 + 各加工环节 | 计划进度跟踪 |
| 应收报表 | 收款单 + 销售订单 | 已收/未收统计 |
| 面料使用表 | 面料出库 | 按生产计划汇总 |
