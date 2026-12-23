package com.estatehub.notification.service;

import com.estatehub.notification.dto.NotificationDtos.NotificationResponse;
import com.estatehub.notification.security.JwtAuthenticationFilter;
import com.estatehub.notification.security.JwtAuthenticationFilter.AuthenticatedPrincipal;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;
import org.springframework.web.util.UriComponentsBuilder;

import java.io.IOException;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArraySet;

@Component
public class NotificationWebSocketHandler extends TextWebSocketHandler {

    private final JwtAuthenticationFilter jwtFilter;
    private final ObjectMapper objectMapper;
    private final Map<Long, Set<WebSocketSession>> sessionsByUser = new ConcurrentHashMap<>();

    public NotificationWebSocketHandler(JwtAuthenticationFilter jwtFilter, ObjectMapper objectMapper) {
        this.jwtFilter = jwtFilter;
        this.objectMapper = objectMapper;
    }

    @Override
    public void afterConnectionEstablished(WebSocketSession session) throws Exception {
        if (session.getUri() == null) {
            session.close(CloseStatus.POLICY_VIOLATION);
            return;
        }
        String token = UriComponentsBuilder.fromUri(session.getUri())
                .build()
                .getQueryParams()
                .getFirst("token");
        if (token == null || token.isBlank()) {
            session.close(CloseStatus.POLICY_VIOLATION);
            return;
        }
        try {
            AuthenticatedPrincipal principal = jwtFilter.parseToken(token);
            session.getAttributes().put("userId", principal.userId());
            sessionsByUser
                    .computeIfAbsent(principal.userId(), key -> new CopyOnWriteArraySet<>())
                    .add(session);
        } catch (Exception ex) {
            session.close(CloseStatus.POLICY_VIOLATION);
        }
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        Object rawUserId = session.getAttributes().get("userId");
        if (rawUserId instanceof Long userId) {
            Set<WebSocketSession> userSessions = sessionsByUser.get(userId);
            if (userSessions != null) {
                userSessions.remove(session);
                if (userSessions.isEmpty()) {
                    sessionsByUser.remove(userId);
                }
            }
        }
    }

    public void pushToUser(Long userId, NotificationResponse notification) {
        Set<WebSocketSession> userSessions = sessionsByUser.get(userId);
        if (userSessions == null || userSessions.isEmpty()) {
            return;
        }
        try {
            String payload = objectMapper.writeValueAsString(notification);
            TextMessage message = new TextMessage(payload);
            for (WebSocketSession session : userSessions) {
                if (session.isOpen()) {
                    session.sendMessage(message);
                }
            }
        } catch (IOException ignored) {
            // Closed or unreachable WebSocket sessions do not affect notification persistence
        }
    }
}
