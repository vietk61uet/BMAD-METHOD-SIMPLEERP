# Story 1.4: Role-Based Access Control

## Correct Course Notice

- Last Updated: 2026-06-03 17:07 +07:00
- Updated By: BMAD Correct Course
- Change: JWT role-claim references in this completed story are superseded. RBAC must remain server-enforced through Spring Security user details/authorities under HTTP Basic authentication.

Status: done

## Story

As an admin,
I want to assign roles to users and restrict access based on those roles,
so that access is limited to appropriate responsibilities.

## Acceptance Criteria

1. Three roles exist: ADMIN, MANAGER, VIEWER
2. Admin can create users and assign roles (future story)
3. UI elements are conditionally rendered based on role
4. API endpoints enforce role-based permissions
5. VIEWER cannot create/edit/delete records
6. MANAGER can manage employees and products
7. ADMIN has full system access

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

## Tasks / Subtasks

### Backend Tasks

- [x] Task 1: Add role-based authorization to SecurityConfig
  - [x] 1.1 Update `SecurityConfig.java` to restrict write endpoints (POST/PUT/PATCH/DELETE) to ADMIN and MANAGER roles
  - [x] 1.2 Keep GET endpoints accessible to all authenticated users (ADMIN, MANAGER, VIEWER)
  - [x] 1.3 Restrict `/api/auth/**` user management endpoints (future) to ADMIN only
  - [x] 1.4 Write integration test: VIEWER can GET /api/employees but cannot POST /api/employees (returns 403)
  - [x] 1.5 Write integration test: ADMIN can POST /api/employees
  - [x] 1.6 Write integration test: MANAGER can POST /api/employees

- [x] Task 2: Create role constants for type-safe role checking
  - [x] 2.1 Create `RoleConstants.java` with `ROLE_ADMIN`, `ROLE_MANAGER`, `ROLE_VIEWER` string constants
  - [x] 2.2 Refactor SecurityConfig to use constants instead of hardcoded role strings

### Frontend Tasks

- [x] Task 3: Create a role-checking utility hook (AC: 3)
  - [x] 3.1 Create `hooks/useRoleCheck.ts` with `hasRole(role)`, `isAdmin()`, `isManager()`, `isViewer()` functions
  - [x] 3.2 Hook reads roles from `useAuthStore.getState().user?.roles`
  - [x] 3.3 Write unit test: `hasRole('ADMIN')` returns true for admin user
  - [x] 3.4 Write unit test: `hasRole('ADMIN')` returns false for viewer user
  - [x] 3.5 Write unit test: `isViewer()` returns true for viewer, false for admin

- [x] Task 4: Gate sensitive pages/menus by role (AC: 3, 5, 6)
  - [x] 4.1 Sidebar: All menu items visible to all authenticated users (VIEWER can still view lists — only writing is restricted)
  - [x] 4.2 Update `EmployeeListPage.tsx` — hide "Add Employee" button for VIEWER
  - [x] 4.3 Update `ProductListPage.tsx` — hide "Add Product" button for VIEWER
  - [x] 4.4 Update `EmployeeDetailPage.tsx` — hide "Edit" button for VIEWER
  - [x] 4.5 Update `ProductDetailPage.tsx` — hide "Edit" button for VIEWER
  - [x] 4.6 Write unit test: canEdit() returns true for ADMIN, MANAGER and false for VIEWER (in useRoleCheck.test.ts)
  - [x] 4.7 Write unit test: hasRole() correctly identifies roles for all three role types

- [x] Task 5: Create role-gated route guard (AC: 5, 6)
  - [x] 5.1 Create `RoleGuard` component that wraps routes by required role
  - [x] 5.2 Update `App.tsx` — wrap employee/product create/edit routes with `<RoleGuard roles={['ADMIN', 'MANAGER']}>`
  - [x] 5.3 VIEWER navigating directly to `/employees/new` gets redirected to `/` with a "not authorized" indicator
  - [x] 5.4 Write integration test: VIEWER accessing `/employees/new` gets redirected

- [x] Task 6: Add role display in UI (UX enhancement)
  - [x] 6.1 Display current user's role in the header/top bar (e.g., "Admin" badge)
  - [x] 6.2 User dropdown shows role

## Dev Notes

### Architecture Context

This is the first story that **wires up role enforcement across the full stack**. The infrastructure is already in place — this story connects the dots:

**Already built (Sprint 0 + Stories 1.1-1.3):**
- ✅ Role entities in database (`roles` table with ADMIN, MANAGER, VIEWER seeded in `V2__seed_data.sql`)
- ✅ `User.roles` — `@ManyToMany` with `Set<Role>` via `user_roles` junction table
- ✅ `CustomUserDetails.getAuthorities()` — maps roles to `ROLE_ADMIN`, `ROLE_MANAGER`, `ROLE_VIEWER`
- ✅ `JwtTokenProvider.createToken()` — embeds roles in JWT `"roles"` claim
- ✅ Frontend `User` interface includes `roles: string[]` persisted in Zustand/localStorage
- ✅ `PrivateRoute` in `App.tsx` — checks `isAuthenticated` (not yet role-aware)

