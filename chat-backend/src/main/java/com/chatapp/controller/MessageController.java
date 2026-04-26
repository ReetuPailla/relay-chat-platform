package com.chatapp.controller;

import com.chatapp.dto.response.MessageDTO;
import com.chatapp.service.MessageService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/conversations")
@RequiredArgsConstructor
public class MessageController {

    private final MessageService messageService;

    /**
     * GET /api/conversations/{conversationId}/messages?page=0&size=30
     *
     * Returns newest-first. Frontend reverses before rendering.
     * Use ?page=1, ?page=2 for infinite scroll (load older messages).
     */
    @GetMapping("/{conversationId}/messages")
    public ResponseEntity<Page<MessageDTO>> getHistory(
            @PathVariable String conversationId,
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "30") int size) {
        return ResponseEntity.ok(messageService.getHistory(conversationId, page, size));
    }
}
