# Story 2.5: Deactivate/Activate Employee

## Correct Course Notice

- Last Updated: 2026-06-03 17:07 +07:00
- Updated By: BMAD Correct Course
- Change: This story should pause until `7-8-basic-authentication-conversion.md` is implemented. Bearer/JWT test examples are superseded; use Basic auth credentials or Spring Security test support for protected endpoint tests.

Status: backlog

## Story

As an admin or manager,
I want to deactivate or reactivate an employee,
so that employment status is tracked accurately.

## Acceptance Criteria

1. Deactivate button on employee detail (soft delete)
2. Confirmation dialog before deactivation
3. Status changes to INACTIVE
4. Employee remains in database but marked inactive
5. Inactive employees can be reactivated
6. Filter to show/hide inactive employees

## Tasks / Subtasks

### Backend Tasks

- [ ] Task 1: Add `updateStatus()` to EmployeeService (AC: 3, 4, 5)
  - [ ] 1.1 Create `updateStatus(UUID id, String status)` method — uses `employeeRepository.findById(id)`, throws 404 `ResponseStatusException` if not found
  - [ ] 1.2 Validate status is one of "ACTIVE" or "INACTIVE" — throw 400 `ResponseStatusException` if invalid
  - [ ] 1.3 If status is the same as current, return existing state (no-op) — still return 200
  - [ ] 1.4 Set `employee.setStatus(status)` and call `employeeRepository.save(employee)`
  - [ ] 1.5 Return `Map.of("success", true, "data", mapToResponse(employee))`
  - [ ] 1.6 Use `@Transactional` (not readOnly — this mutates)

- [ ] Task 2: Add `PATCH /api/employees/{id}/status` endpoint to EmployeeController (AC: 3, 4, 5)
  - [ ] 2.1 Add `@PatchMapping("/{id}/status")` method with `@PathVariable UUID id` and `@RequestBody Map<String, String> body`
  - [ ] 2.2 Extract `status` from body, delegate to `employeeService.updateStatus(id, status)`
  - [ ] 2.3 Return `ResponseEntity.ok(response)`

- [ ] Task 3: Write backend integration tests (AC: 3, 4, 5)
  - [ ] 3.1 Test: PATCH active → inactive → 200, verify status is "INACTIVE" in response
  - [ ] 3.2 Test: PATCH inactive → active → 200, verify status is "ACTIVE" in response
  - [ ] 3.3 Test: PATCH with invalid status (e.g., "DELETED") → 400
  - [ ] 3.4 Test: PATCH for non-existent employee → 404
  - [ ] 3.5 Test: PATCH without auth token → 401
  - [ ] 3.6 Test: PATCH same status twice → 200, no error, status unchanged

- [ ] Task 4: Add `updateStatus` to employees API client (AC: 1, 3, 5)
  - [ ] 4.1 Add to `api/employees.ts`: `updateStatus: (id: string, status: string) => api.patch<EmployeeResponse>(\`/employees/${id}/status\`, { status })`
  - [ ] 4.2 Export is usable from EmployeeDetailPage

### Frontend Tasks

- [ ] Task 5: Add Deactivate/Activate button to EmployeeDetailPage (AC: 1, 2, 3, 5)
  - [ ] 5.1 Add Deactivate button (visible when employee.status === 'ACTIVE' and user canEdit)
  - [ ] 5.2 Add Activate button (visible when employee.status === 'INACTIVE' and user canEdit)
  - [ ] 5.3 Both buttons trigger a confirmation dialog before proceeding
  - [ ] 5.4 On confirm: call `employeesApi.updateStatus(id, newStatus)`, use `useMutation` from `@tanstack/react-query`
  - [ ] 5.5 On success: invalidate `['employee', id]` query to refetch, show success toast/alert
  - [ ] 5.6 On error: show error message
  - [ ] 5.7 Place both buttons in the header row next to the Edit button — use `Button` with `startIcon` (BlockIcon for deactivate, CheckCircleIcon for activate)
  - [ ] 5.8 Deactivate button: color="warning", Activate button: color="success"

