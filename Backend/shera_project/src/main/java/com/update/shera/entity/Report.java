package com.update.shera.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "reports")
public class Report {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private String reportName;
    private String reportType;
    private String generatedBy;
    private String userRole;
    
    @Column(columnDefinition = "TEXT")
    private String predictionIds;
    
    private String localCsvPath;
    
    private String visibility;
    
    @Column(columnDefinition = "TEXT")
    private String sharedWith;
    
    @Column(columnDefinition = "TEXT")
    private String annotations;
    
    private LocalDateTime generatedAt;
    
    public Report() {}
    
    // ================= GETTERS & SETTERS =================
    
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    // ✅ ALIAS: Frontend uses reportId
    public Long getReportId() { return id; }
    public void setReportId(Long reportId) { this.id = reportId; }
    
    public String getReportName() { return reportName; }
    public void setReportName(String reportName) { this.reportName = reportName; }
    
    public String getReportType() { return reportType; }
    public void setReportType(String reportType) { this.reportType = reportType; }
    
    public String getGeneratedBy() { return generatedBy; }
    public void setGeneratedBy(String generatedBy) { this.generatedBy = generatedBy; }
    
    public String getUserRole() { return userRole; }
    public void setUserRole(String userRole) { this.userRole = userRole; }
    
    // ✅ ALIAS: Frontend uses role instead of userRole
    public String getRole() { return userRole; }
    public void setRole(String role) { this.userRole = role; }
    
    public String getPredictionIds() { return predictionIds; }
    public void setPredictionIds(String predictionIds) { this.predictionIds = predictionIds; }
    
    public String getLocalCsvPath() { return localCsvPath; }
    public void setLocalCsvPath(String localCsvPath) { this.localCsvPath = localCsvPath; }
    
    // ✅ ALIAS: Frontend uses s3Url
    public String getS3Url() { return localCsvPath; }
    public void setS3Url(String s3Url) { this.localCsvPath = s3Url; }
    
    public String getVisibility() { return visibility; }
    public void setVisibility(String visibility) { this.visibility = visibility; }
    
    public String getSharedWith() { return sharedWith; }
    public void setSharedWith(String sharedWith) { this.sharedWith = sharedWith; }
    
    public String getAnnotations() { return annotations; }
    public void setAnnotations(String annotations) { this.annotations = annotations; }
    
    public LocalDateTime getGeneratedAt() { return generatedAt; }
    public void setGeneratedAt(LocalDateTime generatedAt) { this.generatedAt = generatedAt; }
}