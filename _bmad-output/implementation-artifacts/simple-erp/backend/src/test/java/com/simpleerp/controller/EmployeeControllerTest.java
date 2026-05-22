package com.simpleerp.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.simpleerp.dto.request.CreateEmployeeRequest;
import com.simpleerp.entity.Employee;
import com.simpleerp.entity.Role;
import com.simpleerp.entity.User;
import com.simpleerp.repository.EmployeeRepository;
import com.simpleerp.repository.UserRepository;
import com.simpleerp.security.JwtTokenProvider;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class EmployeeControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JwtTokenProvider jwtTokenProvider;

    @Autowired
    private EmployeeRepository employeeRepository;

    @MockBean
    private UserRepository userRepository;

    @Autowired
    private ObjectMapper objectMapper;

    @AfterEach
    void tearDown() {
        employeeRepository.deleteAll();
    }

    private String createAdminToken() {
        Role adminRole = new Role();
        adminRole.setId(UUID.randomUUID());
        adminRole.setName("ADMIN");

        User user = User.builder()
                .id(UUID.randomUUID())
                .username("admin-test")
                .passwordHash("$2a$12$hashed")
                .firstName("Admin")
                .lastName("Test")
                .email("admin-test@example.com")
                .isActive(true)
                .roles(Set.of(adminRole))
                .build();

        when(userRepository.findByUsername("admin-test")).thenReturn(Optional.of(user));

        return jwtTokenProvider.createToken(
                "admin-test", user.getId(), user.getEmail(),
                user.getFirstName(), user.getLastName(),
                List.of("ADMIN"));
    }

    @Test
    void shouldCreateEmployeeAndReturn201() throws Exception {
        String token = createAdminToken();

        CreateEmployeeRequest request = CreateEmployeeRequest.builder()
                .employeeId("EMP-001")
                .firstName("John")
                .lastName("Doe")
                .email("john.doe@example.com")
                .hireDate(LocalDate.of(2024, 1, 15))
                .position("Software Engineer")
                .phone("555-0100")
                .departmentId(null)
                .build();

        mockMvc.perform(post("/api/employees")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.employeeId").value("EMP-001"))
                .andExpect(jsonPath("$.data.firstName").value("John"))
                .andExpect(jsonPath("$.data.lastName").value("Doe"))
                .andExpect(jsonPath("$.data.email").value("john.doe@example.com"))
                .andExpect(jsonPath("$.data.position").value("Software Engineer"))
                .andExpect(jsonPath("$.data.status").value("ACTIVE"))
                .andExpect(jsonPath("$.data.id").exists());
    }

    @Test
    void shouldReturn409OnDuplicateEmployeeId() throws Exception {
        String token = createAdminToken();

        CreateEmployeeRequest request = CreateEmployeeRequest.builder()
                .employeeId("EMP-001")
                .firstName("John")
                .lastName("Doe")
                .email("john.doe@example.com")
                .hireDate(LocalDate.of(2024, 1, 15))
                .position("Software Engineer")
                .build();

        mockMvc.perform(post("/api/employees")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated());

        CreateEmployeeRequest duplicateRequest = CreateEmployeeRequest.builder()
                .employeeId("EMP-001")
                .firstName("Jane")
                .lastName("Smith")
                .email("jane.smith@example.com")
                .hireDate(LocalDate.of(2024, 2, 1))
                .position("Manager")
                .build();

        mockMvc.perform(post("/api/employees")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(duplicateRequest)))
                .andExpect(status().isConflict());
    }

    @Test
    void shouldReturn400OnInvalidEmail() throws Exception {
        String token = createAdminToken();

        CreateEmployeeRequest request = CreateEmployeeRequest.builder()
                .employeeId("EMP-002")
                .firstName("John")
                .lastName("Doe")
                .email("not-an-email")
                .hireDate(LocalDate.of(2024, 1, 15))
                .position("Software Engineer")
                .build();

        mockMvc.perform(post("/api/employees")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void shouldReturn400OnMissingRequiredFields() throws Exception {
        String token = createAdminToken();

        CreateEmployeeRequest request = CreateEmployeeRequest.builder()
                .employeeId("")
                .firstName("")
                .lastName("")
                .email("")
                .hireDate(null)
                .position("")
                .build();

        mockMvc.perform(post("/api/employees")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void shouldReturnPaginatedEmployeeList() throws Exception {
        String token = createAdminToken();

        Employee emp1 = Employee.builder()
                .employeeId("EMP-001")
                .firstName("John")
                .lastName("Doe")
                .email("john@example.com")
                .hireDate(LocalDate.of(2024, 1, 15))
                .position("Engineer")
                .status("ACTIVE")
                .build();

        Employee emp2 = Employee.builder()
                .employeeId("EMP-002")
                .firstName("Jane")
                .lastName("Smith")
                .email("jane@example.com")
                .hireDate(LocalDate.of(2024, 2, 1))
                .position("Manager")
                .status("ACTIVE")
                .build();

        employeeRepository.save(emp1);
        employeeRepository.save(emp2);

        mockMvc.perform(get("/api/employees")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .param("page", "0")
                        .param("size", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data").isArray())
                .andExpect(jsonPath("$.data.length()").value(2))
                .andExpect(jsonPath("$.meta.page").value(0))
                .andExpect(jsonPath("$.meta.size").value(10))
                .andExpect(jsonPath("$.meta.total").value(2));
    }

    @Test
    void shouldReturnEmptyListWhenNoEmployees() throws Exception {
        String token = createAdminToken();

        mockMvc.perform(get("/api/employees")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data").isArray())
                .andExpect(jsonPath("$.data.length()").value(0))
                .andExpect(jsonPath("$.meta.total").value(0));
    }

    @Test
    void shouldSortEmployeesByRequestedField() throws Exception {
        String token = createAdminToken();

        Employee empA = Employee.builder()
                .employeeId("EMP-001")
                .firstName("Alice")
                .lastName("Brown")
                .email("alice@example.com")
                .hireDate(LocalDate.of(2024, 1, 15))
                .position("Analyst")
                .status("ACTIVE")
                .build();

        Employee empB = Employee.builder()
                .employeeId("EMP-002")
                .firstName("Bob")
                .lastName("Anderson")
                .email("bob@example.com")
                .hireDate(LocalDate.of(2024, 2, 1))
                .position("Developer")
                .status("ACTIVE")
                .build();

        employeeRepository.save(empA);
        employeeRepository.save(empB);

        mockMvc.perform(get("/api/employees")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .param("sortBy", "firstName")
                        .param("sortDir", "asc"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].firstName").value("Alice"))
                .andExpect(jsonPath("$.data[1].firstName").value("Bob"));
    }

    @Test
    void shouldPaginateEmployees() throws Exception {
        String token = createAdminToken();

        for (int i = 1; i <= 15; i++) {
            Employee emp = Employee.builder()
                    .employeeId("EMP-" + String.format("%03d", i))
                    .firstName("First" + i)
                    .lastName("Last" + i)
                    .email("emp" + i + "@example.com")
                    .hireDate(LocalDate.of(2024, 1, 1))
                    .position("Staff")
                    .status("ACTIVE")
                    .build();
            employeeRepository.save(emp);
        }

        mockMvc.perform(get("/api/employees")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .param("page", "0")
                        .param("size", "5"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(5))
                .andExpect(jsonPath("$.meta.page").value(0))
                .andExpect(jsonPath("$.meta.size").value(5))
                .andExpect(jsonPath("$.meta.total").value(15));
    }

    @Test
    void shouldReturn401WhenNotAuthenticated() throws Exception {
        mockMvc.perform(get("/api/employees"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void shouldReturnEmployeeById() throws Exception {
        String token = createAdminToken();

        Employee emp = Employee.builder()
                .employeeId("EMP-001")
                .firstName("John")
                .lastName("Doe")
                .email("john@example.com")
                .phone("555-0100")
                .hireDate(LocalDate.of(2024, 1, 15))
                .position("Software Engineer")
                .status("ACTIVE")
                .address("123 Main St")
                .city("Springfield")
                .state("IL")
                .zip("62701")
                .country("USA")
                .emergencyContactName("Jane Doe")
                .emergencyContactRelationship("Spouse")
                .emergencyContactPhone("555-0200")
                .build();

        Employee saved = employeeRepository.save(emp);

        mockMvc.perform(get("/api/employees/{id}", saved.getId())
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.firstName").value("John"))
                .andExpect(jsonPath("$.data.lastName").value("Doe"))
                .andExpect(jsonPath("$.data.email").value("john@example.com"))
                .andExpect(jsonPath("$.data.phone").value("555-0100"))
                .andExpect(jsonPath("$.data.position").value("Software Engineer"))
                .andExpect(jsonPath("$.data.status").value("ACTIVE"))
                .andExpect(jsonPath("$.data.address").value("123 Main St"))
                .andExpect(jsonPath("$.data.city").value("Springfield"))
                .andExpect(jsonPath("$.data.state").value("IL"))
                .andExpect(jsonPath("$.data.zip").value("62701"))
                .andExpect(jsonPath("$.data.country").value("USA"))
                .andExpect(jsonPath("$.data.emergencyContactName").value("Jane Doe"))
                .andExpect(jsonPath("$.data.emergencyContactRelationship").value("Spouse"))
                .andExpect(jsonPath("$.data.emergencyContactPhone").value("555-0200"))
                .andExpect(jsonPath("$.data.id").value(saved.getId().toString()))
                .andExpect(jsonPath("$.data.employeeId").value("EMP-001"));
    }

    @Test
    void shouldReturn404ForNonExistentEmployee() throws Exception {
        String token = createAdminToken();

        mockMvc.perform(get("/api/employees/{id}", UUID.randomUUID())
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isNotFound());
    }

    @Test
    void shouldReturn401WhenGettingByIdWithoutToken() throws Exception {
        Employee emp = Employee.builder()
                .employeeId("EMP-001").firstName("John").lastName("Doe")
                .email("john@example.com").hireDate(LocalDate.of(2024, 1, 15))
                .position("Engineer").status("ACTIVE").build();
        UUID id = employeeRepository.save(emp).getId();

        mockMvc.perform(get("/api/employees/{id}", id))
                .andExpect(status().isUnauthorized());
    }
}