- [ ] Task 6: Build confirmation dialog (AC: 2)
  - [ ] 6.1 Use MUI `<Dialog>` with `<DialogTitle>`, `<DialogContent>`, `<DialogActions>`
  - [ ] 6.2 Content describes the action clearly (e.g., "Deactivate John Doe? This employee will no longer appear in active lists.")
  - [ ] 6.3 Cancel button closes dialog, Confirm button executes the mutation
  - [ ] 6.4 Dialog state managed via `useState<boolean>` in the page component

- [ ] Task 7: Add status filter to EmployeeListPage (AC: 6)
  - [ ] 7.1 Add a `status` query parameter to `employeesApi.list()` — accepts `"ALL"`, `"ACTIVE"`, or `"INACTIVE"`
  - [ ] 7.2 Add filter UI: `<ToggleButtonGroup>` or `<Select>` with three options above the DataGrid
  - [ ] 7.3 Default filter: "ACTIVE" (only active employees shown by default)
  - [ ] 7.4 "All" shows both active and inactive
  - [ ] 7.5 "Inactive" shows only inactive
  - [ ] 7.6 Filter state managed via local `useState`, resets pagination to page 0 on change
  - [ ] 7.7 When status parameter is passed, backend `getEmployees()` must filter — see Task 8

- [ ] Task 8: Add optional status filter to backend list endpoint (AC: 6)
  - [ ] 8.1 Add `@RequestParam(required = false) String status` to the `list()` controller method
  - [ ] 8.2 Pass status to `EmployeeService.getEmployees()`
  - [ ] 8.3 In service: if status is provided (and not blank/ALL), call `employeeRepository.findByStatus(status, pageable)` — or use a combined query method
  - [ ] 8.4 Add `Page<Employee> findByStatus(String status, Pageable pageable)` to `EmployeeRepository` if not using specification
  - [ ] 8.5 If status is null/blank/"ALL", use existing `findAll(pageable)`

- [ ] Task 9: Write frontend tests (AC: 1, 2, 3, 5, 6)
  - [ ] 9.1 Add tests to `EmployeeDetailPage.test.tsx`:
    - [ ] Deactivate button visible for active employee with canEdit
    - [ ] Activate button visible for inactive employee with canEdit
    - [ ] Confirmation dialog opens on deactivate click
    - [ ] Confirm calls API and invalidates query
    - [ ] Cancel closes dialog without API call
    - [ ] Error shown on API failure
  - [ ] 9.2 Add tests to `EmployeeListPage.test.tsx` (or create new test file):
    - [ ] Status filter renders with default "ACTIVE"
    - [ ] Changing filter to "INACTIVE" calls API with status param
    - [ ] "All" filter calls API without status param (or with "ALL")

## Dev Notes

### Architecture Context

This story adds soft-delete (status toggle) for employees — the **deactivate/activate path** in the CRUD cycle. Stories 2.1 (Create), 2.2 (List), 2.3 (Detail), and 2.4 (Edit) are already done. The `Employee` entity already has a `status` field with default "ACTIVE" and the from-end already displays it as a Chip.

**Already built:**
- ✅ `Employee` JPA entity with `status` column (nullable no, defaults to "ACTIVE" via `@Builder.Default` and `@PrePersist`)
- ✅ `EmployeeRepository` extends `JpaRepository<Employee, UUID>` — `findById(UUID)` inherited
- ✅ `EmployeeService` with constructor injection, `mapToResponse()` helper, `getById()`, `getEmployees()`
- ✅ `EmployeeController` with `POST /`, `GET /`, `GET /{id}`
- ✅ `EmployeeResponse` DTO with `status` field
- ✅ Frontend `employeesApi` with `create()`, `list()`, `getById()`
- ✅ `@mui/material` components: Button, Dialog, DialogTitle, DialogContent, DialogActions, ToggleButtonGroup, ToggleButton, Select, MenuItem, Chip
- ✅ `@mui/icons-material` with BlockIcon, CheckCircleIcon
- ✅ `@tanstack/react-query` v5 configured (useQuery, useMutation)
- ✅ `EmployeeDetailPage.tsx` with full detail view, header row with Back + Edit buttons, 4-section layout
- ✅ `EmployeeListPage.tsx` with DataGrid, pagination, sorting, status Chip column
- ✅ `useRoleCheck().canEdit()` hook available
- ✅ Routing: `/employees/:id` → EmployeeDetailPage, `/employees` → EmployeeListPage

