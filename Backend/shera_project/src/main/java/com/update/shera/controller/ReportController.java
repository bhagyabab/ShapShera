package com.update.shera.controller;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.update.shera.entity.Report;
import com.update.shera.repository.PredictionRepository;
import com.update.shera.service.PredictionService;
import com.update.shera.service.ReportService;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api/reports")
public class ReportController {

    private final ReportService reportService;
    private final PredictionService predictionService;
    
    @Autowired
    private PredictionRepository predictionRepository;

    @Autowired
    public ReportController(ReportService reportService, PredictionService predictionService) {
        this.reportService = reportService;
        this.predictionService = predictionService;
    }

    // ================= GENERATE REPORT =================

    @PostMapping("/generate")
    public ResponseEntity<?> generate(@RequestBody Map<String, String> data) {
        return ResponseEntity.ok(
                reportService.generateReport(
                        data.get("reportName"),
                        data.get("reportType"),
                        data.get("email"),
                        data.get("role"),
                        data.get("predictionIds")
                )
        );
    }

    // ================= FETCH REPORTS =================

    @GetMapping("/user/{email}")
    public ResponseEntity<List<Report>> userReports(@PathVariable String email) {
        return ResponseEntity.ok(reportService.getUserReports(email));
    }

    @GetMapping("/all")
    public ResponseEntity<List<Report>> allReports() {
        return ResponseEntity.ok(reportService.getAllReports());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Report> getReportById(@PathVariable Long id) {
        Report report = reportService.getReportById(id)
                .orElseThrow(() -> new RuntimeException("Report not found"));
        return ResponseEntity.ok(report);
    }

    // ================= REPORT STATS =================
    
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getReportStats() {
        
        Map<String, Object> stats = new HashMap<>();
        
        try {
            List<Report> allReports = reportService.getAllReports();
            
            // Total reports
            stats.put("total", allReports.size());
            
            // Reports by role
            long studentReports = allReports.stream()
                    .filter(r -> "STUDENT".equals(r.getUserRole()))
                    .count();
            long researcherReports = allReports.stream()
                    .filter(r -> "RESEARCHER".equals(r.getUserRole()))
                    .count();
            long adminReports = allReports.stream()
                    .filter(r -> "ADMIN".equals(r.getUserRole()))
                    .count();
            
            stats.put("studentReports", studentReports);
            stats.put("researcherReports", researcherReports);
            stats.put("adminReports", adminReports);
            
            // Reports by type
            long detailedReports = allReports.stream()
                    .filter(r -> "DETAILED".equals(r.getReportType()))
                    .count();
            long summaryReports = allReports.stream()
                    .filter(r -> "SUMMARY".equals(r.getReportType()))
                    .count();
            long standardReports = allReports.stream()
                    .filter(r -> "STANDARD".equals(r.getReportType()))
                    .count();
            
            stats.put("detailedReports", detailedReports);
            stats.put("summaryReports", summaryReports);
            stats.put("standardReports", standardReports);
            
            // Recent reports (last 5)
            List<Report> recent = allReports.stream()
                    .sorted((r1, r2) -> r2.getGeneratedAt().compareTo(r1.getGeneratedAt()))
                    .limit(5)
                    .toList();
            
            stats.put("recentReports", recent);
            
            return ResponseEntity.ok(stats);
            
        } catch (Exception e) {
            e.printStackTrace();
            
            Map<String, Object> errorStats = new HashMap<>();
            errorStats.put("total", 0);
            errorStats.put("error", true);
            errorStats.put("message", "Failed to load report stats");
            
            return ResponseEntity.ok(errorStats);
        }
    }

    // ================= SHARE REPORT =================

    @PostMapping("/{id}/share")
    public ResponseEntity<?> share(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(reportService.shareReport(id, body.get("shareWithEmails")));
    }

    // ================= VIEW REPORT (CSV inline) =================

    @GetMapping("/{id}/view")
    public ResponseEntity<Resource> viewReport(@PathVariable Long id) {
        Report report = reportService.getReportById(id)
                .orElseThrow(() -> new RuntimeException("Report not found"));

        FileSystemResource file = new FileSystemResource(report.getLocalCsvPath());

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType("text/csv"))
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + file.getFilename() + "\"")
                .body(file);
    }

    // ================= DOWNLOAD REPORT =================

    @GetMapping("/{id}/download")
    public ResponseEntity<Resource> downloadReport(@PathVariable Long id) {
        Report report = reportService.getReportById(id)
                .orElseThrow(() -> new RuntimeException("Report not found"));

        FileSystemResource file = new FileSystemResource(report.getLocalCsvPath());

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType("text/csv"))
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + file.getFilename() + "\"")
                .body(file);
    }

    // ================= DELETE REPORT =================

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        reportService.deleteReport(id);
        return ResponseEntity.ok(Map.of("success", true, "message", "Report deleted"));
    }
}