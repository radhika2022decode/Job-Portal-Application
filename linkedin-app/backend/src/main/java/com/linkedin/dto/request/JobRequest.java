package com.linkedin.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import java.time.LocalDate;

@Data
public class JobRequest {
    @NotBlank(message = "Please provide a valid title")
    private String title;
    @NotBlank(message = "Please provide a valid company")
    private String company;
    @NotBlank(message = "Please provide a valid location")
    private String location;
    private String description;
    private String employmentType;
    private String experienceLevel;
    private String industry;
    private String salary;
    private LocalDate applicationDeadline;
    private String qualifications;
    private String responsibilities;
}
