# Simple ERP - Epics and User Stories

## Metadata

- Last Updated: 2026-06-03 17:07 +07:00
- Updated By: BMAD Correct Course

## Change Log

| Date | Change | Author |
|------|--------|--------|
| 2026-06-03 | Replaced JWT stories with Basic authentication story guidance and added conversion story | BMAD Correct Course |

## Epic Overview

| Epic ID | Title | Priority | Status |
|---------|-------|----------|--------|
| EPIC-001 | Authentication & Authorization | Critical | Not Started |
| EPIC-002 | Employee Management | Critical | Not Started |
| EPIC-003 | Product Management | Critical | Not Started |
| EPIC-004 | Dashboard & Analytics | High | Not Started |
| EPIC-005 | Search & Discovery | High | Not Started |
| EPIC-006 | UI/UX Foundation | High | Not Started |
| EPIC-007 | API & Backend Foundation | Critical | Not Started |
| EPIC-008 | Internationalization & Localization | High | Not Started |

---

## Epic 1: Authentication & Authorization
**Priority:** Critical  
**Goal:** Provide secure, role-based access to the ERP system

### Stories

#### Story 1.1: User Login
**As a** user  
**I want to** log in with my username and password  
**So that** I can securely access the ERP system

**Acceptance Criteria:**
- [ ] Login form accepts username and password
- [ ] System validates credentials against database
- [ ] On success, system returns current user details and roles; no JWT is issued
- [ ] Frontend stores authenticated user state and approved Basic auth credential material
- [ ] User is redirected to dashboard on successful login
- [ ] Error message shown for invalid credentials
- [ ] Password is never transmitted or stored in plain text

**Technical Notes:**
- POST /api/auth/login endpoint
- Protected API requests include HTTP Basic Authorization header over HTTPS
- bcrypt password verification

**Estimation:** 3 points

---

#### Story 1.2: Basic Authentication Request Handling
**As a** logged-in user  
**I want to** have authenticated API requests use Basic authentication  
**So that** I don't need to log in repeatedly

**Acceptance Criteria:**
- [ ] Basic Authorization header is included in protected API requests after login
- [ ] No JWT or refresh token is issued for MVP
- [ ] User is redirected to login on 401 authentication failures
- [ ] Client credential state is cleared on logout
- [ ] Backend validates Basic credentials on every protected request

**Technical Notes:**
- Axios interceptor for Basic Authorization header injection
- 401 handling with redirect to login

**Estimation:** 2 points

---

#### Story 1.3: User Logout
**As a** logged-in user  
**I want to** log out of the system  
**So that** my session ends securely

**Acceptance Criteria:**
- [ ] Logout button available in navigation
- [ ] Clicking logout clears user and credential state
- [ ] User is redirected to login page
- [ ] Subsequent API calls require re-authentication

**Estimation:** 1 point

---

#### Story 1.4: Role-Based Access Control
**As an** admin  
**I want to** assign roles to users  
**So that** access is restricted based on responsibilities

**Acceptance Criteria:**
- [ ] Three roles exist: ADMIN, MANAGER, VIEWER
- [ ] Admin can create users and assign roles
- [ ] UI elements are conditionally rendered based on role
- [ ] API endpoints enforce role-based permissions
- [ ] VIEWER cannot create/edit/delete records
- [ ] MANAGER can manage employees and products
- [ ] ADMIN has full system access

**Role Permissions Matrix:**
| Feature | ADMIN | MANAGER | VIEWER |
|---------|-------|---------|--------|
| Create Employees | ✓ | ✓ | ✗ |
| Edit Employees | ✓ | ✓ | ✗ |
| Delete Employees | ✓ | ✓ | ✗ |
| Create Products | ✓ | ✓ | ✗ |
| Edit Products | ✓ | ✓ | ✗ |
| Delete Products | ✓ | ✓ | ✗ |
| View Dashboard | ✓ | ✓ | ✓ |
| Manage Users | ✓ | ✗ | ✗ |
| View Reports | ✓ | ✓ | ✓ |

**Estimation:** 5 points

---

## Epic 2: Employee Management
**Priority:** Critical  
**Goal:** Enable efficient employee data management

### Stories

