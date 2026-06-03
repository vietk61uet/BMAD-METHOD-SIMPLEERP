# Story 1.2: JWT Token Management

## Correct Course Notice

- Last Updated: 2026-06-03 17:07 +07:00
- Updated By: BMAD Correct Course
- Change: This story is superseded by Basic Authentication Request Handling and approved story `7-8-basic-authentication-conversion.md`. Future protected requests must use HTTP Basic authentication over HTTPS, not JWT token management.

Status: done

## Story

As a logged-in user,
I want to have my session maintained via JWT,
so that I don't need to log in repeatedly.

## Acceptance Criteria

1. Token is included in all API request headers
2. Token is cleared on logout (localStorage cleared, auth state reset)
3. User is redirected to login when token expires (backend returns 401)
4. Backend validates token on every protected request
5. Protected routes cannot be accessed without a valid token
6. Token persists across page refreshes (localStorage persistence)

## Tasks / Subtasks

### Backend Tasks

- [x] Task 1: Verify JWT filter validates tokens on all protected endpoints (AC: 4)
  - [x] 1.1 Confirm `JwtAuthenticationFilter` is registered in `SecurityConfig` before `UsernamePasswordAuthenticationFilter`
  - [x] 1.2 Confirm `SecurityFilterChain` requires authentication for all endpoints except `/api/auth/login`
  - [x] 1.3 Test that accessing a protected endpoint without token returns 401
  - [x] 1.4 Test that accessing a protected endpoint with valid token passes authentication (returns non-401/403; no endpoint exists yet so 404 is expected)
  - [x] 1.5 Test that accessing a protected endpoint with expired token returns 401
  - [x] 1.6 Test that accessing a protected endpoint with malformed token returns 401

### Frontend Tasks

- [x] Task 2: Verify token injection in all API requests (AC: 1)
  - [x] 2.1 Axios request interceptor at `api/axios.ts` already attaches `Bearer ${token}` — verify it fires on every request
  - [x] 2.2 Verify interceptor reads token from Zustand store (`useAuthStore.getState().token`)
  - [x] 2.3 Verify requests without a token (e.g., first page load after logout) do not include Authorization header
  - [x] 2.4 Write unit test: interceptor adds Authorization header when token exists
  - [x] 2.5 Write unit test: interceptor does not add header when token is null

- [x] Task 3: Verify 401 handling and token expiration redirect (AC: 3, 5)
  - [x] 3.1 Axios response interceptor at `api/axios.ts` already handles 401 — verify it calls `logout()` and redirects to `/login`
  - [x] 3.2 Confirm `PrivateRoute` in `App.tsx` blocks unauthenticated users from protected routes
  - [x] 3.3 Verify that when the auth store has no token, accessing `/` redirects to `/login`
  - [x] 3.4 Write unit test: 401 response triggers logout and redirect

- [x] Task 4: Verify token persistence across page refreshes (AC: 6)
  - [x] 4.1 Auth store at `stores/authStore.ts` uses Zustand `persist` middleware with `localStorage` — verify token survives page refresh
  - [x] 4.2 Verify after login, refreshing the page keeps user authenticated
  - [x] 4.3 Verify after logout, refreshing the page keeps user logged out
  - [x] 4.4 Write unit test: auth store persists and restores token from localStorage

- [x] Task 5: Verify logout clears token (AC: 2)
  - [x] 5.1 Sidebar at `components/layout/Sidebar/Sidebar.tsx` already has logout button — verify it calls `useAuthStore().logout()`
  - [x] 5.2 Verify `logout()` sets `token = null`, `user = null`, `isAuthenticated = false`
  - [x] 5.3 Verify after logout, `localStorage` no longer contains token
  - [x] 5.4 Verify after logout, navigating to `/` redirects to `/login`

### Testing Tasks

- [x] Task 6: Write integration tests for token flow (AC: 1, 2, 3, 4, 5, 6)
  - [x] 6.1 Test full login → token stored → protected page accessible flow
  - [x] 6.2 Test token expires → 401 → redirected to login flow
  - [x] 6.3 Test logout clears token and prevents access to protected routes
  - [x] 6.4 Test token survives page refresh
  - [x] 6.5 Test accessing protected route without token redirects to login

## Dev Notes

### Architecture Context

This story is primarily **verification** — most of the token management plumbing was built in Sprint 0 (frontend) and Story 1.1 (backend). The key pieces already exist:

- ✅ Axios request interceptor injects `Bearer ${token}` header (`api/axios.ts`)
- ✅ Axios response interceptor handles 401 → logout + redirect (`api/axios.ts`)
- ✅ Zustand auth store persists token to localStorage (`stores/authStore.ts`)
- ✅ PrivateRoute component blocks unauthenticated access (`App.tsx`)
- ✅ Logout button in Sidebar calls `logout()` (`components/layout/Sidebar/Sidebar.tsx`)
- ✅ JwtAuthenticationFilter validates tokens on every request (`security/JwtAuthenticationFilter.java`)
- ✅ SecurityConfig requires auth on all endpoints except `/api/auth/login` (`config/SecurityConfig.java`)

### What's NOT in scope

- **Token refresh mechanism** — "optional for MVP" per the epics. Do not implement.
- **Server-side token blacklist on logout** — Story 1.3 handles logout endpoint.

### Existing Code — Verify, Don't Rewrite

