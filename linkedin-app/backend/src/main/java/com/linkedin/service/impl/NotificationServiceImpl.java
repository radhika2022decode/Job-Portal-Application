package com.linkedin.service.impl;

import com.linkedin.dto.response.NotificationResponse;
import com.linkedin.dto.response.PostResponse;
import com.linkedin.entity.Notification;
import com.linkedin.entity.User;
import com.linkedin.exception.ResourceNotFoundException;
import com.linkedin.exception.UnauthorizedException;
import com.linkedin.repository.NotificationRepository;
import com.linkedin.repository.UserRepository;
import com.linkedin.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    private User findByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private NotificationResponse toResponse(Notification n) {
        PostResponse.UserSummary actor = null;
        if (n.getActor() != null) {
            actor = PostResponse.UserSummary.builder()
                    .id(n.getActor().getId())
                    .firstName(n.getActor().getFirstName())
                    .lastName(n.getActor().getLastName())
                    .profilePicture(n.getActor().getProfilePicture())
                    .headline(n.getActor().getHeadline())
                    .build();
        }
        return NotificationResponse.builder()
                .id(n.getId()).actor(actor).type(n.getType().name())
                .message(n.getMessage()).referenceId(n.getReferenceId())
                .referenceType(n.getReferenceType()).read(n.isRead())
                .createdAt(n.getCreatedAt()).build();
    }

    @Override
    public List<NotificationResponse> getMyNotifications(String email) {
        User user = findByEmail(email);
        return notificationRepository.findByRecipientIdOrderByCreatedAtDesc(user.getId())
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Override
    public long getUnreadCount(String email) {
        User user = findByEmail(email);
        return notificationRepository.countByRecipientIdAndReadFalse(user.getId());
    }

    @Override
    @Transactional
    public void markAsRead(String email, Long notificationId) {
        User user = findByEmail(email);
        Notification n = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification", notificationId));
        if (!n.getRecipient().getId().equals(user.getId()))
            throw new UnauthorizedException("Not authorized");
        n.setRead(true);
        notificationRepository.save(n);
    }

    @Override
    @Transactional
    public void markAllAsRead(String email) {
        User user = findByEmail(email);
        notificationRepository.findByRecipientIdAndReadFalseOrderByCreatedAtDesc(user.getId())
                .forEach(n -> { n.setRead(true); notificationRepository.save(n); });
    }
}
