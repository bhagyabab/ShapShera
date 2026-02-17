package com.update.shera.repository;

import com.update.shera.entity.Dataset;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DatasetRepository extends JpaRepository<Dataset, Long> {
    
    List<Dataset> findByUploadedBy(String email);
    
    List<Dataset> findByStatus(String status);
    
    List<Dataset> findByVisibility(String visibility);
    
    List<Dataset> findByIsSample(Boolean isSample);
    
    List<Dataset> findByUploaderRole(String uploaderRole);
    
    List<Dataset> findByStatusAndVisibility(String status, String visibility);
    
    // For admin - get all pending datasets for approval
    List<Dataset> findByStatusOrderByUploadedAtDesc(String status);
    
    // Public datasets available to all users
    List<Dataset> findByVisibilityAndStatus(String visibility, String status);
    
    boolean existsByDatasetNameAndUploadedBy(String datasetName, String email);
}