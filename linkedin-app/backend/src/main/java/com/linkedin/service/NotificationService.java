package com.linkedin.service;

import com.linkedin.dto.response.NotificationResponse;
import java.util.List;

public interface NotificationService {
    List<NotificationResponse> getMyNotifications(String email);
    long getUnreadCount(String email);
    void markAsRead(String email, Long notificationId);
    void markAllAsRead(String email);
}
