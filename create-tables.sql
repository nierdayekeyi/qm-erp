-- 创建所有表的SQL
-- Users
CREATE TABLE IF NOT EXISTS "users" (
    "id" TEXT PRIMARY KEY,
    "username" TEXT UNIQUE NOT NULL,
    "password" TEXT NOT NULL,
    "realName" TEXT,
    "role" TEXT DEFAULT 'EMPLOYEE',
    "isActive" BOOLEAN DEFAULT true,
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "employeeId" TEXT
);

-- SupplierTokens
CREATE TABLE IF NOT EXISTS "supplier_tokens" (
    "id" TEXT PRIMARY KEY,
    "token" TEXT UNIQUE NOT NULL,
    "supplierName" TEXT NOT NULL,
    "contactName" TEXT,
    "contactPhone" TEXT,
    "isActive" BOOLEAN DEFAULT true,
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP,
    "userId" TEXT NOT NULL
);

-- Contacts
CREATE TABLE IF NOT EXISTS "contacts" (
    "id" TEXT PRIMARY KEY,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "category" TEXT,
    "phone" TEXT,
    "address" TEXT,
    "bankName" TEXT,
    "bankAccount" TEXT,
    "remarks" TEXT,
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- EmployeeGroups
CREATE TABLE IF NOT EXISTS "employee_groups" (
    "id" TEXT PRIMARY KEY,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Employees
CREATE TABLE IF NOT EXISTS "employees" (
    "id" TEXT PRIMARY KEY,
    "employeeNo" TEXT UNIQUE NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT,
    "groupId" TEXT,
    "position" TEXT,
    "isActive" BOOLEAN DEFAULT true,
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Styles
CREATE TABLE IF NOT EXISTS "styles" (
    "id" TEXT PRIMARY KEY,
    "styleNo" TEXT UNIQUE NOT NULL,
    "styleName" TEXT,
    "category" TEXT,
    "color" TEXT,
    "unit48" INTEGER DEFAULT 0,
    "unit50" INTEGER DEFAULT 0,
    "unit52" INTEGER DEFAULT 0,
    "unit54" INTEGER DEFAULT 0,
    "unit56" INTEGER DEFAULT 0,
    "unit58" INTEGER DEFAULT 0,
    "totalQuantity" INTEGER DEFAULT 0,
    "costPrice" DECIMAL(10,2) DEFAULT 0,
    "retailPrice" DECIMAL(10,2) DEFAULT 0,
    "remarks" TEXT,
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- FabricOrders
CREATE TABLE IF NOT EXISTS "fabric_orders" (
    "id" TEXT PRIMARY KEY,
    "orderNo" TEXT UNIQUE NOT NULL,
    "orderDate" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "supplierId" TEXT,
    "styleNo" TEXT,
    "fabricType" TEXT,
    "fabricColor" TEXT,
    "gramWeight" TEXT,
    "width" TEXT,
    "quantity" INTEGER DEFAULT 0,
    "unitPrice" DECIMAL(10,2) DEFAULT 0,
    "totalAmount" DECIMAL(12,2) DEFAULT 0,
    "deliveryDate" TIMESTAMP,
    "status" TEXT DEFAULT 'pending',
    "remarks" TEXT,
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "supplierTokenId" TEXT
);

-- FabricArrivals
CREATE TABLE IF NOT EXISTS "fabric_arrivals" (
    "id" TEXT PRIMARY KEY,
    "arrivalNo" TEXT UNIQUE NOT NULL,
    "arrivalDate" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "supplierId" TEXT,
    "relatedOrderNo" TEXT,
    "fabricType" TEXT,
    "fabricColor" TEXT,
    "quantity" INTEGER DEFAULT 0,
    "unitPrice" DECIMAL(10,2) DEFAULT 0,
    "totalAmount" DECIMAL(12,2) DEFAULT 0,
    "qualityStatus" TEXT,
    "remarks" TEXT,
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "supplierTokenId" TEXT
);

-- AccessoriesOrders
CREATE TABLE IF NOT EXISTS "accessories_orders" (
    "id" TEXT PRIMARY KEY,
    "orderNo" TEXT UNIQUE NOT NULL,
    "orderDate" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "supplierId" TEXT,
    "accessoryType" TEXT,
    "accessoryName" TEXT,
    "quantity" INTEGER DEFAULT 0,
    "unit" TEXT,
    "unitPrice" DECIMAL(10,2) DEFAULT 0,
    "totalAmount" DECIMAL(12,2) DEFAULT 0,
    "deliveryDate" TIMESTAMP,
    "status" TEXT DEFAULT 'pending',
    "remarks" TEXT,
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "supplierTokenId" TEXT
);

-- AccessoriesArrivals
CREATE TABLE IF NOT EXISTS "accessories_arrivals" (
    "id" TEXT PRIMARY KEY,
    "arrivalNo" TEXT UNIQUE NOT NULL,
    "arrivalDate" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "supplierId" TEXT,
    "accessoryType" TEXT,
    "accessoryName" TEXT,
    "quantity" INTEGER DEFAULT 0,
    "unit" TEXT,
    "unitPrice" DECIMAL(10,2) DEFAULT 0,
    "totalAmount" DECIMAL(12,2) DEFAULT 0,
    "qualityStatus" TEXT,
    "remarks" TEXT,
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "supplierTokenId" TEXT
);

-- CuttingOrders
CREATE TABLE IF NOT EXISTS "cutting_orders" (
    "id" TEXT PRIMARY KEY,
    "cutNo" TEXT UNIQUE NOT NULL,
    "cutDate" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "styleNo" TEXT,
    "quantity" INTEGER DEFAULT 0,
    "fabricUsage" DECIMAL(10,2) DEFAULT 0,
    "unit48" INTEGER DEFAULT 0,
    "unit50" INTEGER DEFAULT 0,
    "unit52" INTEGER DEFAULT 0,
    "unit54" INTEGER DEFAULT 0,
    "unit56" INTEGER DEFAULT 0,
    "unit58" INTEGER DEFAULT 0,
    "status" TEXT DEFAULT 'pending',
    "remarks" TEXT,
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ProductionOrders
CREATE TABLE IF NOT EXISTS "production_orders" (
    "id" TEXT PRIMARY KEY,
    "planNo" TEXT UNIQUE NOT NULL,
    "planDate" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "styleNo" TEXT,
    "customerId" TEXT,
    "styleName" TEXT,
    "quantity" INTEGER DEFAULT 0,
    "producedQuantity" INTEGER DEFAULT 0,
    "status" TEXT DEFAULT 'planning',
    "startDate" TIMESTAMP,
    "endDate" TIMESTAMP,
    "remarks" TEXT,
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ProductionRecords
CREATE TABLE IF NOT EXISTS "production_records" (
    "id" TEXT PRIMARY KEY,
    "recordNo" TEXT UNIQUE NOT NULL,
    "recordDate" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "planNo" TEXT,
    "employeeId" TEXT,
    "processType" TEXT,
    "quantity" INTEGER DEFAULT 0,
    "qualifiedQuantity" INTEGER DEFAULT 0,
    "defectQuantity" INTEGER DEFAULT 0,
    "remarks" TEXT,
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- WarehousingOrders
CREATE TABLE IF NOT EXISTS "warehousing_orders" (
    "id" TEXT PRIMARY KEY,
    "warehouseNo" TEXT UNIQUE NOT NULL,
    "warehouseDate" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "planNo" TEXT,
    "styleNo" TEXT,
    "quantity" INTEGER DEFAULT 0,
    "unit48" INTEGER DEFAULT 0,
    "unit50" INTEGER DEFAULT 0,
    "unit52" INTEGER DEFAULT 0,
    "unit54" INTEGER DEFAULT 0,
    "unit56" INTEGER DEFAULT 0,
    "unit58" INTEGER DEFAULT 0,
    "qualityStatus" TEXT,
    "remarks" TEXT,
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- OutboundOrders
CREATE TABLE IF NOT EXISTS "outbound_orders" (
    "id" TEXT PRIMARY KEY,
    "outboundNo" TEXT UNIQUE NOT NULL,
    "outboundDate" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "customerId" TEXT,
    "styleNo" TEXT,
    "quantity" INTEGER DEFAULT 0,
    "unit48" INTEGER DEFAULT 0,
    "unit50" INTEGER DEFAULT 0,
    "unit52" INTEGER DEFAULT 0,
    "unit54" INTEGER DEFAULT 0,
    "unit56" INTEGER DEFAULT 0,
    "unit58" INTEGER DEFAULT 0,
    "remarks" TEXT,
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- SalesOrders
CREATE TABLE IF NOT EXISTS "sales_orders" (
    "id" TEXT PRIMARY KEY,
    "orderNo" TEXT UNIQUE NOT NULL,
    "orderDate" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "customerId" TEXT,
    "styleNo" TEXT,
    "styleName" TEXT,
    "color" TEXT,
    "unitPrice" DECIMAL(10,2) DEFAULT 0,
    "unit48" INTEGER DEFAULT 0,
    "unit50" INTEGER DEFAULT 0,
    "unit52" INTEGER DEFAULT 0,
    "unit54" INTEGER DEFAULT 0,
    "unit56" INTEGER DEFAULT 0,
    "unit58" INTEGER DEFAULT 0,
    "totalQuantity" INTEGER DEFAULT 0,
    "totalAmount" DECIMAL(12,2) DEFAULT 0,
    "status" TEXT DEFAULT 'pending',
    "remarks" TEXT,
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ClothingSales
CREATE TABLE IF NOT EXISTS "clothing_sales" (
    "id" TEXT PRIMARY KEY,
    "saleNo" TEXT UNIQUE NOT NULL,
    "saleDate" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "customerId" TEXT,
    "styleNo" TEXT,
    "styleName" TEXT,
    "color" TEXT,
    "unitPrice" DECIMAL(10,2) DEFAULT 0,
    "unit48" INTEGER DEFAULT 0,
    "unit50" INTEGER DEFAULT 0,
    "unit52" INTEGER DEFAULT 0,
    "unit54" INTEGER DEFAULT 0,
    "unit56" INTEGER DEFAULT 0,
    "unit58" INTEGER DEFAULT 0,
    "totalQuantity" INTEGER DEFAULT 0,
    "totalAmount" DECIMAL(12,2) DEFAULT 0,
    "status" TEXT DEFAULT 'pending',
    "remarks" TEXT,
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Returns
CREATE TABLE IF NOT EXISTS "returns" (
    "id" TEXT PRIMARY KEY,
    "returnNo" TEXT UNIQUE NOT NULL,
    "returnDate" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "customerId" TEXT,
    "relatedSaleNo" TEXT,
    "styleNo" TEXT,
    "color" TEXT,
    "quantity" INTEGER DEFAULT 0,
    "unit48" INTEGER DEFAULT 0,
    "unit50" INTEGER DEFAULT 0,
    "unit52" INTEGER DEFAULT 0,
    "unit54" INTEGER DEFAULT 0,
    "unit56" INTEGER DEFAULT 0,
    "unit58" INTEGER DEFAULT 0,
    "reason" TEXT,
    "refundAmount" DECIMAL(12,2) DEFAULT 0,
    "status" TEXT DEFAULT 'pending',
    "remarks" TEXT,
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Receivables
CREATE TABLE IF NOT EXISTS "receivables" (
    "id" TEXT PRIMARY KEY,
    "recordNo" TEXT UNIQUE NOT NULL,
    "recordDate" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "customerId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "relatedSalesId" TEXT,
    "relatedReturnId" TEXT,
    "amount" DECIMAL(12,2) DEFAULT 0,
    "balance" DECIMAL(12,2) DEFAULT 0,
    "remarks" TEXT,
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Payables
CREATE TABLE IF NOT EXISTS "payables" (
    "id" TEXT PRIMARY KEY,
    "recordNo" TEXT UNIQUE NOT NULL,
    "recordDate" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "supplierId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "relatedPurchaseId" TEXT,
    "amount" DECIMAL(12,2) DEFAULT 0,
    "balance" DECIMAL(12,2) DEFAULT 0,
    "remarks" TEXT,
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Pieceworks
CREATE TABLE IF NOT EXISTS "pieceworks" (
    "id" TEXT PRIMARY KEY,
    "recordNo" TEXT UNIQUE NOT NULL,
    "recordDate" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "employeeId" TEXT NOT NULL,
    "styleNo" TEXT,
    "processType" TEXT,
    "quantity" INTEGER DEFAULT 0,
    "unitPrice" DECIMAL(10,2) DEFAULT 0,
    "totalAmount" DECIMAL(12,2) DEFAULT 0,
    "remarks" TEXT,
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Advances
CREATE TABLE IF NOT EXISTS "advances" (
    "id" TEXT PRIMARY KEY,
    "recordNo" TEXT UNIQUE NOT NULL,
    "recordDate" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "employeeId" TEXT NOT NULL,
    "amount" DECIMAL(12,2) DEFAULT 0,
    "reason" TEXT,
    "status" TEXT DEFAULT 'pending',
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Salaries
CREATE TABLE IF NOT EXISTS "salaries" (
    "id" TEXT PRIMARY KEY,
    "recordNo" TEXT UNIQUE NOT NULL,
    "recordDate" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "employeeId" TEXT NOT NULL,
    "baseSalary" DECIMAL(10,2) DEFAULT 0,
    "pieceworkAmount" DECIMAL(12,2) DEFAULT 0,
    "deductAmount" DECIMAL(12,2) DEFAULT 0,
    "advanceAmount" DECIMAL(12,2) DEFAULT 0,
    "netSalary" DECIMAL(12,2) DEFAULT 0,
    "status" TEXT DEFAULT 'pending',
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建默认管理员用户 (密码: admin123)
INSERT INTO "users" ("id", "username", "password", "realName", "role", "isActive", "createdAt", "updatedAt")
VALUES (gen_random_uuid(), 'admin', '$2b$10$rQZ8K.W5h1P5K3Q0W5h1PO5K3Q0W5h1PO5K3Q0W5h1PO5K3Q0W5h1O', '系统管理员', 'ADMIN', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT ("username") DO NOTHING;
