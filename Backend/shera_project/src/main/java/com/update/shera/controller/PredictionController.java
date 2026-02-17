package com.update.shera.controller;

import com.update.shera.entity.Prediction;
import com.update.shera.ml.SHERAPredictionService;
import com.update.shera.service.PredictionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api/predictions")
public class PredictionController {

    private final PredictionService predictionService;
    private final SHERAPredictionService sheraPredictionService;

    @Autowired
    public PredictionController(PredictionService predictionService,
                                SHERAPredictionService sheraPredictionService) {
        this.predictionService = predictionService;
        this.sheraPredictionService = sheraPredictionService;
    }

    // ==================== CREATE PREDICTION ====================
    @PostMapping("/create")
    public ResponseEntity<?> createPrediction(@RequestBody Prediction prediction) {
        try {
            Map<String, Object> result = predictionService.createPrediction(prediction);
            
            if ((boolean) result.get("success")) {
                return ResponseEntity.ok(result);
            } else {
                return ResponseEntity.badRequest().body(result);
            }
            
        } catch (Exception e) {
            e.printStackTrace();
            
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Server error: " + e.getMessage());
            errorResponse.put("error", e.getClass().getSimpleName());
            
            return ResponseEntity.internalServerError().body(errorResponse);
        }
    }

    // ==================== QUICK VM PREDICTION ====================
    @PostMapping("/predict-vms")
    public ResponseEntity<?> predictVMs(@RequestBody Map<String, Double> input) {
        try {
            double cpu = input.getOrDefault("cpu", 0.0);
            double memory = input.getOrDefault("memory", 0.0);
            double disk = input.getOrDefault("disk", 0.0);
            double network = input.getOrDefault("network", 0.0);

            int predictedVMs = sheraPredictionService.predictVMs(cpu, memory, disk, network);
            double confidence = sheraPredictionService.predictVMConfidence(cpu, memory, disk, network);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("predictedVMs", predictedVMs);
            response.put("modelConfidence", confidence);
            response.put("strategy", "SHERA Adaptive Scheduling");

            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", e.getMessage());
            
            return ResponseEntity.internalServerError().body(errorResponse);
        }
    }

    // ==================== GET PREDICTIONS ====================
    
    @GetMapping("/user/{email}")
    public ResponseEntity<List<Prediction>> getUserPredictions(@PathVariable String email) {
        return ResponseEntity.ok(predictionService.getUserPredictions(email));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getPredictionById(@PathVariable Long id) {
        Optional<Prediction> prediction = predictionService.getPredictionById(id);
        
        if (prediction.isEmpty()) {
            return ResponseEntity.badRequest().body(
                Map.of("success", false, "message", "Prediction not found")
            );
        }
        
        return ResponseEntity.ok(prediction.get());
    }

    @GetMapping("/all")
    public ResponseEntity<List<Prediction>> getAllPredictions() {
        return ResponseEntity.ok(predictionService.getAllPredictions());
    }

    @GetMapping("/dataset/{datasetId}")
    public ResponseEntity<List<Prediction>> getPredictionsByDataset(@PathVariable Long datasetId) {
        return ResponseEntity.ok(predictionService.getPredictionsByDataset(datasetId));
    }

    @GetMapping("/recent")
    public ResponseEntity<List<Prediction>> getRecentPredictions() {
        return ResponseEntity.ok(predictionService.getRecentPredictions(5));
    }

    // ==================== DELETE ====================
    
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletePrediction(@PathVariable Long id) {
        Map<String, Object> result = predictionService.deletePrediction(id);
        return ResponseEntity.ok(result);
    }
}