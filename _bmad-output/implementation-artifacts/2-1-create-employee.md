# Story 2.1: Create Employee

Status: done

## Story

As an admin or manager,
I want to create a new employee record,
so that employee information is stored in the system.

## Acceptance Criteria

1. Form with all required fields: first name, last name, email, employee ID, hire date, position
2. Optional fields: phone, department, address, emergency contact
3. Email validation (unique, valid format)
4. Employee ID validation (unique)
5. Hire date picker with calendar
6. Success message and redirect to employee list
7. Record appears in employee list immediately

## Tasks / Subtasks

### Backend Tasks

- [x] Task 1: Create Employee JPA entity
  - [x] 1.1 Create `entity/Employee.java` with all fields mapped to `employees` table
  - [x] 1.2 Fields: id (UUID), userId, employeeId, firstName, lastName, email, phone, hireDate, position, departmentId, status, address, city, state, zip, country, emergencyContactName, emergencyContactRelationship, emergencyContactPhone
  - [x] 1.3 Audit fields: createdAt, updatedAt (auto-managed via @PrePersist/@PreUpdate)
  - [x] 1.4 Use Lombok @Data, @Builder, @NoArgsConstructor, @AllArgsConstructor

- [x] Task 2: Create EmployeeRepository
  - [x] 2.1 Create `repository/EmployeeRepository.java` extending `JpaRepository<Employee, UUID>`
  - [x] 2.2 `findByEmployeeId(String employeeId)` — for unique ID validation
  - [x] 2.3 `findByEmail(String email)` — for unique email validation
  - [x] 2.4 `existsByEmployeeId(String employeeId)` — fast existence check
  - [x] 2.5 `existsByEmail(String email)` — fast existence check

- [x] Task 3: Create Employee DTOs
  - [x] 3.1 Create `dto/request/CreateEmployeeRequest.java` with all fields + `@NotBlank`/`@Email`/`@NotNull` validation
  - [x] 3.2 Create `dto/response/EmployeeResponse.java` with all fields for API response
  - [x] 3.3 Use Lombok @Builder pattern consistent with existing DTOs

- [x] Task 4: Create EmployeeService
  - [x] 4.1 Create `service/EmployeeService.java` with `createEmployee(CreateEmployeeRequest)` method
  - [x] 4.2 Validate employeeId uniqueness — throw custom `DuplicateEmployeeIdException` if taken
  - [x] 4.3 Validate email uniqueness — throw custom `DuplicateEmailException` if taken
  - [x] 4.4 Map DTO → Entity, save, return EmployeeResponse
  - [x] 4.5 Set initial status to ACTIVE

- [x] Task 5: Create EmployeeController
  - [x] 5.1 Create `controller/EmployeeController.java` with `@RequestMapping("/api/employees")`
  - [x] 5.2 `POST /api/employees` — create employee endpoint
  - [x] 5.3 Return 201 Created with EmployeeResponse on success
  - [x] 5.4 Return 409 Conflict on duplicate employeeId or email
  - [x] 5.5 Return 400 Bad Request on validation errors
  - [x] 5.6 Write integration test: valid data → 201
  - [x] 5.7 Write integration test: duplicate employeeId → 409
  - [x] 5.8 Write integration test: invalid email → 400

### Frontend Tasks

- [x] Task 6: Create Employee TypeScript types
  - [x] 6.1 Create `types/employee.ts` with `Employee`, `CreateEmployeeRequest` interfaces
  - [x] 6.2 Fields match backend DTO structure exactly

- [x] Task 7: Create Employee API client
  - [x] 7.1 Create `api/employees.ts` with `createEmployee(data: CreateEmployeeRequest)` function
  - [x] 7.2 Function calls `api.post<EmployeeResponse>('/employees', data)`

- [x] Task 8: Build EmployeeFormPage with React Hook Form + Zod
  - [x] 8.1 Create Zod validation schema for all required + optional fields
  - [x] 8.2 Required fields with validators: firstName, lastName, email (email format), employeeId, hireDate, position
  - [x] 8.3 Optional fields: phone, department, address, city, state, zip, country, emergencyContactName, emergencyContactRelationship, emergencyContactPhone
  - [x] 8.4 Use MUI DatePicker for hireDate field
  - [x] 8.5 Form layout: 4 sections
  - [x] 8.6 Submit calls API
  - [x] 8.7 Navigate to /employees on success
  - [x] 8.8 Handle backend validation errors
  - [x] 8.9 Loading state on submit button
  - [x] 8.10 Write unit test: form renders required fields
  - [x] 8.11 Write unit test: form validates required fields

## Dev Notes

### Architecture Context

This is the **first full-stack CRUD story** — backend entity, repository, service, controller + frontend form. The employee database table and routing/stubs already exist. This story builds the real implementation.