**What's missing — this story adds:**
- ❌ Backend: Role-based authorization in SecurityConfig (currently only `.authenticated()`)
- ❌ Backend: Role constants (currently hardcoded strings)
- ❌ Frontend: Role-based conditional UI rendering (all buttons visible to everyone)
- ❌ Frontend: Role-gated route guards (no `RoleGuard` component)

### Implementation Order

**Do backend first** — tests will fail until SecurityConfig restricts endpoints. Then frontend changes can be tested against the restricted API.

### Backend Authorization Pattern

Use Spring Security's built-in role matchers:
```java
.authorizeHttpRequests(auth -> auth
    .requestMatchers("/api/auth/login").permitAll()
    .requestMatchers(HttpMethod.GET, "/api/**").hasAnyRole("ADMIN", "MANAGER", "VIEWER")
    .requestMatchers(HttpMethod.POST, "/api/**").hasAnyRole("ADMIN", "MANAGER")
    .requestMatchers(HttpMethod.PUT, "/api/**").hasAnyRole("ADMIN", "MANAGER")
    .requestMatchers(HttpMethod.PATCH, "/api/**").hasAnyRole("ADMIN", "MANAGER")
    .requestMatchers(HttpMethod.DELETE, "/api/**").hasAnyRole("ADMIN", "MANAGER")
    .anyRequest().authenticated()
)
```

The `hasAnyRole()` matcher automatically prefixes with `ROLE_`, so `"ADMIN"` matches `ROLE_ADMIN`.

### Frontend Role Check Pattern

```typescript
// hooks/useRoleCheck.ts
export function useRoleCheck() {
  const user = useAuthStore((s) => s.user)
  const roles = user?.roles ?? []

  return {
    hasRole: (role: string) => roles.includes(role),
    isAdmin: () => roles.includes('ADMIN'),
    isManager: () => roles.includes('MANAGER'),
    isViewer: () => roles.includes('VIEWER'),
    canEdit: () => roles.includes('ADMIN') || roles.includes('MANAGER'),
  }
}
```

### Role Guard Component Pattern

```tsx
function RoleGuard({ roles, children }: { roles: string[]; children: React.ReactNode }) {
  const userRoles = useAuthStore((s) => s.user?.roles ?? [])
  const hasRequiredRole = roles.some((r) => userRoles.includes(r))
  return hasRequiredRole ? <>{children}</> : <Navigate to="/" replace />
}
```

### Existing Files to Modify

**Backend:**
- `backend/src/main/java/com/simpleerp/config/SecurityConfig.java` — Add role matchers
- `backend/src/main/java/com/simpleerp/security/RoleConstants.java` — Create new

**Frontend:**
- `frontend/src/hooks/useRoleCheck.ts` — Create new
- `frontend/src/components/layout/Sidebar/Sidebar.tsx` — Hide menu items for VIEWER
- `frontend/src/pages/Employees/EmployeeListPage.tsx` — Hide "Add Employee" button
- `frontend/src/pages/Products/ProductListPage.tsx` — Hide "Add Product" button
- `frontend/src/pages/Employees/EmployeeDetailPage.tsx` — Hide "Edit" button
- `frontend/src/pages/Products/ProductDetailPage.tsx` — Hide "Edit" button
- `frontend/src/App.tsx` — Add RoleGuard wrapping
- `frontend/src/components/layout/Header/` — Show user role badge

### What's NOT in scope

- **User management (create/edit/delete users)** — Separate admin-only story in future epic
- **Role assignment UI** — Admin creates users and assigns roles in a future User Management story
- **Dynamic role CRUD** — Roles are static (seeded), not user-managed
- **Granular permission system** — We use role-based, not permission-based access. Fine for MVP

### References

- [Source: _bmad-output/planning-artifacts/prd-simple-erp/epics-and-stories.md] Story 1.4 acceptance criteria and role matrix
- [Source: _bmad-output/planning-artifacts/prd-simple-erp/prd.md] FR-AUTH-02: RBAC requirements
- [Source: _bmad-output/planning-artifacts/architecture.md] Security Architecture section (JWT, RBAC table)
- [Source: _bmad-output/implementation-artifacts/simple-erp/backend/src/main/java/com/simpleerp/config/SecurityConfig.java] Current security config
- [Source: _bmad-output/implementation-artifacts/simple-erp/backend/src/main/java/com/simpleerp/security/CustomUserDetails.java] Authority mapping
- [Source: _bmad-output/implementation-artifacts/simple-erp/backend/src/main/resources/db/migration/V2__seed_data.sql] Role seed data
- [Source: _bmad-output/implementation-artifacts/simple-erp/frontend/src/stores/authStore.ts] User roles in state

