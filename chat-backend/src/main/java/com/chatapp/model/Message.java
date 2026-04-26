package com.chatapp.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.CompoundIndexes;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "messages")
@CompoundIndexes({
    @CompoundIndex(name = "conv_time_idx", def = "{'conversationId': 1, 'timestamp': -1}"),
    @CompoundIndex(name = "recv_status_idx", def = "{'receiverId': 1, 'status': 1}")
})
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Message {

    @Id
    private String id;

    private String conversationId;
    private String senderId;
    private String receiverId;

    @Builder.Default
    private MessageType type = MessageType.TEXT;

    private String content;
    private String fileAttachmentId;

    @Builder.Default
    private MessageStatus status = MessageStatus.SENT;

    private String clientTempId;

    @Builder.Default
    private Instant timestamp = Instant.now();

    private Instant deliveredAt;
    private Instant readAt;
    private Instant editedAt;

    public enum MessageType { TEXT, IMAGE, FILE, VIDEO, AUDIO }

    public enum MessageStatus { SENT, DELIVERED, READ }
}