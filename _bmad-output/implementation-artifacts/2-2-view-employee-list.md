# Story 2.2: View Employee List

## Correct Course Notice

- Last Updated: 2026-06-03 17:07 +07:00
- Updated By: BMAD Correct Course
- Change: Bearer/JWT test setup references in this completed story are superseded by approved story `7-8-basic-authentication-conversion.md`. Future protected endpoint tests must use Basic auth credentials or Spring Security test support.

Status: done

## Story

As a user,
I want to see a list of all employees,
so that I can browse and find employee information.

## Acceptance Criteria

1. Table displays employees with key info: name, email, position, status
2. Pagination for large datasets (10/25/50 per page)
3. Sortable columns
4. Status indicator (active/inactive)
5. Clicking row opens employee detail
6. Empty state when no employees exist
7. Loading state while fetching data

## Tasks / Subtasks

### Backend Tasks

- [x] Task 1: Add pagination support to EmployeeRepository (AC: 2)
  - [x] 1.1 No code changes needed — `JpaRepository<Employee, UUID>` already provides `Page<Employee> findAll(Pageable pageable)` out of the box

- [x] Task 2: Add `getEmployees()` to EmployeeService (AC: 1, 2, 3)
  - [x] 2.1 Create `getEmployees(int page, int size, String sortBy, String sortDir)` method returning `Map<String, Object>` with `data` (List of EmployeeResponse) and `meta` (page, size, total)
  - [x] 2.2 Build `PageRequest` with sorting: validate `sortBy` against allowed columns (lastName, firstName, email, employeeId, position, hireDate, status), default to `lastName`; validate `sortDir` (asc/desc), default to `asc`
  - [x] 2.3 Reuse existing `mapToResponse()` helper to convert each `Employee` entity
  - [x] 2.4 Return paginated response format: `{"success": true, "data": [...], "meta": {"page": 0, "size": 10, "total": 42}}`

- [x] Task 3: Add `GET /api/employees` endpoint to EmployeeController (AC: 1, 2, 3)
  - [x] 3.1 Add `@GetMapping` method accepting `@RequestParam(defaultValue = "0") int page`, `@RequestParam(defaultValue = "10") int size`, `@RequestParam(defaultValue = "lastName") String sortBy`, `@RequestParam(defaultValue = "asc") String sortDir`
  - [x] 3.2 Return `ResponseEntity<Map<String, Object>>` — consistent with existing POST endpoint response shape
  - [x] 3.3 Return HTTP 200 with paginated response

- [x] Task 4: Write backend integration tests (AC: 1, 2, 3, 6)
  - [x] 4.1 Add to `EmployeeControllerTest.java`: test returns paginated list → verify 200, `$.success` = true, `$.data` is array, `$.meta.page`/`$.meta.size`/`$.meta.total`
  - [x] 4.2 Test empty list: with no employees seeded → verify 200, empty array, total = 0
  - [x] 4.3 Test sorting: seed 2 employees, request `sortBy=firstName&sortDir=desc` → verify order
  - [x] 4.4 Test pagination: seed 15 employees, request `size=5` → verify 5 items returned, `$.meta.total` = 15
  - [x] 4.5 Test unauthorized: no token → 401

### Frontend Tasks

- [x] Task 5: Add `list()` method to employees API client (AC: 2, 3)
  - [x] 5.1 Add to `api/employees.ts`: `list(params: { page?: number; size?: number; sortBy?: string; sortDir?: string })` calling `api.get<EmployeeListResponse>('/employees', { params })`
  - [x] 5.2 Use existing `EmployeeListResponse` type already declared in `types/employee.ts` — no type file changes needed

