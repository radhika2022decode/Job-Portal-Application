package com.linkedin.dto.response;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class JobResponse {
    private Long id;
    private String title;
    private String company;
    private String location;
    private String description;
    private String employmentType;
    private String experienceLevel;
    private String industry;
    private String salary;
    private LocalDate applicationDeadline;
    private String qualifications;
    private String responsibilities;
    private String status;
    private PostResponse.UserSummary postedBy;
    private boolean savedByCurrentUser;
    private boolean appliedByCurrentUser;
    private long applicationCount;
    private LocalDateTime createdAt;
}
