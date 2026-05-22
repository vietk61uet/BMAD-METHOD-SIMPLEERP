package com.simpleerp.service;

import com.simpleerp.dto.request.CreateEmployeeRequest;
import com.simpleerp.dto.response.EmployeeResponse;
import com.simpleerp.entity.Employee;
import com.simpleerp.repository.EmployeeRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@Service
public class EmployeeService {

    private final EmployeeRepository employeeRepository;

    public EmployeeService(EmployeeRepository employeeRepository) {
        this.employeeRepository = employeeRepository;
    }

    @Transactional
    public EmployeeResponse createEmployee(CreateEmployeeRequest request) {
        if (employeeRepository.existsByEmployeeId(request.getEmployeeId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Employee ID '" + request.getEmployeeId() + "' already exists");
        }

        if (employeeRepository.existsByEmail(request.getEmail())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Email '" + request.getEmail() + "' already exists");
        }

        Employee employee = Employee.builder()
                .employeeId(request.getEmployeeId())
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getEmail())
                .phone(request.getPhone())
                .hireDate(request.getHireDate())
                .position(request.getPosition())
                .departmentId(parseDepartmentId(request.getDepartmentId()))
                .status("ACTIVE")
                .address(request.getAddress())
                .city(request.getCity())
                .state(request.getState())
                .zip(request.getZip())
                .country(request.getCountry())
                .emergencyContactName(request.getEmergencyContactName())
                .emergencyContactRelationship(request.getEmergencyContactRelationship())
                .emergencyContactPhone(request.getEmergencyContactPhone())
                .build();

        Employee saved = employeeRepository.save(employee);

        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getById(UUID id) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Employee not found with id: " + id));
        return Map.of("success", true, "data", mapToResponse(employee));
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getEmployees(int page, int size, String sortBy, String sortDir) {
        Set<String> allowedSort = Set.of("lastName", "firstName", "email", "employeeId", "position", "hireDate", "status");
        if (!allowedSort.contains(sortBy)) {
            sortBy = "lastName";
        }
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

    private UUID parseDepartmentId(String departmentId) {
        if (departmentId == null || departmentId.isBlank()) {
            return null;
        }
        try {
            return UUID.fromString(departmentId);
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Invalid department ID: '" + departmentId + "' is not a valid UUID");
        }
    }

    private EmployeeResponse mapToResponse(Employee employee) {
        return EmployeeResponse.builder()
                .id(employee.getId())
                .employeeId(employee.getEmployeeId())
                .firstName(employee.getFirstName())
                .lastName(employee.getLastName())
                .email(employee.getEmail())
                .phone(employee.getPhone())
                .hireDate(employee.getHireDate())
                .position(employee.getPosition())
                .departmentId(employee.getDepartmentId() != null ? employee.getDepartmentId().toString() : null)
                .status(employee.getStatus())
                .address(employee.getAddress())
                .city(employee.getCity())
                .state(employee.getState())
                .zip(employee.getZip())
                .country(employee.getCountry())
                .emergencyContactName(employee.getEmergencyContactName())
                .emergencyContactRelationship(employee.getEmergencyContactRelationship())
                .emergencyContactPhone(employee.getEmergencyContactPhone())
                .createdAt(employee.getCreatedAt())
                .build();
    }
}
