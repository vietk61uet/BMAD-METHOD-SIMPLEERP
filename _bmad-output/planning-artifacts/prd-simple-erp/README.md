# Simple ERP - Project Documentation

## Metadata

- Last Updated: 2026-06-03 17:07 +07:00
- Updated By: BMAD Correct Course

## Change Log

| Date | Change | Author |
|------|--------|--------|
| 2026-06-03 | Updated authentication decision from JWT to HTTP Basic authentication | BMAD Correct Course |

## Overview

This folder contains all planning and specification documents for the Simple ERP project.

## Documents

| Document | Description |
|----------|-------------|
| [prd.md](./prd.md) | Product Requirements Document - comprehensive requirements, features, and specifications |
| [database-schema.md](./database-schema.md) | PostgreSQL database schema with tables, relationships, and DDL |
| [epics-and-stories.md](./epics-and-stories.md) | 42 user stories organized into 8 epics with acceptance criteria |
| [development-roadmap.md](./development-roadmap.md) | 14-week development plan with 4 sprints |
| [../architecture.md](../architecture.md) | Complete technical architecture - frontend, backend, database, deployment |

## Quick Stats

- **Total Stories:** 43
- **Total Story Points:** 157
- **Timeline:** 12-14 weeks (2-4 week sprints)
- **Team Size:** 2-3 developers

## Project Structure

```
simple-erp/
├── prd.md                    # Product Requirements
├── database-schema.md        # Database design
├── epics-and-stories.md      # User stories
├── development-roadmap.md    # Sprint plan
└── README.md                 # This file
```

## Next Steps

1. Review PRD for completeness and accuracy
2. Validate database schema against requirements
3. Prioritize stories for Sprint 1
4. Set up development environment
5. Begin Sprint 0: Foundation setup

## Key Decisions

- **Frontend:** React 18+ with TypeScript
- **Backend:** Spring Boot 3.x with Java 17+
- **Database:** PostgreSQL 14+
- **Authentication:** HTTP Basic authentication over HTTPS
- **UI Library:** Material-UI or Ant Design
- **Internationalization:** i18next / react-i18next or equivalent React i18n library

---

*Generated: 2026-05-19*
