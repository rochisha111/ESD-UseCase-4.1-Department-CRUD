package edu.iiitb.academicerp.repository;

import edu.iiitb.academicerp.dto.DepartmentResponse;
import edu.iiitb.academicerp.entity.Department;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface DepartmentRepository extends JpaRepository<Department, Integer> {

    boolean existsByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCaseAndDepartmentIdNot(String name, Integer departmentId);

    /** Departments with their employee count, optionally filtered by name. */
    @Query("select new edu.iiitb.academicerp.dto.DepartmentResponse("
            + "d.departmentId, d.name, d.capacity, count(e)) "
            + "from Department d left join d.employees e "
            + "where lower(d.name) like lower(concat('%', :q, '%')) "
            + "group by d.departmentId, d.name, d.capacity "
            + "order by d.name")
    List<DepartmentResponse> search(@Param("q") String q);

    @Query("select new edu.iiitb.academicerp.dto.DepartmentResponse("
            + "d.departmentId, d.name, d.capacity, count(e)) "
            + "from Department d left join d.employees e "
            + "where d.departmentId = :id "
            + "group by d.departmentId, d.name, d.capacity")
    Optional<DepartmentResponse> findSummaryById(@Param("id") Integer id);
}
