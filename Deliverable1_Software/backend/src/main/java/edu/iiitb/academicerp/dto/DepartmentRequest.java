package edu.iiitb.academicerp.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** Body of POST /api/departments and PUT /api/departments/{id}. */
public record DepartmentRequest(

        @NotBlank(message = "Department name is required")
        @Size(max = 50, message = "Department name must be at most 50 characters")
        @Pattern(regexp = "^[A-Za-z0-9][A-Za-z0-9 &,.'()\\-]*$",
                 message = "Department name must start with a letter or digit and may only contain "
                         + "letters, digits, spaces and & , . ' ( ) -")
        String name,

        @NotNull(message = "Capacity is required")
        @Min(value = 1, message = "Capacity must be at least 1")
        @Max(value = 10000, message = "Capacity must be at most 10000")
        Integer capacity) {

    /** Trim before validation so "  Admin " is treated as "Admin". */
    public DepartmentRequest {
        name = (name == null) ? null : name.trim().replaceAll("\\s+", " ");
    }
}
