package com.chatapp.dto.ws;

import com.chatapp.model.Message;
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
public class AckPayload {
    private String clientTempId;
    private String serverId;
    private Message.MessageStatus status;
    private String conversationId;
}