#### Story 2.1: Create Employee
**As an** admin or manager  
**I want to** create a new employee record  
**So that** employee information is stored in the system

**Acceptance Criteria:**
- [ ] Form with all required fields: first name, last name, email, employee ID, hire date, position
- [ ] Optional fields: phone, department, address, emergency contact
- [ ] Email validation (unique, valid format)
- [ ] Employee ID validation (unique)
- [ ] Hire date picker with calendar
- [ ] Success message and redirect to employee list
- [ ] Record appears in employee list immediately

**Fields:**
- Required: first_name, last_name, email, employee_id, hire_date, position
- Optional: phone, department_id, address, city, state, zip, country, emergency_contact_name, emergency_contact_relationship, emergency_contact_phone

**Estimation:** 5 points

---

#### Story 2.2: View Employee List
**As a** user  
**I want to** see a list of all employees  
**So that** I can browse and find employee information

**Acceptance Criteria:**
- [ ] Table displays employees with key info: name, email, position, department, status
- [ ] Pagination for large datasets (10/25/50 per page)
- [ ] Sortable columns
- [ ] Status indicator (active/inactive)
- [ ] Clicking row opens employee detail
- [ ] Empty state when no employees exist
- [ ] Loading state while fetching data

**Estimation:** 3 points

---

#### Story 2.3: View Employee Details
**As a** user  
**I want to** view complete employee information  
**So that** I can see all details in one place

**Acceptance Criteria:**
- [ ] Display all employee fields in organized sections
- [ ] Personal info section (name, email, phone)
- [ ] Employment info section (ID, position, department, hire date, status)
- [ ] Address section
- [ ] Emergency contact section
- [ ] Edit button (if user has permission)
- [ ] Back button to return to list

**Estimation:** 3 points

---

#### Story 2.4: Edit Employee
**As an** admin or manager  
**I want to** update employee information  
**So that** records remain accurate

**Acceptance Criteria:**
- [ ] Pre-populated form with current values
- [ ] All fields editable (except employee ID)
- [ ] Validation same as create
- [ ] Success message on save
- [ ] Changes reflect immediately in detail view
- [ ] Cancel button returns without saving

**Estimation:** 3 points

---

#### Story 2.5: Deactivate/Activate Employee
**As an** admin or manager  
**I want to** deactivate or reactivate an employee  
**So that** employment status is tracked accurately

**Acceptance Criteria:**
- [ ] Deactivate button on employee detail (soft delete)
- [ ] Confirmation dialog before deactivation
- [ ] Status changes to INACTIVE
- [ ] Employee remains in database but marked inactive
- [ ] Inactive employees can be reactivated
- [ ] Filter to show/hide inactive employees

**Estimation:** 2 points

---

#### Story 2.6: Search Employees
**As a** user  
**I want to** search for employees by various criteria  
**So that** I can find specific people quickly

**Acceptance Criteria:**
- [ ] Search input with real-time results
- [ ] Search across: name, email, employee ID, position
- [ ] Results update as user types (debounced)
- [ ] Highlight matching terms
- [ ] No results message when appropriate
- [ ] Clear search button

**Estimation:** 3 points

---

#### Story 2.7: Filter Employees
**As a** user  
**I want to** filter employees by department, status, or date  
**So that** I can narrow down the list

**Acceptance Criteria:**
- [ ] Department dropdown filter
- [ ] Status filter (Active/Inactive/All)
- [ ] Hire date range filter
- [ ] Filters can be combined
- [ ] Clear all filters button
- [ ] Filter state reflected in URL (optional)

**Estimation:** 3 points

---

## Epic 3: Product Management
**Priority:** Critical  
**Goal:** Enable efficient product catalog and inventory management

### Stories

#### Story 3.1: Create Product
**As an** admin or manager  
**I want to** add a new product to the catalog  
**So that** products can be tracked in the system

**Acceptance Criteria:**
- [ ] Form with required fields: SKU, name, unit_price
- [ ] Optional fields: category, description, cost_price, quantity, min_stock_level, unit_of_measure, image
- [ ] SKU validation (unique, required)
- [ ] Price validation (positive numbers)
- [ ] Category dropdown from existing categories
- [ ] Image upload with preview
- [ ] Success message and redirect to product list

