package com.linkedin.dto.response;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class ExperienceResponse {
    private Long id;
    private String title;
    private String company;
    private String location;
    private String employmentType;
    private LocalDate startDate;
    private LocalDate endDate;
    private boolean currentlyWorking;
    private String description;
    private String industry;
    private LocalDateTime createdAt;
}
