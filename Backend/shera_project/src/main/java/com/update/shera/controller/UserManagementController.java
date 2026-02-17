package com.update.shera.controller;

import com.update.shera.entity.Researcher;
import com.update.shera.entity.Student;
import com.update.shera.service.UserManagementService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api/admin/users")
public class UserManagementController {

    @Autowired
    private UserManagementService userManagementService;

    // ================= VIEW USERS =================

    @GetMapping("/students")
    public ResponseEntity<List<Student>> getAllStudents() {
        return ResponseEntity.ok(userManagementService.getAllStudents());
    }

    @GetMapping("/researchers")
    public ResponseEntity<List<Researcher>> getAllResearchers() {
        return ResponseEntity.ok(userManagementService.getAllResearchers());
    }

    @GetMapping("/students/pending")
    public ResponseEntity<List<Student>> getPendingStudents() {
        return ResponseEntity.ok(userManagementService.getPendingStudents());
    }

    @GetMapping("/researchers/pending")
    public ResponseEntity<List<Researcher>> getPendingResearchers() {
        return ResponseEntity.ok(userManagementService.getPendingResearchers());
    }

    @GetMapping("/students/approved")
    public ResponseEntity<List<Student>> getApprovedStudents() {
        return ResponseEntity.ok(userManagementService.getApprovedStudents());
    }

    @GetMapping("/researchers/approved")
    public ResponseEntity<List<Researcher>> getApprovedResearchers() {
        return ResponseEntity.ok(userManagementService.getApprovedResearchers());
    }

    // ================= APPROVE/REJECT STUDENTS =================

    @PostMapping("/students/{studentId}/approve")
    public ResponseEntity<?> approveStudent(@PathVariable Long studentId, 
                                           @RequestBody Map<String, Long> body) {
        Long adminId = body.getOrDefault("adminId", 1L);
        Map<String, Object> result = userManagementService.approveStudent(studentId, adminId);
        return ResponseEntity.ok(result);
    }

    @PostMapping("/students/{studentId}/reject")
    public ResponseEntity<?> rejectStudent(@PathVariable Long studentId, 
                                          @RequestBody Map<String, Long> body) {
        Long adminId = body.getOrDefault("adminId", 1L);
        Map<String, Object> result = userManagementService.rejectStudent(studentId, adminId);
        return ResponseEntity.ok(result);
    }

    // ================= APPROVE/REJECT RESEARCHERS =================

    @PostMapping("/researchers/{researcherId}/approve")
    public ResponseEntity<?> approveResearcher(@PathVariable Long researcherId, 
                                              @RequestBody Map<String, Long> body) {
        Long adminId = body.getOrDefault("adminId", 1L);
        Map<String, Object> result = userManagementService.approveResearcher(researcherId, adminId);
        return ResponseEntity.ok(result);
    }

    @PostMapping("/researchers/{researcherId}/reject")
    public ResponseEntity<?> rejectResearcher(@PathVariable Long researcherId, 
                                             @RequestBody Map<String, Long> body) {
        Long adminId = body.getOrDefault("adminId", 1L);
        Map<String, Object> result = userManagementService.rejectResearcher(researcherId, adminId);
        return ResponseEntity.ok(result);
    }

    // ================= TOGGLE ACTIVE STATUS =================

    @PutMapping("/students/{studentId}/toggle")
    public ResponseEntity<?> toggleStudentStatus(@PathVariable Long studentId) {
        Map<String, Object> result = userManagementService.toggleStudentStatus(studentId);
        return ResponseEntity.ok(result);
    }

    @PutMapping("/researchers/{researcherId}/toggle")
    public ResponseEntity<?> toggleResearcherStatus(@PathVariable Long researcherId) {
        Map<String, Object> result = userManagementService.toggleResearcherStatus(researcherId);
        return ResponseEntity.ok(result);
    }

    // ================= DELETE USERS =================

    @DeleteMapping("/students/{studentId}")
    public ResponseEntity<?> deleteStudent(@PathVariable Long studentId) {
        Map<String, Object> result = userManagementService.deleteStudent(studentId);
        return ResponseEntity.ok(result);
    }

    @DeleteMapping("/researchers/{researcherId}")
    public ResponseEntity<?> deleteResearcher(@PathVariable Long researcherId) {
        Map<String, Object> result = userManagementService.deleteResearcher(researcherId);
        return ResponseEntity.ok(result);
    }
}