**What this story builds:**
- ❌ Backend: `PATCH /api/employees/{id}/status` endpoint + `updateStatus()` service method
- ❌ Backend: Optional `status` filter on `GET /api/employees`
- ❌ Backend: `EmployeeRepository.findByStatus()` query method
- ❌ Frontend: Deactivate/Activate buttons on detail page
- ❌ Frontend: Confirmation dialog for status change
- ❌ Frontend: Status filter toggle on list page
- ❌ Frontend: Status param passing through API client

### Backend Implementation Pattern

**Controller** — extend existing `EmployeeController.java`:

```java
@PatchMapping("/{id}/status")
public ResponseEntity<Map<String, Object>> updateStatus(
        @PathVariable UUID id,
        @RequestBody Map<String, String> body) {
    String status = body.get("status");
    Map<String, Object> response = employeeService.updateStatus(id, status);
    return ResponseEntity.ok(response);
}
```

**Add status filter to existing list endpoint:**

```java
@GetMapping
public ResponseEntity<Map<String, Object>> list(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size,
        @RequestParam(defaultValue = "lastName") String sortBy,
        @RequestParam(defaultValue = "asc") String sortDir,
        @RequestParam(required = false) String status) {   // <-- NEW
    page = Math.max(0, page);
    size = Math.max(1, Math.min(size, 100));
    Map<String, Object> response = employeeService.getEmployees(page, size, sortBy, sortDir, status);
    return ResponseEntity.ok(response);
}
```

**Service** — add `updateStatus()` and modify `getEmployees()` in `EmployeeService.java`:

```java
@Transactional
public Map<String, Object> updateStatus(UUID id, String status) {
    if (status == null || !Set.of("ACTIVE", "INACTIVE").contains(status.toUpperCase())) {
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "Invalid status: '" + status + "'. Must be ACTIVE or INACTIVE");
    }

    Employee employee = employeeRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                    "Employee not found with id: " + id));

    employee.setStatus(status.toUpperCase());
    Employee saved = employeeRepository.save(employee);

    return Map.of("success", true, "data", mapToResponse(saved));
}
```

**Modified getEmployees with status filter:**

```java
@Transactional(readOnly = true)
public Map<String, Object> getEmployees(int page, int size, String sortBy, String sortDir, String status) {
    Set<String> allowedSort = Set.of("lastName", "firstName", "email", "employeeId", "position", "hireDate", "status");
    if (!allowedSort.contains(sortBy)) {
        sortBy = "lastName";
    }
    Sort.Direction direction = "desc".equalsIgnoreCase(sortDir) ? Sort.Direction.DESC : Sort.Direction.ASC;

    Pageable pageable = PageRequest.of(page, size, Sort.by(direction, sortBy));
    Page<Employee> employeePage;

    if (status != null && !status.isBlank() && !"ALL".equalsIgnoreCase(status)) {
        employeePage = employeeRepository.findByStatus(status.toUpperCase(), pageable);
    } else {
        employeePage = employeeRepository.findAll(pageable);
    }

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

**Repository** — add query method to `EmployeeRepository.java`:

```java
Page<Employee> findByStatus(String status, Pageable pageable);
```

**Backend Test Pattern** — add to `EmployeeControllerTest.java`:

```java
@Test
void shouldDeactivateEmployeeAndReturn200() throws Exception {
    String token = createAdminToken();
    Employee emp = Employee.builder()
            .employeeId("EMP-001").firstName("John").lastName("Doe")
            .email("john@example.com").hireDate(LocalDate.of(2024, 1, 15))
            .position("Engineer").status("ACTIVE").build();
    UUID id = employeeRepository.save(emp).getId();

    mockMvc.perform(patch("/api/employees/{id}/status", id)
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                    .contentType(MediaType.APPLICATION_JSON)
                    .content("{\"status\":\"INACTIVE\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.success").value(true))
            .andExpect(jsonPath("$.data.status").value("INACTIVE"));
}

