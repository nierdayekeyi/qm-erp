-- Migration: add_generic_records
-- Add GenericRecord, UnitName, ContactFull, EmployeeFull tables for dynamic stores

-- GenericRecord: unified storage for all IndexedDB dynamic stores
CREATE TABLE IF NOT EXISTS generic_records (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    "storeName" TEXT NOT NULL,
    "recordNo" TEXT,
    data JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_generic_records_store_name ON generic_records("storeName");
CREATE INDEX IF NOT EXISTS idx_generic_records_store_record ON generic_records("storeName", "recordNo");

-- UnitName: product type + unit enum
CREATE TABLE IF NOT EXISTS unit_names (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    "productType" TEXT NOT NULL,
    unit TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT unit_names_product_type_unit_unique UNIQUE ("productType", unit)
);

-- ContactFull: extended contacts
CREATE TABLE IF NOT EXISTS contacts_full (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    "recordNo" TEXT UNIQUE,
    "contactType" TEXT,
    brand TEXT,
    name TEXT NOT NULL,
    "shortName" TEXT,
    phone TEXT,
    telephone TEXT,
    "cashCustomer" TEXT,
    province TEXT,
    city TEXT,
    address TEXT,
    "baseAmount" NUMERIC(12, 2),
    "totalAmount" NUMERIC(12, 2),
    "followupGroup" TEXT,
    "groupChat" TEXT,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- EmployeeFull: extended employee info
CREATE TABLE IF NOT EXISTS employees_full (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    "recordNo" TEXT UNIQUE,
    factory TEXT,
    name TEXT,
    department TEXT,
    category TEXT,
    "idCard" TEXT,
    status TEXT,
    phone TEXT,
    "dormType" TEXT,
    "dormNo" TEXT,
    "hireDate" TIMESTAMPTZ,
    warehouse TEXT,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);
