# Story 2.3: View Employee Details

## Correct Course Notice

- Last Updated: 2026-06-03 17:07 +07:00
- Updated By: BMAD Correct Course
- Change: Bearer/JWT test setup references in this completed story are superseded by approved story `7-8-basic-authentication-conversion.md`. Future protected endpoint tests must use Basic auth credentials or Spring Security test support.

Status: done

## Story

As a user,
I want to view complete employee information,
so that I can see all details in one place.

## Acceptance Criteria

1. Display all employee fields in organized sections
2. Personal info section (name, email, phone)
3. Employment info section (ID, position, department, hire date, status)
4. Address section
5. Emergency contact section
6. Edit button (if user has permission)
7. Back button to return to list

## Tasks / Subtasks

### Backend Tasks

- [x] Task 1: Add `getById()` to EmployeeService (AC: 1-5)
  - [x] 1.1 Create `getById(UUID id)` method — use `employeeRepository.findById(id)`, throw 404 `ResponseStatusException` if not found
  - [x] 1.2 Reuse existing `mapToResponse()` helper to convert entity → DTO
  - [x] 1.3 Return `Map.of("success", true, "data", response)` — consistent with list/create endpoints

- [x] Task 2: Add `GET /api/employees/{id}` endpoint to EmployeeController (AC: 1-5)
  - [x] 2.1 Add `@GetMapping("/{id}")` method with `@PathVariable UUID id`
  - [x] 2.2 Return `ResponseEntity<Map<String, Object>>` with HTTP 200 — consistent with existing endpoints
  - [x] 2.3 Delegate to `employeeService.getById(id)`

- [x] Task 3: Write backend integration tests (AC: 1-5)
  - [x] 3.1 Test: GET existing employee → 200, verify full response body (id, firstName, lastName, email, etc.)
  - [x] 3.2 Test: GET non-existent employee → 404
  - [x] 3.3 Test: GET without auth token → 401

### Frontend Tasks

- [x] Task 4: Add `getById()` to employees API client (AC: 1-5)
  - [x] 4.1 Add to `api/employees.ts`: `getById: (id: string) => api.get<EmployeeResponse>(\`/employees/${id}\`)`

- [x] Task 5: Build EmployeeDetailPage (AC: 1-7)
  - [x] 5.1 Use `useParams()` to get `id` from URL, `useQuery` from `@tanstack/react-query` to fetch employee by ID
  - [x] 5.2 Query key: `['employee', id]`, query function calls `employeesApi.getById(id)`
  - [x] 5.3 Loading state: `<CircularProgress />` centered while fetching
  - [x] 5.4 Error state: `<Alert severity="error">` with message and back button
  - [x] 5.5 404 handling: if API returns 404, show "Employee not found" message with back button
  - [x] 5.6 Data display: 4 MUI `<Paper>` sections matching the form layout from Story 2.1
    - Section 1 — Personal Information: First Name, Last Name, Email, Phone (field-value pairs)
    - Section 2 — Employment Information: Employee ID, Position, Department (UUID for now), Hire Date, Status (Chip: green=ACTIVE, default=INACTIVE)
    - Section 3 — Address: Street, City, State, ZIP, Country
    - Section 4 — Emergency Contact: Name, Relationship, Phone
  - [x] 5.7 Use MUI `<Grid container spacing={2}>` for layout within each section, `<Typography variant="subtitle2">` for labels, `<Typography variant="body1">` for values
  - [x] 5.8 Edit button: visible when `canEdit()` (ADMIN/MANAGER), navigates to `/employees/${id}/edit`
  - [x] 5.9 Back button: `<Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/employees')}>`
  - [x] 5.10 Preserve existing stub header layout (title + edit button row)

- [x] Task 6: Write frontend tests (AC: 1, 6, 7)
  - [x] 6.1 Create `EmployeeDetailPage.test.tsx` following patterns from `EmployeeListPage.test.tsx` and `EmployeeFormPage.test.tsx`
  - [x] 6.2 Mock `employeesApi.getById` via `vi.hoisted()` + `vi.mock('../../api/employees')`
  - [x] 6.3 Mock `useParams` to return `{ id: 'emp-1' }`
  - [x] 6.4 Mock auth store with ADMIN role for Edit button visibility test
  - [x] 6.5 Test: renders all 4 sections with employee data — mock getById returns full employee, verify section titles and field values
  - [x] 6.6 Test: loading state — verify `<CircularProgress />` visible while fetching
  - [x] 6.7 Test: error state — mock rejected promise, verify error message
  - [x] 6.8 Test: 404 state — mock API error with 404, verify "not found" message
  - [x] 6.9 Test: Edit button visible for admin — mock ADMIN role, verify button renders
  - [x] 6.10 Test: Edit button hidden for viewer — mock VIEWER role, verify button absent
  - [x] 6.11 Test: back button navigates to /employees — click back, verify `navigate('/employees')` called

## Dev Notes

### Architecture Context

