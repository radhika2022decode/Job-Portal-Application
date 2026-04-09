package com.linkedin.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import java.time.LocalDate;

@Data
public class ExperienceRequest {
    @NotBlank(message = "Please provide a valid title")
    private String title;
    @NotBlank(message = "Please provide a valid company")
    private String company;
    private String location;
    private String employmentType;
    private LocalDate startDate;
    private LocalDate endDate;
    private boolean currentlyWorking;
    private String description;
    private String industry;
}
