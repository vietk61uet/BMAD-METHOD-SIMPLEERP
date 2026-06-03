---
stepsCompleted: [1, 2, 3, 4, 5, 6, 7, 8]
inputDocuments:
  - prd-simple-erp/prd.md
  - design-artifacts/A-Product-Brief/project-brief.md
workflowType: architecture
project_name: Simple ERP
user_name: vietpq
date: 2026-05-19
---

# Simple ERP - Architecture Decision Document

**Version:** 1.0  
**Status:** Final  
**Last Updated:** 2026-06-03 17:07 +07:00
**Updated By:** BMAD Correct Course

---

## Metadata

- Last Updated: 2026-06-03 17:07 +07:00
- Updated By: BMAD Correct Course

## Change Log

| Date | Change | Author |
|------|--------|--------|
| 2026-06-03 | Replaced JWT architecture guidance with HTTP Basic authentication guidance | BMAD Correct Course |

## 1. Executive Summary

This document defines the technical architecture for the Simple ERP system, a web-based employee and product management platform designed for small and medium businesses. The architecture prioritizes simplicity, maintainability, and scalability while using proven open-source technologies.

### Key Architectural Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Frontend Framework | React 18 + TypeScript | Component-based, strong ecosystem, type safety |
| Backend Framework | Spring Boot 3.x | Mature, secure, excellent for REST APIs |
| Database | PostgreSQL 14+ | ACID compliance, JSON support, extensible |
| Authentication | HTTP Basic authentication over HTTPS | Simpler MVP security model requested for the web application; avoids token issuance and refresh handling |
| UI Library | Material-UI v5 | Modern design system, accessibility, theming |
| Internationalization | i18next + react-i18next | Mature React ecosystem, namespace support, fallback handling |
| State Management | React Query + Zustand | Server state + client state separation |
| Deployment | Docker Compose | Simple containerization for MVP |

---

## 2. System Architecture Overview

### 2.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Client Layer                            │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐          │
│  │   Browser     │  │   Browser     │  │   Browser     │          │
│  │  (Desktop)    │  │   (Tablet)    │  │  (Desktop)    │          │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘          │
└─────────┼────────────────┼────────────────┼──────────────────┘
          │                │                │
          └────────────────┴────────────────┘
                           │
                    HTTPS / TLS 1.2+
                           │
┌──────────────────────────┼─────────────────────────────────────┐
│                   Presentation Layer                           │
│              ┌───────────┴───────────┐                         │
│              │   Nginx (Reverse Proxy) │                         │
│              │   - Static file serving   │                         │
│              │   - Load balancing        │                         │
│              │   - SSL termination       │                         │
│              └───────────┬───────────┘                         │
└──────────────────────────┼─────────────────────────────────────┘
                           │
┌──────────────────────────┼─────────────────────────────────────┐
│                    Application Layer                           │
│              ┌───────────┴───────────┐                         │
│              │   React SPA (Frontend)    │                         │
│              │   - React Query (Server)  │                         │
│              │   - Zustand (Client)      │                         │
│              │   - Material-UI           │                         │
│              └───────────┬───────────┘                         │
│                          │                                     │
│              ┌───────────┴───────────┐                         │
│              │   Spring Boot (Backend) │                         │
│              │   - REST API            │                         │
│              │   - Basic Auth Security │                         │
│              │   - Validation          │                         │
│              └───────────┬───────────┘                         │
└──────────────────────────┼─────────────────────────────────────┘
                           │