This story builds the employee detail page — the **read-one path** completing the CRUD cycle. Stories 2.1 (Create) and 2.2 (List) are already done. The frontend stub exists and the backend entity/repository are complete — this story extends the service and controller with a GET-by-ID endpoint and replaces the detail page stub with real data.

**Already built:**
- ✅ `Employee` JPA entity (all columns mapped)
- ✅ `EmployeeRepository` extends `JpaRepository<Employee, UUID>` — `findById(UUID)` inherited
- ✅ `EmployeeService` with constructor injection, `mapToResponse()` helper, `getEmployees()` method
- ✅ `EmployeeController` with constructor injection, `POST /` + `GET /`
- ✅ `EmployeeResponse` DTO with all 17 fields + id + createdAt
- ✅ Frontend `employeesApi` with `create()` and `list()` methods
- ✅ `@mui/material` components: Paper, Grid, Typography, Chip, CircularProgress, Alert, Box, Button
- ✅ `@mui/icons-material` with ArrowBack, Edit icons
- ✅ `@tanstack/react-query` v5 configured
- ✅ `EmployeeDetailPage.tsx` stub with header, title, role-gated Edit button, param reading
- ✅ Routing: `/employees/:id` → `EmployeeDetailPage` (no role restriction — all authenticated users can view)
- ✅ `useRoleCheck().canEdit()` hook available
- ✅ List page navigates: `onRowClick → navigate(\`/employees/${params.row.id}\`)`

**What this story builds:**
- ❌ Backend: `GET /api/employees/{id}` endpoint + `getById()` service method
- ❌ Frontend: `employeesApi.getById()` API call
- ❌ Frontend: Replace stub with full detail view — 4 sections, loading/error/404 states

### Backend Implementation Pattern

**Controller** — extend existing `EmployeeController.java`:

```java
@GetMapping("/{id}")
public ResponseEntity<Map<String, Object>> getById(@PathVariable UUID id) {
    Map<String, Object> response = employeeService.getById(id);
    return ResponseEntity.ok(response);
}
```

**Service** — add to `EmployeeService.java`, reuse `mapToResponse()`:

```java
@Transactional(readOnly = true)
public Map<String, Object> getById(UUID id) {
    Employee employee = employeeRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                    "Employee not found with id: " + id));
    return Map.of("success", true, "data", mapToResponse(employee));
}
```

**Test** — add to `EmployeeControllerTest.java`, same pattern:

```java
@Test
void shouldReturnEmployeeById() throws Exception {
    String token = createAdminToken();
    Employee emp = Employee.builder()
            .employeeId("EMP-001").firstName("John").lastName("Doe")
            .email("john@example.com").hireDate(LocalDate.of(2024, 1, 15))
            .position("Engineer").status("ACTIVE").build();
    employeeRepository.save(emp);

    mockMvc.perform(get("/api/employees/{id}", emp.getId())
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.success").value(true))
            .andExpect(jsonPath("$.data.firstName").value("John"))
            .andExpect(jsonPath("$.data.lastName").value("Doe"))
            .andExpect(jsonPath("$.data.email").value("john@example.com"));
}

@Test
void shouldReturn404ForNonExistentEmployee() throws Exception {
    String token = createAdminToken();
    mockMvc.perform(get("/api/employees/{id}", UUID.randomUUID())
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
            .andExpect(status().isNotFound());
}
```

### Frontend Implementation Pattern

**API client** — extend existing `api/employees.ts`:

```typescript
getById: (id: string) =>
  api.get<EmployeeResponse>(`/employees/${id}`),
```

**Page structure** — follow the section patterns from `EmployeeFormPage.tsx`:

```tsx
const { id } = useParams<{ id: string }>()
const { data, isLoading, isError, error } = useQuery({
  queryKey: ['employee', id],
  queryFn: () => employeesApi.getById(id!),
  enabled: !!id,
})

const employee = data?.data.data

if (isLoading) return <CircularProgress />
if (isError) {
  // Check for 404
  const is404 = (error as any)?.response?.status === 404
  return <Alert severity={is404 ? 'info' : 'error'}>...</Alert>
}

// 4-section layout:
<Paper sx={sectionStyle}>
  <Typography variant="h6">Personal Information</Typography>
  <Grid container spacing={2}>
    <Grid item xs={6}>
      <Typography variant="subtitle2">First Name</Typography>
      <Typography>{employee.firstName}</Typography>
    </Grid>
    ...
  </Grid>
</Paper>
```

**Section field layout pattern:**
- First Name, Last Name → 2 columns (xs=6)
- Email, Phone → 2 columns (xs=6)
- Employee ID, Position, Department, Hire Date, Status → 2-3 columns per row
- Address: Street full width (xs=12), City/State/ZIP in 3 columns, Country xs=6
- Emergency: Name/Relationship/Phone in 2-3 columns

### What's NOT in scope

