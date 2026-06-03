# Simple ERP - Development Roadmap

## Metadata

- Last Updated: 2026-06-03 17:07 +07:00
- Updated By: BMAD Correct Course

## Change Log

| Date | Change | Author |
|------|--------|--------|
| 2026-06-03 | Replaced JWT roadmap items with Basic authentication conversion work | BMAD Correct Course |

## Overview

This roadmap outlines the development phases for the Simple ERP system over a 12-14 week timeline, organized into 4 sprints of 2-4 weeks each.

**Total Estimated Effort:** 157 story points  
**Timeline:** 12-14 weeks (2-3 week sprints)  
**Team Size:** 2-3 developers (1 full-stack lead, 1-2 supporting)

---

## Sprint Planning

### Sprint 0: Foundation (Week 1)
**Goal:** Set up development environment and project infrastructure

**Stories:**
- Project setup and repository initialization
- Development environment configuration
- CI/CD pipeline setup
- Database setup
- Basic project structure

**Deliverables:**
- [ ] Git repository with branching strategy
- [ ] Docker Compose for local development
- [ ] PostgreSQL database running locally
- [ ] Spring Boot project skeleton
- [ ] React project skeleton
- [ ] Basic CI pipeline (GitHub Actions/GitLab CI)

**Definition of Done:**
- Developer can run `docker-compose up` and have full stack running
- CI pipeline runs tests on every PR
- Database migrations execute successfully

---

### Sprint 1: Core Infrastructure (Weeks 2-4)
**Goal:** Build authentication system and API foundation

**Epics:** EPIC-007 (Backend Foundation), EPIC-001 (Authentication)

**Stories:**
| ID | Story | Points | Owner |
|----|-------|--------|-------|
| 7.1 | Database Setup | 3 | Backend |
| 7.2 | Spring Boot Project Setup | 2 | Backend |
| 7.3 | Basic Authentication Implementation | 5 | Backend |
| 7.8 | Convert JWT Authentication to Basic Authentication | 5 | Backend/Frontend |
| 7.7 | Error Handling & Logging | 3 | Backend |
| 1.1 | User Login (Backend) | 2 | Backend |
| 1.2 | Basic Authentication Request Handling (Backend) | 1 | Backend |
| 1.3 | User Logout (Backend) | 1 | Backend |
| 1.4 | Role-Based Access Control (Backend) | 3 | Backend |
| 6.1 | Responsive Layout (Frontend Setup) | 3 | Frontend |
| 6.2 | Navigation Sidebar | 3 | Frontend |
| 8.1 | Internationalization Foundation | 5 | Frontend |

**Sprint Total:** 31 points

**Deliverables:**
- [ ] Working authentication API (login/logout)
- [ ] Basic authentication system operational
- [ ] Role-based access control implemented
- [ ] Basic React app with navigation
- [ ] Login page functional
- [ ] Frontend i18n framework configured with English fallback

**Definition of Done:**
- User can log in via API and receive user details without JWT issuance
- Frontend login page authenticates with backend
- Protected routes require authentication
- RBAC middleware enforces permissions

---

### Sprint 2: Employee Management (Weeks 5-7)
**Goal:** Complete employee management module

**Epics:** EPIC-002 (Employee Management)

**Stories:**
| ID | Story | Points | Owner |
|----|-------|--------|-------|
| 7.4 | REST API Endpoints - Employees | 8 | Backend |
| 2.1 | Create Employee (Frontend) | 5 | Frontend |
| 2.2 | View Employee List | 3 | Frontend |
| 2.3 | View Employee Details | 3 | Frontend |
| 2.4 | Edit Employee | 3 | Frontend |
| 2.5 | Deactivate/Activate Employee | 2 | Frontend |
| 2.6 | Search Employees | 3 | Frontend |
| 2.7 | Filter Employees | 3 | Frontend |
| 6.3 | Form Validation | 3 | Frontend |
| 6.4 | Toast Notifications | 2 | Frontend |
| 8.2 | Language Selector and Preference Persistence | 3 | Frontend |

**Sprint Total:** 38 points

**Deliverables:**
- [ ] Full employee CRUD API
- [ ] Employee list page with pagination
- [ ] Employee detail page
- [ ] Employee create/edit forms
- [ ] Employee search and filtering
- [ ] Form validation and error handling
- [ ] User can switch language from the application shell

**Definition of Done:**
- User can create, read, update, deactivate employees
- Search and filter work in real-time
- Forms validate input and show errors
- Success/error notifications appear
- Language preference persists after browser refresh

---

### Sprint 3: Product Management (Weeks 8-10)
**Goal:** Complete product management module with vintages

**Epics:** EPIC-003 (Product Management)

**Stories:**
| ID | Story | Points | Owner |
|----|-------|--------|-------|
| 7.5 | REST API Endpoints - Products | 8 | Backend |
| 3.1 | Create Product (Frontend) | 5 | Frontend |
| 3.2 | View Product List | 3 | Frontend |
| 3.3 | View Product Details | 3 | Frontend |
| 3.4 | Edit Product | 3 | Frontend |
| 3.5 | Manage Product Status | 2 | Frontend |
| 3.6 | Track Product Vintages | 5 | Frontend |
| 3.7 | Search Products | 3 | Frontend |
| 3.8 | Filter Products | 3 | Frontend |
| 6.5 | Loading States | 3 | Frontend |
| 6.6 | Confirmation Dialogs | 2 | Frontend |
| 8.3 | Localize Existing MVP Workflows | 8 | Frontend |

