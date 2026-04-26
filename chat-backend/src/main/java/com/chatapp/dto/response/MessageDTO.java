package com.chatapp.dto.response;

import com.chatapp.model.Message;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MessageDTO {
    private String id;
    private String conversationId;
    private String senderId;
    private String receiverId;
    private Message.MessageType type;
    private String content;
    private Message.MessageStatus status;
    private String clientTempId;
    private Instant timestamp;
    private Instant deliveredAt;
    private Instant readAt;
    private String fileAttachmentId;
    private String fileCategory;
    private String originalFilename;
    private String contentType;
    private long sizeBytes;
    private String sizeHuman;
    private int imageWidth;
    private int imageHeight;
    private String downloadUrl;
}