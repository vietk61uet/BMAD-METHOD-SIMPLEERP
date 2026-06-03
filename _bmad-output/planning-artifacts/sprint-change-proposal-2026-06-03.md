# Sprint Change Proposal: Replace JWT Authentication with Basic Authentication

## Metadata

- Project: BMAD-Method-Demo / Simple ERP
- Created: 2026-06-03 17:07 +07:00
- Last Updated: 2026-06-03 17:07 +07:00
- Updated By: BMAD Correct Course
- Status: Approved

## Change Log

| Date | Change | Author |
|------|--------|--------|
| 2026-06-03 | Created sprint change proposal to replace JWT authentication with Basic authentication | BMAD Correct Course |
| 2026-06-03 | Approved proposal for implementation and routing to conversion story | vietpq |

## 1. Issue Summary

The requested course correction is to change the web application's authentication mechanism from JWT-based authentication to HTTP Basic authentication.

This is a stakeholder-driven authentication strategy change identified during implementation. The current project artifacts and codebase assume JWT throughout the authentication flow:

- PRD requires JWT-based secure login and JWT-protected APIs.
- Architecture selects JWT as the authentication decision and documents bearer-token request interception.
- Epics and stories include JWT token management and JWT authentication implementation.
- Completed implementation stories 1.1, 1.2, 1.3, 1.4, and 7.3 reference JWT behavior.
- Code and tests already include JWT provider/filter classes, jjwt dependencies, bearer-token axios interceptors, JWT config, and tests that generate `Bearer` tokens.

Problem statement: the current MVP auth design and completed implementation conflict with the new requirement to use Basic authentication. The sprint plan needs to replace token issuance/storage/validation with Basic auth credentials handling while preserving login UX, RBAC, password hashing, protected routes, and endpoint authorization.

## 2. Checklist Findings

| Item | Status | Finding |
|------|--------|---------|
| 1.1 Triggering story | [x] Done | Change is not tied to a failed story. It affects completed auth stories 1.1, 1.2, 1.3, 1.4, 7.3 and future protected API stories. |
| 1.2 Core problem | [x] Done | New stakeholder requirement: replace JWT with Basic authentication. |
| 1.3 Evidence | [x] Done | JWT references found in PRD, architecture, roadmap, epics, implementation stories, backend code, frontend code, and tests. |
| 2.1 Current epic impact | [x] Done | Epic 1 remains valid but its auth mechanism must be rewritten. |
| 2.2 Epic-level changes | [x] Done | Rename/redefine JWT Token Management and JWT Authentication Implementation stories. |
| 2.3 Future epic review | [x] Done | Future CRUD/API stories remain valid but their test setup and auth header expectations must switch from Bearer token to Basic credentials. |
| 2.4 New/obsolete epics | [x] Done | No new epic required. JWT-specific stories become obsolete or must be converted. |
| 2.5 Priority/order | [x] Done | Add an auth conversion story before continuing employee/product protected endpoints. |
| 3.1 PRD conflicts | [x] Done | FR-AUTH-01, FR-AUTH-04, FR-AUTH-05, NFR-SEC-01, tech stack notes require updates. |
| 3.2 Architecture conflicts | [x] Done | Auth decision, diagrams, frontend axios pattern, backend security structure, API auth endpoints, JWT config, risks require updates. |
| 3.3 UI/UX conflicts | [x] Done | Login page can remain, but frontend stores user/session state differently and should not persist JWT tokens. |
| 3.4 Other artifacts | [x] Done | Development roadmap, README files, sprint story files, code, tests, docker env, development docs require updates. |
| 4.1 Direct adjustment | [x] Viable | Add/execute a conversion story and update docs. Effort medium, risk medium. |
| 4.2 Potential rollback | [ ] Not viable | Reverting completed stories wholesale is not necessary; targeted replacement is cleaner. |
| 4.3 MVP review | [ ] Not viable | MVP scope does not need reduction; auth mechanism changes but core capabilities remain. |
| 4.4 Recommended path | [x] Done | Direct adjustment with backlog/story updates and implementation conversion. |
| 5.1-5.5 Proposal components | [x] Done | Captured in this proposal. |
| 6.1-6.5 Final review | [!] Action-needed | Requires user approval before modifying PRD, architecture, sprint status, stories, or code. |

