package com.linkedin.service;

import com.linkedin.dto.request.*;
import com.linkedin.dto.response.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

public interface UserService {
    UserResponse getCurrentUser(String email);
    UserResponse getUserById(Long id, String currentUserEmail);
    UserResponse updateProfile(String email, UpdateProfileRequest request);
    UserResponse uploadProfilePicture(String email, MultipartFile file);
    UserResponse uploadCoverImage(String email, MultipartFile file);
    List<UserResponse> searchUsers(String keyword, String currentUserEmail);

    ExperienceResponse addExperience(String email, ExperienceRequest request);
    ExperienceResponse updateExperience(String email, Long expId, ExperienceRequest request);
    void deleteExperience(String email, Long expId);

    EducationResponse addEducation(String email, EducationRequest request);
    EducationResponse updateEducation(String email, Long eduId, EducationRequest request);
    void deleteEducation(String email, Long eduId);

    SkillResponse addSkill(String email, SkillRequest request);
    void deleteSkill(String email, Long skillId);
}
