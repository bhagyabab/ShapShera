package com.update.shera.repository;

import com.update.shera.entity.Researcher;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ResearcherRepository extends JpaRepository<Researcher, Long> {
    
    Optional<Researcher> findByEmail(String email);
    
    List<Researcher> findByStatus(String status);
    
    List<Researcher> findByActive(Boolean active);
    
    List<Researcher> findByInstitution(String institution);
    
    List<Researcher> findByDepartment(String department);
    
    List<Researcher> findByResearchArea(String researchArea);
    
    boolean existsByEmail(String email);
}