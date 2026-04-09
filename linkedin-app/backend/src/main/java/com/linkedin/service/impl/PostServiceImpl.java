package com.linkedin.service.impl;

import com.linkedin.dto.request.*;
import com.linkedin.dto.response.*;
import com.linkedin.entity.*;
import com.linkedin.exception.*;
import com.linkedin.repository.*;
import com.linkedin.service.PostService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PostServiceImpl implements PostService {

    private final PostRepository postRepository;
    private final PostLikeRepository postLikeRepository;
    private final CommentRepository commentRepository;
    private final PostShareRepository postShareRepository;
    private final UserRepository userRepository;
    private final ConnectionRepository connectionRepository;
    private final NotificationRepository notificationRepository;

    private User findByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private PostResponse.UserSummary toSummary(User u) {
        return PostResponse.UserSummary.builder()
                .id(u.getId()).firstName(u.getFirstName()).lastName(u.getLastName())
                .headline(u.getHeadline()).profilePicture(u.getProfilePicture()).build();
    }

    private CommentResponse toCommentResponse(Comment c) {
        List<CommentResponse> replies = commentRepository
                .findByParentCommentIdOrderByCreatedAtAsc(c.getId())
                .stream().map(this::toCommentResponse).collect(Collectors.toList());
        return CommentResponse.builder()
                .id(c.getId()).user(toSummary(c.getUser())).content(c.getContent())
                .parentCommentId(c.getParentComment() != null ? c.getParentComment().getId() : null)
                .replies(replies).createdAt(c.getCreatedAt()).updatedAt(c.getUpdatedAt()).build();
    }

    private PostResponse toResponse(Post post, User currentUser) {
        long likes = postLikeRepository.countByPostId(post.getId());
        long comments = commentRepository.countByPostId(post.getId());
        long shares = postShareRepository.countByPostId(post.getId());
        boolean liked = currentUser != null && postLikeRepository.existsByPostIdAndUserId(post.getId(), currentUser.getId());
        boolean shared = currentUser != null && postShareRepository.existsByPostIdAndUserId(post.getId(), currentUser.getId());

        List<CommentResponse> commentList = commentRepository
                .findByPostIdAndParentCommentIsNullOrderByCreatedAtAsc(post.getId())
                .stream().map(this::toCommentResponse).collect(Collectors.toList());

        return PostResponse.builder()
                .id(post.getId()).author(toSummary(post.getAuthor()))
                .content(post.getContent()).imageUrl(post.getImageUrl())
                .postType(post.getPostType().name()).title(post.getTitle())
                .articleContent(post.getArticleContent()).published(post.isPublished())
                .likeCount(likes).commentCount(comments).shareCount(shares)
                .likedByCurrentUser(liked).sharedByCurrentUser(shared)
                .comments(commentList).createdAt(post.getCreatedAt()).updatedAt(post.getUpdatedAt())
                .build();
    }

    @Override
    public PostResponse createPost(String email, PostRequest req) {
        User user = findByEmail(email);
        Post post = Post.builder()
                .author(user).content(req.getContent()).imageUrl(req.getImageUrl())
                .postType(req.getPostType() != null ? Post.PostType.valueOf(req.getPostType()) : Post.PostType.POST)
                .title(req.getTitle()).articleContent(req.getArticleContent())
                .published(req.isPublished()).build();
        return toResponse(postRepository.save(post), user);
    }

    @Override
    public PostResponse getPostById(Long id, String email) {
        Post post = postRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Post", id));
        User user = email != null ? findByEmail(email) : null;
        return toResponse(post, user);
    }

    @Override
    public Page<PostResponse> getFeed(String email, Pageable pageable) {
        User user = findByEmail(email);
        List<Long> connIds = connectionRepository.findConnectionIds(user.getId());
        connIds.add(user.getId());
        Page<Post> posts = postRepository.findFeedPosts(connIds, pageable);
        return posts.map(p -> toResponse(p, user));
    }

    @Override
    public Page<PostResponse> getAllPosts(String email, Pageable pageable) {
        User user = email != null ? findByEmail(email) : null;
        return postRepository.findByPublishedTrueOrderByCreatedAtDesc(pageable)
                .map(p -> toResponse(p, user));
    }

    @Override
    public PostResponse updatePost(String email, Long postId, PostRequest req) {
        User user = findByEmail(email);
        Post post = postRepository.findById(postId).orElseThrow(() -> new ResourceNotFoundException("Post", postId));
        if (!post.getAuthor().getId().equals(user.getId())) throw new UnauthorizedException("Not authorized");
        if (req.getContent() != null) post.setContent(req.getContent());
        if (req.getImageUrl() != null) post.setImageUrl(req.getImageUrl());
        if (req.getTitle() != null) post.setTitle(req.getTitle());
        if (req.getArticleContent() != null) post.setArticleContent(req.getArticleContent());
        post.setPublished(req.isPublished());
        return toResponse(postRepository.save(post), user);
    }

    @Override
    public void deletePost(String email, Long postId) {
        User user = findByEmail(email);
        Post post = postRepository.findById(postId).orElseThrow(() -> new ResourceNotFoundException("Post", postId));
        if (!post.getAuthor().getId().equals(user.getId())) throw new UnauthorizedException("Not authorized");
        postRepository.delete(post);
    }

    @Override
    @Transactional
    public PostResponse toggleLike(String email, Long postId) {
        User user = findByEmail(email);
        Post post = postRepository.findById(postId).orElseThrow(() -> new ResourceNotFoundException("Post", postId));
        Optional<PostLike> existing = postLikeRepository.findByPostIdAndUserId(postId, user.getId());
        if (existing.isPresent()) {
            postLikeRepository.delete(existing.get());
        } else {
            postLikeRepository.save(PostLike.builder().post(post).user(user).build());
            if (!post.getAuthor().getId().equals(user.getId())) {
                notificationRepository.save(Notification.builder()
                        .recipient(post.getAuthor()).actor(user)
                        .type(Notification.NotificationType.POST_LIKED)
                        .message(user.getFullName() + " liked your post")
                        .referenceId(postId).referenceType("POST").build());
            }
        }
        return toResponse(postRepository.findById(postId).get(), user);
    }

    @Override
    public CommentResponse addComment(String email, Long postId, CommentRequest req) {
        User user = findByEmail(email);
        Post post = postRepository.findById(postId).orElseThrow(() -> new ResourceNotFoundException("Post", postId));
        Comment comment = Comment.builder().post(post).user(user).content(req.getContent()).build();
        if (req.getParentCommentId() != null) {
            Comment parent = commentRepository.findById(req.getParentCommentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Comment", req.getParentCommentId()));
            comment.setParentComment(parent);
        }
        Comment saved = commentRepository.save(comment);
        if (!post.getAuthor().getId().equals(user.getId())) {
            notificationRepository.save(Notification.builder()
                    .recipient(post.getAuthor()).actor(user)
                    .type(Notification.NotificationType.POST_COMMENTED)
                    .message(user.getFullName() + " commented on your post")
                    .referenceId(postId).referenceType("POST").build());
        }
        return toCommentResponse(saved);
    }

    @Override
    public void deleteComment(String email, Long commentId) {
        User user = findByEmail(email);
        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new ResourceNotFoundException("Comment", commentId));
        if (!comment.getUser().getId().equals(user.getId())) throw new UnauthorizedException("Not authorized");
        commentRepository.delete(comment);
    }

    @Override
    public PostResponse sharePost(String email, Long postId, SharePostRequest req) {
        User user = findByEmail(email);
        Post post = postRepository.findById(postId).orElseThrow(() -> new ResourceNotFoundException("Post", postId));
        if (postShareRepository.existsByPostIdAndUserId(postId, user.getId())) {
            throw new BadRequestException("You have already shared this post");
        }
        postShareRepository.save(PostShare.builder().post(post).user(user)
                .shareComment(req != null ? req.getShareComment() : null).build());
        if (!post.getAuthor().getId().equals(user.getId())) {
            notificationRepository.save(Notification.builder()
                    .recipient(post.getAuthor()).actor(user)
                    .type(Notification.NotificationType.POST_SHARED)
                    .message(user.getFullName() + " shared your post")
                    .referenceId(postId).referenceType("POST").build());
        }
        return toResponse(postRepository.findById(postId).get(), user);
    }

    @Override
    public List<PostResponse> getUserPosts(Long userId, String email) {
        User user = email != null ? findByEmail(email) : null;
        return postRepository.findByAuthorIdAndPublishedTrueOrderByCreatedAtDesc(userId)
                .stream().map(p -> toResponse(p, user)).collect(Collectors.toList());
    }
}
