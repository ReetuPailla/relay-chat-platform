package com.chatapp.dto.ws;

import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReadRequest {
    private String conversationId;
    private String lastReadMessageId;
}