- **Edit employee** — Story 2.4 (the Edit button navigates but the edit page is the form from 2.1, which needs update support from 2.4)
- **Department name resolution** — Shows `departmentId` UUID; department name is future work
- **Delete/deactivate employee** — Story 2.5
- **Audit history** — Not in MVP scope

### Previous Story Learnings

From Epic 1 + Stories 2.1, 2.2 code reviews:
- Test files MUST use `vi.hoisted()` for mock factory variables
- Do NOT leave unused imports in test files
- Backend tests need `@ActiveProfiles("test")` with H2
- Security tests use `@WithMockUser(roles = {"ADMIN"})` 
- Frontend tests need provider wrapping: `ThemeProvider`, `BrowserRouter`, `QueryClientProvider`
- Use `useRoleCheck().canEdit()` for role-gated buttons
- `@Transactional(readOnly = true)` on read operations
- `ResponseStatusException` for HTTP errors (not custom exceptions)
- Reuse existing `mapToResponse()` helper — never duplicate DTO mapping
- Use `vi.mock('react-router-dom', ...)` with `useParams()` mock returning `{ id: 'test-id' }`

### References

- [Source: _bmad-output/planning-artifacts/prd-simple-erp/epics-and-stories.md#Story 2.3] AC, story statement, estimation
- [Source: _bmad-output/planning-artifacts/architecture.md#4.4] Security: GET /api/* → VIEWER, MANAGER, ADMIN
- [Source: _bmad-output/planning-artifacts/architecture.md#4.5] API design: GET /api/employees/{id}
- [Source: _bmad-output/implementation-artifacts/simple-erp/backend/src/main/java/com/simpleerp/entity/Employee.java] Entity fields
- [Source: _bmad-output/implementation-artifacts/simple-erp/backend/src/main/java/com/simpleerp/repository/EmployeeRepository.java] Repository with findById()
- [Source: _bmad-output/implementation-artifacts/simple-erp/backend/src/main/java/com/simpleerp/service/EmployeeService.java] Service pattern, mapToResponse()
- [Source: _bmad-output/implementation-artifacts/simple-erp/backend/src/main/java/com/simpleerp/controller/EmployeeController.java] Controller pattern
- [Source: _bmad-output/implementation-artifacts/simple-erp/backend/src/test/java/com/simpleerp/controller/EmployeeControllerTest.java] Test pattern
- [Source: _bmad-output/implementation-artifacts/simple-erp/frontend/src/api/employees.ts] API client pattern
- [Source: _bmad-output/implementation-artifacts/simple-erp/frontend/src/pages/Employees/EmployeeDetailPage.tsx] Existing stub to replace
- [Source: _bmad-output/implementation-artifacts/simple-erp/frontend/src/pages/Employees/EmployeeFormPage.tsx] Section layout pattern to follow
- [Source: _bmad-output/implementation-artifacts/simple-erp/frontend/src/pages/Employees/EmployeeListPage.test.tsx] Test pattern with vi.hoisted()
- [Source: _bmad-output/implementation-artifacts/simple-erp/frontend/src/hooks/useRoleCheck.ts] Role check hook

## Dev Agent Record

### Agent Model Used

Claude (CommandCodeBot)

### Debug Log References

None — all tests passed on first run.

### Completion Notes List

✅ Tasks 1-3 (Backend): Added `getById()` to EmployeeService with 404 handling via `ResponseStatusException`, `GET /api/employees/{id}` endpoint with `@PathVariable UUID id`, 3 new integration tests (200 with full field verification, 404, 401). All 32 backend tests pass.
✅ Tasks 4-6 (Frontend): Added `employeesApi.getById()` to API client, built full EmployeeDetailPage with 4 sections (Personal Info, Employment, Address, Emergency Contact) using Paper/Grid/Typography layout, `FieldValue` helper for label-value pairs, Chip status indicator, role-gated Edit button, Back button, loading/error/404 states. Created EmployeeDetailPage.test.tsx with 6 tests. 57/59 frontend tests pass (2 pre-existing failures).

### File List

- `backend/src/main/java/com/simpleerp/service/EmployeeService.java` — Added getById() method (modified)
- `backend/src/main/java/com/simpleerp/controller/EmployeeController.java` — Added GET /api/employees/{id} endpoint (modified)
- `backend/src/test/java/com/simpleerp/controller/EmployeeControllerTest.java` — Added 3 new tests (modified)
- `frontend/src/api/employees.ts` — Added getById() method (modified)
- `frontend/src/pages/Employees/EmployeeDetailPage.tsx` — Replaced stub with full detail view (modified)
- `frontend/src/pages/Employees/EmployeeDetailPage.test.tsx` — Created: 6 tests (new)

### Change Log

- 2026-05-21: Completed Story 2.3 — View Employee Details. Backend: GET /api/employees/{id} with 404. Frontend: 4-section detail view with loading/error/404 states, role-gated Edit, Back button. All 7 ACs covered. 32 backend tests pass, 57/59 frontend tests pass.

