package com.linkedin.repository;
import com.linkedin.entity.Job;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
@Repository
public interface JobRepository extends JpaRepository<Job, Long> {
    Page<Job> findByStatusOrderByCreatedAtDesc(Job.JobStatus status, Pageable pageable);
    @Query("SELECT j FROM Job j WHERE j.status='ACTIVE' AND (LOWER(j.title) LIKE LOWER(CONCAT('%',:k,'%')) OR LOWER(j.company) LIKE LOWER(CONCAT('%',:k,'%')) OR LOWER(j.location) LIKE LOWER(CONCAT('%',:k,'%')))")
    Page<Job> searchJobs(@Param("k") String keyword, Pageable pageable);
}
