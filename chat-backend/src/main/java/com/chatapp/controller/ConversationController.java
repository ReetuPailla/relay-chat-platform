package com.chatapp.controller;

import com.chatapp.exception.ResourceNotFoundException;
import com.chatapp.model.Conversation;
import com.chatapp.repository.ConversationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/conversations")
@RequiredArgsConstructor
public class ConversationController {

    private final ConversationRepository conversationRepository;

    /**
     * GET /api/conversations
     * Returns all conversations the authenticated user participates in,
     * ordered by most recent activity. Used to populate the sidebar.
     */
    @GetMapping
    public ResponseEntity<List<Conversation>> listForUser(
            @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(
            conversationRepository
                .findByParticipantIdsContainingOrderByUpdatedAtDesc(
                        principal.getUsername())
        );
    }

    /**
     * GET /api/conversations/{id}
     * Returns a single conversation (for re-hydrating after page refresh).
     */
    @GetMapping("/{id}")
    public ResponseEntity<Conversation> getById(
            @PathVariable String id,
            @AuthenticationPrincipal UserDetails principal) {

        Conversation conv = conversationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Conversation not found: " + id));

        // Security: only participants can view the conversation
        if (!conv.getParticipantIds().contains(principal.getUsername())) {
            return ResponseEntity.status(403).build();
        }
        return ResponseEntity.ok(conv);
    }
}
