# Story 7.8: Convert JWT Authentication to Basic Authentication

## Metadata

- Status: Ready for Dev
- Created: 2026-06-03 17:07 +07:00
- Last Updated: 2026-06-03 17:07 +07:00
- Updated By: BMAD Correct Course

## Change Log

| Date | Change | Author |
|------|--------|--------|
| 2026-06-03 | Created story from approved sprint change proposal | BMAD Correct Course |

## Story

**As a** developer,  
**I want to** replace JWT authentication with HTTP Basic authentication,  
**So that** the implementation matches the updated authentication requirement.

## Acceptance Criteria

1. jjwt dependencies, JWT config, token provider, and JWT filter are removed or decommissioned.
2. Spring Security uses HTTP Basic authentication for protected API routes.
3. Password hashing remains BCrypt.
4. RBAC still works for ADMIN, MANAGER, and VIEWER roles.
5. Login validates credentials and returns user details/roles without issuing a token.
6. Frontend request interceptor sends Basic Authorization header for protected requests.
7. Logout clears authenticated user and credential state and redirects to login.
8. Backend and frontend tests no longer generate or expect Bearer JWT tokens.
9. Docs and environment config no longer require JWT_SECRET or JWT_EXPIRATION.

## Tasks

- [ ] Backend: remove JWT dependency/config/filter/provider wiring.
- [ ] Backend: configure Spring Security HTTP Basic for protected endpoints.
- [ ] Backend: keep BCrypt password verification and role mapping through UserDetailsService.
- [ ] Backend: update AuthController login response to return user details/roles without a token.
- [ ] Backend: replace JWT security tests with Basic auth and RBAC tests.
- [ ] Frontend: replace auth store `token` state with approved Basic credential state.
- [ ] Frontend: update axios interceptor from `Bearer` to `Basic` authorization.
- [ ] Frontend: update login/logout/401 behavior and tests.
- [ ] Docs/config: remove JWT_SECRET/JWT_EXPIRATION references from active implementation docs and environment examples.
- [ ] Regression: run backend and frontend tests.

## Dev Notes

This story comes from approved proposal:

- `_bmad-output/planning-artifacts/sprint-change-proposal-2026-06-03.md`

Approved client auth pattern:

- Use the existing login form.
- On successful login, store authenticated user state and the approved Basic auth credential material.
- Axios sends `Authorization: Basic <base64(username:password)>` for protected API requests.
- Logout clears user and credential state and redirects to `/login`.

Security constraints:

- Basic authentication is only acceptable over HTTPS in deployed environments.
- Do not preserve JWT token issuance, JWT refresh, JWT blacklist, or Bearer-token test patterns.
- RBAC must remain server-enforced; frontend role checks are only UI convenience.

Primary affected implementation files are expected under:

- `_bmad-output/implementation-artifacts/simple-erp/backend`
- `_bmad-output/implementation-artifacts/simple-erp/frontend`

## Review Guidance

Reviewers should verify:

- No active code path accepts or generates JWTs.
- Protected APIs reject unauthenticated requests with 401.
- Protected APIs accept valid Basic credentials.
- ADMIN, MANAGER, and VIEWER permissions still match prior RBAC behavior.
- Frontend clears credential state on logout and 401 responses.
- Tests use Basic auth helpers or Spring Security test support instead of generated Bearer tokens.
