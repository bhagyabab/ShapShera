package com.update.shera.service;

import com.update.shera.entity.Researcher;
import com.update.shera.entity.Student;
import com.update.shera.repository.ResearcherRepository;
import com.update.shera.repository.StudentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Service
public class AuthService {

    // Hardcoded Admin credentials
    private static final String ADMIN_EMAIL = "admin@gmail.com";
    private static final String ADMIN_PASSWORD = "admin123";

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private ResearcherRepository researcherRepository;

    // ================= REGISTRATION =================

    public Map<String, Object> registerStudent(Student student) {
        Map<String, Object> response = new HashMap<>();

        // Check if email already exists
        if (studentRepository.existsByEmail(student.getEmail())) {
            response.put("success", false);
            response.put("message", "Email already registered");
            return response;
        }

        // Check if student ID already exists
        if (studentRepository.existsByStudentId(student.getStudentId())) {
            response.put("success", false);
            response.put("message", "Student ID already exists");
            return response;
        }

        // Set default values
        student.setRole("STUDENT");
        student.setStatus("PENDING");
        student.setActive(false);
        student.setCreatedAt(LocalDateTime.now());

        // In production: Hash password using BCrypt
        // student.setPassword(passwordEncoder.encode(student.getPassword()));

        studentRepository.save(student);

        response.put("success", true);
        response.put("message", "Student registered successfully. Awaiting admin approval.");
        
        Map<String, Object> userData = new HashMap<>();
        userData.put("id", student.getId());
        userData.put("fullName", student.getFullName());
        userData.put("email", student.getEmail());
        userData.put("role", "STUDENT");
        userData.put("status", "PENDING");
        
        response.put("user", userData);
        return response;
    }

    public Map<String, Object> registerResearcher(Researcher researcher) {
        Map<String, Object> response = new HashMap<>();

        // Check if email already exists
        if (researcherRepository.existsByEmail(researcher.getEmail())) {
            response.put("success", false);
            response.put("message", "Email already registered");
            return response;
        }

        // Set default values
        researcher.setRole("RESEARCHER");
        researcher.setStatus("PENDING");
        researcher.setActive(false);
        researcher.setCreatedAt(LocalDateTime.now());

        // In production: Hash password using BCrypt
        // researcher.setPassword(passwordEncoder.encode(researcher.getPassword()));

        researcherRepository.save(researcher);

        response.put("success", true);
        response.put("message", "Researcher registered successfully. Awaiting admin approval.");
        
        Map<String, Object> userData = new HashMap<>();
        userData.put("id", researcher.getId());
        userData.put("fullName", researcher.getFullName());
        userData.put("email", researcher.getEmail());
        userData.put("role", "RESEARCHER");
        userData.put("status", "PENDING");
        
        response.put("user", userData);
        return response;
    }

    // ================= LOGIN =================

    public Map<String, Object> loginAdmin(String email, String password) {
        Map<String, Object> response = new HashMap<>();

        if (!ADMIN_EMAIL.equals(email) || !ADMIN_PASSWORD.equals(password)) {
            response.put("success", false);
            response.put("message", "Invalid admin credentials");
            return response;
        }

        response.put("success", true);
        response.put("message", "Login successful");
        response.put("token", generateToken());
        
        Map<String, Object> userData = new HashMap<>();
        userData.put("id", 1L);
        userData.put("fullName", "System Administrator");
        userData.put("email", ADMIN_EMAIL);
        userData.put("role", "ADMIN");
        
        response.put("user", userData);
        return response;
    }

    public Map<String, Object> loginStudent(String email, String password) {
        Map<String, Object> response = new HashMap<>();

        Optional<Student> studentOpt = studentRepository.findByEmail(email);

        if (studentOpt.isEmpty() || !studentOpt.get().getPassword().equals(password)) {
            response.put("success", false);
            response.put("message", "Invalid email or password");
            return response;
        }

        Student student = studentOpt.get();

        if (!student.getActive()) {
            response.put("success", false);
            response.put("message", "Account is deactivated. Contact administrator.");
            return response;
        }

        if ("PENDING".equals(student.getStatus())) {
            response.put("success", false);
            response.put("message", "Account pending admin approval. Please wait for approval.");
            return response;
        }

        if ("REJECTED".equals(student.getStatus())) {
            response.put("success", false);
            response.put("message", "Account registration was rejected. Contact administrator.");
            return response;
        }

        // Update last login
        student.setLastLogin(LocalDateTime.now());
        studentRepository.save(student);

        response.put("success", true);
        response.put("message", "Login successful");
        response.put("token", generateToken());
        
        Map<String, Object> userData = new HashMap<>();
        userData.put("id", student.getId());
        userData.put("fullName", student.getFullName());
        userData.put("email", student.getEmail());
        userData.put("role", "STUDENT");
        userData.put("institution", student.getInstitution());
        userData.put("department", student.getDepartment());
        
        response.put("user", userData);
        return response;
    }

    public Map<String, Object> loginResearcher(String email, String password) {
        Map<String, Object> response = new HashMap<>();

        Optional<Researcher> researcherOpt = researcherRepository.findByEmail(email);

        if (researcherOpt.isEmpty() || !researcherOpt.get().getPassword().equals(password)) {
            response.put("success", false);
            response.put("message", "Invalid email or password");
            return response;
        }

        Researcher researcher = researcherOpt.get();

        if (!researcher.getActive()) {
            response.put("success", false);
            response.put("message", "Account is deactivated. Contact administrator.");
            return response;
        }

        if ("PENDING".equals(researcher.getStatus())) {
            response.put("success", false);
            response.put("message", "Account pending admin approval. Please wait for approval.");
            return response;
        }

        if ("REJECTED".equals(researcher.getStatus())) {
            response.put("success", false);
            response.put("message", "Account registration was rejected. Contact administrator.");
            return response;
        }

        // Update last login
        researcher.setLastLogin(LocalDateTime.now());
        researcherRepository.save(researcher);

        response.put("success", true);
        response.put("message", "Login successful");
        response.put("token", generateToken());
        
        Map<String, Object> userData = new HashMap<>();
        userData.put("id", researcher.getId());
        userData.put("fullName", researcher.getFullName());
        userData.put("email", researcher.getEmail());
        userData.put("role", "RESEARCHER");
        userData.put("institution", researcher.getInstitution());
        userData.put("department", researcher.getDepartment());
        userData.put("researchArea", researcher.getResearchArea());
        
        response.put("user", userData);
        return response;
    }

    // ================= HELPER METHODS =================

    private String generateToken() {
        return UUID.randomUUID().toString();
    }
}