┌──────────────────────────┼─────────────────────────────────────┐
│                      Data Layer                                │
│              ┌───────────┴───────────┐                         │
│              │   PostgreSQL 14+        │                         │
│              │   - Primary data store    │                         │
│              │   - ACID transactions     │                         │
│              └─────────────────────────┘                         │
└─────────────────────────────────────────────────────────────────┘
```

### 2.2 Architecture Style

**Pattern:** Layered Architecture with Clean Architecture principles

**Rationale:**
- Separation of concerns between layers
- Testability at each layer
- Technology independence in domain layer
- Clear dependency direction (inward)

---

## 3. Frontend Architecture

### 3.1 Technology Stack

| Layer | Technology | Version | Purpose |
|-------|------------|---------|---------|
| Framework | React | 18.x | UI component library |
| Language | TypeScript | 5.x | Type safety |
| Build Tool | Vite | 5.x | Fast development, optimized builds |
| UI Library | Material-UI | 5.x | Design system, components |
| State (Server) | React Query | 5.x | Server state management |
| State (Client) | Zustand | 4.x | Client state management |
| Routing | React Router | 6.x | SPA navigation |
| Forms | React Hook Form | 7.x | Form handling |
| Validation | Zod | 3.x | Schema validation |
| Internationalization | i18next + react-i18next | 23.x / 13.x | Translation resources, locale switching |
| HTTP Client | Axios | 1.x | API communication |
| Testing | Vitest | 1.x | Unit testing |
| E2E Testing | Playwright | 1.x | End-to-end testing |

### 3.2 Project Structure

```
simple-erp-frontend/
├── public/                     # Static assets
│   └── images/
├── src/
│   ├── api/                    # API layer
│   │   ├── axios.ts            # Axios instance with interceptors
│   │   ├── auth.ts             # Auth endpoints
│   │   ├── employees.ts        # Employee endpoints
│   │   ├── products.ts         # Product endpoints
│   │   └── dashboard.ts        # Dashboard endpoints
│   ├── components/             # Reusable components
│   │   ├── common/             # Shared components
│   │   │   ├── Button/
│   │   │   ├── Card/
│   │   │   ├── DataTable/
│   │   │   ├── Form/
│   │   │   ├── Modal/
│   │   │   ├── SearchInput/
│   │   │   └── Toast/
│   │   ├── layout/             # Layout components
│   │   │   ├── Sidebar/
│   │   │   ├── Header/
│   │   │   └── MainLayout/
│   │   └── forms/              # Form-specific components
│   ├── hooks/                  # Custom React hooks
│   │   ├── useAuth.ts
│   │   ├── useEmployees.ts
│   │   ├── useProducts.ts
│   │   └── useDashboard.ts
│   ├── pages/                  # Page components
│   │   ├── Login/
│   │   ├── Dashboard/
│   │   ├── Employees/
│   │   │   ├── EmployeeList.tsx
│   │   │   ├── EmployeeDetail.tsx
│   │   │   └── EmployeeForm.tsx
│   │   ├── Products/
│   │   │   ├── ProductList.tsx
│   │   │   ├── ProductDetail.tsx
│   │   │   └── ProductForm.tsx
│   │   └── NotFound/
│   ├── stores/                 # Zustand stores
│   │   ├── authStore.ts
│   │   ├── uiStore.ts
│   │   └── searchStore.ts
│   ├── types/                  # TypeScript types
│   │   ├── auth.ts
│   │   ├── employee.ts
│   │   ├── product.ts
│   │   └── common.ts
│   ├── utils/                  # Utility functions
│   │   ├── formatters.ts
│   │   ├── validators.ts
│   │   └── constants.ts
│   ├── i18n/                   # Localization setup and resources
│   │   ├── index.ts
│   │   └── locales/
│   ├── theme/                  # MUI theme configuration
│   │   └── index.ts
│   ├── App.tsx
│   └── main.tsx
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── Dockerfile
```

### 3.3 Component Architecture

**Pattern:** Atomic Design + Container/Presentational

**Component Hierarchy:**
```
Pages (Containers)
  └── Composed of:
      ├── Layout Components (Sidebar, Header)
      └── Feature Components (DataTable, Forms)
          └── Built from:
              └── Atomic Components (Button, Input, Card)
