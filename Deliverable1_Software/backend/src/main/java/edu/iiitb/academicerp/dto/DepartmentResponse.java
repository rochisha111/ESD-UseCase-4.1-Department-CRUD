package edu.iiitb.academicerp.dto;

/** A department together with the number of employees currently in it. */
public record DepartmentResponse(Integer departmentId, String name, Integer capacity, Long employeeCount) {
}