## 3. Impact Analysis

### Epic Impact

Epic 1: Authentication & Authorization

- Remains critical.
- Story 1.1 should keep username/password login UX but stop returning JWT.
- Story 1.2 should be converted from "JWT Token Management" to "Basic Authentication Request Handling" or marked superseded by a new conversion story.
- Story 1.3 logout should become client-side clearing of locally held authenticated user/credential state; server-side token invalidation no longer applies.
- Story 1.4 RBAC remains valid but role claims can no longer come from JWT; roles must be resolved through Spring Security principal/user details.

Epic 7: API & Backend Foundation

- Story 7.3 must be renamed/redefined from "JWT Authentication Implementation" to "Basic Authentication Implementation".
- Future API stories 7.4, 7.5, and 7.6 remain valid but tests should authenticate via Basic auth or Spring Security test utilities instead of generated JWT bearer tokens.

Employee/Product/Dashboard/Search/UI/I18N epics

- Functional scope remains unchanged.
- Protected API access and frontend request auth assumptions must be updated.
- Localization story 8.3 still includes login/logout/auth messages, but token-expiration copy should be replaced with authentication failure/session-ended copy.

### Story Impact

Completed stories affected:

- `1-1-user-login.md`
- `1-2-jwt-token-management.md`
- `1-3-user-logout.md`
- `1-4-role-based-access-control.md`
- `7-3-jwt-authentication-implementation.md`
- Employee stories already implemented/tested with Bearer token setup: `2-2-view-employee-list.md`, `2-3-view-employee-details.md`

Ready/in-progress future story affected:

- `2-5-deactivate-activate-employee.md` currently expects tests using generated Bearer tokens.

Recommended new story:

- `7-8-basic-authentication-conversion.md` or `1-5-basic-authentication-conversion.md`
- Status: `ready-for-dev` after approval
- Purpose: remove JWT implementation assumptions and migrate backend/frontend/tests/docs to Basic authentication.

### Artifact Conflicts

PRD:

- JWT-specific requirements and NFRs conflict with Basic auth.
- Session timeout and token invalidation language need adjustment.
- Tech stack should say Spring Security with Basic authentication.

Architecture:

- Authentication decision table, diagrams, frontend axios interceptor example, backend security package structure, JWT config, auth endpoint list, deployment env vars, risk table, and decision log need updates.

Roadmap:

- Sprint 1 deliverables and risks mention JWT.
- Story names and Definition of Done examples should be revised.

Implementation docs/code:

- Backend: remove `JwtConfig`, `JwtTokenProvider`, `JwtAuthenticationFilter`, jjwt dependencies, JWT properties, JWT tests.
- Backend: configure Spring Security HTTP Basic, password encoder, `UserDetailsService`, RBAC, and stateless/no session or minimal session behavior according to final choice.
- Frontend: replace token persistence and Bearer header injection with Basic auth credential handling or browser Basic flow.
- Tests: replace Bearer-token helper patterns with Basic credentials or `@WithMockUser`/Spring Security request post-processors.

## 4. Recommended Approach

Recommended path: Direct Adjustment.

Rationale:

- The product goal is unchanged: secure authenticated access with RBAC.
- The affected work is concentrated in auth, frontend auth state, protected-request tests, and documentation.
- Rolling back entire completed stories would discard useful user/entity/RBAC/login work unnecessarily.
- MVP does not need scope reduction.

Scope classification: Moderate.

Effort estimate: 2-4 development days, depending on how strictly Basic auth is implemented in the SPA.

Risk level: Medium.

