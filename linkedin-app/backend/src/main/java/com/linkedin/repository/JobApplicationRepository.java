package com.linkedin.repository;
import com.linkedin.entity.JobApplication;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;
@Repository
public interface JobApplicationRepository extends JpaRepository<JobApplication, Long> {
    boolean existsByJobIdAndApplicantId(Long jobId, Long applicantId);
    Optional<JobApplication> findByJobIdAndApplicantId(Long jobId, Long applicantId);
    List<JobApplication> findByApplicantIdOrderByAppliedAtDesc(Long applicantId);
}