**Frontend — already working:**
- `frontend/src/api/axios.ts` — Request interceptor (token injection) + Response interceptor (401 handling)
- `frontend/src/stores/authStore.ts` — Zustand store with persist middleware
- `frontend/src/App.tsx` — PrivateRoute + route configuration
- `frontend/src/components/layout/Sidebar/Sidebar.tsx` — Logout button

**Backend — already working (from Story 1.1):**
- `backend/.../security/JwtAuthenticationFilter.java` — Extracts Bearer token, validates, sets SecurityContext
- `backend/.../config/SecurityConfig.java` — Stateless sessions, `/api/auth/login` permitAll, all else authenticated
- `backend/.../security/JwtTokenProvider.java` — Token generation and validation

### References

- [Source: _bmad-output/planning-artifacts/prd-simple-erp/epics-and-stories.md] Story 1.2 acceptance criteria
- [Source: _bmad-output/implementation-artifacts/simple-erp/frontend/src/api/axios.ts] Axios interceptors
- [Source: _bmad-output/implementation-artifacts/simple-erp/frontend/src/stores/authStore.ts] Zustand auth store
- [Source: _bmad-output/implementation-artifacts/simple-erp/frontend/src/App.tsx] Routing and PrivateRoute
- [Source: _bmad-output/implementation-artifacts/simple-erp/backend/.../security/JwtAuthenticationFilter.java] JWT filter
- [Source: _bmad-output/implementation-artifacts/simple-erp/backend/.../config/SecurityConfig.java] Security config
- [Source: _bmad-output/implementation-artifacts/simple-erp/backend/.../security/JwtTokenProvider.java] Token provider

## Dev Agent Record

### Agent Model Used

Claude (CommandCodeBot)

### Debug Log References

N/A — all tests passed on first successful run after fixes.

### Completion Notes List

✅ Task 1 (Backend): Fixed JwtAuthenticationFilterTest by adding @ActiveProfiles("test") and creating test application-test.yml with H2 in-memory DB. Added AuthenticationEntryPoint to SecurityConfig to return 401 (instead of default 403) on unauthenticated requests. All 4 filter tests pass.
✅ Task 2 (Frontend): Verified axios request interceptor injects Bearer token. Created unit tests in axios.test.ts (2 tests).
✅ Task 3 (Frontend): Verified 401 response interceptor calls logout() and redirects. Created unit tests in axios-response.test.ts (2 tests).
✅ Task 4 (Frontend): Verified Zustand persist middleware with localStorage. Created authStore.test.ts (5 tests covering setAuth, logout, persistence, rehydration, and logout clear).
✅ Task 5 (Frontend): Verified Sidebar logout button calls logout() — confirmed in existing code. Auth store tests cover token/user/isAuthenticated clearing.
✅ Task 6 (Integration): Created token-flow-integration.test.ts with 5 integration tests covering full login→protected, 401→logout, logout clears, refresh persistence, and no-token redirect.

### File List

- `backend/src/main/java/com/simpleerp/config/SecurityConfig.java` — Added AuthenticationEntryPoint (modified)
- `backend/src/test/java/com/simpleerp/security/JwtAuthenticationFilterTest.java` — Added @ActiveProfiles("test"), renamed test (modified)
- `backend/src/test/resources/application-test.yml` — Created: H2 in-memory test profile
- `backend/pom.xml` — Added h2 test dependency (modified)
- `frontend/src/api/axios.test.ts` — Created: request interceptor unit tests (2 tests)
- `frontend/src/api/axios-response.test.ts` — Created: 401 response interceptor unit tests (2 tests)
- `frontend/src/stores/authStore.test.ts` — Created: auth store unit tests (5 tests)
- `frontend/src/stores/token-flow-integration.test.ts` — Created: integration tests (5 tests)

### Review Findings

- [x] [Review][Decision] Subtask 1.4 mismatch — The subtask says "Test that accessing a protected endpoint with valid token returns 200" but the actual test (`shouldReturn404WhenValidTokenProvidedButNoEndpointExists`) expects 404. **Resolved:** Updated subtask description to reflect that no endpoint exists yet.
- [x] [Review][Patch] Unused `vi` import in `token-flow-integration.test.ts` — Removed dead import.
- [x] [Review][Patch] Unused `axios` import in `axios.test.ts` — Removed dead import.
- [x] [Review][Patch] Tests duplicate interceptor logic instead of importing real module — Updated `axios.test.ts` and `axios-response.test.ts` to import the real `api` module and test actual interceptors via `api.interceptors.request.handlers[0]` and `api.interceptors.response.handlers[0]`.
- [x] [Review][Defer] Testcontainers still in pom.xml despite H2 switch — `testcontainers:junit-jupiter` and `testcontainers:postgresql` remain as test dependencies. Pre-existing, not introduced by this change. Can be cleaned up when Testcontainers are actually needed or removed.
- [x] [Review][Defer] `User` type inconsistency: `interface` vs `type` — `authStore.test.ts` uses `interface User` while `token-flow-integration.test.ts` uses `type User`. Both define identical shapes. Minor style inconsistency.
- [x] [Review][Defer] `JwtAuthenticationFilterTest` test name is misleading — `shouldReturn404WhenValidTokenProvidedButNoEndpointExists` is a long, descriptive name but the intent (filter correctly authenticates) is obscured by asserting on the endpoint behavior. Rename once endpoints exist.

### Change Log

- 2026-05-21: Completed all verification and testing tasks. Fixed backend tests (H2 profile + 401 entry point). Added 14 new frontend tests. All 34 tests (14 backend + 20 frontend) pass.
