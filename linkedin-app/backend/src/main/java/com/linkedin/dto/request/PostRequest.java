package com.linkedin.dto.request;

import lombok.Data;

@Data
public class PostRequest {
    private String content;
    private String postType; // POST or ARTICLE
    private String title;
    private String articleContent;
    private boolean published = true;
    private String imageUrl;
}
