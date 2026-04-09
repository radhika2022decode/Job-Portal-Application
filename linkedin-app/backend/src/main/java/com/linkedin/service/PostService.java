package com.linkedin.service;

import com.linkedin.dto.request.*;
import com.linkedin.dto.response.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface PostService {
    PostResponse createPost(String email, PostRequest request);
    PostResponse getPostById(Long id, String email);
    Page<PostResponse> getFeed(String email, Pageable pageable);
    Page<PostResponse> getAllPosts(String email, Pageable pageable);
    PostResponse updatePost(String email, Long postId, PostRequest request);
    void deletePost(String email, Long postId);
    PostResponse toggleLike(String email, Long postId);
    CommentResponse addComment(String email, Long postId, CommentRequest request);
    void deleteComment(String email, Long commentId);
    PostResponse sharePost(String email, Long postId, SharePostRequest request);
    java.util.List<PostResponse> getUserPosts(Long userId, String email);
}
