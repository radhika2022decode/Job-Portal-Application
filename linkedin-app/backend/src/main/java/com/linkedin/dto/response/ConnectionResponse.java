package com.linkedin.dto.response;
import lombok.*;
import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class ConnectionResponse {
    private Long id;
    private UserResponse user;
    private String status;
    private LocalDateTime createdAt;
}
