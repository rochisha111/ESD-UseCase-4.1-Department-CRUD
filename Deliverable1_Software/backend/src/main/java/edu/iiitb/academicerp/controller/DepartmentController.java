package edu.iiitb.academicerp.controller;

import edu.iiitb.academicerp.dto.DepartmentRequest;
import edu.iiitb.academicerp.dto.DepartmentResponse;
import edu.iiitb.academicerp.dto.EmployeeResponse;
import edu.iiitb.academicerp.service.DepartmentService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;

/**
 * REST API for use case 4.1. Access rules live in SecurityConfig:
 * GET = ADMIN or USER, POST/PUT/DELETE = ADMIN only.
 */
@RestController
@RequestMapping("/api/departments")
public class DepartmentController {

    private final DepartmentService service;

    public DepartmentController(DepartmentService service) {
        this.service = service;
    }

    @GetMapping
    public List<DepartmentResponse> list(@RequestParam(name = "q", required = false) String q) {
        return service.list(q);
    }

    @GetMapping("/{id}")
    public DepartmentResponse get(@PathVariable Integer id) {
        return service.get(id);
    }

    @GetMapping("/{id}/employees")
    public List<EmployeeResponse> employees(@PathVariable Integer id) {
        return service.employeesOf(id);
    }

    @PostMapping
    public ResponseEntity<DepartmentResponse> create(@Valid @RequestBody DepartmentRequest request) {
        DepartmentResponse created = service.create(request);
        return ResponseEntity.created(URI.create("/api/departments/" + created.departmentId())).body(created);
    }

    @PutMapping("/{id}")
    public DepartmentResponse update(@PathVariable Integer id, @Valid @RequestBody DepartmentRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Integer id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