- [x] Task 6: Build EmployeeListPage with MUI DataGrid (AC: 1, 2, 3, 4, 5, 6, 7)
  - [x] 6.1 Use `useQuery` from `@tanstack/react-query` with query key `['employees', { page, size, sortBy, sortDir }]`
  - [x] 6.2 Use `DataGrid` from `@mui/x-data-grid` (v6.18.4 already in dependencies) with `paginationMode="server"` and `sortingMode="server"`
  - [x] 6.3 Columns: First Name, Last Name, Email, Position, Status (Chip with active=success/inactive=default color), row click navigates to `/employees/${row.id}`
  - [x] 6.4 Pagination: default 10 rows per page, options [10, 25, 50], `rowCount` from `meta.total`
  - [x] 6.5 Sorting: track `sortBy`/`sortDir` state, pass to API, update DataGrid `sortModel`
  - [x] 6.6 Loading state: `<LinearProgress />` bar at top of DataGrid while fetching
  - [x] 6.7 Empty state: custom overlay when `total === 0` — "No employees found" with illustration or message
  - [x] 6.8 Error state: toast/snackbar on fetch failure, retry via `refetch()`
  - [x] 6.9 Preserve existing "Add Employee" button (canEdit gate) in header — this is already built from the stub, just keep it
  - [x] 6.10 Import existing `useRoleCheck().canEdit()` for role-gated Add button

- [x] Task 7: Write frontend tests (AC: 1, 6, 7)
  - [x] 7.1 Create `EmployeeListPage.test.tsx` — mock `employeesApi.list` with `vi.mock('../api/employees')` (use `vi.hoisted()` for mock factory variables per Epic 1 learnings)
  - [x] 7.2 Test: renders employee data in table — mock list returns 2 employees, verify names appear
  - [x] 7.3 Test: loading state — verify `<LinearProgress />` visible while fetching
  - [x] 7.4 Test: empty state — mock list returns empty array, verify "No employees found" message
  - [x] 7.5 Test: error state — mock rejected promise, verify error handling
  - [x] 7.6 Test: Add button visible for admin — mock auth store with ADMIN role, verify button renders
  - [x] 7.7 Test: Add button hidden for viewer — mock auth store with VIEWER role, verify button absent
  - [x] 7.8 Test: row click navigates — click a row, verify `navigate('/employees/<id>')` called

## Dev Notes

### Architecture Context

This story builds the employee list page — the **read path** of the employee CRUD cycle. Story 2.1 (Create Employee) built the write path. The backend entity, repository, service, and controller already exist — this story **extends them** with a read endpoint. The frontend stub (`EmployeeListPage.tsx`) needs to be replaced with a real data table.

**Already built:**
- ✅ `Employee` JPA entity (all columns mapped, `@PrePersist`/`@PreUpdate` lifecycle hooks)
- ✅ `EmployeeRepository` extends `JpaRepository<Employee, UUID>` — `findAll(Pageable)` inherited
- ✅ `EmployeeService` with constructor injection, `mapToResponse()` helper, `ResponseStatusException` error pattern
- ✅ `EmployeeController` with constructor injection, `POST /api/employees`, `@Valid` validation
- ✅ `EmployeeResponse` DTO using `@Builder` pattern
- ✅ Frontend `api/employees.ts` with `employeesApi.create()` method
- ✅ `EmployeeListResponse` type pre-declared in `types/employee.ts`: `{ success, data: Employee[], meta: { page, size, total } }`
- ✅ `@mui/x-data-grid` v6.18.4 installed with server-side pagination support
- ✅ `@tanstack/react-query` v5 configured with `staleTime: 5min`, `gcTime: 10min`, `retry: 1`
- ✅ `EmployeeListPage.tsx` stub with header, title, and "Add Employee" button behind `canEdit()` gate
- ✅ Routing: `/employees` → `EmployeeListPage` (inside `PrivateRoute`, no role restrictions — all authenticated users can view)

**What this story builds:**
- ❌ Backend: `GET /api/employees` with pagination and sorting
- ❌ Frontend: `employeesApi.list()` API call
- ❌ Frontend: Replace stub with MUI DataGrid table, server-side pagination, sorting, loading/empty/error states

### Backend Implementation Pattern

**Controller pattern** — extend existing `EmployeeController.java`, follow same `ResponseEntity<Map<String, Object>>` return type:

```java
@GetMapping
public ResponseEntity<Map<String, Object>> list(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size,
        @RequestParam(defaultValue = "lastName") String sortBy,
        @RequestParam(defaultValue = "asc") String sortDir) {
    Map<String, Object> response = employeeService.getEmployees(page, size, sortBy, sortDir);
    return ResponseEntity.ok(response);
}
```

**Service method** — add to existing `EmployeeService.java`, reuse `mapToResponse()`:

```java
public Map<String, Object> getEmployees(int page, int size, String sortBy, String sortDir) {
    // Validate sortBy against allowed columns
    Set<String> allowedSort = Set.of("lastName", "firstName", "email", "employeeId", "position", "hireDate", "status");
    if (!allowedSort.contains(sortBy)) sortBy = "lastName";
    Sort.Direction direction = "desc".equalsIgnoreCase(sortDir) ? Sort.Direction.DESC : Sort.Direction.ASC;

    Pageable pageable = PageRequest.of(page, size, Sort.by(direction, sortBy));
    Page<Employee> employeePage = employeeRepository.findAll(pageable);

    List<EmployeeResponse> employees = employeePage.getContent().stream()
            .map(this::mapToResponse)
            .toList();

    return Map.of(
        "success", true,
        "data", employees,
        "meta", Map.of(
            "page", employeePage.getNumber(),
            "size", employeePage.getSize(),
            "total", employeePage.getTotalElements()
        )
    );
}
```

**Test pattern** — add to existing `EmployeeControllerTest.java`, follow same `@SpringBootTest` + `@AutoConfigureMockMvc` + `@ActiveProfiles("test")` with `createAdminToken()` helper:

```java
@Test
void shouldReturnPaginatedEmployeeList() throws Exception {
    String token = createAdminToken();
    // Seed 2 employees via employeeService or direct repository

    mockMvc.perform(get("/api/employees")
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                    .param("page", "0")
                    .param("size", "10"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.success").value(true))
            .andExpect(jsonPath("$.data").isArray())
            .andExpect(jsonPath("$.meta.page").value(0))
            .andExpect(jsonPath("$.meta.size").value(10))
            .andExpect(jsonPath("$.meta.total").isNumber());
}
```

**Security**: `GET /api/**` is configured in `SecurityConfig` as `hasAnyRole(ADMIN, MANAGER, VIEWER)` — all 3 roles can access. No security config changes needed.

### Frontend Implementation Pattern

**API client** — extend existing `api/employees.ts`:

```typescript
import type { EmployeeListResponse } from '../types/employee'

export const employeesApi = {
  create: (data: CreateEmployeeRequest) =>
    api.post<EmployeeResponse>('/employees', data),

  list: (params: { page?: number; size?: number; sortBy?: string; sortDir?: string }) =>
    api.get<EmployeeListResponse>('/employees', { params }),
}
```

**DataGrid with server-side pagination** — `@mui/x-data-grid` v6 pattern:

```tsx
import { DataGrid, GridColDef, GridPaginationModel, GridSortModel } from '@mui/x-data-grid'

const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 })
const [sortModel, setSortModel] = useState<GridSortModel>([{ field: 'lastName', sort: 'asc' }])

const { data, isLoading, isError, error } = useQuery({
  queryKey: ['employees', { page: paginationModel.page, size: paginationModel.pageSize, sortBy: sortModel[0]?.field, sortDir: sortModel[0]?.sort }],
  queryFn: () => employeesApi.list({ page: paginationModel.page, size: paginationModel.pageSize, sortBy: sortModel[0]?.field, sortDir: sortModel[0]?.sort }),
})

<DataGrid
  rows={data?.data.data ?? []}
  columns={columns}
  rowCount={data?.data.meta.total ?? 0}
  paginationMode="server"
  sortingMode="server"
  paginationModel={paginationModel}
  onPaginationModelChange={setPaginationModel}
  sortModel={sortModel}
  onSortModelChange={setSortModel}
  loading={isLoading}
  onRowClick={(params) => navigate(`/employees/${params.row.id}`)}
/>
```

**Column definitions**:

