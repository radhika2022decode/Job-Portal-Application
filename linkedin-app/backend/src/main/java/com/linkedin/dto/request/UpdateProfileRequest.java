package com.linkedin.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class UpdateProfileRequest {
    private String firstName;
    private String lastName;
    private String headline;
    private String location;
    private String summary;
    private String phone;
}
