package com.update.shera.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "predictions")
public class Prediction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long predictionId;

    private String userEmail;
    private String userRole;

    // Input Features
    private Double cpuUsage;
    private Double memoryUsage;
    private Double diskIO;
    private Double networkTraffic;
    private Integer numberOfVMs;

    // ML Prediction Results
    private Integer energyEfficiencyRating; // 1-5
    private String efficiencyLabel; // e.g., "Excellent", "Good", "Fair"
    private Double confidenceScore;

    // NEW: Energy Tracking
    private Double energyBefore;  // Baseline energy consumption (W)
    private Double energyAfter;   // Optimized energy consumption (W)

    // SHAP Explanations
    @Column(length = 2000)
    private String shapValues;

    @Column(length = 2000)
    private String featureImportance;

    private String shapPlotS3Path;
    private String waterfallPlotS3Path;
    private String forcePlotS3Path;

    // Metadata
    private Long datasetId;
    private LocalDateTime predictedAt;

    // NEW: Performance Tracking
    private Double responseTime; // ML API response time in seconds
    
 // Prediction type: SINGLE / BATCH
    private String predictionType;

    // ================= CONSTRUCTORS =================

    public String getPredictionType() {
		return predictionType;
	}

	public void setPredictionType(String predictionType) {
		this.predictionType = predictionType;
	}


	public Prediction() {
    }

    // ================= GETTERS & SETTERS =================

    public Long getPredictionId() {
        return predictionId;
    }

    public void setPredictionId(Long predictionId) {
        this.predictionId = predictionId;
    }
    

    public String getUserEmail() {
        return userEmail;
    }

    public void setUserEmail(String userEmail) {
        this.userEmail = userEmail;
    }

    public String getUserRole() {
        return userRole;
    }

    public void setUserRole(String userRole) {
        this.userRole = userRole;
    }

    public Double getCpuUsage() {
        return cpuUsage;
    }

    public void setCpuUsage(Double cpuUsage) {
        this.cpuUsage = cpuUsage;
    }

    public Double getMemoryUsage() {
        return memoryUsage;
    }

    public void setMemoryUsage(Double memoryUsage) {
        this.memoryUsage = memoryUsage;
    }

    public Double getDiskIO() {
        return diskIO;
    }

    public void setDiskIO(Double diskIO) {
        this.diskIO = diskIO;
    }

    public Double getNetworkTraffic() {
        return networkTraffic;
    }

    public void setNetworkTraffic(Double networkTraffic) {
        this.networkTraffic = networkTraffic;
    }

    public Integer getNumberOfVMs() {
        return numberOfVMs;
    }

    public void setNumberOfVMs(Integer numberOfVMs) {
        this.numberOfVMs = numberOfVMs;
    }

    public Integer getEnergyEfficiencyRating() {
        return energyEfficiencyRating;
    }

    public void setEnergyEfficiencyRating(Integer energyEfficiencyRating) {
        this.energyEfficiencyRating = energyEfficiencyRating;
    }

    public String getEfficiencyLabel() {
        return efficiencyLabel;
    }

    public void setEfficiencyLabel(String efficiencyLabel) {
        this.efficiencyLabel = efficiencyLabel;
    }

    public Double getConfidenceScore() {
        return confidenceScore;
    }

    public void setConfidenceScore(Double confidenceScore) {
        this.confidenceScore = confidenceScore;
    }

    public Double getEnergyBefore() {
        return energyBefore;
    }

    public void setEnergyBefore(Double energyBefore) {
        this.energyBefore = energyBefore;
    }

    public Double getEnergyAfter() {
        return energyAfter;
    }

    public void setEnergyAfter(Double energyAfter) {
        this.energyAfter = energyAfter;
    }

    public String getShapValues() {
        return shapValues;
    }

    public void setShapValues(String shapValues) {
        this.shapValues = shapValues;
    }

    public String getFeatureImportance() {
        return featureImportance;
    }

    public void setFeatureImportance(String featureImportance) {
        this.featureImportance = featureImportance;
    }

    public String getShapPlotS3Path() {
        return shapPlotS3Path;
    }

    public void setShapPlotS3Path(String shapPlotS3Path) {
        this.shapPlotS3Path = shapPlotS3Path;
    }

    public String getWaterfallPlotS3Path() {
        return waterfallPlotS3Path;
    }

    public void setWaterfallPlotS3Path(String waterfallPlotS3Path) {
        this.waterfallPlotS3Path = waterfallPlotS3Path;
    }

    public String getForcePlotS3Path() {
        return forcePlotS3Path;
    }

    public void setForcePlotS3Path(String forcePlotS3Path) {
        this.forcePlotS3Path = forcePlotS3Path;
    }

    public Long getDatasetId() {
        return datasetId;
    }

    public void setDatasetId(Long datasetId) {
        this.datasetId = datasetId;
    }

    public LocalDateTime getPredictedAt() {
        return predictedAt;
    }

    public void setPredictedAt(LocalDateTime predictedAt) {
        this.predictedAt = predictedAt;
    }

    public Double getResponseTime() {
        return responseTime;
    }

    public void setResponseTime(Double responseTime) {
        this.responseTime = responseTime;
    }
}