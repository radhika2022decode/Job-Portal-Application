package com.linkedin.controller;

import com.linkedin.dto.request.*;
import com.linkedin.dto.response.*;
import com.linkedin.service.PostService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/posts")
@RequiredArgsConstructor
@Tag(name = "Posts")
public class PostController {

    private final PostService postService;

    @PostMapping
    public ResponseEntity<PostResponse> createPost(@AuthenticationPrincipal UserDetails userDetails,
            @RequestBody PostRequest request) {
        return ResponseEntity.ok(postService.createPost(userDetails.getUsername(), request));
    }

    @GetMapping("/{id}")
    public ResponseEntity<PostResponse> getPost(@PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(postService.getPostById(id, userDetails.getUsername()));
    }

    @GetMapping("/feed")
    public ResponseEntity<Page<PostResponse>> getFeed(@AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(postService.getFeed(userDetails.getUsername(), pageable));
    }

    @GetMapping
    public ResponseEntity<Page<PostResponse>> getAllPosts(@AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(postService.getAllPosts(userDetails.getUsername(), pageable));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<PostResponse>> getUserPosts(@PathVariable Long userId,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(postService.getUserPosts(userId, userDetails.getUsername()));
    }

    @PutMapping("/{id}")
    public ResponseEntity<PostResponse> updatePost(@AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id, @RequestBody PostRequest request) {
        return ResponseEntity.ok(postService.updatePost(userDetails.getUsername(), id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deletePost(@AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id) {
        postService.deletePost(userDetails.getUsername(), id);
        return ResponseEntity.ok(ApiResponse.success("Post deleted"));
    }

    @PostMapping("/{id}/like")
    public ResponseEntity<PostResponse> toggleLike(@AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id) {
        return ResponseEntity.ok(postService.toggleLike(userDetails.getUsername(), id));
    }

    @PostMapping("/{id}/comments")
    public ResponseEntity<CommentResponse> addComment(@AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id, @Valid @RequestBody CommentRequest request) {
        return ResponseEntity.ok(postService.addComment(userDetails.getUsername(), id, request));
    }

    @DeleteMapping("/comments/{commentId}")
    public ResponseEntity<ApiResponse<Void>> deleteComment(@AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long commentId) {
        postService.deleteComment(userDetails.getUsername(), commentId);
        return ResponseEntity.ok(ApiResponse.success("Comment deleted"));
    }

    @PostMapping("/{id}/share")
    public ResponseEntity<PostResponse> sharePost(@AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id, @RequestBody(required = false) SharePostRequest request) {
        return ResponseEntity.ok(postService.sharePost(userDetails.getUsername(), id, request));
    }
}
