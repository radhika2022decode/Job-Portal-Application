package com.linkedin.controller;

import com.linkedin.dto.request.*;
import com.linkedin.dto.response.*;
import com.linkedin.service.JobService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/jobs")
@RequiredArgsConstructor
@Tag(name = "Jobs")
public class JobController {

    private final JobService jobService;

    @PostMapping
    public ResponseEntity<JobResponse> createJob(@AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody JobRequest request) {
        return ResponseEntity.ok(jobService.createJob(userDetails.getUsername(), request));
    }

    @GetMapping("/{id}")
    public ResponseEntity<JobResponse> getJob(@PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(jobService.getJobById(id, userDetails.getUsername()));
    }

    @GetMapping
    public ResponseEntity<Page<JobResponse>> getAllJobs(@AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(jobService.getAllJobs(userDetails.getUsername(), PageRequest.of(page, size)));
    }

    @GetMapping("/search")
    public ResponseEntity<Page<JobResponse>> searchJobs(@RequestParam String keyword,
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(jobService.searchJobs(keyword, userDetails.getUsername(), PageRequest.of(page, size)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<JobResponse> updateJob(@AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id, @RequestBody JobRequest request) {
        return ResponseEntity.ok(jobService.updateJob(userDetails.getUsername(), id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteJob(@AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id) {
        jobService.deleteJob(userDetails.getUsername(), id);
        return ResponseEntity.ok(ApiResponse.success("Job deleted"));
    }

    @PostMapping("/{id}/apply")
    public ResponseEntity<JobApplicationResponse> applyForJob(@AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id, @RequestBody(required = false) JobApplicationRequest request) {
        return ResponseEntity.ok(jobService.applyForJob(userDetails.getUsername(), id, request));
    }

    @PutMapping("/{id}/withdraw")
    public ResponseEntity<ApiResponse<Void>> withdrawApplication(@AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id) {
        jobService.withdrawApplication(userDetails.getUsername(), id);
        return ResponseEntity.ok(ApiResponse.success("Application withdrawn"));
    }

    @PostMapping("/{id}/save")
    public ResponseEntity<JobResponse> saveJob(@AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id) {
        return ResponseEntity.ok(jobService.saveJob(userDetails.getUsername(), id));
    }

    @DeleteMapping("/{id}/save")
    public ResponseEntity<ApiResponse<Void>> unsaveJob(@AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id) {
        jobService.unsaveJob(userDetails.getUsername(), id);
        return ResponseEntity.ok(ApiResponse.success("Job removed from saved"));
    }

    @GetMapping("/saved")
    public ResponseEntity<List<JobResponse>> getSavedJobs(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(jobService.getSavedJobs(userDetails.getUsername()));
    }

    @GetMapping("/my-applications")
    public ResponseEntity<List<JobApplicationResponse>> getMyApplications(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(jobService.getMyApplications(userDetails.getUsername()));
    }
}