**Already built:**
- ✅ `employees` table in PostgreSQL (V1__init_schema.sql) — all columns defined, indexes created
- ✅ `EmployeeFormPage.tsx` (stub) — routing to `/employees/new` and `/employees/:id/edit`, role-gated
- ✅ `EmployeeListPage.tsx` (stub) — "Add Employee" button with canEdit() gate
- ✅ Backend security: POST/PUT/PATCH/DELETE restricted to ADMIN+MANAGER roles
- ✅ Frontend RBAC: `useRoleCheck()` with `canEdit()`, `RoleGuard` component

**What this story builds:**
- ❌ Backend: Employee entity, repository, service, controller, DTOs — all new
- ❌ Frontend: Employee types, API client, full form with validation — all new

### Backend Implementation Pattern

Follow existing patterns from AuthController / User entity:

**Entity pattern** (like `User.java`):
```java
@Entity
@Table(name = "employees")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class Employee {
    @Id @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    // ... fields with @Column mappings
    @PrePersist void prePersist() { createdAt = LocalDateTime.now(); updatedAt = LocalDateTime.now(); }
    @PreUpdate void preUpdate() { updatedAt = LocalDateTime.now(); }
}
```

**Controller pattern** (like `AuthController.java`):
```java
@RestController
@RequestMapping("/api/employees")
public class EmployeeController {
    private final EmployeeService employeeService;
    // constructor injection
    @PostMapping
    public ResponseEntity<ApiResponse<EmployeeResponse>> create(@Valid @RequestBody CreateEmployeeRequest request) {
        // delegate to service, return 201
    }
}
```

**Response format** — consistent with existing API:
```json
{ "success": true, "data": { ... } }
```

### Frontend Implementation Pattern

**Form pattern** — React Hook Form + Zod + MUI:
```tsx
const schema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  // ...
})

const { register, handleSubmit, formState: { errors } } = useForm({
  resolver: zodResolver(schema)
})
```

**API pattern** (like `api/auth.ts`):
```typescript
export const employeesApi = {
  create: (data: CreateEmployeeRequest) =>
    api.post<ApiResponse<EmployeeResponse>>('/employees', data),
}
```

### Existing Files to Modify

**Backend (all new):**
- `backend/src/main/java/com/simpleerp/entity/Employee.java` — Create
- `backend/src/main/java/com/simpleerp/repository/EmployeeRepository.java` — Create
- `backend/src/main/java/com/simpleerp/dto/request/CreateEmployeeRequest.java` — Create
- `backend/src/main/java/com/simpleerp/dto/response/EmployeeResponse.java` — Create
- `backend/src/main/java/com/simpleerp/service/EmployeeService.java` — Create
- `backend/src/main/java/com/simpleerp/controller/EmployeeController.java` — Create
- `backend/src/test/java/com/simpleerp/controller/EmployeeControllerTest.java` — Create

**Frontend (new + modified):**
- `frontend/src/types/employee.ts` — Create
- `frontend/src/api/employees.ts` — Create
- `frontend/src/pages/Employees/EmployeeFormPage.tsx` — Rewrite (currently stub)
- `frontend/src/pages/Employees/EmployeeFormPage.test.tsx` — Create

### What's NOT in scope

- **Employee list/detail UI** — Stories 2.2, 2.3
- **Employee list API (GET /api/employees)** — Story 2.2 backend
- **Edit employee** — Story 2.4
- **Edit employee API (PUT /api/employees/{id})** — Story 2.4
- **Department dropdown (loaded from API)** — Use text field for now, department entity exists
- **Image/avatar upload** — Not in scope for employee

### References

- [Source: _bmad-output/planning-artifacts/prd-simple-erp/epics-and-stories.md] Story 2.1 acceptance criteria and fields
- [Source: _bmad-output/planning-artifacts/prd-simple-erp/prd.md] FR-EMP-01: Create employee requirements
- [Source: _bmad-output/planning-artifacts/architecture.md] Backend: Controller→Service→Repository pattern, Frontend: React Hook Form + Zod
- [Source: _bmad-output/implementation-artifacts/simple-erp/backend/src/main/resources/db/migration/V1__init_schema.sql] Employee table DDL
- [Source: _bmad-output/implementation-artifacts/simple-erp/backend/src/main/java/com/simpleerp/entity/User.java] Entity pattern to follow
- [Source: _bmad-output/implementation-artifacts/simple-erp/backend/src/main/java/com/simpleerp/controller/AuthController.java] Controller pattern to follow
- [Source: _bmad-output/implementation-artifacts/simple-erp/frontend/src/api/auth.ts] API client pattern to follow
- [Source: _bmad-output/implementation-artifacts/simple-erp/frontend/src/pages/Employees/EmployeeFormPage.tsx] Current stub to replace