**Fields:**
- Required: sku, name, unit_price
- Optional: category_id, description, cost_price, quantity, min_stock_level, unit_of_measure, image_url

**Estimation:** 5 points

---

#### Story 3.2: View Product List
**As a** user  
**I want to** see a list of all products  
**So that** I can browse the catalog

**Acceptance Criteria:**
- [ ] Table displays products: SKU, name, category, price, quantity, status
- [ ] Pagination (10/25/50 per page)
- [ ] Sortable columns
- [ ] Stock status indicator (in stock, low stock, out of stock)
- [ ] Product image thumbnail
- [ ] Clicking row opens product detail
- [ ] Empty state for no products

**Estimation:** 3 points

---

#### Story 3.3: View Product Details
**As a** user  
**I want to** view complete product information  
**So that** I can see all details including vintage info

**Acceptance Criteria:**
- [ ] Display all product fields
- [ ] Large product image
- [ ] Pricing section (unit price, cost price)
- [ ] Inventory section (quantity, min stock level)
- [ ] Category and description
- [ ] Vintage history section (if applicable)
- [ ] Edit button (if permitted)
- [ ] Back to list button

**Estimation:** 3 points

---

#### Story 3.4: Edit Product
**As an** admin or manager  
**I want to** update product information  
**So that** catalog remains accurate

**Acceptance Criteria:**
- [ ] Pre-populated form
- [ ] All fields editable (except SKU)
- [ ] Validation same as create
- [ ] Success message on save
- [ ] Changes reflect immediately

**Estimation:** 3 points

---

#### Story 3.5: Manage Product Status
**As an** admin or manager  
**I want to** change product status  
**So that** discontinued or inactive products are handled

**Acceptance Criteria:**
- [ ] Status options: ACTIVE, INACTIVE, DISCONTINUED
- [ ] Confirmation for status change
- [ ] Inactive products hidden by default
- [ ] Option to show inactive/discontinued

**Estimation:** 2 points

---

#### Story 3.6: Track Product Vintages
**As an** admin or manager  
**I want to** add and view product vintages/versions  
**So that** batch tracking is maintained

**Acceptance Criteria:**
- [ ] Add vintage button on product detail
- [ ] Vintage form: version, batch_number, production_date, expiry_date, notes
- [ ] List of vintages on product page
- [ ] Edit vintage capability
- [ ] Delete vintage capability

**Estimation:** 5 points

---

#### Story 3.7: Search Products
**As a** user  
**I want to** search for products  
**So that** I can find items quickly

**Acceptance Criteria:**
- [ ] Search across: name, SKU, category
- [ ] Real-time results
- [ ] Highlight matching terms
- [ ] Results show key info

**Estimation:** 3 points

---

#### Story 3.8: Filter Products
**As a** user  
**I want to** filter products by category, price, stock status  
**So that** I can narrow results

**Acceptance Criteria:**
- [ ] Category filter dropdown
- [ ] Price range filter (min/max)
- [ ] Stock status filter (in stock, low stock, out of stock, all)
- [ ] Combined filters work
- [ ] Clear filters button

**Estimation:** 3 points

---

## Epic 4: Dashboard & Analytics
**Priority:** High  
**Goal:** Provide business insights at a glance

### Stories

#### Story 4.1: Dashboard Statistics Cards
**As a** user  
**I want to** see key metrics on the dashboard  
**So that** I understand business status quickly

**Acceptance Criteria:**
- [ ] Total employees card with count
- [ ] Active/Inactive employee breakdown
- [ ] Total products card
- [ ] Products by category breakdown
- [ ] Cards are visually distinct
- [ ] Numbers animate on load
- [ ] Clicking card navigates to relevant section

**Estimation:** 3 points

---

#### Story 4.2: Recent Activity Feed
**As a** user  
**I want to** see recent system activity  
**So that** I know what's happening

**Acceptance Criteria:**
- [ ] List of last 10 activities
- [ ] Shows: action type, entity, user, timestamp
- [ ] Activity types: CREATE, UPDATE, DELETE
- [ ] Entity links to detail page
- [ ] Timestamp in relative format (2 minutes ago)

**Estimation:** 3 points

---