@Test
void shouldReactivateEmployeeAndReturn200() throws Exception {
    String token = createAdminToken();
    Employee emp = Employee.builder()
            .employeeId("EMP-001").firstName("John").lastName("Doe")
            .email("john@example.com").hireDate(LocalDate.of(2024, 1, 15))
            .position("Engineer").status("INACTIVE").build();
    UUID id = employeeRepository.save(emp).getId();

    mockMvc.perform(patch("/api/employees/{id}/status", id)
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                    .contentType(MediaType.APPLICATION_JSON)
                    .content("{\"status\":\"ACTIVE\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.status").value("ACTIVE"));
}

@Test
void shouldReturn400ForInvalidStatus() throws Exception {
    String token = createAdminToken();
    Employee emp = Employee.builder()
            .employeeId("EMP-001").firstName("John").lastName("Doe")
            .email("john@example.com").hireDate(LocalDate.of(2024, 1, 15))
            .position("Engineer").status("ACTIVE").build();
    UUID id = employeeRepository.save(emp).getId();

    mockMvc.perform(patch("/api/employees/{id}/status", id)
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                    .contentType(MediaType.APPLICATION_JSON)
                    .content("{\"status\":\"DELETED\"}"))
            .andExpect(status().isBadRequest());
}

@Test
void shouldReturn404ForStatusUpdateOnNonExistentEmployee() throws Exception {
    String token = createAdminToken();

    mockMvc.perform(patch("/api/employees/{id}/status", UUID.randomUUID())
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                    .contentType(MediaType.APPLICATION_JSON)
                    .content("{\"status\":\"INACTIVE\"}"))
            .andExpect(status().isNotFound());
}

@Test
void shouldReturn401ForStatusUpdateWithoutToken() throws Exception {
    Employee emp = Employee.builder()
            .employeeId("EMP-001").firstName("John").lastName("Doe")
            .email("john@example.com").hireDate(LocalDate.of(2024, 1, 15))
            .position("Engineer").status("ACTIVE").build();
    UUID id = employeeRepository.save(emp).getId();

    mockMvc.perform(patch("/api/employees/{id}/status", id)
                    .contentType(MediaType.APPLICATION_JSON)
                    .content("{\"status\":\"INACTIVE\"}"))
            .andExpect(status().isUnauthorized());
}
```

### Frontend Implementation Pattern

**API client** — extend `api/employees.ts`:

```typescript
updateStatus: (id: string, status: string) =>
  api.patch<EmployeeResponse>(`/employees/${id}/status`, { status }),
```

**status filter param in list:**

```typescript
list: (params: { page?: number; size?: number; sortBy?: string; sortDir?: string; status?: string }) =>
  api.get<EmployeeListResponse>('/employees', { params }),
```

**EmployeeDetailPage** — add deactivate/activate buttons in header, next to Edit:

```tsx
import { Block as BlockIcon, CheckCircle as CheckCircleIcon } from '@mui/icons-material'
import { Dialog, DialogTitle, DialogContent, DialogActions, useMutation } from ...

// Inside component:
const [dialogOpen, setDialogOpen] = useState(false)
const [pendingStatus, setPendingStatus] = useState<string | null>(null)

const statusMutation = useMutation({
  mutationFn: (newStatus: string) => employeesApi.updateStatus(id!, newStatus),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['employee', id] })
    setDialogOpen(false)
  },
})

const handleStatusClick = (newStatus: string) => {
  setPendingStatus(newStatus)
  setDialogOpen(true)
}

