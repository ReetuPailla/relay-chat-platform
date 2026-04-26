package com.chatapp.dto.ws;

import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TypingPayload {
    private String userId;
    private String conversationId;
    private boolean typing;
}