#### Story 4.3: Low Stock Alerts
**As a** user  
**I want to** see products with low inventory  
**So that** I can reorder before stockout

**Acceptance Criteria:**
- [ ] Alert section on dashboard
- [ ] Shows products where quantity <= min_stock_level
- [ ] Displays current quantity and threshold
- [ ] Link to product detail
- [ ] Visual indicator (warning color)

**Estimation:** 2 points

---

#### Story 4.4: Quick Search Widget
**As a** user  
**I want to** search from the dashboard  
**So that** I can jump to records quickly

**Acceptance Criteria:**
- [ ] Search input on dashboard
- [ ] Searches both employees and products
- [ ] Dropdown with matching results
- [ ] Click result navigates to detail
- [ ] Keyboard accessible

**Estimation:** 3 points

---

## Epic 5: Search & Discovery
**Priority:** High  
**Goal:** Enable fast, efficient information retrieval

### Stories

#### Story 5.1: Global Search
**As a** user  
**I want to** search across all entities from any page  
**So that** I can find anything quickly

**Acceptance Criteria:**
- [ ] Global search in top navigation
- [ ] Searches employees and products
- [ ] Results grouped by entity type
- [ ] Shows top 5 results per type
- [ ] "View all" link for more results
- [ ] Keyboard shortcut (Cmd/Ctrl + K)

**Estimation:** 5 points

---

#### Story 5.2: Search Results Page
**As a** user  
**I want to** see full search results  
**So that** I can browse all matches

**Acceptance Criteria:**
- [ ] Full-page search results
- [ ] Tabs for different entity types
- [ ] Sortable results
- [ ] Pagination
- [ ] Search query in URL

**Estimation:** 3 points

---

## Epic 6: UI/UX Foundation
**Priority:** High  
**Goal:** Provide modern, responsive, intuitive interface

### Stories

#### Story 6.1: Responsive Layout
**As a** user  
**I want to** use the system on desktop and tablet  
**So that** I can work from different devices

**Acceptance Criteria:**
- [ ] Layout adapts to screen size
- [ ] Sidebar collapses on smaller screens
- [ ] Tables are horizontally scrollable on mobile
- [ ] Touch-friendly buttons and inputs
- [ ] Minimum supported width: 768px

**Estimation:** 5 points

---

#### Story 6.2: Navigation Sidebar
**As a** user  
**I want to** navigate between sections easily  
**So that** I can access all features

**Acceptance Criteria:**
- [ ] Persistent sidebar on desktop
- [ ] Collapsible on mobile
- [ ] Icons for each section
- [ ] Active state for current page
- [ ] Sections: Dashboard, Employees, Products, Settings

**Estimation:** 3 points

---

#### Story 6.3: Form Validation
**As a** user  
**I want to** see clear validation errors  
**So that** I can correct mistakes easily

**Acceptance Criteria:**
- [ ] Inline validation on blur
- [ ] Clear error messages per field
- [ ] Required field indicators
- [ ] Success indicators for valid fields
- [ ] Form-level error summary

**Estimation:** 3 points

---

#### Story 6.4: Toast Notifications
**As a** user  
**I want to** see feedback after actions  
**So that** I know if operations succeeded

**Acceptance Criteria:**
- [ ] Success toasts for create/update/delete
- [ ] Error toasts for failures
- [ ] Auto-dismiss after 5 seconds
- [ ] Manual close button
- [ ] Position: top-right

**Estimation:** 2 points

---

#### Story 6.5: Loading States
**As a** user  
**I want to** see loading indicators  
**So that** I know the system is working

**Acceptance Criteria:**
- [ ] Skeleton screens for tables
- [ ] Spinner for buttons during submission
- [ ] Full-page loader for initial load
- [ ] Disabled state during operations

**Estimation:** 3 points

---

#### Story 6.6: Confirmation Dialogs
**As a** user  
**I want to** confirm destructive actions  
**So that** I don't accidentally delete data

**Acceptance Criteria:**
- [ ] Dialog for delete operations
- [ ] Dialog for deactivate operations
- [ ] Clear description of action
- [ ] Cancel and Confirm buttons
- [ ] Keyboard accessible

**Estimation:** 2 points

---

## Epic 7: API & Backend Foundation
**Priority:** Critical  
**Goal:** Provide robust, secure, scalable backend