### Previous Story Learnings

From Epic 1 code reviews:
- Test files must use `vi.hoisted()` for mock factory variables
- Do NOT leave unused imports in test files
- Backend tests needing Spring context use `@ActiveProfiles("test")` with H2
- Security tests use `@WithMockUser(roles = {"ADMIN"})` for role-based testing
- Frontend form tests use `@testing-library/react` with `userEvent`
- Use `RoleConstants` for role strings, not hardcoded values
- Tests should import real modules (not simulate logic inline)

### Review Findings

- [x] [Review][Patch] UUID parsing without try-catch [EmployeeService.java:32] — Fixed: extracted `parseDepartmentId()` helper method with try-catch that returns 400 on invalid UUID.
- [x] [Review][Patch] setTimeout for navigation can leak on unmount [EmployeeFormPage.tsx:97] — Fixed: moved navigation to `useEffect` with cleanup timer, navigates only when `success` state changes.
- [x] [Review][Defer] Duplicate checks not atomic [EmployeeService.java:27-33] — Two separate `existsBy` calls have a race condition. Acceptable for MVP — database unique constraint will catch duplicates at save time. Can be hardened later with `DataIntegrityViolationException` handling.
- [x] [Review][Defer] Employee status field lacks @Enumerated [Employee.java:58] — No enum validation on the `status` field. Builder defaults to "ACTIVE" and the DB has a CHECK constraint, but any string can be set programmatically. Add `@Enumerated(EnumType.STRING)` when an EmployeeStatus enum is created.
- [x] [Review][Defer] AC 7 partially addressed — Navigating to /employees works but the list page is a stub. Full verification requires Story 2.2 (View Employee List).

## Dev Agent Record

### Agent Model Used

Claude (CommandCodeBot)

### Debug Log References

N/A — all tests passed. Fixed existing test expectations (404→400/405) when EmployeeController was added.

### Completion Notes List

✅ Tasks 1-2: Created Employee JPA entity (17 mapped columns, audit fields, @PrePersist/@PreUpdate) + EmployeeRepository (5 query methods).
✅ Tasks 3-4: Created CreateEmployeeRequest (Jakarta validation) and EmployeeResponse DTOs + EmployeeService with duplicate uniqueness checks via ResponseStatusException.
✅ Task 5: Created EmployeeController with POST /api/employees → 201 Created / 409 Conflict / 400 validation. Wrote EmployeeControllerTest (4 tests: create 201, duplicate 409, invalid email 400, missing fields 400).
✅ Tasks 6-7: Created types/employee.ts (4 interfaces) + api/employees.ts with create().
✅ Task 8: Built full EmployeeFormPage — 4-section layout (Personal/Employment/Address/Emergency), React Hook Form + Zod validation, MUI DatePicker for hireDate, loading states, error handling, success snackbar. Created EmployeeFormPage.test.tsx (5 tests).
Fixed: RoleBasedAccessControlTest and JwtAuthenticationFilterTest — updated expectations from 404→405 GET, 404→400 POST since EmployeeController now exists.

### File List

- `backend/src/main/java/com/simpleerp/entity/Employee.java` — Created: JPA entity
- `backend/src/main/java/com/simpleerp/repository/EmployeeRepository.java` — Created: Spring Data repository
- `backend/src/main/java/com/simpleerp/dto/request/CreateEmployeeRequest.java` — Created: request DTO
- `backend/src/main/java/com/simpleerp/dto/response/EmployeeResponse.java` — Created: response DTO
- `backend/src/main/java/com/simpleerp/service/EmployeeService.java` — Created: business logic
- `backend/src/main/java/com/simpleerp/controller/EmployeeController.java` — Created: REST controller
- `backend/src/test/java/com/simpleerp/controller/EmployeeControllerTest.java` — Created: 4 integration tests
- `backend/src/test/java/com/simpleerp/config/RoleBasedAccessControlTest.java` — Updated test expectations (modified)
- `backend/src/test/java/com/simpleerp/security/JwtAuthenticationFilterTest.java` — Updated test name + expectation (modified)
- `frontend/src/types/employee.ts` — Created: TypeScript interfaces
- `frontend/src/api/employees.ts` — Created: API client
- `frontend/src/pages/Employees/EmployeeFormPage.tsx` — Rewrote from stub to full form (modified)
- `frontend/src/pages/Employees/EmployeeFormPage.test.tsx` — Created: 5 unit tests

### Change Log

- 2026-05-21: Completed full-stack Create Employee. Backend: entity → repository → service → controller → DTOs → 4 integration tests. Frontend: types → API client → full form with 4 sections, Zod validation, MUI DatePicker, error handling, loading states, 5 unit tests. All 72 tests pass.
