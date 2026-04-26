package com.chatapp.websocket;

import com.chatapp.service.PresenceService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.messaging.SessionConnectedEvent;
import org.springframework.web.socket.messaging.SessionDisconnectEvent;

@Slf4j
@Component
@RequiredArgsConstructor
public class PresenceController {

    private final PresenceService presenceService;

    /**
     * Fires after a STOMP CONNECT succeeds (auth already validated by JwtChannelInterceptor).
     * Sets user online in MongoDB and broadcasts to /topic/presence/{userId}.
     */
    @EventListener
    public void onConnect(SessionConnectedEvent event) {
        StompHeaderAccessor accessor = StompHeaderAccessor.wrap(event.getMessage());
        if (accessor.getUser() != null) {
            String userId = accessor.getUser().getName();
            log.info("CONNECT userId={} sessionId={}", userId, accessor.getSessionId());
            presenceService.handleConnect(userId);
        }
    }

    /**
     * Fires when a WebSocket session closes (tab closed, network drop, explicit disconnect).
     * Only marks offline if this was the user's LAST open session — supports multi-tab.
     */
    @EventListener
    public void onDisconnect(SessionDisconnectEvent event) {
        StompHeaderAccessor accessor = StompHeaderAccessor.wrap(event.getMessage());
        if (accessor.getUser() != null) {
            String userId = accessor.getUser().getName();
            log.info("DISCONNECT userId={} sessionId={}", userId, accessor.getSessionId());
            presenceService.handleDisconnect(userId);
        }
    }
}