```typescript
const columns: GridColDef[] = [
  { field: 'firstName', headerName: 'First Name', width: 130 },
  { field: 'lastName', headerName: 'Last Name', width: 130 },
  { field: 'email', headerName: 'Email', width: 220 },
  { field: 'position', headerName: 'Position', width: 180 },
  { field: 'status', headerName: 'Status', width: 120, renderCell: (params) => (
    <Chip label={params.value} size="small" color={params.value === 'ACTIVE' ? 'success' : 'default'} />
  )},
]
```

**Empty state overlay** — DataGrid v6 supports custom slots:

```tsx
slots={{
  noRowsOverlay: () => (
    <Stack alignItems="center" justifyContent="center" height="100%">
      <Typography>No employees found</Typography>
    </Stack>
  ),
}}
```

**Frontend test setup** — follow existing patterns from `EmployeeFormPage.test.tsx`:

```tsx
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return { ...actual, useNavigate: () => mockNavigate }
})
```

### What's NOT in scope

- **Employee detail page** — Story 2.3
- **Edit/delete employee** — Story 2.4
- **Search/filter employees** — Stories 2.6, 2.7
- **Department names in table** — Uses `departmentId` (UUID) directly; department name resolution is future work
- **Real-time updates** — Data refreshes on navigation/refocus via React Query staleTime

### Review Findings from Story 2.1

From the previous code review — apply these learnings:
- UUID parsing without try-catch ([Review][Patch]) — not relevant for this story (no UUID parsing from request params)
- setTimeout for navigation can leak — use direct navigation, no delays needed for list page
- Duplicate checks not atomic ([Review][Defer]) — not relevant (no writes)
- Employee status field lacks @Enumerated ([Review][Defer]) — pre-existing, not blocking
- AC 7 partially addressed — Story 2.1 noted navigating to `/employees` shows stub; this story makes it real

### Review Findings from Current Review (2026-05-21)

- [x] [Review][Decision] AC 1 — Department not displayed in table. Resolved: removed "department" from AC 1 since department name resolution is future work, consistent with NOT-in-scope note.
- [x] [Review][Patch] `@Transactional` without `readOnly=true` on read operations [EmployeeService.java:78] — Fixed: added `@Transactional(readOnly = true)` to `getEmployees()`, moved `@Transactional` from class level to `createEmployee()` only.
- [x] [Review][Patch] Class-level `@Transactional` applies write transactions to all methods [EmployeeService.java:22] — Fixed: moved `@Transactional` to `createEmployee()` method, `getEmployees()` uses `@Transactional(readOnly = true)`.
- [x] [Review][Patch] Negative page number causes 500 Internal Server Error [EmployeeController.java:35] — Fixed: added `page = Math.max(0, page)` and `size = Math.max(1, Math.min(size, 100))` bounds clamping.
- [x] [Review][Defer] Employee ID exposed in list API response but not displayed — The `EmployeeResponse` DTO is shared between create and list endpoints. Filtering per endpoint would add unnecessary complexity. Pre-existing from Story 2.1 where DTO was created.
- [x] [Review][Defer] `sortBy` parameter reassignment — String reassignment is a local-only effect in Java. Trivial cosmetic issue.

### Previous Story Learnings (Epic 1 + Story 2.1)

- Test files MUST use `vi.hoisted()` for mock factory variables
- Do NOT leave unused imports in test files
- Backend tests needing Spring context use `@ActiveProfiles("test")` with H2
- Security tests use `@WithMockUser(roles = {"ADMIN"})` for role-based testing
- Frontend form tests use `@testing-library/react` with `userEvent`
- Use `RoleConstants` for role strings, not hardcoded values
- Tests should import real modules (not simulate logic inline)
- Use `@AfterEach` cleanup: `employeeRepository.deleteAll()` in backend tests
- Frontend tests need provider wrapping: `ThemeProvider`, `BrowserRouter`, `LocalizationProvider`

### References

