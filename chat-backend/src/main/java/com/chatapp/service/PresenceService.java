package com.chatapp.service;

import com.chatapp.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.messaging.simp.user.SimpUserRegistry;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class PresenceService {

    private final UserRepository      userRepository;
    private final SimpMessagingTemplate broker;
    private final SimpUserRegistry    userRegistry;   // tracks all active WS sessions

    public void handleConnect(String userId) {
        userRepository.findById(userId).ifPresent(user -> {
            user.setOnline(true);
            user.setLastSeen(Instant.now());
            userRepository.save(user);
            broadcastPresence(userId, true, null);
        });
    }

    /**
     * Only flips offline when the user's LAST session disconnects.
     * SimpUserRegistry.getUser() returns null when no sessions remain.
     */
    public void handleDisconnect(String userId) {
        var simUser = userRegistry.getUser(userId);
        int remaining = (simUser == null) ? 0 : simUser.getSessions().size();

        if (remaining == 0) {
            Instant now = Instant.now();
            userRepository.findById(userId).ifPresent(user -> {
                user.setOnline(false);
                user.setLastSeen(now);
                userRepository.save(user);
                broadcastPresence(userId, false, now);
            });
            log.debug("User {} offline — all sessions closed", userId);
        } else {
            log.debug("User {} still has {} session(s), staying online", userId, remaining);
        }
    }

    private void broadcastPresence(String userId, boolean online, Instant lastSeen) {
        broker.convertAndSend("/topic/presence/" + userId, Map.of(
                "userId",   userId,
                "isOnline", online,
                "lastSeen", lastSeen != null ? lastSeen.toString() : ""
        ));
    }
}
