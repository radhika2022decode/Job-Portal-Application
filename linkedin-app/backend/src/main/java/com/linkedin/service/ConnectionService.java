package com.linkedin.service;

import com.linkedin.dto.response.ConnectionResponse;
import java.util.List;

public interface ConnectionService {
    ConnectionResponse sendRequest(String email, Long receiverId);
    ConnectionResponse acceptRequest(String email, Long connectionId);
    void rejectRequest(String email, Long connectionId);
    void withdrawRequest(String email, Long connectionId);
    void removeConnection(String email, Long connectionId);
    List<ConnectionResponse> getMyConnections(String email);
    List<ConnectionResponse> getPendingRequests(String email);
    List<ConnectionResponse> getPeopleMayKnow(String email);
}