**Sprint Total:** 48 points

**Deliverables:**
- [ ] Full product CRUD API with vintages
- [ ] Product list page with pagination
- [ ] Product detail page with vintage tracking
- [ ] Product create/edit forms
- [ ] Product search and filtering
- [ ] Vintage management UI
- [ ] Product and employee workflows use translation keys

**Definition of Done:**
- User can manage products and vintages
- Product search and filter work
- Loading states improve perceived performance
- Confirmation dialogs prevent accidental deletes
- Product and employee workflows render translated UI text

---

### Sprint 4: Dashboard & Polish (Weeks 11-12)
**Goal:** Build dashboard, global search, and final polish

**Epics:** EPIC-004 (Dashboard), EPIC-005 (Search), EPIC-006 (UI/UX)

**Stories:**
| ID | Story | Points | Owner |
|----|-------|--------|-------|
| 7.6 | REST API Endpoints - Dashboard | 5 | Backend |
| 4.1 | Dashboard Statistics Cards | 3 | Frontend |
| 4.2 | Recent Activity Feed | 3 | Frontend |
| 4.3 | Low Stock Alerts | 2 | Frontend |
| 4.4 | Quick Search Widget | 3 | Frontend |
| 5.1 | Global Search | 5 | Frontend |
| 5.2 | Search Results Page | 3 | Frontend |
| 1.1 | User Login (Frontend Polish) | 1 | Frontend |
| 1.4 | Role-Based Access Control (Frontend) | 2 | Frontend |
| 8.4 | Locale-Aware Formatting and Localization QA | 5 | Frontend/QA |

**Sprint Total:** 32 points

**Deliverables:**
- [ ] Dashboard with statistics and activity feed
- [ ] Global search across employees and products
- [ ] Low stock alerts visible
- [ ] Role-based UI restrictions
- [ ] Final UI polish and bug fixes
- [ ] Supported MVP languages pass localization QA

**Definition of Done:**
- Dashboard shows meaningful metrics
- Global search works from any page
- UI elements respect user roles
- All critical bugs resolved
- Dates, numbers, currencies, and relative timestamps follow active locale formatting
- MVP ready for user testing

---

## Timeline Summary

```
Week:  1    2    3    4    5    6    7    8    9    10   11   12   13   14
       |----Sprint 0----|
            |----Sprint 1----|
                 |----Sprint 2----|
                      |--------Sprint 3--------|
                                   |----Sprint 4----|
```

| Sprint | Duration | Focus | Points | Key Deliverables |
|--------|----------|-------|--------|------------------|
| 0 | Week 1 | Setup | N/A | Dev environment, CI/CD |
| 1 | Weeks 2-4 | Foundation | 31 | Auth, API base, UI shell, i18n foundation |
| 2 | Weeks 5-7 | Employees | 38 | Employee module complete, language selector |
| 3 | Weeks 8-11 | Products | 48 | Product module + vintages, localized workflows |
| 4 | Weeks 12-14 | Dashboard | 32 | Dashboard, search, polish, localization QA |

---

## Resource Allocation

### Team Structure
- **1 Full-Stack Lead Developer** (50% backend, 50% frontend)
- **1 Backend Developer** (focused on API, database, auth)
- **1 Frontend Developer** (focused on React, UI components)

### Velocity Assumptions
- Team velocity: 30-35 points per 2-week sprint
- With 3 developers working 2-3 week sprints
- Buffer included for code reviews, testing, bug fixes

---

## Risk Mitigation

| Risk | Impact | Mitigation |
|------|--------|------------|
| Basic auth credential handling | High | Require HTTPS, avoid unnecessary credential persistence, security review |
| Frontend-backend integration | Medium | Daily sync, API contracts defined upfront |
| Scope creep | High | Strict MVP definition, defer non-critical features |
| Localization gaps | Medium | Add missing-key checks and localization QA before MVP acceptance |
| Database performance | Low | Proper indexing, query optimization in Sprint 3 |
| UI/UX inconsistencies | Medium | Component library (MUI/Ant Design), design review |

---

## Definition of Done (Global)

For each story to be considered complete:

- [ ] Code implemented and committed
- [ ] Unit tests written and passing (min 70% coverage)
- [ ] Code reviewed and approved
- [ ] Integrated with main branch
- [ ] Functional testing completed
- [ ] Localization checks completed for supported MVP languages
- [ ] Documentation updated (if applicable)
- [ ] No critical or high bugs open

---

## Post-MVP Roadmap

### Phase 2 (Months 4-6)
- Inventory management module
- Order management module
- Basic reporting with charts
- Email notifications
- Bulk import/export via CSV

### Phase 3 (Months 7-9)
- Advanced analytics dashboard
- Integration APIs for external systems
- Mobile app (React Native)
- Advanced workflow automation

---

## Key Milestones

| Milestone | Target Date | Criteria |
|-----------|-------------|----------|
| **MVP v0.1** | Week 4 | Auth working, basic CRUD for employees |
| **MVP v0.5** | Week 7 | Employee module complete, product API ready |
| **MVP v0.9** | Week 10 | Product module complete, dashboard functional |
| **MVP v1.0** | Week 14 | All features complete, localized, tested, documented |

---

## Success Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| On-time delivery | 100% | Milestones met |
| Code coverage | >70% | Test reports |
| Bug density | <5 critical | Bug tracker |
| Performance | <3s page load | Lighthouse |
| User satisfaction | >4/5 | User testing |

---

*Document Version: 1.0*
*Last Updated: 2026-05-19*
