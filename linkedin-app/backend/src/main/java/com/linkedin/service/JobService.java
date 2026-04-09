package com.linkedin.service;

import com.linkedin.dto.request.*;
import com.linkedin.dto.response.*;
import org.springframework.data.domain.*;
import java.util.List;

public interface JobService {
    JobResponse createJob(String email, JobRequest request);
    JobResponse getJobById(Long id, String email);
    Page<JobResponse> getAllJobs(String email, Pageable pageable);
    Page<JobResponse> searchJobs(String keyword, String email, Pageable pageable);
    JobResponse updateJob(String email, Long jobId, JobRequest request);
    void deleteJob(String email, Long jobId);
    JobApplicationResponse applyForJob(String email, Long jobId, JobApplicationRequest request);
    void withdrawApplication(String email, Long jobId);
    JobResponse saveJob(String email, Long jobId);
    void unsaveJob(String email, Long jobId);
    List<JobResponse> getSavedJobs(String email);
    List<JobApplicationResponse> getMyApplications(String email);
}
