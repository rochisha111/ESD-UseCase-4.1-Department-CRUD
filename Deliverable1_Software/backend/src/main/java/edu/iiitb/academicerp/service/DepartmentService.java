package edu.iiitb.academicerp.service;

import edu.iiitb.academicerp.dto.DepartmentRequest;
import edu.iiitb.academicerp.dto.DepartmentResponse;
import edu.iiitb.academicerp.dto.EmployeeResponse;
import edu.iiitb.academicerp.entity.Department;
import edu.iiitb.academicerp.exception.BusinessRuleException;
import edu.iiitb.academicerp.exception.DuplicateResourceException;
import edu.iiitb.academicerp.exception.ResourceNotFoundException;
import edu.iiitb.academicerp.repository.DepartmentRepository;
import edu.iiitb.academicerp.repository.EmployeeRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/** Business rules for use case 4.1 (Department CRUD). */
@Service
public class DepartmentService {

    private final DepartmentRepository departments;
    private final EmployeeRepository employees;

    public DepartmentService(DepartmentRepository departments, EmployeeRepository employees) {
        this.departments = departments;
        this.employees = employees;
    }

    @Transactional(readOnly = true)
    public List<DepartmentResponse> list(String query) {
        String q = (query == null) ? "" : query.trim();
        return departments.search(q);
    }

    @Transactional(readOnly = true)
    public DepartmentResponse get(Integer id) {
        return departments.findSummaryById(id).orElseThrow(() -> notFound(id));
    }

    /** Read: all employees of one department. */
    @Transactional(readOnly = true)
    public List<EmployeeResponse> employeesOf(Integer id) {
        if (!departments.existsById(id)) {
            throw notFound(id);
        }
        return employees.findByDepartment_DepartmentIdOrderByFirstNameAscLastNameAsc(id)
                .stream().map(EmployeeResponse::from).toList();
    }

    @Transactional
    public DepartmentResponse create(DepartmentRequest req) {
        if (departments.existsByNameIgnoreCase(req.name())) {
            throw duplicate(req.name());
        }
        Department saved = departments.saveAndFlush(new Department(req.name(), req.capacity()));
        return new DepartmentResponse(saved.getDepartmentId(), saved.getName(), saved.getCapacity(), 0L);
    }

    @Transactional
    public DepartmentResponse update(Integer id, DepartmentRequest req) {
        Department dept = departments.findById(id).orElseThrow(() -> notFound(id));

        if (departments.existsByNameIgnoreCaseAndDepartmentIdNot(req.name(), id)) {
            throw duplicate(req.name());
        }
        long current = employees.countByDepartment_DepartmentId(id);
        if (req.capacity() < current) {
            throw new BusinessRuleException("capacity", "Capacity cannot be lower than the " + current
                    + " employee(s) already in this department.");
        }
        dept.setName(req.name());
        dept.setCapacity(req.capacity());
        departments.saveAndFlush(dept);
        return new DepartmentResponse(id, dept.getName(), dept.getCapacity(), current);
    }

    @Transactional
    public void delete(Integer id) {
        Department dept = departments.findById(id).orElseThrow(() -> notFound(id));
        long current = employees.countByDepartment_DepartmentId(id);
        if (current > 0) {
            throw new BusinessRuleException("Cannot delete '" + dept.getName() + "': it still has "
                    + current + " employee(s). Move or remove them first.");
        }
        departments.delete(dept);
        departments.flush();
    }

    private ResourceNotFoundException notFound(Integer id) {
        return new ResourceNotFoundException("Department " + id + " does not exist. It may have been deleted.");
    }

    private DuplicateResourceException duplicate(String name) {
        return new DuplicateResourceException("name", "A department named '" + name + "' already exists.");
    }
}
