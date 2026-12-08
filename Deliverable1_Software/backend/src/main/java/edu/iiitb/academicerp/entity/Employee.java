package edu.iiitb.academicerp.entity;

import jakarta.persistence.*;

/** Read-only view of an employee for use case 4.1 (employees are managed in use case 4.2). */
@Entity
@Table(name = "employees")
public class Employee {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "employee_id")
    private Integer employeeId;

    @Column(name = "first_name", nullable = false, length = 50)
    private String firstName;

    @Column(name = "last_name", nullable = false, length = 50)
    private String lastName;

    @Column(name = "email", nullable = false, unique = true, length = 100)
    private String email;

    @Column(name = "title", length = 60)
    private String title;

    @Column(name = "photograph_path", length = 255)
    private String photographPath;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "department_id", nullable = false)
    private Department department;

    protected Employee() {
    }

    public Integer getEmployeeId() { return employeeId; }
    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public String getEmail() { return email; }
    public String getTitle() { return title; }
    public String getPhotographPath() { return photographPath; }
    public Department getDepartment() { return department; }
}
