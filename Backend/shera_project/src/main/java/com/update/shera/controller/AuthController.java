package com.update.shera.controller;

import com.update.shera.entity.Researcher;
import com.update.shera.entity.Student;
import com.update.shera.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    // ================= UNIFIED REGISTRATION ENDPOINT =================

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Map<String, Object> registrationData) {
        
        try {
            String role = (String) registrationData.get("role");

            if (role == null) {
                return ResponseEntity.badRequest().body(
                    createErrorResponse("Role is required")
                );
            }

            switch (role.toUpperCase()) {
                case "ADMIN":
                    return ResponseEntity.badRequest().body(
                        createErrorResponse("Admin registration is not allowed. Use default credentials.")
                    );
                
                case "STUDENT":
                    return registerStudent(registrationData);
                
                case "RESEARCHER":
                    return registerResearcher(registrationData);
                
                default:
                    return ResponseEntity.badRequest().body(
                        createErrorResponse("Invalid role: " + role)
                    );
            }
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(
                createErrorResponse("Registration failed: " + e.getMessage())
            );
        }
    }

    // ================= UNIFIED LOGIN ENDPOINT =================

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> loginData) {
        
        String role = loginData.get("role");
        String email = loginData.get("email");
        String password = loginData.get("password");

        if (role == null || email == null || password == null) {
            return ResponseEntity.badRequest().body(
                createErrorResponse("Email, password, and role are required")
            );
        }

        Map<String, Object> result;

        switch (role.toUpperCase()) {
            case "ADMIN":
                result = authService.loginAdmin(email, password);
                break;
            
            case "STUDENT":
                result = authService.loginStudent(email, password);
                break;
            
            case "RESEARCHER":
                result = authService.loginResearcher(email, password);
                break;
            
            default:
                return ResponseEntity.badRequest().body(
                    createErrorResponse("Invalid role: " + role)
                );
        }

        if (!(Boolean) result.get("success")) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(result);
        }

        return ResponseEntity.ok(result);
    }

    // ================= STUDENT REGISTRATION =================

    private ResponseEntity<?> registerStudent(Map<String, Object> data) {
        
        Student student = new Student();
        student.setFullName((String) data.get("fullName"));
        student.setEmail((String) data.get("email"));
        student.setPassword((String) data.get("password"));
        student.setPhoneNo((String) data.get("phoneNo"));
        student.setInstitution((String) data.get("institution"));
        student.setDepartment((String) data.get("department"));
        student.setStudentId((String) data.get("studentId"));
        student.setAcademicLevel((String) data.get("academicLevel"));

        // Validate required fields
        if (student.getFullName() == null || student.getEmail() == null || 
            student.getPassword() == null || student.getInstitution() == null ||
            student.getStudentId() == null) {
            return ResponseEntity.badRequest().body(
                createErrorResponse("Full name, email, password, institution, and student ID are required")
            );
        }

        Map<String, Object> result = authService.registerStudent(student);

        if (!(Boolean) result.get("success")) {
            return ResponseEntity.badRequest().body(result);
        }

        return ResponseEntity.ok(result);
    }

    // ================= RESEARCHER REGISTRATION =================

    private ResponseEntity<?> registerResearcher(Map<String, Object> data) {
        
        Researcher researcher = new Researcher();
        researcher.setFullName((String) data.get("fullName"));
        researcher.setEmail((String) data.get("email"));
        researcher.setPassword((String) data.get("password"));
        researcher.setPhoneNo((String) data.get("phoneNo"));
        researcher.setDepartment((String) data.get("department"));
        researcher.setInstitution((String) data.get("institution"));
        researcher.setResearchArea((String) data.get("researchArea"));
        
        // Handle experience years
        Object expValue = data.get("experienceYears");
        if (expValue instanceof Integer) {
            researcher.setExperienceYears((Integer) expValue);
        } else if (expValue instanceof String) {
            try {
                researcher.setExperienceYears(Integer.parseInt((String) expValue));
            } catch (NumberFormatException e) {
                return ResponseEntity.badRequest().body(
                    createErrorResponse("Invalid experience value")
                );
            }
        }

        // Validate required fields
        if (researcher.getFullName() == null || researcher.getEmail() == null || 
            researcher.getPassword() == null || researcher.getInstitution() == null ||
            researcher.getResearchArea() == null) {
            return ResponseEntity.badRequest().body(
                createErrorResponse("Full name, email, password, institution, and research area are required")
            );
        }

        Map<String, Object> result = authService.registerResearcher(researcher);

        if (!(Boolean) result.get("success")) {
            return ResponseEntity.badRequest().body(result);
        }

        return ResponseEntity.ok(result);
    }

    // ================= HELPER METHODS =================

    private Map<String, Object> createErrorResponse(String message) {
        return Map.of("success", false, "message", message);
    }
}