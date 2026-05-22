# Simple ERP - Database Schema Design

## Overview

This document defines the database schema for the Simple ERP system using PostgreSQL. The schema is designed to be extensible for future modules while maintaining simplicity for the MVP.

---

## Entity Relationship Diagram

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│     users       │     │     roles        │     │  user_roles     │
├─────────────────┤     ├──────────────────┤     ├─────────────────┤
│ PK id           │◄────┤ PK id            │◄────┤ PK id           │
│    username     │     │    name          │     │ FK user_id      │
│    email        │     │    description   │     │ FK role_id      │
│    password_hash│     └──────────────────┘     └─────────────────┘
│    first_name   │
│    last_name    │
│    is_active    │
│    created_at   │
│    updated_at   │
└─────────────────┘
         │
         │ created_by / updated_by
         ▼
┌─────────────────┐     ┌──────────────────┐
│    employees    │     │   departments    │
├─────────────────┤     ├──────────────────┤
│ PK id           │────►│ PK id            │
│ FK user_id (opt)│     │    name          │
│    employee_id  │     │    description   │
│    first_name   │     │    manager_id    │
│    last_name    │     └──────────────────┘
│    email        │
│    phone        │
│    hire_date    │
│    position     │
│ FK department_id│
│    status       │
│    address      │
│    city         │
│    state        │
│    zip          │
│    country      │
│    emergency_...│
│    created_at   │
│    updated_at   │
│    created_by   │
│    updated_by   │
└─────────────────┘

┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│    products     │     │   categories     │     │ product_vintages│
├─────────────────┤     ├──────────────────┤     ├─────────────────┤
│ PK id           │────►│ PK id            │◄────┤ PK id           │
│    sku          │     │    name          │     │ FK product_id   │
│    name         │     │    description   │     │    version      │
│ FK category_id  │     └──────────────────┘     │    batch_number │
│    description  │                              │    production_...│
│    unit_price   │                              │    expiry_date  │
│    cost_price   │                              │    notes        │
│    quantity     │                              │    created_at   │
│    min_stock    │                              │    updated_at   │
│    unit_of_m... │                              └─────────────────┘
│    image_url    │
│    status       │
│    created_at   │
│    updated_at   │
│    created_by   │
│    updated_by   │
└─────────────────┘

