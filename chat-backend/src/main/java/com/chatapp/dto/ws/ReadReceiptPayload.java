package com.chatapp.dto.ws;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReadReceiptPayload {
    private String conversationId;
    private String lastReadMessageId;
    private String readByUserId;
    private String readAt;
}