- [Source: _bmad-output/planning-artifacts/prd-simple-erp/epics-and-stories.md#Story 2.2] AC, story statement, estimation
- [Source: _bmad-output/planning-artifacts/architecture.md#4.4] Security config: GET /api/* → all 3 roles
- [Source: _bmad-output/planning-artifacts/architecture.md#4.5] API design: GET /api/employees and response format
- [Source: _bmad-output/planning-artifacts/architecture.md#3.5] Frontend: Axios interceptor pattern, React Query usage
- [Source: _bmad-output/implementation-artifacts/simple-erp/backend/src/main/java/com/simpleerp/entity/Employee.java] Entity fields and annotations
- [Source: _bmad-output/implementation-artifacts/simple-erp/backend/src/main/java/com/simpleerp/repository/EmployeeRepository.java] Repository pattern
- [Source: _bmad-output/implementation-artifacts/simple-erp/backend/src/main/java/com/simpleerp/service/EmployeeService.java] Service pattern, `mapToResponse()` helper
- [Source: _bmad-output/implementation-artifacts/simple-erp/backend/src/main/java/com/simpleerp/controller/EmployeeController.java] Controller pattern, `ResponseEntity<Map<String, Object>>`
- [Source: _bmad-output/implementation-artifacts/simple-erp/backend/src/test/java/com/simpleerp/controller/EmployeeControllerTest.java] Test pattern with `createAdminToken()`
- [Source: _bmad-output/implementation-artifacts/simple-erp/frontend/src/api/employees.ts] API client pattern
- [Source: _bmad-output/implementation-artifacts/simple-erp/frontend/src/types/employee.ts] Types including `EmployeeListResponse`
- [Source: _bmad-output/implementation-artifacts/simple-erp/frontend/src/pages/Employees/EmployeeListPage.tsx] Existing stub to replace
- [Source: _bmad-output/implementation-artifacts/simple-erp/frontend/src/hooks/useRoleCheck.ts] Role check hook for Add button gate

## Dev Agent Record

### Agent Model Used

Claude (CommandCodeBot)

### Debug Log References

- Fixed `@mui/icons-material` v5.14.19 package (was corrupted in node_modules, reinstalled)
- Updated 2 pre-existing tests that expected 405 on GET /api/employees (RoleBasedAccessControlTest, JwtAuthenticationFilterTest) — now expect 200 since endpoint exists

### Completion Notes List

✅ Tasks 1-4 (Backend): Added `getEmployees()` to EmployeeService with sort column validation, `GET /api/employees` to EmployeeController with pagination params, 5 new integration tests. All 29 backend tests pass.
✅ Tasks 5-7 (Frontend): Added `employeesApi.list()` to API client, built full EmployeeListPage with MUI DataGrid — server-side pagination (10/25/50), sorting (all columns), Chip status indicators, row-click navigation, loading/empty/error states, role-gated Add Employee button. Created EmployeeListPage.test.tsx with 5 tests. 52/53 frontend tests pass (1 pre-existing axios.test.ts failure).

### File List

- `backend/src/main/java/com/simpleerp/service/EmployeeService.java` — Added getEmployees() method (modified)
- `backend/src/main/java/com/simpleerp/controller/EmployeeController.java` — Added GET /api/employees endpoint (modified)
- `backend/src/test/java/com/simpleerp/controller/EmployeeControllerTest.java` — Added 5 new list tests (modified)
- `backend/src/test/java/com/simpleerp/config/RoleBasedAccessControlTest.java` — Updated viewerCanGetEmployees to expect 200 (modified)
- `backend/src/test/java/com/simpleerp/security/JwtAuthenticationFilterTest.java` — Updated method name + expectation to 200 (modified)
- `frontend/src/api/employees.ts` — Added list() method (modified)
- `frontend/src/pages/Employees/EmployeeListPage.tsx` — Replaced stub with full DataGrid implementation (modified)
- `frontend/src/pages/Employees/EmployeeListPage.test.tsx` — Created: 5 tests (new)

### Change Log

- 2026-05-21: Completed Story 2.2 — View Employee List. Backend: paginated GET endpoint with sorting. Frontend: MUI DataGrid with server-side pagination, sorting, loading/empty/error states, row-click navigation, role-gated Add button. All 7 ACs covered. 29 backend tests pass, 52/53 frontend tests pass.

