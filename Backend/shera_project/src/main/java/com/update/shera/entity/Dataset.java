package com.update.shera.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "datasets")
public class Dataset {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "dataset_id")
    private Long datasetId;
    
    private String datasetName;
    private String description;
    private String s3FilePath;              // S3 bucket path
    private String fileType;                // "CSV", "JSON"
    private Long fileSizeBytes;
    
    private String uploadedBy;              // Email of uploader
    private String uploaderRole;            // "STUDENT", "RESEARCHER", "ADMIN"
    
    private String visibility;              // "PUBLIC", "PRIVATE"
    private String status;                  // "PENDING", "APPROVED", "REJECTED"
    private Boolean isSample;               // true for pre-loaded datasets
    
    private Integer recordCount;            // Number of rows in dataset
    private LocalDateTime uploadedAt;
    private LocalDateTime approvedAt;
    private Long approvedBy;                // Admin ID who approved
    
    private String rejectionReason;         // If rejected by admin
    
    // Constructors
    public Dataset() {}
    
    // Getters and Setters
    public Long getDatasetId() { return datasetId; }
	public void setDatasetId(Long datasetId) { this.datasetId = datasetId; }
    
    public String getDatasetName() { return datasetName; }
	public void setDatasetName(String datasetName) { this.datasetName = datasetName; }
    
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    
    public String getS3FilePath() { return s3FilePath; }
    public void setS3FilePath(String s3FilePath) { this.s3FilePath = s3FilePath; }
    
    public String getFileType() { return fileType; }
    public void setFileType(String fileType) { this.fileType = fileType; }
    
    public Long getFileSizeBytes() { return fileSizeBytes; }
    public void setFileSizeBytes(Long fileSizeBytes) { this.fileSizeBytes = fileSizeBytes; }
    
    public String getUploadedBy() { return uploadedBy; }
    public void setUploadedBy(String uploadedBy) { this.uploadedBy = uploadedBy; }
    
    public String getUploaderRole() { return uploaderRole; }
    public void setUploaderRole(String uploaderRole) { this.uploaderRole = uploaderRole; }
    
    public String getVisibility() { return visibility; }
    public void setVisibility(String visibility) { this.visibility = visibility; }
    
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    
    public Boolean getIsSample() { return isSample; }
    public void setIsSample(Boolean isSample) { this.isSample = isSample; }
    
    public Integer getRecordCount() { return recordCount; }
    public void setRecordCount(Integer recordCount) { this.recordCount = recordCount; }
    
    public LocalDateTime getUploadedAt() { return uploadedAt; }
    public void setUploadedAt(LocalDateTime uploadedAt) { this.uploadedAt = uploadedAt; }
    
    public LocalDateTime getApprovedAt() { return approvedAt; }
    public void setApprovedAt(LocalDateTime approvedAt) { this.approvedAt = approvedAt; }
    
    public Long getApprovedBy() { return approvedBy; }
    public void setApprovedBy(Long approvedBy) { this.approvedBy = approvedBy; }
    
    public String getRejectionReason() { return rejectionReason; }
    public void setRejectionReason(String rejectionReason) { this.rejectionReason = rejectionReason; }
}