### Stories

#### Story 7.1: Database Setup
**As a** developer  
**I want to** have a configured PostgreSQL database  
**So that** data is persisted reliably

**Acceptance Criteria:**
- [ ] PostgreSQL database created
- [ ] All tables from schema created
- [ ] Indexes applied
- [ ] Seed data for roles
- [ ] Connection pooling configured
- [ ] Migration system in place (Flyway/Liquibase)

**Estimation:** 3 points

---

#### Story 7.2: Spring Boot Project Setup
**As a** developer  
**I want to** have a configured Spring Boot project  
**So that** I can build the API

**Acceptance Criteria:**
- [ ] Spring Boot 3.x project initialized
- [ ] Required dependencies: Web, Security, Data JPA, PostgreSQL, Validation
- [ ] Application properties configured
- [ ] Project structure follows best practices
- [ ] Docker Compose for local development

**Estimation:** 2 points

---

#### Story 7.3: Basic Authentication Implementation
**As a** developer  
**I want to** secure API endpoints with HTTP Basic authentication  
**So that** only authenticated users access data

**Acceptance Criteria:**
- [ ] Spring Security HTTP Basic authentication enabled for protected API routes
- [ ] No JWT token generation, validation middleware, refresh token, or token blacklist is required for MVP
- [ ] Protected endpoint annotation
- [ ] 401 authentication failure handling
- [ ] BCrypt password verification through UserDetailsService

**Estimation:** 5 points

---

#### Story 7.8: Convert JWT Authentication to Basic Authentication
**As a** developer  
**I want to** replace JWT authentication with Basic authentication  
**So that** implementation matches the updated authentication requirement

**Acceptance Criteria:**
- [ ] jjwt dependencies, JWT config, token provider, and JWT filter are removed or decommissioned
- [ ] Spring Security uses HTTP Basic authentication for protected API routes
- [ ] Password hashing remains BCrypt
- [ ] RBAC still works for ADMIN, MANAGER, and VIEWER roles
- [ ] Login validates credentials and returns user details/roles without issuing a token
- [ ] Frontend request interceptor sends Basic Authorization header for protected requests
- [ ] Logout clears authenticated user and credential state and redirects to login
- [ ] Backend and frontend tests no longer generate or expect Bearer JWT tokens
- [ ] Docs and environment config no longer require JWT_SECRET or JWT_EXPIRATION

**Estimation:** 5 points

---

#### Story 7.4: REST API Endpoints - Employees
**As a** developer  
**I want to** build employee CRUD endpoints  
**So that** frontend can manage employees

**Acceptance Criteria:**
- [ ] POST /api/employees - Create
- [ ] GET /api/employees - List (with pagination, sort, filter)
- [ ] GET /api/employees/{id} - Get one
- [ ] PUT /api/employees/{id} - Update
- [ ] PATCH /api/employees/{id}/status - Deactivate/activate
- [ ] GET /api/employees/search?q={query} - Search
- [ ] All endpoints protected by authentication
- [ ] Role-based access enforced
- [ ] Input validation
- [ ] Proper HTTP status codes

**Estimation:** 8 points

---

#### Story 7.5: REST API Endpoints - Products
**As a** developer  
**I want to** build product CRUD endpoints  
**So that** frontend can manage products

**Acceptance Criteria:**
- [ ] POST /api/products - Create
- [ ] GET /api/products - List (with pagination, sort, filter)
- [ ] GET /api/products/{id} - Get one
- [ ] PUT /api/products/{id} - Update
- [ ] PATCH /api/products/{id}/status - Change status
- [ ] GET /api/products/search?q={query} - Search
- [ ] POST /api/products/{id}/vintages - Add vintage
- [ ] GET /api/products/{id}/vintages - List vintages
- [ ] All endpoints protected
- [ ] Role-based access enforced

**Estimation:** 8 points

---

#### Story 7.6: REST API Endpoints - Dashboard
**As a** developer  
**I want to** build dashboard data endpoints  
**So that** frontend can display statistics

**Acceptance Criteria:**
- [ ] GET /api/dashboard/stats - Summary statistics
- [ ] GET /api/dashboard/activity - Recent activity
- [ ] GET /api/dashboard/low-stock - Low stock alerts
- [ ] GET /api/dashboard/search?q={query} - Global search
- [ ] All endpoints protected