Primary risk: Basic authentication in browser-based SPAs often requires storing or re-sending credentials. This is acceptable only if HTTPS is mandatory and credential handling is carefully designed. Basic auth has no built-in logout or expiration semantics like JWT; frontend "logout" can clear local state, but browser credential caches may persist depending on implementation.

Required decision before implementation: choose one Basic auth UX pattern:

- Recommended for this project: login form stores encoded credentials only in frontend runtime or controlled storage, axios sends `Authorization: Basic <base64(username:password)>`, logout clears stored credentials and user state.
- Alternative: rely on browser-native Basic auth prompt. Simpler backend, weaker UX, less control over logout and localization.

## 5. Detailed Change Proposals

### PRD Changes

File: `_bmad-output/planning-artifacts/prd-simple-erp/prd.md`

Section: 4.1 Authentication & Authorization

OLD:

```text
FR-AUTH-01 | Users must authenticate using JWT-based secure login | High | Token-based, stateless authentication
FR-AUTH-04 | Sessions must expire after configurable timeout | Medium | Default: 24 hours
FR-AUTH-05 | Users must be able to logout and invalidate their token | Medium | Client-side token deletion + server blacklist optional
```

NEW:

```text
FR-AUTH-01 | Users must authenticate using HTTP Basic authentication over HTTPS | High | Username/password credentials sent in Authorization header for protected API requests
FR-AUTH-04 | Authenticated client state must be cleared on logout or authentication failure | Medium | No JWT/session token is issued for MVP Basic auth
FR-AUTH-05 | Users must be able to logout from the frontend application shell | Medium | Client clears stored user/credential state and redirects to login
```

Section: 5.2 Security

OLD:

```text
NFR-SEC-01 | All API endpoints protected by JWT authentication | Except login/register
```

NEW:

```text
NFR-SEC-01 | All API endpoints protected by HTTP Basic authentication over HTTPS | Public endpoints limited to login/health where applicable
```

Section: Technical stack

OLD:

```text
Security: Spring Security with JWT
```

NEW:

```text
Security: Spring Security with HTTP Basic authentication
```

### Architecture Changes

File: `_bmad-output/planning-artifacts/architecture.md`

Section: Key Architectural Decisions

OLD:

```text
Authentication | JWT (stateless) | Scalable, works well with SPA architecture
```

NEW:

```text
Authentication | HTTP Basic authentication over HTTPS | Simpler MVP security model requested for the web application; avoids token issuance and refresh handling
```

Section: API Integration Pattern

OLD:

```typescript
// Request interceptor - add JWT token
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

NEW:

```typescript
// Request interceptor - add Basic auth credentials
api.interceptors.request.use((config) => {
  const credentials = useAuthStore.getState().basicCredentials;
  if (credentials) {
    config.headers.Authorization = `Basic ${credentials}`;
  }
  return config;
});
```

Section: Security Architecture

OLD:

```text
JWT Configuration:
jwt:
  secret: ${JWT_SECRET:your-256-bit-secret-key-here-minimum-32-characters}
  expiration: 86400000
  issuer: simple-erp
