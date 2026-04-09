package com.linkedin.controller;

import com.linkedin.dto.response.*;
import com.linkedin.service.ConnectionService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/connections")
@RequiredArgsConstructor
@Tag(name = "Connections")
public class ConnectionController {

    private final ConnectionService connectionService;

    @PostMapping("/send/{receiverId}")
    public ResponseEntity<ConnectionResponse> sendRequest(@AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long receiverId) {
        return ResponseEntity.ok(connectionService.sendRequest(userDetails.getUsername(), receiverId));
    }

    @PutMapping("/{connectionId}/accept")
    public ResponseEntity<ConnectionResponse> acceptRequest(@AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long connectionId) {
        return ResponseEntity.ok(connectionService.acceptRequest(userDetails.getUsername(), connectionId));
    }

    @PutMapping("/{connectionId}/reject")
    public ResponseEntity<ApiResponse<Void>> rejectRequest(@AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long connectionId) {
        connectionService.rejectRequest(userDetails.getUsername(), connectionId);
        return ResponseEntity.ok(ApiResponse.success("Request rejected"));
    }

    @DeleteMapping("/{connectionId}/withdraw")
    public ResponseEntity<ApiResponse<Void>> withdrawRequest(@AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long connectionId) {
        connectionService.withdrawRequest(userDetails.getUsername(), connectionId);
        return ResponseEntity.ok(ApiResponse.success("Request withdrawn"));
    }

    @DeleteMapping("/{connectionId}")
    public ResponseEntity<ApiResponse<Void>> removeConnection(@AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long connectionId) {
        connectionService.removeConnection(userDetails.getUsername(), connectionId);
        return ResponseEntity.ok(ApiResponse.success("Connection removed"));
    }

    @GetMapping("/my")
    public ResponseEntity<List<ConnectionResponse>> getMyConnections(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(connectionService.getMyConnections(userDetails.getUsername()));
    }

    @GetMapping("/pending")
    public ResponseEntity<List<ConnectionResponse>> getPendingRequests(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(connectionService.getPendingRequests(userDetails.getUsername()));
    }

    @GetMapping("/suggestions")
    public ResponseEntity<List<ConnectionResponse>> getSuggestions(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(connectionService.getPeopleMayKnow(userDetails.getUsername()));
    }
}
