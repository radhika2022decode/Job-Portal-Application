package com.linkedin.dto.request;

import lombok.Data;

@Data
public class JobApplicationRequest {
    private String coverLetter;
    private boolean useLinkedInProfile;
}
