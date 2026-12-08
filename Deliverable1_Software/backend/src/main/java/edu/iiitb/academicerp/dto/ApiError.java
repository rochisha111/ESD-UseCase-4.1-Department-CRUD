package edu.iiitb.academicerp.dto;

import java.time.Instant;
import java.util.Map;

/** Uniform error body returned for every expected failure. */
public record ApiError(Instant timestamp, int status, String error, String message,
                       String path, Map<String, String> fieldErrors) {
}
