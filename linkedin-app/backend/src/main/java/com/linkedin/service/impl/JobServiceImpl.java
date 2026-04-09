package com.linkedin.service.impl;

import com.linkedin.dto.request.*;
import com.linkedin.dto.response.*;
import com.linkedin.entity.*;
import com.linkedin.exception.*;
import com.linkedin.repository.*;
import com.linkedin.service.JobService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class JobServiceImpl implements JobService {

    private final JobRepository jobRepository;
    private final JobApplicationRepository jobApplicationRepository;
    private final SavedJobRepository savedJobRepository;
    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;

    private User findByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private PostResponse.UserSummary toSummary(User u) {
        if (u == null) return null;
        return PostResponse.UserSummary.builder().id(u.getId())
                .firstName(u.getFirstName()).lastName(u.getLastName())
                .headline(u.getHeadline()).profilePicture(u.getProfilePicture()).build();
    }

    private JobResponse toResponse(Job job, User currentUser) {
        boolean saved = currentUser != null && savedJobRepository.existsByJobIdAndUserId(job.getId(), currentUser.getId());
        boolean applied = currentUser != null && jobApplicationRepository.existsByJobIdAndApplicantId(job.getId(), currentUser.getId());
        long appCount = job.getApplications() != null ? job.getApplications().size() : 0;
        return JobResponse.builder()
                .id(job.getId()).title(job.getTitle()).company(job.getCompany())
                .location(job.getLocation()).description(job.getDescription())
                .employmentType(job.getEmploymentType()).experienceLevel(job.getExperienceLevel())
                .industry(job.getIndustry()).salary(job.getSalary())
                .applicationDeadline(job.getApplicationDeadline())
                .qualifications(job.getQualifications()).responsibilities(job.getResponsibilities())
                .status(job.getStatus().name()).postedBy(toSummary(job.getPostedBy()))
                .savedByCurrentUser(saved).appliedByCurrentUser(applied)
                .applicationCount(appCount).createdAt(job.getCreatedAt())
                .build();
    }

    @Override
    public JobResponse createJob(String email, JobRequest req) {
        User user = findByEmail(email);
        Job job = Job.builder().title(req.getTitle()).company(req.getCompany())
                .location(req.getLocation()).description(req.getDescription())
                .employmentType(req.getEmploymentType()).experienceLevel(req.getExperienceLevel())
                .industry(req.getIndustry()).salary(req.getSalary())
                .applicationDeadline(req.getApplicationDeadline())
                .qualifications(req.getQualifications()).responsibilities(req.getResponsibilities())
                .postedBy(user).status(Job.JobStatus.ACTIVE).build();
        return toResponse(jobRepository.save(job), user);
    }

    @Override
    public JobResponse getJobById(Long id, String email) {
        Job job = jobRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Job", id));
        User user = email != null ? findByEmail(email) : null;
        return toResponse(job, user);
    }

    @Override
    public Page<JobResponse> getAllJobs(String email, Pageable pageable) {
        User user = email != null ? findByEmail(email) : null;
        return jobRepository.findByStatusOrderByCreatedAtDesc(Job.JobStatus.ACTIVE, pageable)
                .map(j -> toResponse(j, user));
    }

    @Override
    public Page<JobResponse> searchJobs(String keyword, String email, Pageable pageable) {
        User user = email != null ? findByEmail(email) : null;
        return jobRepository.searchJobs(keyword, pageable).map(j -> toResponse(j, user));
    }

    @Override
    public JobResponse updateJob(String email, Long jobId, JobRequest req) {
        User user = findByEmail(email);
        Job job = jobRepository.findById(jobId).orElseThrow(() -> new ResourceNotFoundException("Job", jobId));
        if (job.getPostedBy() == null || !job.getPostedBy().getId().equals(user.getId()))
            throw new UnauthorizedException("Not authorized");
        if (req.getTitle() != null) job.setTitle(req.getTitle());
        if (req.getCompany() != null) job.setCompany(req.getCompany());
        if (req.getLocation() != null) job.setLocation(req.getLocation());
        if (req.getDescription() != null) job.setDescription(req.getDescription());
        if (req.getEmploymentType() != null) job.setEmploymentType(req.getEmploymentType());
        if (req.getSalary() != null) job.setSalary(req.getSalary());
        return toResponse(jobRepository.save(job), user);
    }

    @Override
    public void deleteJob(String email, Long jobId) {
        User user = findByEmail(email);
        Job job = jobRepository.findById(jobId).orElseThrow(() -> new ResourceNotFoundException("Job", jobId));
        if (job.getPostedBy() == null || !job.getPostedBy().getId().equals(user.getId()))
            throw new UnauthorizedException("Not authorized");
        jobRepository.delete(job);
    }

    @Override
    public JobApplicationResponse applyForJob(String email, Long jobId, JobApplicationRequest req) {
        User user = findByEmail(email);
        Job job = jobRepository.findById(jobId).orElseThrow(() -> new ResourceNotFoundException("Job", jobId));
        if (jobApplicationRepository.existsByJobIdAndApplicantId(jobId, user.getId()))
            throw new BadRequestException("You have already applied for this job");
        JobApplication app = JobApplication.builder().job(job).applicant(user)
                .coverLetter(req != null ? req.getCoverLetter() : null)
                .status(JobApplication.ApplicationStatus.APPLIED).build();
        app = jobApplicationRepository.save(app);
        return toAppResponse(app);
    }

    @Override
    @Transactional
    public void withdrawApplication(String email, Long jobId) {
        User user = findByEmail(email);
        JobApplication app = jobApplicationRepository.findByJobIdAndApplicantId(jobId, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));
        app.setStatus(JobApplication.ApplicationStatus.WITHDRAWN);
        jobApplicationRepository.save(app);
    }

    @Override
    public JobResponse saveJob(String email, Long jobId) {
        User user = findByEmail(email);
        Job job = jobRepository.findById(jobId).orElseThrow(() -> new ResourceNotFoundException("Job", jobId));
        if (savedJobRepository.existsByJobIdAndUserId(jobId, user.getId()))
            throw new BadRequestException("Job already saved");
        savedJobRepository.save(SavedJob.builder().job(job).user(user).build());
        return toResponse(job, user);
    }

    @Override
    @Transactional
    public void unsaveJob(String email, Long jobId) {
        User user = findByEmail(email);
        savedJobRepository.deleteByJobIdAndUserId(jobId, user.getId());
    }

    @Override
    public List<JobResponse> getSavedJobs(String email) {
        User user = findByEmail(email);
        return savedJobRepository.findByUserIdOrderBySavedAtDesc(user.getId())
                .stream().map(sj -> toResponse(sj.getJob(), user)).collect(Collectors.toList());
    }

    @Override
    public List<JobApplicationResponse> getMyApplications(String email) {
        User user = findByEmail(email);
        return jobApplicationRepository.findByApplicantIdOrderByAppliedAtDesc(user.getId())
                .stream().map(this::toAppResponse).collect(Collectors.toList());
    }

    private JobApplicationResponse toAppResponse(JobApplication app) {
        return JobApplicationResponse.builder()
                .id(app.getId()).job(toResponse(app.getJob(), app.getApplicant()))
                .coverLetter(app.getCoverLetter()).status(app.getStatus().name())
                .appliedAt(app.getAppliedAt()).updatedAt(app.getUpdatedAt()).build();
    }
}
