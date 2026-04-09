package com.linkedin.dto.response;
import lombok.*;
import java.time.LocalDateTime;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class PostResponse {
    private Long id;
    private UserSummary author;
    private String content;
    private String imageUrl;
    private String postType;
    private String title;
    private String articleContent;
    private boolean published;
    private long likeCount;
    private long commentCount;
    private long shareCount;
    private boolean likedByCurrentUser;
    private boolean sharedByCurrentUser;
    private List<CommentResponse> comments;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class UserSummary {
        private Long id;
        private String firstName;
        private String lastName;
        private String headline;
        private String profilePicture;
    }
}