```

**State Management Strategy:**
- **React Query:** Server state (caching, background updates, optimistic updates)
- **Zustand:** Client state (UI state, auth state, search filters)
- **React Hook Form:** Form state (local, uncontrolled by default)

### 3.4 Routing Structure

| Route | Component | Access |
|-------|-----------|--------|
| /login | LoginPage | Public |
| / | DashboardPage | Protected |
| /employees | EmployeeListPage | Protected |
| /employees/:id | EmployeeDetailPage | Protected |
| /employees/new | EmployeeFormPage | Admin, Manager |
| /employees/:id/edit | EmployeeFormPage | Admin, Manager |
| /products | ProductListPage | Protected |
| /products/:id | ProductDetailPage | Protected |
| /products/new | ProductFormPage | Admin, Manager |
| /products/:id/edit | ProductFormPage | Admin, Manager |
| * | NotFoundPage | Public |

### 3.5 API Integration Pattern

**Axios Configuration:**
```typescript
// Base configuration
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - add Basic auth credentials
api.interceptors.request.use((config) => {
  const credentials = useAuthStore.getState().basicCredentials;
  if (credentials) {
    config.headers.Authorization = `Basic ${credentials}`;
  }
  return config;
});

// Response interceptor - handle 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
```

---

## 4. Backend Architecture

### 4.1 Technology Stack

| Layer | Technology | Version | Purpose |
|-------|------------|---------|---------|
| Framework | Spring Boot | 3.2.x | Application framework |
| Language | Java | 17+ | LTS version, modern features |
| Security | Spring Security | 6.x | Authentication, authorization |
| Data Access | Spring Data JPA | 3.x | Database abstraction |
| Database | PostgreSQL | 14+ | Primary data store |
| Migration | Flyway | 10.x | Schema migrations |
| Validation | Jakarta Validation | 3.x | Input validation |
| JSON | Jackson | 2.x | JSON serialization |
| Testing | JUnit 5 + Mockito | 5.x | Unit testing |
| Build Tool | Maven | 3.9.x | Dependency management |

### 4.2 Project Structure

```
simple-erp-backend/
├── src/
│   ├── main/
│   │   ├── java/
│   │   │   └── com/
│   │   │       └── simpleerp/
│   │   │           ├── SimpleErpApplication.java
│   │   │           ├── config/
│   │   │           │   ├── SecurityConfig.java
│   │   │           │   ├── JwtConfig.java
│   │   │           │   ├── WebConfig.java
│   │   │           │   └── DatabaseConfig.java
│   │   │           ├── controller/
│   │   │           │   ├── AuthController.java
│   │   │           │   ├── EmployeeController.java
│   │   │           │   ├── ProductController.java
│   │   │           │   └── DashboardController.java
│   │   │           ├── dto/
│   │   │           │   ├── request/
│   │   │           │   │   ├── LoginRequest.java
│   │   │           │   │   ├── CreateEmployeeRequest.java
│   │   │           │   │   ├── UpdateEmployeeRequest.java
│   │   │           │   │   ├── CreateProductRequest.java
│   │   │           │   │   └── UpdateProductRequest.java
│   │   │           │   └── response/
│   │   │           │       ├── AuthResponse.java
│   │   │           │       ├── EmployeeResponse.java
│   │   │           │       ├── ProductResponse.java
│   │   │           │       ├── DashboardStatsResponse.java
│   │   │           │       └── ApiErrorResponse.java
│   │   │           ├── entity/
│   │   │           │   ├── User.java
│   │   │           │   ├── Role.java
│   │   │           │   ├── Employee.java
│   │   │           │   ├── Department.java
│   │   │           │   ├── Product.java
│   │   │           │   ├── Category.java
│   │   │           │   ├── ProductVintage.java
│   │   │           │   └── ActivityLog.java
│   │   │           ├── exception/
│   │   │           │   ├── GlobalExceptionHandler.java
│   │   │           │   ├── ResourceNotFoundException.java
│   │   │           │   └── ValidationException.java
│   │   │           ├── repository/
│   │   │           │   ├── UserRepository.java
│   │   │           │   ├── EmployeeRepository.java
│   │   │           │   ├── ProductRepository.java
│   │   │           │   └── ActivityLogRepository.java
│   │   │           ├── security/
│   │   │           │   ├── JwtTokenProvider.java
│   │   │           │   ├── JwtAuthenticationFilter.java
│   │   │           │   ├── UserDetailsServiceImpl.java
│   │   │           │   └── CustomUserDetails.java
│   │   │           └── service/
│   │   │               ├── AuthService.java
│   │   │               ├── EmployeeService.java
│   │   │               ├── ProductService.java
│   │   │               ├── DashboardService.java
│   │   │               └── AuditService.java
│   │   └── resources/
│   │       ├── application.yml
│   │       ├── application-dev.yml
│   │       ├── application-prod.yml
│   │       └── db/
│   │           └── migration/
│   │               ├── V1__init_schema.sql
│   │               └── V2__seed_data.sql
│   └── test/
│       └── java/
│           └── com/
│               └── simpleerp/
│                   └── ...
├── pom.xml
├── Dockerfile
└── mvnw
```

### 4.3 Layered Architecture

```
┌─────────────────────────────────────────┐
│  Controller Layer (REST Endpoints)     │
│  - Request/Response DTOs                 │
│  - Input validation                      │
│  - HTTP status codes                     │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│  Service Layer (Business Logic)          │
│  - Transaction boundaries                │
│  - Business rules                        │
│  - Orchestration                         │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│  Repository Layer (Data Access)          │
│  - Spring Data JPA                       │
│  - Query methods                         │
│  - Pagination                            │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│  Database Layer (PostgreSQL)             │
│  - ACID transactions                     │
│  - Constraints, indexes                  │
└─────────────────────────────────────────┘
```

### 4.4 Security Architecture

**Authentication Flow:**
```
┌─────────┐     ┌─────────────┐     ┌─────────────┐     ┌─────────┐
│ Client  │────▶│ Basic Auth  │────▶│ UserDetails │────▶│ Database│
└─────────┘     └─────────────┘     └─────────────┘     └─────────┘
     │                │                  │                │
     │ Login Request  │                  │                │
     │───────────────▶│                  │                │
     │                │ Validate         │                │
     │                │ Credentials      │                │
     │                │─────────────────▶│                │
     │                │                  │                │
     │                │                  │ Check User     │
     │                │                  │───────────────▶│
     │                │                  │                │
     │                │                  │◀───────────────│
     │                │                  │ User Details   │
     │                │                  │                │
     │                │◀─────────────────│                │
     │                │ User Details     │                │
     │◀───────────────│                  │                │
     │ Token Response │                  │                │
