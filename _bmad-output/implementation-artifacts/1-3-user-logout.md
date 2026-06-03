# Story 1.3: User Logout

## Correct Course Notice

- Last Updated: 2026-06-03 17:07 +07:00
- Updated By: BMAD Correct Course
- Change: JWT token invalidation language in this completed story is superseded. Logout now means clearing frontend user/Basic credential state and redirecting to login.

Status: done

## Story

As a logged-in user,
I want to log out of the system,
so that my session ends securely.

## Acceptance Criteria

1. Logout button is available in the navigation sidebar
2. Clicking logout clears the token from storage (localStorage + Zustand state)
3. User is redirected to the login page after logout
4. After logout, subsequent API calls require re-authentication (no stale token)
5. After logout, navigating to protected routes redirects to login

## Tasks / Subtasks

### Backend Tasks

- [x] Task 1: Add POST /api/auth/logout endpoint (optional — see Dev Notes)
  - [x] 1.1 Add `@PostMapping("/logout")` to `AuthController.java` that returns a success response
  - [x] 1.2 The endpoint is a no-op for now — stateless JWT means invalidation happens client-side
  - [x] 1.3 Write unit test: POST /api/auth/logout returns 200 with success response
  - [x] 1.4 Write unit test: POST /api/auth/logout requires authentication (reject with 401 if no token)

### Frontend Tasks (Verification)

- [x] Task 2: Verify logout button exists and clears token (AC: 1, 2)
  - [x] 2.1 Sidebar has a logout button (`components/layout/Sidebar/Sidebar.tsx`) — verify it calls `useAuthStore().logout()`
  - [x] 2.2 Verify `handleLogout()` calls `logout()` then `navigate('/login')`
  - [x] 2.3 Verify `logout()` in `authStore.ts` sets `token = null`, `user = null`, `isAuthenticated = false`
  - [x] 2.4 Write unit test: clicking logout clears auth store state

- [x] Task 3: Verify redirect to login after logout (AC: 3)
  - [x] 3.1 Verify `PrivateRoute` in `App.tsx` redirects to `/login` when `isAuthenticated = false`
  - [x] 3.2 Write integration test: after logout, accessing `/` redirects to `/login`

- [x] Task 4: Verify no stale token after logout (AC: 4)
  - [x] 4.1 Verify axios request interceptor does not add Authorization header when token is null
  - [x] 4.2 Write unit test: after logout, API requests do not include Authorization header

- [x] Task 5: Verify protected routes are blocked after logout (AC: 5)
  - [x] 5.1 Verify `PrivateRoute` blocks access to `/employees`, `/products`, `/` when not authenticated
  - [x] 5.2 Write integration test: after logout, navigating to `/employees` redirects to `/login`

- [x] Task 6: Backend logout endpoint integration (if backend endpoint added in Task 1)
  - [x] 6.1 Update frontend `handleLogout()` to also call POST /api/auth/logout before clearing local state
  - [x] 6.2 Write integration test: full logout flow calls backend + clears state + redirects

## Dev Notes

### Architecture Context

This story is primarily **verification** — logout was already built into the frontend foundation during Sprint 0 / Story 1.1. The key pieces already exist:

- ✅ Logout button in Sidebar (`components/layout/Sidebar/Sidebar.tsx`) — calls `useAuthStore().logout()` then `navigate('/login')`
- ✅ Zustand auth store `logout()` (`stores/authStore.ts`) — sets `token = null`, `user = null`, `isAuthenticated = false`
- ✅ Zustand `persist` middleware with localStorage — `logout()` state changes sync to localStorage
- ✅ `PrivateRoute` in `App.tsx` — redirects to `/login` when `isAuthenticated = false`
- ✅ Axios interceptor — skips Authorization header when token is null

### Backend logout: Keep it simple

Per the epics, logout is **client-side only** for MVP. The JWT is stateless — no server-side invalidation needed. Adding a POST /api/auth/logout endpoint is **nice to have** for API completeness but has no functional effect.

**Recommendation for Task 1:** Add a minimal endpoint that returns 200. This gives the frontend a place to POST on logout (for future token blacklisting) without adding complexity now.

### Existing Code — Verify, Don't Rewrite

