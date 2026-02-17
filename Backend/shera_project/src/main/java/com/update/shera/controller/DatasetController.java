package com.update.shera.controller;

import com.update.shera.entity.Dataset;
import com.update.shera.entity.Prediction;
import com.update.shera.service.DatasetService;
import com.update.shera.service.PredictionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayInputStream;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api/datasets")
public class DatasetController {

    @Autowired
    private DatasetService datasetService;

    @Autowired
    private PredictionService predictionService;

    // ================= UPLOAD DATASET =================
    
    @PostMapping("/upload")
    public ResponseEntity<?> uploadDataset(
            @RequestParam("file") MultipartFile file,
            @RequestParam("email") String email,
            @RequestParam("role") String role,
            @RequestParam("datasetName") String datasetName,
            @RequestParam(value = "description", defaultValue = "No description") String description,
            @RequestParam("visibility") String visibility,
            @RequestParam("secretKey") String secretKey) {

        Map<String, Object> result = datasetService.uploadDataset(
            file, email, role, datasetName, description, visibility, secretKey
        );
        
        return ResponseEntity.ok(result);
    }

    // ================= DOWNLOAD DATASET =================
    
    @GetMapping("/download/{datasetId}")
    public ResponseEntity<?> downloadDataset(
            @PathVariable Long datasetId,
            @RequestParam("secretKey") String secretKey) {
        
        ByteArrayInputStream dataStream = datasetService.downloadDataset(datasetId, secretKey);
        
        if (dataStream == null) {
            return ResponseEntity.badRequest().body(
                Map.of("success", false, "message", "Failed to download dataset or incorrect key")
            );
        }

        HttpHeaders headers = new HttpHeaders();
        headers.add("Content-Disposition", "attachment; filename=dataset.csv");

        return ResponseEntity.ok()
                .headers(headers)
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(new InputStreamResource(dataStream));
    }

    // ================= GET DATASETS =================
    
    @GetMapping("/user/{email}")
    public ResponseEntity<List<Dataset>> getUserDatasets(@PathVariable String email) {
        return ResponseEntity.ok(datasetService.getUserDatasets(email));
    }

    @GetMapping("/public")
    public ResponseEntity<List<Dataset>> getPublicDatasets() {
        return ResponseEntity.ok(datasetService.getPublicDatasets());
    }

    @GetMapping("/all")
    public ResponseEntity<List<Dataset>> getAllDatasets() {
        return ResponseEntity.ok(datasetService.getAllDatasets());
    }

    @GetMapping("/pending")
    public ResponseEntity<List<Dataset>> getPendingDatasets() {
        return ResponseEntity.ok(datasetService.getPendingDatasets());
    }

    // ================= MODEL STATS =================
    
    @GetMapping("/model-stats")
    public ResponseEntity<Map<String, Object>> getModelStats() {
        
        List<Prediction> allPredictions = predictionService.getAllPredictions();
        
        Map<String, Object> stats = new HashMap<>();
        
        if (allPredictions.isEmpty()) {
            stats.put("totalPredictions", 0);
            stats.put("avgAccuracy", 0.0);
            stats.put("avgResponseTime", 0.0);
            stats.put("rmse", "N/A");
            stats.put("hasData", false);
            
            return ResponseEntity.ok(stats);
        }

        // Calculate statistics
        int totalPredictions = allPredictions.size();
        
        double avgConfidence = allPredictions.stream()
                .filter(p -> p.getConfidenceScore() != null)
                .mapToDouble(Prediction::getConfidenceScore)
                .average()
                .orElse(0.0);
        
        double avgResponseTime = allPredictions.stream()
                .filter(p -> p.getResponseTime() != null)
                .mapToDouble(Prediction::getResponseTime)
                .average()
                .orElse(0.0);
        
        double avgVMs = allPredictions.stream()
                .filter(p -> p.getNumberOfVMs() != null)
                .mapToDouble(Prediction::getNumberOfVMs)
                .average()
                .orElse(0.0);
        
        double avgPower = allPredictions.stream()
                .filter(p -> p.getEnergyAfter() != null)
                .mapToDouble(Prediction::getEnergyAfter)
                .average()
                .orElse(0.0);
        
        // Calculate RMSE (variance-based estimate)
        double variance = allPredictions.stream()
                .filter(p -> p.getNumberOfVMs() != null)
                .mapToDouble(p -> Math.pow(p.getNumberOfVMs() - avgVMs, 2))
                .average()
                .orElse(0.0);
        
        double rmse = Math.sqrt(variance);
        
        // Build response
        stats.put("totalPredictions", totalPredictions);
        stats.put("avgAccuracy", Math.round(avgConfidence * 10.0) / 10.0);
        stats.put("avgResponseTime", Math.round(avgResponseTime * 1000.0) / 1000.0);
        stats.put("rmse", String.format("%.2f", rmse));
        stats.put("avgVMs", Math.round(avgVMs * 10.0) / 10.0);
        stats.put("avgPowerConsumption", Math.round(avgPower * 10.0) / 10.0);
        stats.put("hasData", true);
        
        // Model info
        Map<String, Object> modelInfo = new HashMap<>();
        modelInfo.put("algorithm", "Random Forest Regressor");
        modelInfo.put("framework", "Scikit-learn + ONNX Runtime");
        modelInfo.put("features", "CPU, Memory, Disk I/O, Network, Workload Type");
        modelInfo.put("explainability", "SHAP (SHapley Additive exPlanations)");
        modelInfo.put("status", "Active");
        
        stats.put("modelInfo", modelInfo);
        
        return ResponseEntity.ok(stats);
    }

    // ================= APPROVE/REJECT DATASET =================
    
    @PostMapping("/{datasetId}/approve")
    public ResponseEntity<?> approveDataset(
            @PathVariable Long datasetId, 
            @RequestBody Map<String, Long> body) {
        
        Long adminId = body.getOrDefault("adminId", 1L);
        Map<String, Object> result = datasetService.approveDataset(datasetId, adminId);
        
        return ResponseEntity.ok(result);
    }

    @PostMapping("/{datasetId}/reject")
    public ResponseEntity<?> rejectDataset(
            @PathVariable Long datasetId, 
            @RequestBody Map<String, String> body) {
        
        Long adminId = Long.parseLong(body.getOrDefault("adminId", "1"));
        String reason = body.getOrDefault("reason", "Quality control failed");
        Map<String, Object> result = datasetService.rejectDataset(datasetId, adminId, reason);
        
        return ResponseEntity.ok(result);
    }

    // ================= DELETE DATASET =================
    
    @DeleteMapping("/{datasetId}")
    public ResponseEntity<?> deleteDataset(@PathVariable Long datasetId) {
        Map<String, Object> result = datasetService.deleteDataset(datasetId);
        return ResponseEntity.ok(result);
    }
}