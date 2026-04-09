package com.linkedin.controller;

import com.linkedin.dto.request.*;
import com.linkedin.dto.response.*;
import com.linkedin.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/users")
@RequiredArgsConstructor
@Tag(name = "Users")
public class UserController {

    private final UserService userService;

    @GetMapping("/me")
    public ResponseEntity<UserResponse> getCurrentUser(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(userService.getCurrentUser(userDetails.getUsername()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<UserResponse> getUserById(@PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(userService.getUserById(id, userDetails.getUsername()));
    }

    @PutMapping("/me")
    public ResponseEntity<UserResponse> updateProfile(@AuthenticationPrincipal UserDetails userDetails,
            @RequestBody UpdateProfileRequest request) {
        return ResponseEntity.ok(userService.updateProfile(userDetails.getUsername(), request));
    }

    @PostMapping("/me/profile-picture")
    public ResponseEntity<UserResponse> uploadProfilePicture(@AuthenticationPrincipal UserDetails userDetails,
            @RequestParam("file") MultipartFile file) {
        return ResponseEntity.ok(userService.uploadProfilePicture(userDetails.getUsername(), file));
    }

    @PostMapping("/me/cover-image")
    public ResponseEntity<UserResponse> uploadCoverImage(@AuthenticationPrincipal UserDetails userDetails,
            @RequestParam("file") MultipartFile file) {
        return ResponseEntity.ok(userService.uploadCoverImage(userDetails.getUsername(), file));
    }

    @GetMapping("/search")
    public ResponseEntity<List<UserResponse>> search(@RequestParam String keyword,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(userService.searchUsers(keyword, userDetails.getUsername()));
    }

    // Experience endpoints
    @PostMapping("/me/experience")
    public ResponseEntity<ExperienceResponse> addExperience(@AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody ExperienceRequest request) {
        return ResponseEntity.ok(userService.addExperience(userDetails.getUsername(), request));
    }

    @PutMapping("/me/experience/{id}")
    public ResponseEntity<ExperienceResponse> updateExperience(@AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id, @RequestBody ExperienceRequest request) {
        return ResponseEntity.ok(userService.updateExperience(userDetails.getUsername(), id, request));
    }

    @DeleteMapping("/me/experience/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteExperience(@AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id) {
        userService.deleteExperience(userDetails.getUsername(), id);
        return ResponseEntity.ok(ApiResponse.success("Experience deleted"));
    }

    // Education endpoints
    @PostMapping("/me/education")
    public ResponseEntity<EducationResponse> addEducation(@AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody EducationRequest request) {
        return ResponseEntity.ok(userService.addEducation(userDetails.getUsername(), request));
    }

    @PutMapping("/me/education/{id}")
    public ResponseEntity<EducationResponse> updateEducation(@AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id, @RequestBody EducationRequest request) {
        return ResponseEntity.ok(userService.updateEducation(userDetails.getUsername(), id, request));
    }

    @DeleteMapping("/me/education/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteEducation(@AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id) {
        userService.deleteEducation(userDetails.getUsername(), id);
        return ResponseEntity.ok(ApiResponse.success("Education deleted"));
    }

    // Skill endpoints
    @PostMapping("/me/skills")
    public ResponseEntity<SkillResponse> addSkill(@AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody SkillRequest request) {
        return ResponseEntity.ok(userService.addSkill(userDetails.getUsername(), request));
    }

    @DeleteMapping("/me/skills/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteSkill(@AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id) {
        userService.deleteSkill(userDetails.getUsername(), id);
        return ResponseEntity.ok(ApiResponse.success("Skill deleted"));
    }
}
