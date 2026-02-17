package com.update.shera.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.update.shera.entity.Prediction;
import com.update.shera.ml.SHERAPredictionService;
import com.update.shera.repository.PredictionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class PredictionService {

    @Autowired
    private PredictionRepository predictionRepository;

    @Autowired
    private SHERAPredictionService sheraPredictionService;

    private final ObjectMapper objectMapper = new ObjectMapper();

    // ==================== CREATE PREDICTION ====================
    public Map<String, Object> createPrediction(Prediction prediction) {
        
        Map<String, Object> response = new LinkedHashMap<>();

        try {
            long startTime = System.currentTimeMillis();
            
            prediction.setPredictedAt(LocalDateTime.now());

            // Extract and validate inputs
            double cpu = safe(prediction.getCpuUsage());
            double memory = safe(prediction.getMemoryUsage());
            double disk = safe(prediction.getDiskIO());
            double network = safe(prediction.getNetworkTraffic());
            String workloadType = prediction.getPredictionType() != null ? 
                prediction.getPredictionType() : "WEB_SERVER";

            System.out.println("\n" + "=".repeat(80));
            System.out.println("📥 PREDICTION REQUEST RECEIVED");
            System.out.println("=".repeat(80));
            System.out.println("User: " + prediction.getUserEmail());
            System.out.println("Workload: " + workloadType);
            System.out.println("CPU: " + cpu + "% | Memory: " + memory + "%");
            System.out.println("Disk: " + disk + " IOPS | Network: " + network + " Mbps");

            // Set validated values
            prediction.setCpuUsage(cpu);
            prediction.setMemoryUsage(memory);
            prediction.setDiskIO(disk);
            prediction.setNetworkTraffic(network);

            // ==================== ML PREDICTION ====================
            Map<String, Object> mlResult = sheraPredictionService.predictComplete(
                workloadType, cpu, memory, disk, network
            );

            // Extract predictions
            int predictedVMs = (int) mlResult.get("predictedVMs");
            int energyRating = (int) mlResult.get("energyRating");
            double powerConsumption = (double) mlResult.get("powerConsumption");
            String efficiencyLabel = (String) mlResult.get("efficiencyLabel");
            
            @SuppressWarnings("unchecked")
            Map<String, Object> shapExplanation = (Map<String, Object>) mlResult.get("shapExplanation");

            // Set prediction results
            prediction.setNumberOfVMs(predictedVMs);
            prediction.setEnergyEfficiencyRating(energyRating);
            prediction.setEfficiencyLabel(efficiencyLabel);
            
            // Set energy values
            prediction.setEnergyBefore((double) mlResult.get("energyBefore"));
            prediction.setEnergyAfter((double) mlResult.get("energyAfter"));

            // Calculate confidence
            double confidence = sheraPredictionService.predictVMConfidence(cpu, memory, disk, network);
            prediction.setConfidenceScore(confidence);

            // Store SHAP explanation
            prediction.setShapValues(objectMapper.writeValueAsString(shapExplanation));
            prediction.setFeatureImportance(objectMapper.writeValueAsString(shapExplanation));

            // Calculate response time
            long endTime = System.currentTimeMillis();
            double responseTime = (endTime - startTime) / 1000.0;
            prediction.setResponseTime(responseTime);

            // ==================== SAVE TO DATABASE ====================
            Prediction saved = predictionRepository.save(prediction);

            System.out.println("\n✅ PREDICTION COMPLETED");
            System.out.println("   VMs: " + predictedVMs);
            System.out.println("   Energy Rating: " + energyRating + "/5 (" + efficiencyLabel + ")");
            System.out.println("   Power: " + powerConsumption + " W");
            System.out.println("   Confidence: " + String.format("%.1f", confidence) + "%");
            System.out.println("   Response Time: " + String.format("%.3f", responseTime) + " seconds");
            System.out.println("=".repeat(80) + "\n");

            // ==================== BUILD RESPONSE ====================
            response.put("success", true);
            response.put("message", "Prediction created successfully");
            response.put("predictionId", saved.getPredictionId());

            // Data payload for frontend
            Map<String, Object> data = new LinkedHashMap<>();
            data.put("predictedVMs", predictedVMs);
            data.put("predictedPower", powerConsumption);
            data.put("energyBefore", mlResult.get("energyBefore"));
            data.put("energyAfter", mlResult.get("energyAfter"));
            data.put("energySavings", mlResult.get("energySavings"));
            data.put("efficiencyRating", energyRating);
            data.put("efficiencyLabel", efficiencyLabel);
            data.put("confidenceScore", confidence);
            data.put("responseTime", responseTime * 1000); // Convert to ms
            data.put("shapExplanation", shapExplanation);

            // Input values
            data.put("inputValues", Map.of(
                "workloadType", workloadType,
                "cpuUsage", cpu,
                "memoryUsage", memory,
                "diskIO", disk,
                "networkTraffic", network
            ));

            response.put("data", data);
            response.put("timestamp", saved.getPredictedAt());

            return response;

        } catch (Exception e) {
            e.printStackTrace();
            
            System.err.println("\n" + "=".repeat(80));
            System.err.println("❌ PREDICTION FAILED");
            System.err.println("=".repeat(80));
            System.err.println("Error: " + e.getMessage());
            e.printStackTrace();
            System.err.println("=".repeat(80) + "\n");

            response.put("success", false);
            response.put("message", "Prediction failed: " + e.getMessage());
            response.put("error", e.getClass().getSimpleName());
            
            return response;
        }
    }

    // ==================== HELPER METHODS ====================
    
    private double safe(Double v) {
        return v == null ? 0.0 : v;
    }

    // ==================== FETCH METHODS ====================
    
    public List<Prediction> getUserPredictions(String email) {
        return predictionRepository.findByUserEmailOrderByPredictedAtDesc(email);
    }

    public Optional<Prediction> getPredictionById(Long id) {
        return predictionRepository.findById(id);
    }

    public List<Prediction> getAllPredictions() {
        return predictionRepository.findAllByOrderByPredictedAtDesc();
    }

    public List<Prediction> getPredictionsByDataset(Long datasetId) {
        return predictionRepository.findByDatasetId(datasetId);
    }

    public List<Prediction> getRecentPredictions(int limit) {
        return predictionRepository.findTop5ByOrderByPredictedAtDesc();
    }

    // ==================== DELETE ====================
    
    public Map<String, Object> deletePrediction(Long id) {
        
        Map<String, Object> res = new LinkedHashMap<>();

        if (!predictionRepository.existsById(id)) {
            res.put("success", false);
            res.put("message", "Prediction not found");
            return res;
        }

        predictionRepository.deleteById(id);
        res.put("success", true);
        res.put("message", "Prediction deleted successfully");
        
        return res;
    }
    
}