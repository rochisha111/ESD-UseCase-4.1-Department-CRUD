package edu.iiitb.academicerp.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "role")
public class Role {

    public static final String ADMIN = "ADMIN";
    public static final String USER = "USER";

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "role_id")
    private Integer roleId;

    @Column(name = "role_name", nullable = false, unique = true, length = 20)
    private String roleName;

    protected Role() {
    }

    public Integer getRoleId() { return roleId; }
    public String getRoleName() { return roleName; }
}
