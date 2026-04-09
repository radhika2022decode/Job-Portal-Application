package com.linkedin.dto.request;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
@Data
public class SkillRequest {
    @NotBlank(message = "Please provide a valid skill name")
    private String name;
}
