package com.update.shera.service;

import com.update.shera.entity.Researcher;
import com.update.shera.entity.Student;
import com.update.shera.repository.ResearcherRepository;
import com.update.shera.repository.StudentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class UserManagementService {
	
    public static final String PENDING = "PENDING";
    public static final String APPROVED = "APPROVED";
    public static final String REJECTED = "REJECTED";

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private ResearcherRepository researcherRepository;

    // ================= VIEW USERS =================

    public List<Student> getAllStudents() {
        return studentRepository.findAll();
    }

    public List<Researcher> getAllResearchers() {
        return researcherRepository.findAll();
    }

    public List<Student> getPendingStudents() {
        return studentRepository.findByStatus("PENDING");
    }

    public List<Researcher> getPendingResearchers() {
        return researcherRepository.findByStatus("PENDING");
    }

    public List<Student> getApprovedStudents() {
        return studentRepository.findByStatus("APPROVED");
    }

    public List<Researcher> getApprovedResearchers() {
        return researcherRepository.findByStatus("APPROVED");
    }

    // ================= APPROVE/REJECT STUDENTS =================
    public Map<String, Object> approveStudent(Long studentId, Long adminId) {
        Map<String, Object> response = new HashMap<>();

        Student student = studentRepository.findById(studentId)
                .orElse(null);

        if (student == null) {
            response.put("success", false);
            response.put("message", "Student not found");
            return response;
        }

        student.setStatus(APPROVED);
        student.setActive(true);
        student.setApprovedAt(LocalDateTime.now());
        student.setApprovedBy(adminId);

        studentRepository.save(student);

        response.put("success", true);
        response.put("message", "Student approved successfully");
        return response;
    }
    // ================= REJECT STUDENT =================
    public Map<String, Object> rejectStudent(Long studentId, Long adminId) {
        Map<String, Object> response = new HashMap<>();

        Student student = studentRepository.findById(studentId)
                .orElse(null);

        if (student == null) {
            response.put("success", false);
            response.put("message", "Student not found");
            return response;
        }

        student.setStatus(REJECTED);
        student.setActive(false);
        student.setApprovedBy(adminId);

        studentRepository.save(student);

        response.put("success", true);
        response.put("message", "Student rejected");
        return response;
    }

    // ================= APPROVE/REJECT RESEARCHERS =================

    public Map<String, Object> approveResearcher(Long researcherId, Long adminId) {
        Map<String, Object> response = new HashMap<>();

        Optional<Researcher> researcherOpt = researcherRepository.findById(researcherId);
        if (researcherOpt.isEmpty()) {
            response.put("success", false);
            response.put("message", "Researcher not found");
            return response;
        }

        Researcher researcher = researcherOpt.get();
        researcher.setStatus("APPROVED");
        researcher.setActive(true);
        researcher.setApprovedAt(LocalDateTime.now());
        researcher.setApprovedBy(adminId);

        researcherRepository.save(researcher);

        response.put("success", true);
        response.put("message", "Researcher approved successfully");
        response.put("researcher", researcher);
        return response;
    }

    public Map<String, Object> rejectResearcher(Long researcherId, Long adminId) {
        Map<String, Object> response = new HashMap<>();

        Optional<Researcher> researcherOpt = researcherRepository.findById(researcherId);
        if (researcherOpt.isEmpty()) {
            response.put("success", false);
            response.put("message", "Researcher not found");
            return response;
        }

        Researcher researcher = researcherOpt.get();
        researcher.setStatus("REJECTED");
        researcher.setActive(false);
        researcher.setApprovedBy(adminId);

        researcherRepository.save(researcher);

        response.put("success", true);
        response.put("message", "Researcher rejected");
        response.put("researcher", researcher);
        return response;
    }

    // ================= ACTIVATE/DEACTIVATE USERS =================

    public Map<String, Object> toggleStudentStatus(Long studentId) {
        Map<String, Object> response = new HashMap<>();

        Optional<Student> studentOpt = studentRepository.findById(studentId);
        if (studentOpt.isEmpty()) {
            response.put("success", false);
            response.put("message", "Student not found");
            return response;
        }

        Student student = studentOpt.get();
        student.setActive(!student.getActive());
        studentRepository.save(student);

        response.put("success", true);
        response.put("message", "Student status updated");
        response.put("active", student.getActive());
        return response;
    }

    public Map<String, Object> toggleResearcherStatus(Long researcherId) {
        Map<String, Object> response = new HashMap<>();

        Optional<Researcher> researcherOpt = researcherRepository.findById(researcherId);
        if (researcherOpt.isEmpty()) {
            response.put("success", false);
            response.put("message", "Researcher not found");
            return response;
        }

        Researcher researcher = researcherOpt.get();
        researcher.setActive(!researcher.getActive());
        researcherRepository.save(researcher);

        response.put("success", true);
        response.put("message", "Researcher status updated");
        response.put("active", researcher.getActive());
        return response;
    }

    // ================= DELETE USERS =================

    public Map<String, Object> deleteStudent(Long studentId) {
        Map<String, Object> response = new HashMap<>();

        if (!studentRepository.existsById(studentId)) {
            response.put("success", false);
            response.put("message", "Student not found");
            return response;
        }

        studentRepository.deleteById(studentId);

        response.put("success", true);
        response.put("message", "Student deleted successfully");
        return response;
    }

    public Map<String, Object> deleteResearcher(Long researcherId) {
        Map<String, Object> response = new HashMap<>();

        if (!researcherRepository.existsById(researcherId)) {
            response.put("success", false);
            response.put("message", "Researcher not found");
            return response;
        }

        researcherRepository.deleteById(researcherId);

        response.put("success", true);
        response.put("message", "Researcher deleted successfully");
        return response;
    }
}