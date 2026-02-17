package com.update.shera.service;

import com.update.shera.entity.Prediction;
import com.update.shera.entity.Report;
import com.update.shera.repository.PredictionRepository;
import com.update.shera.repository.ReportRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.io.BufferedWriter;
import java.io.FileWriter;
import java.io.IOException;
import java.nio.file.*;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class ReportService {

    private static final Logger logger = LoggerFactory.getLogger(ReportService.class);
    private static final String REPORT_DIR = "reports";

    private final ReportRepository reportRepository;
    private final PredictionRepository predictionRepository;

    @Autowired
    public ReportService(ReportRepository reportRepository, PredictionRepository predictionRepository) {
        this.reportRepository = reportRepository;
        this.predictionRepository = predictionRepository;
    }

    // ================= GENERATE CSV REPORT =================
    
    public Map<String, Object> generateReport(
            String reportName,
            String reportType,
            String email,
            String role,
            String predictionIds) {

        Map<String, Object> response = new HashMap<>();

        try {
            // Create reports directory
            Files.createDirectories(Paths.get(REPORT_DIR));

            // Generate CSV filename
            String fileName = reportName.replaceAll("\\s+", "_") 
                            + "_" + System.currentTimeMillis() 
                            + ".csv";
            Path filePath = Paths.get(REPORT_DIR, fileName);

            // Get predictions
            List<Prediction> predictions = new ArrayList<>();
            if (predictionIds != null && !predictionIds.isEmpty()) {
                String[] ids = predictionIds.split(",");
                for (String id : ids) {
                    try {
                        predictionRepository.findById(Long.parseLong(id.trim()))
                                .ifPresent(predictions::add);
                    } catch (NumberFormatException e) {
                        logger.warn("Invalid prediction ID: " + id);
                    }
                }
            }

            // Generate CSV file
            generateCsvFile(filePath.toString(), reportName, reportType, predictions);

            // Save report metadata to database
            Report report = new Report();
            report.setReportName(reportName);
            report.setReportType(reportType.toUpperCase());
            report.setGeneratedBy(email);
            report.setUserRole(role.toUpperCase());
            report.setPredictionIds(predictionIds);
            report.setLocalCsvPath(filePath.toAbsolutePath().toString());
            report.setVisibility("PRIVATE");
            report.setGeneratedAt(LocalDateTime.now());

            reportRepository.save(report);

            response.put("success", true);
            response.put("message", "Report generated successfully");
            response.put("report", report);

            logger.info("✅ Report generated: " + fileName);

            return response;

        } catch (Exception e) {
            logger.error("❌ Report generation failed", e);
            response.put("success", false);
            response.put("message", e.getMessage());
            return response;
        }
    }

    // ================= GENERATE CSV FILE =================
    
    private void generateCsvFile(String filePath, String reportName, String reportType, List<Prediction> predictions) throws IOException {
        
        try (BufferedWriter writer = new BufferedWriter(new FileWriter(filePath))) {
            
            // Title
            writer.write("SHERA Energy Efficiency Report\n");
            writer.write("Report Name:," + escapeCsv(reportName) + "\n");
            writer.write("Report Type:," + escapeCsv(reportType) + "\n");
            writer.write("Generated:," + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")) + "\n");
            writer.write("\n");

            // Headers
            writer.write("ID,User Email,Workload Type,CPU Usage (%),Memory (GB),Disk I/O,Network,VMs Required,Energy Rating,Efficiency Label,Power Before (W),Power After (W),Savings (W),Savings (%),Date\n");

            // Data rows
            for (Prediction pred : predictions) {
                double energyBefore = pred.getEnergyBefore() != null ? pred.getEnergyBefore() : 0;
                double energyAfter = pred.getEnergyAfter() != null ? pred.getEnergyAfter() : 0;
                double savings = energyBefore - energyAfter;
                double savingsPercent = energyBefore > 0 ? (savings / energyBefore) * 100 : 0;

                writer.write(String.format("%d,%s,%s,%.2f,%.2f,%.2f,%.2f,%d,%d,%s,%.2f,%.2f,%.2f,%.2f%%,%s\n",
                    pred.getPredictionId(),
                    escapeCsv(pred.getUserEmail()),
                    escapeCsv(pred.getPredictionType() != null ? pred.getPredictionType() : "N/A"),
                    pred.getCpuUsage() != null ? pred.getCpuUsage() : 0.0,
                    pred.getMemoryUsage() != null ? pred.getMemoryUsage() : 0.0,
                    pred.getDiskIO() != null ? pred.getDiskIO() : 0.0,
                    pred.getNetworkTraffic() != null ? pred.getNetworkTraffic() : 0.0,
                    pred.getNumberOfVMs() != null ? pred.getNumberOfVMs() : 0,
                    pred.getEnergyEfficiencyRating() != null ? pred.getEnergyEfficiencyRating() : 0,
                    escapeCsv(pred.getEfficiencyLabel() != null ? pred.getEfficiencyLabel() : "N/A"),
                    energyBefore,
                    energyAfter,
                    savings,
                    savingsPercent,
                    pred.getPredictedAt() != null ? pred.getPredictedAt().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")) : "N/A"
                ));
            }
        }
    }

    // ================= ESCAPE CSV SPECIAL CHARACTERS =================
    
    private String escapeCsv(String value) {
        if (value == null) return "";
        if (value.contains(",") || value.contains("\"") || value.contains("\n")) {
            return "\"" + value.replace("\"", "\"\"") + "\"";
        }
        return value;
    }

    // ================= FETCH =================

    public List<Report> getUserReports(String email) {
        return reportRepository.findByGeneratedByOrderByGeneratedAtDesc(email);
    }

    public List<Report> getAllReports() {
        return reportRepository.findAllByOrderByGeneratedAtDesc();
    }

    public Optional<Report> getReportById(Long id) {
        return reportRepository.findById(id);
    }

    // ================= SHARE =================

    public Map<String, Object> shareReport(Long reportId, String shareWithEmails) {
        Report report = reportRepository.findById(reportId)
                .orElseThrow(() -> new RuntimeException("Report not found"));

        report.setVisibility("SHARED");
        report.setSharedWith(shareWithEmails);
        reportRepository.save(report);

        return Map.of("success", true, "message", "Report shared successfully");
    }

    // ================= DELETE =================

    public void deleteReport(Long reportId) {
        Report report = reportRepository.findById(reportId)
                .orElseThrow(() -> new RuntimeException("Report not found"));

        try {
            if (report.getLocalCsvPath() != null) {
                Files.deleteIfExists(Paths.get(report.getLocalCsvPath()));
            }
        } catch (IOException e) {
            logger.warn("Failed to delete CSV file", e);
        }

        reportRepository.deleteById(reportId);
    }
}