**Frontend — already working:**
- `frontend/src/components/layout/Sidebar/Sidebar.tsx` — Logout button + `handleLogout()`
- `frontend/src/stores/authStore.ts` — `logout()` clears state + localStorage
- `frontend/src/App.tsx` — `PrivateRoute` blocks unauthenticated access
- `frontend/src/api/axios.ts` — Request interceptor skips header when no token

**Backend (to create):**
- `POST /api/auth/logout` — Simple no-op endpoint for API completeness

### What's NOT in scope

- **Server-side token blacklist** — Not needed for stateless JWT in MVP
- **Token refresh mechanism** — Explicitly out of scope per Story 1.2 notes
- **Logout confirmation dialog** — Not in ACs, keep it simple

### References

- [Source: _bmad-output/planning-artifacts/prd-simple-erp/epics-and-stories.md] Story 1.3 acceptance criteria
- [Source: _bmad-output/implementation-artifacts/simple-erp/frontend/src/components/layout/Sidebar/Sidebar.tsx] Logout button
- [Source: _bmad-output/implementation-artifacts/simple-erp/frontend/src/stores/authStore.ts] Zustand auth store
- [Source: _bmad-output/implementation-artifacts/simple-erp/frontend/src/App.tsx] Routing and PrivateRoute
- [Source: _bmad-output/implementation-artifacts/simple-erp/frontend/src/api/axios.ts] Axios interceptors
- [Source: _bmad-output/implementation-artifacts/simple-erp/backend/src/main/java/com/simpleerp/controller/AuthController.java] Auth controller (login)
- [Source: _bmad-output/planning-artifacts/prd-simple-erp/prd.md] FR-AUTH-05: "Users must be able to logout and invalidate their token"
- [Source: _bmad-output/planning-artifacts/architecture.md] Security architecture — stateless JWT

### Previous Story Learnings

From Story 1.2 code review:
- Test files should use `vi.hoisted()` for mock factory variables to avoid "Cannot access before initialization" errors
- Tests should import the real module (`api`) and test actual interceptors via `api.interceptors.request.handlers[0]` rather than duplicating interceptor logic
- Do NOT leave unused imports in test files

## Dev Agent Record

### Agent Model Used

Claude (CommandCodeBot)

### Debug Log References

N/A — all tests passed on first successful run after fixes.

### Completion Notes List

✅ Task 1 (Backend): Added POST /api/auth/logout endpoint returning success:true. Created AuthControllerLogoutTest.java with 2 tests (authenticated 200, unauthenticated 401). All 16 backend tests pass.
✅ Tasks 2-5 (Frontend): Verified all existing logout plumbing — Sidebar calls logout(), authStore clears state+localStorage, PrivateRoute blocks unauthenticated access, axios interceptor skips header when token is null. Created logout-flow.test.ts with 9 comprehensive tests.
✅ Task 6 (Integration): Updated Sidebar handleLogout() to call `authApi.logout()` before clearing local state, with try/catch so logout works even if backend fails. Created logout-integration.test.ts with 2 integration tests.

### File List

- `backend/src/main/java/com/simpleerp/controller/AuthController.java` — Added @PostMapping("/logout") endpoint (modified)
- `backend/src/test/java/com/simpleerp/controller/AuthControllerLogoutTest.java` — Created: 2 tests for logout endpoint
- `frontend/src/components/layout/Sidebar/Sidebar.tsx` — Updated handleLogout to call authApi.logout() (modified)
- `frontend/src/stores/logout-flow.test.ts` — Created: 9 logout flow tests (tasks 2-5)
- `frontend/src/stores/logout-integration.test.ts` — Created: 2 full integration tests (task 6)

### Review Findings

- [x] [Review][Patch] Tests simulate interceptor logic instead of importing real module [logout-flow.test.ts:104-112] — Updated to import real `api` module via `vi.mock('../api/axios')` and test `api.interceptors.request.handlers[0]`.
- [x] [Review][Patch] Dead variable `navigatedTo` in logout integration test [logout-integration.test.ts:87] — Removed unused variable.
- [x] [Review][Defer] `ApiErrorResponse` used for logout success response [AuthController.java:117] — Naming is confusing (ApiErrorResponse for success). Works correctly but future readers will be confused. Consider a generic `ApiResponse` class.

### Change Log

- 2026-05-21: Completed all tasks. Added backend logout endpoint + 2 tests. Verified existing frontend logout flow (4 components). Created 11 new frontend tests. Integrated frontend with backend logout API. All 47 tests (16 backend + 31 frontend) pass.