**Estimation:** 5 points

---

#### Story 7.7: Error Handling & Logging
**As a** developer  
**I want to** have consistent error handling  
**So that** errors are manageable and logged

**Acceptance Criteria:**
- [ ] Global exception handler
- [ ] Consistent error response format
- [ ] Request/response logging
- [ ] Error logging to file/database
- [ ] Different log levels (INFO, ERROR, DEBUG)

**Estimation:** 3 points

---

## Epic 8: Internationalization & Localization
**Priority:** High  
**Goal:** Enable users to operate the ERP interface in multiple supported languages

### Stories

#### Story 8.1: Internationalization Foundation
**As a** developer  
**I want to** add an i18n framework and translation resource structure  
**So that** UI text can be translated consistently across the application

**Acceptance Criteria:**
- [ ] React i18n library configured in the frontend application
- [ ] Translation resources organized by locale and namespace
- [ ] English translation file established as the fallback locale
- [ ] Missing translation keys fall back to English
- [ ] Build or test step detects missing required translation keys
- [ ] Existing authenticated application shell uses translation keys for navigation and common actions

**Technical Notes:**
- Recommended library: i18next with react-i18next
- Use namespaces aligned to app areas: common, auth, employees, products, dashboard, search

**Estimation:** 5 points

---

#### Story 8.2: Language Selector and Preference Persistence
**As a** user  
**I want to** choose my preferred language  
**So that** I can use the ERP in a language I understand

**Acceptance Criteria:**
- [ ] Language selector available from the application shell
- [ ] Supported languages are displayed using native language names
- [ ] Switching language updates visible UI text without logout
- [ ] Selected language persists after browser refresh
- [ ] Selected language is restored on next login from the same browser
- [ ] Unsupported or missing locale values fall back to English

**Technical Notes:**
- Store language preference in frontend storage for MVP
- Backend user-profile persistence can be added later if profile settings are introduced

**Estimation:** 3 points

---

#### Story 8.3: Localize Existing MVP Workflows
**As a** user  
**I want to** see translated text across core ERP workflows  
**So that** the application feels consistent in my selected language

**Acceptance Criteria:**
- [ ] Login, logout, and authentication error messages are localized
- [ ] Employee list, detail, create, and edit screens are localized
- [ ] Product list, detail, create, edit, and vintage screens are localized
- [ ] Dashboard cards, activity feed, low-stock alerts, and quick search are localized
- [ ] Global search and search results screens are localized
- [ ] Form validation, toast notifications, loading states, empty states, and confirmation dialogs are localized

**Estimation:** 8 points

---

#### Story 8.4: Locale-Aware Formatting and Localization QA
**As a** user  
**I want to** see dates, numbers, currencies, and relative timestamps formatted for my selected locale  
**So that** business data is easy to interpret

**Acceptance Criteria:**
- [ ] Dates use active locale formatting across employee, product, vintage, and activity views
- [ ] Currency and number formatting use active locale conventions
- [ ] Relative timestamps in activity feed use active locale text
- [ ] Tables, forms, buttons, and dialogs remain usable with longer translated labels
- [ ] Localization QA checklist covers supported MVP languages
- [ ] No untranslated keys are visible in production UI

**Estimation:** 5 points

---

## Summary

### Story Count by Epic

| Epic | Stories | Total Points |
|------|---------|--------------|
| EPIC-001: Authentication | 4 | 11 |
| EPIC-002: Employee Management | 7 | 22 |
| EPIC-003: Product Management | 8 | 27 |
| EPIC-004: Dashboard | 4 | 11 |
| EPIC-005: Search | 2 | 8 |
| EPIC-006: UI/UX Foundation | 6 | 18 |
| EPIC-007: API & Backend | 8 | 39 |
| EPIC-008: Internationalization & Localization | 4 | 21 |
| **TOTAL** | **43** | **157** |

### Priority Breakdown

| Priority | Stories | Points |
|----------|---------|--------|
| Critical | 20 | 81 |
| High | 23 | 76 |

---

*Document Version: 1.0*
*Last Updated: 2026-06-03*
