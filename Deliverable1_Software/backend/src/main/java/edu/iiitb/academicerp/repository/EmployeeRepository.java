package edu.iiitb.academicerp.repository;

import edu.iiitb.academicerp.entity.Employee;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EmployeeRepository extends JpaRepository<Employee, Integer> {

    List<Employee> findByDepartment_DepartmentIdOrderByFirstNameAscLastNameAsc(Integer departmentId);

    long countByDepartment_DepartmentId(Integer departmentId);
}
