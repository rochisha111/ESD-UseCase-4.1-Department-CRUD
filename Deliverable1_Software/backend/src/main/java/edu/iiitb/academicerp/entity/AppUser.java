package edu.iiitb.academicerp.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "app_user")
public class AppUser {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "user_id")
    private Integer userId;

    @Column(name = "email", nullable = false, unique = true, length = 100)
    private String email;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "role_id", nullable = false)
    private Role role;

    protected AppUser() {
    }

    public AppUser(String email, Role role) {
        this.email = email;
        this.role = role;
    }

    public Integer getUserId() { return userId; }
    public String getEmail() { return email; }
    public Role getRole() { return role; }
}