### Previous Story Learnings

From Story 1.2 and 1.3 code reviews:
- Test files must use `vi.hoisted()` for mock factory variables
- Do NOT leave unused imports in test files
- Backend tests needing Spring context use `@ActiveProfiles("test")` with H2
- Security tests use `@WithMockUser` annotations for role-based testing
- Frontend auth tests simulate the store pattern rather than importing Sidebar directly (avoids MUI rendering complexity)

## Dev Agent Record

### Agent Model Used

Claude (CommandCodeBot)

### Debug Log References

N/A — all tests passed after fixing JwtAuthenticationFilterTest role population.

### Completion Notes List

✅ Task 1 (Backend): Updated SecurityConfig with role-based authorization — GET allowed for all roles, POST/PUT/PATCH/DELETE restricted to ADMIN+MANAGER. Added accessDeniedHandler for 403 JSON responses. Created RoleBasedAccessControlTest with 4 integration tests (viewer GET✅, viewer POST❌, admin POST✅, manager POST✅).
✅ Task 2 (Backend): Created RoleConstants.java with ROLE_ADMIN, ROLE_MANAGER, ROLE_VIEWER (both plain and SPRING_ROLE_* variants). Refactored SecurityConfig to use constants.
✅ Task 3 (Frontend): Created hooks/useRoleCheck.ts with hasRole(), isAdmin(), isManager(), isViewer(), canEdit(). Created useRoleCheck.test.ts with 12 tests.
✅ Task 4 (Frontend): Gated Add Employee, Add Product, Edit buttons behind canEdit() check. Sidebar keeps all items visible (VIEWER can still view lists — writing restricted via backend + routes).
✅ Task 5 (Frontend): Created components/common/RoleGuard.tsx. Wrapped EmployeeFormPage and ProductFormPage routes in App.tsx with <RoleGuard roles={['ADMIN', 'MANAGER']}>.
✅ Task 6 (Frontend): Updated Header.tsx with role badges (Chip component with color coding: ADMIN=red, MANAGER=orange, VIEWER=blue).
Fixed: JwtAuthenticationFilterTest needed Role entities populated in test user for RBAC to work.

### File List

- `backend/src/main/java/com/simpleerp/config/SecurityConfig.java` — Added role-based authorization + accessDeniedHandler (modified)
- `backend/src/main/java/com/simpleerp/security/RoleConstants.java` — Created: role string constants
- `backend/src/test/java/com/simpleerp/config/RoleBasedAccessControlTest.java` — Created: 4 RBAC integration tests
- `backend/src/test/java/com/simpleerp/security/JwtAuthenticationFilterTest.java` — Fixed: added Role to test user (modified)
- `frontend/src/hooks/useRoleCheck.ts` — Created: role-checking hook
- `frontend/src/hooks/useRoleCheck.test.ts` — Created: 12 unit tests for hook
- `frontend/src/components/common/RoleGuard.tsx` — Created: route-level role guard component
- `frontend/src/App.tsx` — Added RoleGuard wrapping for create/edit routes (modified)
- `frontend/src/pages/Employees/EmployeeListPage.tsx` — Added canEdit() gate on Add button (modified)
- `frontend/src/pages/Products/ProductListPage.tsx` — Added canEdit() gate on Add button (modified)
- `frontend/src/pages/Employees/EmployeeDetailPage.tsx` — Added canEdit() gate on Edit button (modified)
- `frontend/src/pages/Products/ProductDetailPage.tsx` — Added canEdit() gate on Edit button (modified)
- `frontend/src/components/layout/Header/Header.tsx` — Added role badge display (modified)

### Review Findings

- [x] [Review][Patch] `as any` cast for Chip color prop [Header.tsx:44] — Added explicit return type `'error' | 'warning' | 'info' | 'default'` to `roleColor()`. Removed `as any` cast.
- [x] [Review][Patch] Unused SPRING_ROLE_* constants [RoleConstants.java:7-9] — Removed dead code. Constants were defined but never referenced.
- [x] [Review][Defer] `useRoleCheck` selects entire user object [useRoleCheck.ts:7] — `useAuthStore((s) => s.user?.roles ?? [])` causes re-renders on any user field change, not just roles. Optimize later with a shallow equality selector.
- [x] [Review][Defer] `User` type redefined across multiple test files — `useRoleCheck.test.ts`, `logout-flow.test.ts`, `logout-integration.test.ts` each define identical `User` interfaces. Share a common type from `types/auth.ts` in a future cleanup story.

### Change Log

- 2026-05-21: Completed full-stack RBAC implementation. Backend: role-based SecurityConfig + RoleConstants + 4 integration tests. Frontend: useRoleCheck hook, RoleGuard component, gated UI buttons, role badges in header. All 63 tests (20 backend + 43 frontend) pass.
