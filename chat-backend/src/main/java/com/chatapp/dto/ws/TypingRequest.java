package com.chatapp.dto.ws;

import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TypingRequest {
    private String conversationId;
    private String receiverId;
    private boolean typing;
}