```

NEW:

```text
Basic Authentication Configuration:
- Spring Security HTTP Basic enabled for protected API routes.
- Passwords remain stored with BCrypt hashing.
- HTTPS is required in all deployed environments.
- No JWT secret, token expiration, refresh token, or token blacklist is used for MVP.
```

Section: Authentication API

OLD:

```text
POST /api/auth/login    # Authenticate, receive JWT
POST /api/auth/logout   # Invalidate token (client-side)
POST /api/auth/refresh  # Refresh token (optional)
GET  /api/auth/me       # Get current user
```

NEW:

```text
POST /api/auth/login    # Validate credentials and return current user profile/roles; no token issued
POST /api/auth/logout   # Optional no-op endpoint; frontend clears local credential state
GET  /api/auth/me       # Get current user using Basic auth credentials
```

### Epic and Story Changes

File: `_bmad-output/planning-artifacts/prd-simple-erp/epics-and-stories.md`

Story 1.1: User Login

OLD:

```text
On success, system returns JWT token
Token is stored securely in frontend
JWT token with 24-hour expiration
```

NEW:

```text
On success, system returns current user details and roles; no JWT is issued
Frontend stores authenticated user state and Basic auth credential material according to the approved client-storage approach
Protected API requests include HTTP Basic Authorization header over HTTPS
```

Story 1.2

OLD:

```text
Story 1.2: JWT Token Management
I want to have my session maintained via JWT
```

NEW:

```text
Story 1.2: Basic Authentication Request Handling
I want my authenticated API requests to use Basic authentication
```

Story 7.3

OLD:

```text
Story 7.3: JWT Authentication Implementation
I want to secure API endpoints with JWT
```

NEW:

```text
Story 7.3: Basic Authentication Implementation
I want to secure API endpoints with HTTP Basic authentication
```

Recommended new conversion story:

```text
Story 7.8: Convert JWT Authentication to Basic Authentication

As a developer,
I want to replace JWT authentication with Basic authentication,
So that the implementation matches the updated authentication requirement.

Acceptance Criteria:
- jjwt dependencies, JWT config, token provider, and JWT filter are removed or decommissioned.
- Spring Security uses HTTP Basic authentication for protected API routes.
- Password hashing remains BCrypt.
- RBAC still works for ADMIN, MANAGER, and VIEWER roles.
- Login validates credentials and returns user details/roles without issuing a token.
- Frontend request interceptor sends Basic Authorization header for protected requests.
- Logout clears authenticated user and credential state and redirects to login.
- Backend and frontend tests no longer generate or expect Bearer JWT tokens.
- Docs and environment config no longer require JWT_SECRET or JWT_EXPIRATION.
```

### Sprint Status Changes

File: `_bmad-output/implementation-artifacts/sprint-status.yaml`

Recommended update after approval:

```yaml
development_status:
  7-8-basic-authentication-conversion: ready-for-dev