```

**Basic Authentication Configuration:**
```yaml
security:
  authentication: basic
  password-hashing: bcrypt
  https-required: true
```

**Role-Based Access Control:**

| Endpoint | ADMIN | MANAGER | VIEWER |
|----------|-------|---------|--------|
| POST /api/employees | ✓ | ✓ | ✗ |
| PUT /api/employees/* | ✓ | ✓ | ✗ |
| DELETE /api/employees/* | ✓ | ✓ | ✗ |
| GET /api/employees | ✓ | ✓ | ✓ |
| POST /api/products | ✓ | ✓ | ✗ |
| PUT /api/products/* | ✓ | ✓ | ✗ |
| DELETE /api/products/* | ✓ | ✓ | ✗ |
| GET /api/products | ✓ | ✓ | ✓ |
| GET /api/dashboard/* | ✓ | ✓ | ✓ |
| POST /api/auth/* | ✓ | ✓ | ✓ |

### 4.5 API Design

**RESTful Endpoints:**

**Authentication:**
```
POST   /api/auth/login              # Validate credentials, return user profile/roles
POST   /api/auth/logout             # Optional no-op; frontend clears credential state
GET    /api/auth/me                 # Get current user
```

**Employees:**
```
GET    /api/employees              # List (paginated, searchable)
POST   /api/employees              # Create
GET    /api/employees/{id}         # Get one
PUT    /api/employees/{id}         # Update
PATCH  /api/employees/{id}/status  # Activate/Deactivate
GET    /api/employees/search?q=    # Search
```

**Products:**
```
GET    /api/products               # List (paginated, filterable)
POST   /api/products               # Create
GET    /api/products/{id}          # Get one
PUT    /api/products/{id}          # Update
PATCH  /api/products/{id}/status   # Change status
GET    /api/products/search?q=     # Search
POST   /api/products/{id}/vintages # Add vintage
GET    /api/products/{id}/vintages # List vintages
```

**Dashboard:**
```
GET    /api/dashboard/stats        # Summary statistics
GET    /api/dashboard/activity     # Recent activity
GET    /api/dashboard/low-stock    # Low stock alerts
GET    /api/dashboard/search?q=    # Global search
```

**Response Format:**
```json
{
  "success": true,
  "data": { ... },
  "meta": {
    "page": 1,
    "size": 10,
    "total": 100
  }
}
```

**Error Format:**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input",
    "details": [
      { "field": "email", "message": "Email is required" }
    ]
  }
}
```