// In header row:
{canEdit() && employee.status === 'ACTIVE' && (
  <Button
    variant="outlined"
    color="warning"
    startIcon={<BlockIcon />}
    onClick={() => handleStatusClick('INACTIVE')}
  >
    Deactivate
  </Button>
)}
{canEdit() && employee.status === 'INACTIVE' && (
  <Button
    variant="outlined"
    color="success"
    startIcon={<CheckCircleIcon />}
    onClick={() => handleStatusClick('ACTIVE')}
  >
    Activate
  </Button>
)}

// Confirmation dialog:
<Dialog open={dialogOpen} onClose={() => setDialogOpen(false)}>
  <DialogTitle>
    {pendingStatus === 'INACTIVE' ? 'Deactivate Employee?' : 'Activate Employee?'}
  </DialogTitle>
  <DialogContent>
    {pendingStatus === 'INACTIVE'
      ? `Deactivate ${employee.firstName} ${employee.lastName}? This employee will no longer appear in active lists.`
      : `Activate ${employee.firstName} ${employee.lastName}? This employee will reappear in active lists.`}
  </DialogContent>
  <DialogActions>
    <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
    <Button
      onClick={() => statusMutation.mutate(pendingStatus!)}
      color={pendingStatus === 'INACTIVE' ? 'warning' : 'success'}
      variant="contained"
      disabled={statusMutation.isPending}
    >
      {statusMutation.isPending ? 'Processing...' : 'Confirm'}
    </Button>
  </DialogActions>
</Dialog>

{/* Error display */}
{statusMutation.isError && (
  <Alert severity="error" sx={{ mt: 2 }}>
    Failed to update status: {(statusMutation.error as Error)?.message ?? 'Unknown error'}
  </Alert>
)}
```

**EmployeeListPage** — add status filter:

```tsx
import { ToggleButton, ToggleButtonGroup } from '@mui/material'

// State:
const [statusFilter, setStatusFilter] = useState<string>('ACTIVE')

// Query:
const { data, isLoading, isError, error, refetch } = useQuery({
  queryKey: ['employees', { page: paginationModel.page, size: paginationModel.pageSize, sortBy, sortDir, status: statusFilter }],
  queryFn: () =>
    employeesApi.list({
      page: paginationModel.page,
      size: paginationModel.pageSize,
      sortBy,
      sortDir,
      status: statusFilter,
    }),
})

// Reset page on filter change:
const handleStatusChange = (_: React.MouseEvent<HTMLElement>, newStatus: string | null) => {
  if (newStatus !== null) {
    setStatusFilter(newStatus)
    setPaginationModel((prev) => ({ ...prev, page: 0 }))
  }
}

// Filter UI above DataGrid:
<ToggleButtonGroup
  value={statusFilter}
  exclusive
  onChange={handleStatusChange}
  size="small"
  sx={{ mb: 2 }}
>
  <ToggleButton value="ACTIVE">Active</ToggleButton>
  <ToggleButton value="INACTIVE">Inactive</ToggleButton>
  <ToggleButton value="ALL">All</ToggleButton>
