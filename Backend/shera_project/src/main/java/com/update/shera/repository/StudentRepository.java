package com.update.shera.repository;

import com.update.shera.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StudentRepository extends JpaRepository<Student, Long> {
    
    Optional<Student> findByEmail(String email);
    
    List<Student> findByStatus(String status);
    
    List<Student> findByActive(Boolean active);
    
    List<Student> findByInstitution(String institution);
    
    List<Student> findByDepartment(String department);
    
    List<Student> findByAcademicLevel(String academicLevel);
    
    boolean existsByEmail(String email);
    
    boolean existsByStudentId(String studentId);
}