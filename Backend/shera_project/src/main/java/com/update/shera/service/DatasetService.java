package com.update.shera.service;

import com.amazonaws.services.s3.AmazonS3;
import com.amazonaws.services.s3.model.S3ObjectInputStream;
import com.update.shera.controller.EncryptionUtils;
import com.update.shera.entity.Dataset;
import com.update.shera.repository.DatasetRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.security.Key;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class DatasetService {

    private static final Logger logger = LoggerFactory.getLogger(DatasetService.class);

    @Autowired
    private AmazonS3 s3Client;

    @Autowired
    private DatasetRepository datasetRepository;

    private final String bucketName = "databuckets12";
    private final long MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 MB

    // ================= UPLOAD DATASET =================
    public Map<String, Object> uploadDataset(
            MultipartFile file,
            String email,
            String role,
            String datasetName,
            String description,
            String visibility,
            String secretKey
    ) {
        Map<String, Object> response = new HashMap<>();

        try {
            // ==================== VALIDATION ====================
            
            // Check if file is empty
            if (file.isEmpty()) {
                response.put("success", false);
                response.put("message", "File is empty");
                return response;
            }

            // Check file size
            if (file.getSize() > MAX_FILE_SIZE) {
                response.put("success", false);
                response.put("message", "File size exceeds 50 MB limit");
                return response;
            }

            // Check file type
            String filename = file.getOriginalFilename();
            if (filename == null || !filename.toLowerCase().endsWith(".csv")) {
                response.put("success", false);
                response.put("message", "Only CSV files are allowed");
                return response;
            }

            // Check duplicate dataset name for this user
            if (datasetRepository.existsByDatasetNameAndUploadedBy(datasetName, email)) {
                response.put("success", false);
                response.put("message", "Dataset with this name already exists");
                return response;
            }

            // ==================== ENCRYPTION & S3 UPLOAD ====================
            
            byte[] fileBytes = file.getBytes();
            Key aesKey = EncryptionUtils.createKey(secretKey, "AES");
            byte[] encryptedBytes = EncryptionUtils.encryptData(fileBytes, aesKey);

            String s3FilePath = "datasets/" + email + "/" + System.currentTimeMillis() + "_" + filename;

            try (InputStream encryptedStream = new ByteArrayInputStream(encryptedBytes)) {
                s3Client.putObject(bucketName, s3FilePath, encryptedStream, null);
            }

            logger.info("✅ File uploaded to S3: {}", s3FilePath);

            // ==================== SAVE METADATA ====================
            
            Dataset dataset = new Dataset();
            dataset.setDatasetName(datasetName);
            dataset.setDescription(description);
            dataset.setS3FilePath(s3FilePath);
            dataset.setFileType("CSV");
            dataset.setFileSizeBytes(file.getSize());
            dataset.setUploadedBy(email);
            dataset.setUploaderRole(role);
            dataset.setVisibility(visibility);
            dataset.setStatus("APPROVED"); // Auto-approve for now (change to PENDING if admin approval needed)
            dataset.setIsSample(false);
            dataset.setUploadedAt(LocalDateTime.now());

            Dataset savedDataset = datasetRepository.save(dataset);

            logger.info("✅ Dataset metadata saved: {}", savedDataset.getDatasetId());

            response.put("success", true);
            response.put("message", "Dataset uploaded successfully");
            response.put("dataset", savedDataset);
            
            return response;

        } catch (Exception e) {
            logger.error("❌ Error uploading dataset", e);
            
            response.put("success", false);
            response.put("message", "Error uploading dataset: " + e.getMessage());
            
            return response;
        }
    }

    // ================= DOWNLOAD DATASET =================
    public ByteArrayInputStream downloadDataset(Long datasetId, String secretKey) {
        try {
            Optional<Dataset> datasetOpt = datasetRepository.findById(datasetId);
            
            if (datasetOpt.isEmpty()) {
                logger.error("❌ Dataset not found: {}", datasetId);
                return null;
            }

            Dataset dataset = datasetOpt.get();
            String s3FilePath = dataset.getS3FilePath();

            // Download encrypted file from S3
            S3ObjectInputStream s3InputStream = s3Client.getObject(bucketName, s3FilePath).getObjectContent();
            byte[] encryptedBytes = s3InputStream.readAllBytes();
            s3InputStream.close();

            logger.info("✅ Downloaded from S3: {}", s3FilePath);

            // Decrypt using the provided secret key
            Key aesKey = EncryptionUtils.createKey(secretKey, "AES");
            byte[] decryptedBytes = EncryptionUtils.decryptData(encryptedBytes, aesKey);

            logger.info("✅ File decrypted successfully");

            return new ByteArrayInputStream(decryptedBytes);

        } catch (Exception e) {
            logger.error("❌ Error downloading dataset: {}", e.getMessage());
            return null;
        }
    }

    // ================= GET DATASETS =================
    public List<Dataset> getUserDatasets(String email) {
        return datasetRepository.findByUploadedBy(email);
    }

    public List<Dataset> getPublicDatasets() {
        return datasetRepository.findByVisibilityAndStatus("PUBLIC", "APPROVED");
    }

    public List<Dataset> getAllDatasets() {
        return datasetRepository.findAll();
    }

    public List<Dataset> getPendingDatasets() {
        return datasetRepository.findByStatusOrderByUploadedAtDesc("PENDING");
    }

    // ================= APPROVE/REJECT DATASET (Admin) =================
    public Map<String, Object> approveDataset(Long datasetId, Long adminId) {
        Map<String, Object> response = new HashMap<>();

        Optional<Dataset> datasetOpt = datasetRepository.findById(datasetId);
        
        if (datasetOpt.isEmpty()) {
            response.put("success", false);
            response.put("message", "Dataset not found");
            return response;
        }

        Dataset dataset = datasetOpt.get();
        dataset.setStatus("APPROVED");
        dataset.setApprovedAt(LocalDateTime.now());
        dataset.setApprovedBy(adminId);

        datasetRepository.save(dataset);

        response.put("success", true);
        response.put("message", "Dataset approved successfully");
        response.put("dataset", dataset);
        
        return response;
    }

    public Map<String, Object> rejectDataset(Long datasetId, Long adminId, String reason) {
        Map<String, Object> response = new HashMap<>();

        Optional<Dataset> datasetOpt = datasetRepository.findById(datasetId);
        
        if (datasetOpt.isEmpty()) {
            response.put("success", false);
            response.put("message", "Dataset not found");
            return response;
        }

        Dataset dataset = datasetOpt.get();
        dataset.setStatus("REJECTED");
        dataset.setApprovedBy(adminId);
        dataset.setRejectionReason(reason);

        datasetRepository.save(dataset);

        response.put("success", true);
        response.put("message", "Dataset rejected");
        response.put("dataset", dataset);
        
        return response;
    }

    // ================= DELETE DATASET =================
    public Map<String, Object> deleteDataset(Long datasetId) {
        Map<String, Object> response = new HashMap<>();

        Optional<Dataset> datasetOpt = datasetRepository.findById(datasetId);
        
        if (datasetOpt.isEmpty()) {
            response.put("success", false);
            response.put("message", "Dataset not found");
            return response;
        }

        Dataset dataset = datasetOpt.get();
        String s3FilePath = dataset.getS3FilePath();

        // Delete from S3
        try {
            s3Client.deleteObject(bucketName, s3FilePath);
            logger.info("✅ Deleted from S3: {}", s3FilePath);
        } catch (Exception e) {
            logger.error("❌ Error deleting from S3: {}", e.getMessage());
        }

        // Delete from database
        datasetRepository.deleteById(datasetId);
        logger.info("✅ Dataset deleted from database: {}", datasetId);

        response.put("success", true);
        response.put("message", "Dataset deleted successfully");
        
        return response;
    }
}