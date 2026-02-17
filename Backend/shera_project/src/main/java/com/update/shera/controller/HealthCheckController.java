package com.update.shera.controller;

import com.amazonaws.services.s3.AmazonS3;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api/health")
public class HealthCheckController {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private AmazonS3 s3Client;

    private final RestTemplate restTemplate = new RestTemplate();
    private static final String ML_SERVICE_URL = "http://localhost:5000/health";
    private String bucketName = "databuckets12";

    @GetMapping("/status")
    public ResponseEntity<Map<String, Object>> getSystemHealth() {
        Map<String, Object> health = new HashMap<>();

        // Check Database
        boolean dbConnected = checkDatabase();
        health.put("database", Map.of(
            "status", dbConnected ? "Connected" : "Disconnected",
            "online", dbConnected
        ));

        // Check S3
        boolean s3Connected = checkS3();
        health.put("s3", Map.of(
            "status", s3Connected ? "Active" : "Unavailable",
            "online", s3Connected
        ));

        // Check ML Service
        boolean mlConnected = checkMLService();
        health.put("mlService", Map.of(
            "status", mlConnected ? "Operational" : "Offline",
            "online", mlConnected
        ));

        // Overall API Status
        health.put("api", Map.of(
            "status", "Operational",
            "online", true
        ));

        // Overall system health
        boolean allHealthy = dbConnected && s3Connected;
        health.put("overall", allHealthy ? "Healthy" : "Degraded");

        return ResponseEntity.ok(health);
    }

    private boolean checkDatabase() {
        try {
            jdbcTemplate.queryForObject("SELECT 1", Integer.class);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    private boolean checkS3() {
        try {
            s3Client.doesBucketExistV2(bucketName);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    private boolean checkMLService() {
        try {
            ResponseEntity<String> response = restTemplate.getForEntity(ML_SERVICE_URL, String.class);
            return response.getStatusCode().is2xxSuccessful();
        } catch (Exception e) {
            return false;
        }
    }
    
}