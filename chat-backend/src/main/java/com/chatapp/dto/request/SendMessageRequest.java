package com.chatapp.dto.request;

import com.chatapp.model.Message.MessageType;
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
public class SendMessageRequest {

    private String conversationId;
    private String receiverId;
    private String clientTempId;
    private MessageType type;
    private String content;
    private String fileAttachmentId;
}