---

## 5. Database Architecture

### 5.1 Schema Design

See `database-schema.md` for complete DDL. Key design decisions:

**UUID Primary Keys:**
- All entities use UUID v4 for distributed system compatibility
- Prevents ID enumeration attacks
- Generated by `pgcrypto` extension

**Audit Fields:**
- `created_at`, `updated_at` on all tables
- `created_by`, `updated_by` for traceability
- Separate `activity_logs` table for detailed audit trail

**Soft Deletes:**
- `status` field instead of hard deletes
- Preserves referential integrity
- Maintains data history

### 5.2 Indexing Strategy

| Table | Index | Purpose |
|-------|-------|---------|
| users | email (unique) | Login lookup |
| users | username (unique) | Login lookup |
| employees | employee_id (unique) | Business key |
| employees | (last_name, first_name) | Sorting |
| employees | email | Search |
| employees | department_id | Filtering |
| products | sku (unique) | Business key |
| products | name | Search |
| products | category_id | Filtering |
| products | (quantity, min_stock_level) | Low stock query |

### 5.3 Connection Pooling

**HikariCP Configuration:**
```yaml
spring:
  datasource:
    hikari:
      minimum-idle: 5
      maximum-pool-size: 20
      idle-timeout: 300000
      max-lifetime: 1200000
      connection-timeout: 20000
```

---

## 6. Deployment Architecture

### 6.1 Docker Configuration

**docker-compose.yml:**
```yaml
version: '3.8'

services:
  postgres:
    image: postgres:14-alpine
    environment:
      POSTGRES_DB: simpleerp
      POSTGRES_USER: erpuser
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U erpuser"]
      interval: 5s
      timeout: 5s
      retries: 5

  backend:
    build: ./backend
    environment:
      SPRING_DATASOURCE_URL: jdbc:postgresql://postgres:5432/simpleerp
      SPRING_DATASOURCE_USERNAME: erpuser
      SPRING_DATASOURCE_PASSWORD: ${DB_PASSWORD}
    ports:
      - "8080:8080"
    depends_on:
      postgres:
        condition: service_healthy

  frontend:
    build: ./frontend
    ports:
      - "80:80"
    depends_on:
      - backend

volumes:
  postgres_data:
```

### 6.2 Environment Configuration

| Environment | Database | Authentication | CORS |
|-------------|----------|----------------|------|
| Development | Local PostgreSQL | Basic auth over local HTTPS/dev proxy where available | localhost:5173 |
| Staging | RDS / Cloud SQL | Basic auth over HTTPS | staging domain |
| Production | RDS / Cloud SQL | Basic auth over HTTPS | production domain |

---

## 7. Scalability & Performance

### 7.1 Caching Strategy

**Client-Side (React Query):**
- Default stale time: 5 minutes
- Cache time: 10 minutes
- Background refetch on window focus
- Optimistic updates for mutations

