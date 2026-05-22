# Architecture Overview

This document provides a high-level overview of the Simple ERP system architecture.

For detailed architecture decisions, see the [Architecture Decision Document](../planning-artifacts/architecture.md).

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Client Layer                            │
│                    (Desktop & Tablet Browsers)                   │
└──────────────────────────┬──────────────────────────────────────┘
                           │ HTTPS/TLS 1.2+
┌──────────────────────────▼──────────────────────────────────────┐
│                   Presentation Layer                           │
│              ┌─────────────────────────┐                       │
│              │   Nginx (Reverse Proxy) │                       │
│              │   - Static file serving   │                       │
│              │   - SSL termination       │                       │
│              └─────────────────────────┘                       │
└──────────────────────────┬──────────────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────────────┐
│                    Application Layer                           │
│  ┌─────────────────────┐  ┌─────────────────────────────────┐  │
│  │   React SPA         │  │   Spring Boot REST API          │  │
│  │   - React Query     │  │   - JWT Security                │  │
│  │   - Zustand         │  │   - JPA/Hibernate               │  │
│  │   - Material-UI     │  │   - Validation                  │  │
│  └─────────────────────┘  └─────────────────────────────────┘  │
└──────────────────────────┬──────────────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────────────┐
│                      Data Layer                                │
│              ┌─────────────────────────┐                       │
│              │   PostgreSQL 14+          │                       │
│              │   - ACID transactions     │                       │
│              │   - JSON support          │                       │
│              └─────────────────────────┘                       │
└─────────────────────────────────────────────────────────────────┘
```

## Technology Stack

### Frontend
- **Framework**: React 18 + TypeScript
- **Build Tool**: Vite
- **UI Library**: Material-UI v5
- **State Management**: React Query + Zustand
- **Routing**: React Router v6
- **Forms**: React Hook Form + Zod

### Backend
- **Framework**: Spring Boot 3.x
- **Language**: Java 17
- **Security**: Spring Security + JWT
- **Data Access**: Spring Data JPA
- **Database**: PostgreSQL 14+
- **Migration**: Flyway

### Infrastructure
- **Containerization**: Docker
- **Orchestration**: Docker Compose
- **Reverse Proxy**: Nginx
- **Version Control**: Git

## Data Flow

### Authentication Flow

```
User Login Request
       │
       ▼
┌──────────────┐
│   React      │
│   Login Form │
└──────┬───────┘
       │ POST /api/auth/login
       ▼
┌──────────────┐
│   Spring     │
│   Security   │
└──────┬───────┘
       │ Validate credentials
       ▼
┌──────────────┐
│   JWT Token  │
│   Generated  │
└──────┬───────┘
       │ Return token
       ▼
┌──────────────┐
│   React      │
│   Store Token│
└──────────────┘
```

### API Request Flow

```
React Component
       │
       ▼
┌──────────────┐
│  React Query │
│   Hook       │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│   Axios      │
│  Interceptor │
│  (Add JWT)   │
└──────┬───────┘
       │ HTTP Request
       ▼
┌──────────────┐
│   Spring     │
│   Security   │
│  (Validate   │
│   JWT)       │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│  Controller  │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│   Service    │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│  Repository  │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│  PostgreSQL  │
└──────────────┘
```

## Security Architecture

### Authentication
- JWT (JSON Web Tokens) for stateless authentication
- Tokens expire after 24 hours
- Secure HTTP-only cookies (optional)
- BCrypt for password hashing

### Authorization
- Role-Based Access Control (RBAC)
- Three roles: ADMIN, MANAGER, VIEWER
- Method-level security with @PreAuthorize

### Data Protection
- HTTPS/TLS 1.2+ required
- Input validation on all endpoints
- SQL injection prevention (parameterized queries)
- XSS protection through React escaping

## Scalability Considerations

### Current (MVP)
- Single instance deployment
- Docker Compose for local development
- Connection pooling (HikariCP)

### Future
- Horizontal scaling with load balancer
- Read replicas for database
- Redis for caching
- Kubernetes orchestration

## Deployment Architecture

### Development
```
Developer Machine
├── Docker Desktop
│   ├── PostgreSQL Container
│   ├── Backend Container (optional)
│   └── Frontend Container (optional)
├── Local Node.js (for frontend dev)
└── Local Java/Maven (for backend dev)
```

### Production
```
Production Server
├── Nginx (Reverse Proxy)
├── Docker Compose
│   ├── Frontend Container
│   ├── Backend Container
│   └── PostgreSQL Container
└── SSL Certificates
```

## Monitoring & Observability

### Application Metrics
- Spring Boot Actuator endpoints
- Health checks
- Request/response logging

### Future Enhancements
- Prometheus metrics
- Grafana dashboards
- Distributed tracing
- Error tracking (Sentry)

## API Design Principles

### RESTful Endpoints
- Resource-based URLs
- HTTP methods for actions
- Consistent response format
- Proper HTTP status codes

### Response Format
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

### Error Format
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input",
    "details": [...]
  }
}
```

## Database Design

### Key Entities
- Users (authentication)
- Roles (authorization)
- Employees (HR data)
- Products (inventory)
- Categories (organization)
- Activity Logs (audit trail)

### Design Principles
- UUID primary keys
- Audit fields (created_at, updated_at, created_by, updated_by)
- Soft deletes via status fields
- Proper indexing for query performance
- Foreign key constraints

## Frontend Architecture

### Component Hierarchy
```
App
├── Router
│   ├── Login (Public)
│   └── MainLayout (Protected)
│       ├── Sidebar
│       ├── Header
│       └── Content
│           ├── Dashboard
│           ├── Employees
│           │   ├── List
│           │   ├── Detail
│           │   └── Form
│           └── Products
│               ├── List
│               ├── Detail
│               └── Form
```

### State Management
- **Server State**: React Query (caching, background updates)
- **Client State**: Zustand (auth, UI state)
- **Form State**: React Hook Form (local, uncontrolled)

## Development Guidelines

### Code Organization
- Feature-based folder structure
- Shared components in common/
- Clear separation of concerns
- Reusable hooks for data fetching

### Testing Strategy
- Unit tests for services/utilities
- Integration tests for API endpoints
- Component tests for UI
- E2E tests for critical paths

## Future Architecture Evolution

### Phase 2 (Months 4-6)
- Redis caching layer
- Read database replicas
- Message queue for async processing
- Microservices extraction

### Phase 3 (Months 7-9)
- Kubernetes deployment
- Service mesh (Istio)
- Event sourcing
- Multi-tenancy support

---

For detailed implementation, see the [Development Guide](./DEVELOPMENT.md).