┌─────────────────┐
│  activity_logs  │
├─────────────────┤
│ PK id           │
│ FK user_id      │
│    action       │
│    entity_type  │
│    entity_id    │
│    old_values   │
│    new_values   │
│    ip_address   │
│    created_at   │
└─────────────────┘
```

---

## Table Definitions

### 1. users

Stores system user accounts for authentication.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY, DEFAULT gen_random_uuid() | Unique identifier |
| username | VARCHAR(50) | UNIQUE, NOT NULL | Login username |
| email | VARCHAR(255) | UNIQUE, NOT NULL | Email address |
| password_hash | VARCHAR(255) | NOT NULL | Bcrypt hashed password |
| first_name | VARCHAR(100) | NOT NULL | User's first name |
| last_name | VARCHAR(100) | NOT NULL | User's last name |
| is_active | BOOLEAN | DEFAULT true | Account status |
| last_login_at | TIMESTAMP | NULL | Last successful login |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Record creation time |
| updated_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Last update time |

**Indexes:**
- `idx_users_email` ON email
- `idx_users_username` ON username
- `idx_users_active` ON is_active WHERE is_active = true

---

### 2. roles

Defines user roles for RBAC.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY, DEFAULT gen_random_uuid() | Unique identifier |
| name | VARCHAR(50) | UNIQUE, NOT NULL | Role name (ADMIN, MANAGER, VIEWER) |
| description | VARCHAR(255) | NULL | Role description |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Record creation time |

**Seed Data:**
```sql
INSERT INTO roles (name, description) VALUES
('ADMIN', 'Full system access'),
('MANAGER', 'Can manage employees and products'),
('VIEWER', 'Read-only access');
```

---

### 3. user_roles

Many-to-many relationship between users and roles.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY, DEFAULT gen_random_uuid() | Unique identifier |
| user_id | UUID | NOT NULL, FK → users(id), ON DELETE CASCADE | User reference |
| role_id | UUID | NOT NULL, FK → roles(id), ON DELETE CASCADE | Role reference |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Assignment time |

**Constraints:**
- UNIQUE(user_id, role_id) - prevent duplicate assignments

---

### 4. departments

Organizational departments for employees.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY, DEFAULT gen_random_uuid() | Unique identifier |
| name | VARCHAR(100) | UNIQUE, NOT NULL | Department name |
| description | TEXT | NULL | Department description |
| manager_id | UUID | NULL, FK → employees(id) | Department manager |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Record creation time |
| updated_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Last update time |

---

### 5. employees

Employee records with full profile information.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY, DEFAULT gen_random_uuid() | Unique identifier |
| user_id | UUID | NULL, FK → users(id), ON DELETE SET NULL | Linked user account |
| employee_id | VARCHAR(50) | UNIQUE, NOT NULL | Company employee ID |
| first_name | VARCHAR(100) | NOT NULL | First name |
| last_name | VARCHAR(100) | NOT NULL | Last name |
| email | VARCHAR(255) | UNIQUE, NOT NULL | Work email |
| phone | VARCHAR(20) | NULL | Phone number |
| hire_date | DATE | NOT NULL | Date of hire |
| position | VARCHAR(100) | NOT NULL | Job title/position |
| department_id | UUID | NULL, FK → departments(id) | Department |
| status | VARCHAR(20) | DEFAULT 'ACTIVE', CHECK (status IN ('ACTIVE', 'INACTIVE', 'TERMINATED')) | Employment status |
| address | VARCHAR(255) | NULL | Street address |
| city | VARCHAR(100) | NULL | City |
| state | VARCHAR(100) | NULL | State/Province |
| zip | VARCHAR(20) | NULL | ZIP/Postal code |
| country | VARCHAR(100) | DEFAULT 'USA' | Country |
| emergency_contact_name | VARCHAR(200) | NULL | Emergency contact name |
| emergency_contact_relationship | VARCHAR(50) | NULL | Relationship |
| emergency_contact_phone | VARCHAR(20) | NULL | Emergency phone |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Record creation time |
| updated_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Last update time |
| created_by | UUID | NULL, FK → users(id) | Created by user |
| updated_by | UUID | NULL, FK → users(id) | Last updated by |

**Indexes:**
- `idx_employees_name` ON (last_name, first_name)
- `idx_employees_email` ON email
- `idx_employees_employee_id` ON employee_id
- `idx_employees_department` ON department_id
- `idx_employees_status` ON status

---

### 6. categories

Product categories for organization.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY, DEFAULT gen_random_uuid() | Unique identifier |
| name | VARCHAR(100) | UNIQUE, NOT NULL | Category name |
| description | TEXT | NULL | Category description |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Record creation time |
| updated_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Last update time |

---

### 7. products

Product catalog with inventory tracking.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY, DEFAULT gen_random_uuid() | Unique identifier |
| sku | VARCHAR(100) | UNIQUE, NOT NULL | Stock keeping unit |
| name | VARCHAR(255) | NOT NULL | Product name |
| category_id | UUID | NULL, FK → categories(id) | Product category |
| description | TEXT | NULL | Product description |
| unit_price | DECIMAL(12,2) | NOT NULL, CHECK (unit_price >= 0) | Selling price |
| cost_price | DECIMAL(12,2) | NULL, CHECK (cost_price >= 0) | Cost price |
| quantity | INTEGER | DEFAULT 0, CHECK (quantity >= 0) | Current stock |
| min_stock_level | INTEGER | DEFAULT 0 | Minimum stock threshold |
| unit_of_measure | VARCHAR(50) | DEFAULT 'units' | Unit (kg, pcs, etc.) |
| image_url | VARCHAR(500) | NULL | Product image URL |
| status | VARCHAR(20) | DEFAULT 'ACTIVE', CHECK (status IN ('ACTIVE', 'INACTIVE', 'DISCONTINUED')) | Product status |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Record creation time |
| updated_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Last update time |
| created_by | UUID | NULL, FK → users(id) | Created by user |
| updated_by | UUID | NULL, FK → users(id) | Last updated by |

**Indexes:**
- `idx_products_sku` ON sku
- `idx_products_name` ON name
- `idx_products_category` ON category_id
- `idx_products_status` ON status
- `idx_products_low_stock` ON (quantity, min_stock_level) WHERE quantity <= min_stock_level

---

### 8. product_vintages

Tracks product versions/batches for vintage management.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY, DEFAULT gen_random_uuid() | Unique identifier |
| product_id | UUID | NOT NULL, FK → products(id), ON DELETE CASCADE | Parent product |
| version | VARCHAR(50) | NOT NULL | Version identifier |
| batch_number | VARCHAR(100) | NULL | Batch/lot number |
| production_date | DATE | NULL | Manufacturing date |
| expiry_date | DATE | NULL | Expiration date |
| notes | TEXT | NULL | Additional notes |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Record creation time |
| updated_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Last update time |

**Constraints:**
- UNIQUE(product_id, version) - unique version per product

**Indexes:**
- `idx_vintages_product` ON product_id
- `idx_vintages_batch` ON batch_number

---

### 9. activity_logs

Audit trail for system activities.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY, DEFAULT gen_random_uuid() | Unique identifier |
| user_id | UUID | NULL, FK → users(id), ON DELETE SET NULL | Acting user |
| action | VARCHAR(50) | NOT NULL | Action type (CREATE, UPDATE, DELETE, LOGIN, etc.) |
| entity_type | VARCHAR(50) | NOT NULL | Affected entity (EMPLOYEE, PRODUCT, etc.) |
| entity_id | UUID | NULL | Entity UUID if applicable |
| old_values | JSONB | NULL | Previous values (for updates) |
| new_values | JSONB | NULL | New values |
| ip_address | INET | NULL | User IP address |
| user_agent | VARCHAR(500) | NULL | Browser/client info |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Action time |

**Indexes:**
- `idx_logs_user` ON user_id
- `idx_logs_entity` ON (entity_type, entity_id)
- `idx_logs_action` ON action
- `idx_logs_created` ON created_at DESC

---

## SQL DDL

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    is_active BOOLEAN DEFAULT true,
    last_login_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Roles table
CREATE TABLE roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(50) UNIQUE NOT NULL,
    description VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User roles junction
CREATE TABLE user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, role_id)
);

-- Departments
CREATE TABLE departments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    manager_id UUID,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Employees
CREATE TABLE employees (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    employee_id VARCHAR(50) UNIQUE NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    hire_date DATE NOT NULL,
    position VARCHAR(100) NOT NULL,
    department_id UUID REFERENCES departments(id),
    status VARCHAR(20) DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE', 'TERMINATED')),
    address VARCHAR(255),
    city VARCHAR(100),
    state VARCHAR(100),
    zip VARCHAR(20),
    country VARCHAR(100) DEFAULT 'USA',
    emergency_contact_name VARCHAR(200),
    emergency_contact_relationship VARCHAR(50),
    emergency_contact_phone VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id)
);

-- Add self-reference for department manager
ALTER TABLE departments 
    ADD CONSTRAINT fk_departments_manager 
    FOREIGN KEY (manager_id) REFERENCES employees(id) DEFERRABLE INITIALLY DEFERRED;

-- Categories
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Products
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sku VARCHAR(100) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    category_id UUID REFERENCES categories(id),
    description TEXT,
    unit_price DECIMAL(12,2) NOT NULL CHECK (unit_price >= 0),
    cost_price DECIMAL(12,2) CHECK (cost_price >= 0),
    quantity INTEGER DEFAULT 0 CHECK (quantity >= 0),
    min_stock_level INTEGER DEFAULT 0,
    unit_of_measure VARCHAR(50) DEFAULT 'units',
    image_url VARCHAR(500),
    status VARCHAR(20) DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE', 'DISCONTINUED')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id)
);

-- Product vintages
CREATE TABLE product_vintages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    version VARCHAR(50) NOT NULL,
    batch_number VARCHAR(100),
    production_date DATE,
    expiry_date DATE,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(product_id, version)
);

-- Activity logs
CREATE TABLE activity_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(50) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_active ON users(is_active) WHERE is_active = true;

CREATE INDEX idx_employees_name ON employees(last_name, first_name);
CREATE INDEX idx_employees_email ON employees(email);
CREATE INDEX idx_employees_employee_id ON employees(employee_id);
CREATE INDEX idx_employees_department ON employees(department_id);
CREATE INDEX idx_employees_status ON employees(status);

CREATE INDEX idx_products_sku ON products(sku);
CREATE INDEX idx_products_name ON products(name);
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_status ON products(status);
CREATE INDEX idx_products_low_stock ON products(quantity, min_stock_level) WHERE quantity <= min_stock_level;

CREATE INDEX idx_vintages_product ON product_vintages(product_id);
CREATE INDEX idx_vintages_batch ON product_vintages(batch_number);

CREATE INDEX idx_logs_user ON activity_logs(user_id);
CREATE INDEX idx_logs_entity ON activity_logs(entity_type, entity_id);
CREATE INDEX idx_logs_action ON activity_logs(action);
CREATE INDEX idx_logs_created ON activity_logs(created_at DESC);

-- Seed data
INSERT INTO roles (name, description) VALUES
('ADMIN', 'Full system access'),
('MANAGER', 'Can manage employees and products'),
('VIEWER', 'Read-only access');
```

---

## Notes

### Design Decisions

1. **UUID Primary Keys:** Used for all entities to support distributed systems and prevent ID enumeration attacks.

2. **Soft Deletes:** Implemented via `status` fields rather than hard deletes to preserve data history.

3. **Audit Trail:** `created_by`, `updated_by`, and `activity_logs` provide full change tracking.

4. **JSONB for Flexibility:** Activity logs use JSONB for old/new values to handle varying entity structures.

5. **Self-Referencing Departments:** Department manager is an employee, creating a circular reference handled with DEFERRABLE constraints.

6. **Optional User-Employee Link:** Not all employees need system access, so `user_id` is nullable.

### Future Extensions

- **Inventory Module:** Add `warehouses`, `inventory_transactions`, `stock_movements` tables
- **Orders Module:** Add `customers`, `orders`, `order_items` tables
- **Reporting:** Add `reports`, `scheduled_reports` tables
- **Multi-tenancy:** Add `companies` table and company_id FK to all entities if needed

---

*Document Version: 1.0*
*Last Updated: 2026-05-19*