```

Recommended sequencing:

1. Pause `2-5-deactivate-activate-employee`.
2. Create and implement `7-8-basic-authentication-conversion`.
3. Update affected completed story docs to mark JWT assumptions superseded.
4. Resume `2-5` with Basic auth test patterns.

### Code and Test Handoff

Implementation target: `_bmad-output/implementation-artifacts/simple-erp`

Backend changes:

- Remove `io.jsonwebtoken` dependencies from `backend/pom.xml`.
- Remove JWT properties from `application.yml`, `application-test.yml`, Docker Compose, and docs.
- Remove or stop wiring `JwtConfig`, `JwtTokenProvider`, and `JwtAuthenticationFilter`.
- Configure `SecurityFilterChain` with `httpBasic()`, protected endpoints, and RBAC.
- Keep `UserDetailsServiceImpl`, `CustomUserDetails`, password encoding, user repository, and role mapping.
- Update `AuthController.login()` to authenticate and return user details/roles without a token.

Frontend changes:

- Change auth store shape from `token` to `basicCredentials` or equivalent.
- Update login page to encode/store credentials according to approved pattern.
- Update axios interceptor from `Bearer ${token}` to `Basic ${basicCredentials}`.
- Keep 401 handling: clear auth state and redirect to `/login`.
- Update logout flow and tests to clear user/credential state.

Test changes:

- Replace `createAdminToken()` helpers with Basic auth request headers or Spring Security test helpers.
- Remove `JwtTokenProviderTest` and `JwtAuthenticationFilterTest`; replace with Basic auth and RBAC tests.
- Update frontend tests that assert Bearer token injection or JWT persistence.

## 6. Implementation Handoff

Scope: Moderate.

Route to:

- `bmad-create-story` to create the conversion story.
- `bmad-dev-story` to implement the conversion story.
- `bmad-code-review` after implementation because this is security-sensitive.

Success criteria:

- No runtime or test dependency on JWT remains.
- Protected endpoints reject unauthenticated requests with 401.
- Protected endpoints accept valid Basic auth credentials.
- RBAC behavior remains unchanged.
- Login returns user data/roles without token.
- Frontend can log in, call protected APIs, handle 401, and log out.
- Documentation and story artifacts no longer instruct future dev work to use Bearer/JWT patterns.

## 7. Changed Files

Modified by this proposal run:

- `_bmad-output/planning-artifacts/sprint-change-proposal-2026-06-03.md`

Proposed for update after approval:

- `_bmad-output/planning-artifacts/prd-simple-erp/prd.md`
- `_bmad-output/planning-artifacts/architecture.md`
- `_bmad-output/planning-artifacts/prd-simple-erp/epics-and-stories.md`
- `_bmad-output/planning-artifacts/prd-simple-erp/development-roadmap.md`
- `_bmad-output/planning-artifacts/prd-simple-erp/README.md`
- `_bmad-output/implementation-artifacts/sprint-status.yaml`
- `_bmad-output/implementation-artifacts/1-1-user-login.md`
- `_bmad-output/implementation-artifacts/1-2-jwt-token-management.md`
- `_bmad-output/implementation-artifacts/1-3-user-logout.md`
- `_bmad-output/implementation-artifacts/1-4-role-based-access-control.md`
- `_bmad-output/implementation-artifacts/7-3-jwt-authentication-implementation.md`
- `_bmad-output/implementation-artifacts/2-2-view-employee-list.md`
- `_bmad-output/implementation-artifacts/2-3-view-employee-details.md`
- `_bmad-output/implementation-artifacts/2-5-deactivate-activate-employee.md`
- `_bmad-output/implementation-artifacts/simple-erp/**` auth-related backend/frontend/docs/tests

## 8. Change Summary per File

PRD:

- Replace JWT authentication requirements with Basic authentication requirements.
- Adjust logout/session language so it does not promise token invalidation.
- Keep RBAC, password hashing, HTTPS, and rate limiting.

Architecture:

- Replace JWT architectural decision and diagrams with Basic auth.
- Replace bearer-token frontend interceptor with Basic auth header handling.
- Remove JWT config/env/risk sections and update API auth contract.

Epics and stories:

- Rename JWT-specific stories.
- Add a dedicated Basic auth conversion story.
- Update future API stories to avoid Bearer-token test patterns.

Code:

- Remove JWT infrastructure.
- Enable Spring Security Basic auth.
- Update frontend auth state and axios headers.
- Update test helpers and security tests.

## 9. Impact Scope

Affected modules:

- Authentication
- Authorization/RBAC
- Frontend API client
- Employee/Product/Dashboard API tests
- Deployment configuration
- Developer documentation

Affected features:

- Login
- Logout
- Protected route handling
- Protected API request handling
- Role-gated actions

API impact:

- `POST /api/auth/login` no longer returns a token.
- `Authorization: Bearer <jwt>` is replaced by `Authorization: Basic <base64(username:password)>`.
- `POST /api/auth/refresh` should be removed from MVP scope.
- `GET /api/auth/me` should use Basic credentials.

## 10. Review Guidance

Reviewers should focus on:

- Whether Basic auth credential storage is acceptable for this SPA.
- Whether HTTPS-only deployment is enforced clearly enough.
- Whether logout semantics are accurately represented.
- Whether RBAC still uses server-side roles and cannot be spoofed from frontend state.
- Whether all JWT references are removed from active implementation guidance.
- Whether future story test patterns use Basic auth consistently.

Potential risks:

- Browser/client credential persistence can weaken logout semantics.
- Basic auth over non-HTTPS is unsafe and must not be allowed in deployed environments.
- Removing JWT tests without adding equivalent Basic auth/RBAC tests would reduce security coverage.

## 11. Approval Request

Recommended decision: approve this proposal, then create and implement the Basic authentication conversion story before continuing story `2-5-deactivate-activate-employee`.

Approval: Approved by vietpq on 2026-06-03.
