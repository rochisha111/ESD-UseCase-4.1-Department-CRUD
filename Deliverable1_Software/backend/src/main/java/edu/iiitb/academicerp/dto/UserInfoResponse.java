package edu.iiitb.academicerp.dto;

/** The logged-in user as shown by the front-end. */
public record UserInfoResponse(String email, String name, String picture, String role) {
}
