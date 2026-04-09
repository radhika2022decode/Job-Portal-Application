package com.linkedin.service.impl;

import com.linkedin.dto.response.*;
import com.linkedin.entity.*;
import com.linkedin.exception.*;
import com.linkedin.repository.*;
import com.linkedin.service.ConnectionService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ConnectionServiceImpl implements ConnectionService {

    private final ConnectionRepository connectionRepository;
    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;

    private User findByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private ConnectionResponse toResponse(Connection c, User currentUser) {
        User other = c.getSender().getId().equals(currentUser.getId()) ? c.getReceiver() : c.getSender();
        UserResponse ur = UserResponse.builder()
                .id(other.getId()).firstName(other.getFirstName()).lastName(other.getLastName())
                .headline(other.getHeadline()).profilePicture(other.getProfilePicture())
                .location(other.getLocation()).build();
        return ConnectionResponse.builder().id(c.getId()).user(ur)
                .status(c.getStatus().name()).createdAt(c.getCreatedAt()).build();
    }

    @Override
    public ConnectionResponse sendRequest(String email, Long receiverId) {
        User sender = findByEmail(email);
        User receiver = userRepository.findById(receiverId)
                .orElseThrow(() -> new ResourceNotFoundException("User", receiverId));
        if (sender.getId().equals(receiverId)) throw new BadRequestException("Cannot connect with yourself");
        connectionRepository.findConnectionBetweenUsers(sender.getId(), receiverId).ifPresent(c -> {
            throw new BadRequestException("Connection already exists");
        });
        Connection conn = Connection.builder().sender(sender).receiver(receiver)
                .status(Connection.ConnectionStatus.PENDING).build();
        conn = connectionRepository.save(conn);
        notificationRepository.save(Notification.builder()
                .recipient(receiver).actor(sender)
                .type(Notification.NotificationType.CONNECTION_REQUEST)
                .message(sender.getFullName() + " sent you a connection request")
                .referenceId(conn.getId()).referenceType("CONNECTION").build());
        return toResponse(conn, sender);
    }

    @Override
    public ConnectionResponse acceptRequest(String email, Long connectionId) {
        User user = findByEmail(email);
        Connection conn = connectionRepository.findById(connectionId)
                .orElseThrow(() -> new ResourceNotFoundException("Connection", connectionId));
        if (!conn.getReceiver().getId().equals(user.getId())) throw new UnauthorizedException("Not authorized");
        conn.setStatus(Connection.ConnectionStatus.ACCEPTED);
        conn.setUpdatedAt(LocalDateTime.now());
        conn = connectionRepository.save(conn);
        notificationRepository.save(Notification.builder()
                .recipient(conn.getSender()).actor(user)
                .type(Notification.NotificationType.CONNECTION_ACCEPTED)
                .message(user.getFullName() + " accepted your connection request")
                .referenceId(connectionId).referenceType("CONNECTION").build());
        return toResponse(conn, user);
    }

    @Override
    public void rejectRequest(String email, Long connectionId) {
        User user = findByEmail(email);
        Connection conn = connectionRepository.findById(connectionId)
                .orElseThrow(() -> new ResourceNotFoundException("Connection", connectionId));
        if (!conn.getReceiver().getId().equals(user.getId())) throw new UnauthorizedException("Not authorized");
        conn.setStatus(Connection.ConnectionStatus.REJECTED);
        connectionRepository.save(conn);
    }

    @Override
    public void withdrawRequest(String email, Long connectionId) {
        User user = findByEmail(email);
        Connection conn = connectionRepository.findById(connectionId)
                .orElseThrow(() -> new ResourceNotFoundException("Connection", connectionId));
        if (!conn.getSender().getId().equals(user.getId())) throw new UnauthorizedException("Not authorized");
        connectionRepository.delete(conn);
    }

    @Override
    public void removeConnection(String email, Long connectionId) {
        User user = findByEmail(email);
        Connection conn = connectionRepository.findById(connectionId)
                .orElseThrow(() -> new ResourceNotFoundException("Connection", connectionId));
        if (!conn.getSender().getId().equals(user.getId()) && !conn.getReceiver().getId().equals(user.getId()))
            throw new UnauthorizedException("Not authorized");
        connectionRepository.delete(conn);
    }

    @Override
    public List<ConnectionResponse> getMyConnections(String email) {
        User user = findByEmail(email);
        return connectionRepository.findAcceptedConnections(user.getId())
                .stream().map(c -> toResponse(c, user)).collect(Collectors.toList());
    }

    @Override
    public List<ConnectionResponse> getPendingRequests(String email) {
        User user = findByEmail(email);
        return connectionRepository.findPendingRequests(user.getId())
                .stream().map(c -> toResponse(c, user)).collect(Collectors.toList());
    }

    @Override
    public List<ConnectionResponse> getPeopleMayKnow(String email) {
        User user = findByEmail(email);
        List<Long> connIds = connectionRepository.findConnectionIds(user.getId());
        connIds.add(user.getId());
        return userRepository.findAll().stream()
                .filter(u -> !connIds.contains(u.getId()))
                .limit(10)
                .map(u -> ConnectionResponse.builder()
                        .user(UserResponse.builder().id(u.getId()).firstName(u.getFirstName())
                                .lastName(u.getLastName()).headline(u.getHeadline())
                                .profilePicture(u.getProfilePicture()).build())
                        .status("NONE").build())
                .collect(Collectors.toList());
    }
}