</ToggleButtonGroup>
```

**Frontend Test Pattern** — extend `EmployeeDetailPage.test.tsx`:

The tests need to mock `useMutation` from `@tanstack/react-query` for the status update. The existing test file already mocks `employeesApi` via `vi.hoisted()`. Add `mockUpdateStatus` to the hoisted block and add new mock to the `employeesApi` mock. Import `userEvent` for click interactions. Tests should verify:

1. Deactivate button renders for ACTIVE employee with ADMIN role
2. Activate button renders for INACTIVE employee with ADMIN role  
3. Confirmation dialog opens on button click
4. Confirm triggers mutation with correct status
5. Cancel closes dialog

### What's NOT in scope

- **Bulk deactivate/activate** — Single employee only per story AC
- **Delete employee** — Only soft-delete via status toggle; no hard delete
- **Audit trail for status changes** — `activity_logs` recording is future work
- **Status history** — Only current status, no history tracking
- **Email notifications on status change** — Future phase

### Previous Story Learnings

From Stories 2.1, 2.2, 2.3, 2.4 code reviews:

- Test files MUST use `vi.hoisted()` for mock factory variables
- Do NOT leave unused imports in test files
- Backend tests need `@ActiveProfiles("test")` with H2, `@SpringBootTest`, `@AutoConfigureMockMvc`
- `import static` for MockMvc request builders and result matchers
- Frontend tests need provider wrapping: `ThemeProvider`, `BrowserRouter`, `QueryClientProvider`
- Use `useRoleCheck().canEdit()` for role-gated buttons
- `@Transactional` (not readOnly) on mutating operations
- `ResponseStatusException` for HTTP errors (not custom exceptions)
- Reuse existing `mapToResponse()` helper — never duplicate DTO mapping
- Use `vi.mock('react-router-dom', ...)` with `useParams()` mock returning `{ id: 'test-id' }`
- Query key structure: `['employee', id]` for detail, `['employees', { page, size, sortBy, sortDir, status }]` for list
- `useMutation` for write operations, `queryClient.invalidateQueries` on success
- Import `patch` alongside `get`, `post` in test `MockMvcRequestBuilders`
- MUI icons: `Block as BlockIcon` (due to naming conflict with Block component), `CheckCircle as CheckCircleIcon`

### References

- [Source: _bmad-output/planning-artifacts/prd-simple-erp/epics-and-stories.md#Story 2.5] AC, story statement, estimation (2 points)
- [Source: _bmad-output/planning-artifacts/prd-simple-erp/prd.md#4.2] FR-EMP-04: Deactivate/activate employee records (soft delete)
- [Source: _bmad-output/planning-artifacts/architecture.md#4.4] Security: PATCH /api/* → MANAGER, ADMIN (not VIEWER)
- [Source: _bmad-output/planning-artifacts/architecture.md#4.5] API design: PATCH /api/employees/{id}/status
- [Source: _bmad-output/implementation-artifacts/simple-erp/backend/src/main/java/com/simpleerp/entity/Employee.java] Entity with status field
- [Source: _bmad-output/implementation-artifacts/simple-erp/backend/src/main/java/com/simpleerp/repository/EmployeeRepository.java] Repository (needs findByStatus)
- [Source: _bmad-output/implementation-artifacts/simple-erp/backend/src/main/java/com/simpleerp/service/EmployeeService.java] Service pattern, mapToResponse(), getEmployees()
- [Source: _bmad-output/implementation-artifacts/simple-erp/backend/src/main/java/com/simpleerp/controller/EmployeeController.java] Controller pattern (add PATCH + status param)
- [Source: _bmad-output/implementation-artifacts/simple-erp/backend/src/test/java/com/simpleerp/controller/EmployeeControllerTest.java] Test pattern (H2, MockMvc, JWT)
- [Source: _bmad-output/implementation-artifacts/simple-erp/frontend/src/api/employees.ts] API client pattern
- [Source: _bmad-output/implementation-artifacts/simple-erp/frontend/src/pages/Employees/EmployeeDetailPage.tsx] Detail page to modify
- [Source: _bmad-output/implementation-artifacts/simple-erp/frontend/src/pages/Employees/EmployeeListPage.tsx] List page to add filter
- [Source: _bmad-output/implementation-artifacts/simple-erp/frontend/src/pages/Employees/EmployeeDetailPage.test.tsx] Test pattern with vi.hoisted()
- [Source: _bmad-output/implementation-artifacts/simple-erp/frontend/src/hooks/useRoleCheck.ts] Role check hook
- [Source: _bmad-output/implementation-artifacts/simple-erp/frontend/src/types/employee.ts] Employee type with status field

## Dev Agent Record

### Agent Model Used

_To be filled by dev agent_

### Debug Log References

_To be filled by dev agent_

### Completion Notes List

_To be filled by dev agent_

### File List

_To be filled by dev agent_

### Change Log

- 2026-05-22: Story 2.5 created — ready for dev
