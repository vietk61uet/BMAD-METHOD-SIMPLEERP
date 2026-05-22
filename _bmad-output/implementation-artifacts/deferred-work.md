# Deferred Work

## Deferred from: code review of story 1-1-user-login (2026-05-21)

- No rate limiting on login endpoint [AuthController.java:45] — NFR-SEC-04 requires rate limiting on auth endpoints. This was not in Story 1.1 scope but should be addressed in a dedicated infrastructure/security story.

## Deferred from: code review of story 1-2-jwt-token-management (2026-05-21)

- Testcontainers still in pom.xml despite H2 switch — testcontainers:junit-jupiter and testcontainers:postgresql remain as test dependencies. Pre-existing, not introduced by this change.
- User type inconsistency: interface vs type — authStore.test.ts uses `interface User` while token-flow-integration.test.ts uses `type User`. Minor style inconsistency.
- JwtAuthenticationFilterTest test name is misleading — shouldReturn404WhenValidTokenProvidedButNoEndpointExists obscures the intent (filter correctly authenticates). Rename once endpoints exist.

## Deferred from: code review of stories 1-3 + 1-4 (2026-05-21)

- ApiErrorResponse used for logout success response [AuthController.java:117] — Naming is confusing. Consider a generic ApiResponse class.
- useRoleCheck selects entire user object [useRoleCheck.ts:7] — Causes re-renders on any user field change. Optimize with shallow equality selector later.
- User type redefined across multiple test files — useRoleCheck.test.ts, logout-flow.test.ts, logout-integration.test.ts each define identical User interfaces. Share a common type from types/auth.ts.

## Deferred from: code review of story 2-1 (2026-05-21)

- Duplicate checks not atomic in EmployeeService — Two existsBy calls have a race condition. Acceptable for MVP. Harden with DataIntegrityViolationException handling later.
- Employee status field lacks @Enumerated — No enum on status field. Builder defaults to "ACTIVE" but any string can be set. Add EmployeeStatus enum when needed.
- AC 7 (record appears in list immediately) partially addressed — Navigation works but list page is a stub. Full verification requires Story 2.2.

## Deferred from: code review of story 2-2 (2026-05-21)

- Employee ID exposed in list API response but not displayed — The EmployeeResponse DTO is shared between create and list endpoints. Filtering per endpoint would add unnecessary complexity. Pre-existing from Story 2.1.
- `sortBy` parameter reassignment in getEmployees() — String reassignment is a local-only effect in Java. Trivial cosmetic issue.
