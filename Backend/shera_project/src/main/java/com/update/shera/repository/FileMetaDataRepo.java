package com.update.shera.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.update.shera.entity.FileMetadata;

public interface FileMetaDataRepo extends JpaRepository<FileMetadata, Long> {

    FileMetadata findByFileName(String filename);

   
    List<FileMetadata> findAllByEmail(String email);



	List<FileMetadata> findByEmail(String email);

}
