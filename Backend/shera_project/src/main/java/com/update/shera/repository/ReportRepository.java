package com.update.shera.repository;

import com.update.shera.entity.Report;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface ReportRepository extends JpaRepository<Report, Long> {
    
    List<Report> findByGeneratedBy(String email);
    
    List<Report> findByUserRole(String userRole);
    
    List<Report> findByReportType(String reportType);
    
    List<Report> findByVisibility(String visibility);
    
    List<Report> findByGeneratedByOrderByGeneratedAtDesc(String email);
    
    // Find reports shared with a specific user
    List<Report> findBySharedWithContaining(String email);
    
    // For admin - get all reports
    List<Report> findAllByOrderByGeneratedAtDesc();
    
    // Get reports within a date range
    List<Report> findByGeneratedAtBetween(LocalDateTime startDate, LocalDateTime endDate);
    
    // Count reports by user
    Long countByGeneratedBy(String email);
}