**Server-Side (Future):**
- Redis for session storage (if stateful sessions needed)
- Query result caching for dashboard stats
- CDN for static assets

### 7.2 Database Optimization

- Connection pooling (HikariCP)
- Proper indexing (see 5.2)
- Pagination on all list endpoints
- Lazy loading for relationships
- Read replicas for reporting (future)

### 7.3 Frontend Optimization

- Code splitting by route
- Lazy loading for heavy components
- Image optimization
- Tree shaking
- Gzip/Brotli compression

---

## 8. Security Considerations

### 8.1 Authentication & Authorization
- HTTP Basic authentication over HTTPS
- Client credential state cleared on logout and 401 responses
- Role-based access control
- Password hashing (BCrypt, strength 12)

### 8.2 Data Protection
- HTTPS/TLS 1.2+ required
- Input validation on all endpoints
- SQL injection prevention (parameterized queries)
- XSS protection (React escaping, CSP headers)
- CSRF protection evaluated for any browser stateful flows; Basic auth API calls must use HTTPS

### 8.3 Infrastructure Security
- Non-root Docker containers
- Secrets via environment variables
- Database not exposed publicly
- Network isolation between services

---

## 9. Monitoring & Observability

### 9.1 Logging
- Structured logging (JSON format)
- Log levels: ERROR, WARN, INFO, DEBUG
- Correlation IDs for request tracing
- Separate access logs

### 9.2 Health Checks
- `/actuator/health` - Application health
- Database connectivity check
- Disk space check

### 9.3 Metrics (Future)
- Spring Boot Actuator metrics
- Custom business metrics
- Performance monitoring (APM)

---

## 10. Development Workflow

### 10.1 Git Branching Strategy

```
main (production)
  └── develop (integration)
       └── feature/employee-crud
       └── feature/product-search
       └── bugfix/login-error
```

### 10.2 CI/CD Pipeline

1. **Build:** Compile, run unit tests
2. **Test:** Integration tests, code coverage
3. **Security:** Dependency vulnerability scan
4. **Package:** Build Docker images
5. **Deploy:** Deploy to environment

---

## 11. Decision Log

| Date | Decision | Context | Rationale |
|------|----------|---------|-----------|
| 2026-05-19 | React over Vue/Angular | Frontend framework | Larger ecosystem, more hiring pool |
| 2026-05-19 | Spring Boot over Node.js | Backend framework | Team expertise, enterprise features |
| 2026-05-19 | PostgreSQL over MySQL | Database | Better JSON support, extensibility |
| 2026-06-03 | Basic authentication over JWT | Authentication | Stakeholder-requested MVP authentication strategy |
| 2026-05-19 | Material-UI over Ant Design | UI library | Better TypeScript support |
| 2026-05-19 | React Query over Redux | Server state | Purpose-built for server state |
| 2026-05-19 | Zustand over Redux | Client state | Simpler, less boilerplate |
| 2026-05-19 | Docker Compose over K8s | Deployment | Simpler for MVP, can migrate later |

---

## 12. Risk Assessment

| Risk | Impact | Likelihood | Mitigation |
|------|--------|------------|------------|
| Basic auth credential exposure | High | Medium | Require HTTPS, avoid token-like persistence, clear client credential state on logout |
| Database performance | Medium | Medium | Proper indexing, query optimization |
| Frontend bundle size | Medium | Medium | Code splitting, lazy loading |
| Security vulnerabilities | High | Low | Dependency scanning, code review |
| Scope creep | Medium | High | Strict MVP definition, change control |

---

## 13. Future Architecture Evolution

### Phase 2 (Months 4-6)
- Add Redis for caching
- Implement read replicas
- Add message queue for async processing
- Microservices extraction (inventory, orders)

### Phase 3 (Months 7-9)
- Kubernetes deployment
- Service mesh (Istio/Linkerd)
- Event sourcing for audit trail
- Multi-tenant architecture

---

*Document Version: 1.0*  
*Status: Final*  
*Last Updated: 2026-06-03*
