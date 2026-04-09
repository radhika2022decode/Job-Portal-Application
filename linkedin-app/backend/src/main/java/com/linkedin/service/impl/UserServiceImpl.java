package com.linkedin.service.impl;

import com.linkedin.dto.request.*;
import com.linkedin.dto.response.*;
import com.linkedin.entity.*;
import com.linkedin.exception.*;
import com.linkedin.repository.*;
import com.linkedin.service.UserService;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.*;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final ExperienceRepository experienceRepository;
    private final EducationRepository educationRepository;
    private final SkillRepository skillRepository;
    private final ConnectionRepository connectionRepository;
    private final ModelMapper modelMapper;

    @Value("${app.upload.dir}")
    private String uploadDir;

    private User findByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private UserResponse toResponse(User user, String currentUserEmail) {
        long connCount = connectionRepository.countConnections(user.getId());
        String connStatus = "NONE";
        if (currentUserEmail != null) {
            try {
                User currentUser = findByEmail(currentUserEmail);
                if (!currentUser.getId().equals(user.getId())) {
                    Optional<Connection> conn = connectionRepository
                            .findConnectionBetweenUsers(currentUser.getId(), user.getId());
                    if (conn.isPresent()) {
                        Connection c = conn.get();
                        if (c.getStatus() == Connection.ConnectionStatus.ACCEPTED) connStatus = "ACCEPTED";
                        else if (c.getStatus() == Connection.ConnectionStatus.PENDING) {
                            connStatus = c.getSender().getId().equals(currentUser.getId())
                                    ? "PENDING_SENT" : "PENDING_RECEIVED";
                        }
                    }
                }
            } catch (Exception ignored) {}
        }

        List<ExperienceResponse> exps = experienceRepository.findByUserIdOrderByStartDateDesc(user.getId())
                .stream().map(e -> modelMapper.map(e, ExperienceResponse.class)).collect(Collectors.toList());
        List<EducationResponse> edus = educationRepository.findByUserIdOrderByStartDateDesc(user.getId())
                .stream().map(e -> modelMapper.map(e, EducationResponse.class)).collect(Collectors.toList());
        List<SkillResponse> skills = skillRepository.findByUserId(user.getId())
                .stream().map(s -> modelMapper.map(s, SkillResponse.class)).collect(Collectors.toList());

        return UserResponse.builder()
                .id(user.getId()).firstName(user.getFirstName()).lastName(user.getLastName())
                .email(user.getEmail()).headline(user.getHeadline()).location(user.getLocation())
                .summary(user.getSummary()).profilePicture(user.getProfilePicture())
                .coverImage(user.getCoverImage()).phone(user.getPhone())
                .createdAt(user.getCreatedAt()).experiences(exps).educations(edus).skills(skills)
                .connectionCount(connCount).connectionStatus(connStatus)
                .build();
    }

    @Override
    public UserResponse getCurrentUser(String email) {
        return toResponse(findByEmail(email), email);
    }

    @Override
    public UserResponse getUserById(Long id, String currentUserEmail) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", id));
        return toResponse(user, currentUserEmail);
    }

    @Override
    public UserResponse updateProfile(String email, UpdateProfileRequest req) {
        User user = findByEmail(email);
        if (req.getFirstName() != null) user.setFirstName(req.getFirstName());
        if (req.getLastName() != null) user.setLastName(req.getLastName());
        if (req.getHeadline() != null) user.setHeadline(req.getHeadline());
        if (req.getLocation() != null) user.setLocation(req.getLocation());
        if (req.getSummary() != null) user.setSummary(req.getSummary());
        if (req.getPhone() != null) user.setPhone(req.getPhone());
        return toResponse(userRepository.save(user), email);
    }

    @Override
    public UserResponse uploadProfilePicture(String email, MultipartFile file) {
        User user = findByEmail(email);
        String filename = saveFile(file, "profile");
        user.setProfilePicture("/uploads/" + filename);
        return toResponse(userRepository.save(user), email);
    }

    @Override
    public UserResponse uploadCoverImage(String email, MultipartFile file) {
        User user = findByEmail(email);
        String filename = saveFile(file, "cover");
        user.setCoverImage("/uploads/" + filename);
        return toResponse(userRepository.save(user), email);
    }

    private String saveFile(MultipartFile file, String prefix) {
        try {
            File dir = new File(uploadDir);
            if (!dir.exists()) dir.mkdirs();
            String ext = Objects.requireNonNull(file.getOriginalFilename())
                    .substring(file.getOriginalFilename().lastIndexOf('.'));
            String filename = prefix + "_" + UUID.randomUUID() + ext;
            Path path = Paths.get(uploadDir, filename);
            Files.write(path, file.getBytes());
            return filename;
        } catch (IOException e) {
            throw new BadRequestException("Failed to upload file: " + e.getMessage());
        }
    }

    @Override
    public List<UserResponse> searchUsers(String keyword, String currentUserEmail) {
        return userRepository.searchUsers(keyword).stream()
                .map(u -> toResponse(u, currentUserEmail))
                .collect(Collectors.toList());
    }

    @Override
    public ExperienceResponse addExperience(String email, ExperienceRequest req) {
        User user = findByEmail(email);
        Experience exp = Experience.builder()
                .user(user).title(req.getTitle()).company(req.getCompany())
                .location(req.getLocation()).employmentType(req.getEmploymentType())
                .startDate(req.getStartDate()).endDate(req.getEndDate())
                .currentlyWorking(req.isCurrentlyWorking())
                .description(req.getDescription()).industry(req.getIndustry())
                .build();
        return modelMapper.map(experienceRepository.save(exp), ExperienceResponse.class);
    }

    @Override
    public ExperienceResponse updateExperience(String email, Long expId, ExperienceRequest req) {
        User user = findByEmail(email);
        Experience exp = experienceRepository.findById(expId)
                .orElseThrow(() -> new ResourceNotFoundException("Experience", expId));
        if (!exp.getUser().getId().equals(user.getId())) throw new UnauthorizedException("Not authorized");
        if (req.getTitle() != null) exp.setTitle(req.getTitle());
        if (req.getCompany() != null) exp.setCompany(req.getCompany());
        if (req.getLocation() != null) exp.setLocation(req.getLocation());
        if (req.getEmploymentType() != null) exp.setEmploymentType(req.getEmploymentType());
        if (req.getStartDate() != null) exp.setStartDate(req.getStartDate());
        if (req.getEndDate() != null) exp.setEndDate(req.getEndDate());
        exp.setCurrentlyWorking(req.isCurrentlyWorking());
        if (req.getDescription() != null) exp.setDescription(req.getDescription());
        if (req.getIndustry() != null) exp.setIndustry(req.getIndustry());
        return modelMapper.map(experienceRepository.save(exp), ExperienceResponse.class);
    }

    @Override
    public void deleteExperience(String email, Long expId) {
        User user = findByEmail(email);
        Experience exp = experienceRepository.findById(expId)
                .orElseThrow(() -> new ResourceNotFoundException("Experience", expId));
        if (!exp.getUser().getId().equals(user.getId())) throw new UnauthorizedException("Not authorized");
        experienceRepository.delete(exp);
    }

    @Override
    public EducationResponse addEducation(String email, EducationRequest req) {
        User user = findByEmail(email);
        Education edu = Education.builder()
                .user(user).school(req.getSchool()).degree(req.getDegree())
                .fieldOfStudy(req.getFieldOfStudy()).startDate(req.getStartDate())
                .endDate(req.getEndDate()).grade(req.getGrade())
                .activities(req.getActivities()).description(req.getDescription())
                .build();
        return modelMapper.map(educationRepository.save(edu), EducationResponse.class);
    }

    @Override
    public EducationResponse updateEducation(String email, Long eduId, EducationRequest req) {
        User user = findByEmail(email);
        Education edu = educationRepository.findById(eduId)
                .orElseThrow(() -> new ResourceNotFoundException("Education", eduId));
        if (!edu.getUser().getId().equals(user.getId())) throw new UnauthorizedException("Not authorized");
        if (req.getSchool() != null) edu.setSchool(req.getSchool());
        if (req.getDegree() != null) edu.setDegree(req.getDegree());
        if (req.getFieldOfStudy() != null) edu.setFieldOfStudy(req.getFieldOfStudy());
        if (req.getStartDate() != null) edu.setStartDate(req.getStartDate());
        if (req.getEndDate() != null) edu.setEndDate(req.getEndDate());
        if (req.getGrade() != null) edu.setGrade(req.getGrade());
        if (req.getDescription() != null) edu.setDescription(req.getDescription());
        return modelMapper.map(educationRepository.save(edu), EducationResponse.class);
    }

    @Override
    public void deleteEducation(String email, Long eduId) {
        User user = findByEmail(email);
        Education edu = educationRepository.findById(eduId)
                .orElseThrow(() -> new ResourceNotFoundException("Education", eduId));
        if (!edu.getUser().getId().equals(user.getId())) throw new UnauthorizedException("Not authorized");
        educationRepository.delete(edu);
    }

    @Override
    public SkillResponse addSkill(String email, SkillRequest req) {
        User user = findByEmail(email);
        if (skillRepository.existsByUserIdAndNameIgnoreCase(user.getId(), req.getName())) {
            throw new BadRequestException("Skill already exists");
        }
        Skill skill = Skill.builder().user(user).name(req.getName()).build();
        return modelMapper.map(skillRepository.save(skill), SkillResponse.class);
    }

    @Override
    public void deleteSkill(String email, Long skillId) {
        User user = findByEmail(email);
        Skill skill = skillRepository.findById(skillId)
                .orElseThrow(() -> new ResourceNotFoundException("Skill", skillId));
        if (!skill.getUser().getId().equals(user.getId())) throw new UnauthorizedException("Not authorized");
        skillRepository.delete(skill);
    }
}
