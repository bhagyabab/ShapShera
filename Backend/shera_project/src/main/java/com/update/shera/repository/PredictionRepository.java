package com.update.shera.repository;

import com.update.shera.entity.Prediction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface PredictionRepository extends JpaRepository<Prediction, Long> {
    
    List<Prediction> findByUserEmail(String userEmail);
    
    List<Prediction> findByUserRole(String userRole);
    
    List<Prediction> findByDatasetId(Long datasetId);
    
    List<Prediction> findByPredictionType(String predictionType);
    
    List<Prediction> findByUserEmailOrderByPredictedAtDesc(String userEmail);
    
    List<Prediction> findByUserEmailAndDatasetId(String userEmail, Long datasetId);
    
    
    
    // For admin - get all predictions
    List<Prediction> findAllByOrderByPredictedAtDesc();
    
    // Get predictions within a date range
    List<Prediction> findByPredictedAtBetween(LocalDateTime startDate, LocalDateTime endDate);
    
    // Count predictions by user
    Long countByUserEmail(String userEmail);
    
    // Count total predictions (for admin stats)
    Long countBy();

	List<Prediction> findTop5ByOrderByPredictedAtDesc();
}