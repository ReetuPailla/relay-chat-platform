package com.chatapp.service;

import com.chatapp.dto.request.SendMessageRequest;
import com.chatapp.dto.response.MessageDTO;
import com.chatapp.dto.ws.AckPayload;
import com.chatapp.dto.ws.ReadReceiptPayload;
import com.chatapp.exception.ResourceNotFoundException;
import com.chatapp.model.Conversation;
import com.chatapp.model.FileAttachment;
import com.chatapp.model.Message;
import com.chatapp.repository.ConversationRepository;
import com.chatapp.repository.FileAttachmentRepository;
import com.chatapp.repository.MessageRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class MessageService {

    private final MessageRepository      messageRepository;
    private final ConversationRepository conversationRepository;
    private final FileAttachmentRepository attachmentRepository;

    // ── Save ─────────────────────────────────────────────────

    public Message save(SendMessageRequest req, String senderId) {
        // Idempotency — reconnect resend guard
        messageRepository.findByClientTempIdAndSenderId(req.getClientTempId(), senderId)
                .ifPresent(existing -> { throw new DuplicateMessageException(existing); });

        ensureConversationExists(req.getConversationId());

        Message saved = messageRepository.save(Message.builder()
                .conversationId(req.getConversationId())
                .senderId(senderId)
                .receiverId(req.getReceiverId())
                .type(req.getType())
                .content(req.getContent())
                .fileAttachmentId(req.getFileAttachmentId())
                .clientTempId(req.getClientTempId())
                .status(Message.MessageStatus.SENT)
                .build());

        updateConversationLastMessage(saved);
        return saved;
    }

    // ── Status updates ────────────────────────────────────────

    public Message markDelivered(String messageId) {
        Message msg = messageRepository.findById(messageId)
                .orElseThrow(() -> new ResourceNotFoundException("Message not found: " + messageId));
        if (msg.getStatus() == Message.MessageStatus.SENT) {
            msg.setStatus(Message.MessageStatus.DELIVERED);
            msg.setDeliveredAt(Instant.now());
            messageRepository.save(msg);
        }
        return msg;
    }

    public ReadReceiptPayload markConversationRead(String conversationId,
                                                   String readerUserId,
                                                   String lastReadMessageId) {
        List<Message> toMark = messageRepository
                .findByConversationIdAndReceiverIdAndStatusNot(
                        conversationId, readerUserId, Message.MessageStatus.READ);

        Instant now = Instant.now();
        toMark.forEach(m -> { m.setStatus(Message.MessageStatus.READ); m.setReadAt(now); });
        messageRepository.saveAll(toMark);

        return ReadReceiptPayload.builder()
                .conversationId(conversationId)
                .readByUserId(readerUserId)
                .lastReadMessageId(lastReadMessageId)
                .readAt(now.toString())
                .build();
    }

    // ── History ───────────────────────────────────────────────

    public Page<MessageDTO> getHistory(String conversationId, int page, int size) {
        return messageRepository
                .findByConversationIdOrderByTimestampDesc(
                        conversationId, PageRequest.of(page, size))
                .map(this::toDTO);
    }

    // ── DTO conversion ────────────────────────────────────────

    public MessageDTO toDTO(Message msg) {
        MessageDTO.MessageDTOBuilder b = MessageDTO.builder()
                .id(msg.getId())
                .conversationId(msg.getConversationId())
                .senderId(msg.getSenderId())
                .receiverId(msg.getReceiverId())
                .type(msg.getType())
                .content(msg.getContent())
                .status(msg.getStatus())
                .clientTempId(msg.getClientTempId())
                .timestamp(msg.getTimestamp())
                .deliveredAt(msg.getDeliveredAt())
                .readAt(msg.getReadAt())
                .fileAttachmentId(msg.getFileAttachmentId());

        // Eagerly embed file metadata so frontend doesn't need a second request
        if (msg.getFileAttachmentId() != null) {
            attachmentRepository.findById(msg.getFileAttachmentId()).ifPresent(att -> {
                b.fileCategory(att.getCategory().name())
                 .originalFilename(att.getOriginalFilename())
                 .contentType(att.getContentType())
                 .sizeBytes(att.getSizeBytes())
                 .sizeHuman(humanSize(att.getSizeBytes()))
                 .imageWidth(att.getImageWidth())
                 .imageHeight(att.getImageHeight())
                 .downloadUrl("/api/files/" + att.getId());
            });
        }
        return b.build();
    }

    public AckPayload toAck(Message msg) {
        return AckPayload.builder()
                .clientTempId(msg.getClientTempId())
                .serverId(msg.getId())
                .status(msg.getStatus())
                .conversationId(msg.getConversationId())
                .build();
    }

    // ── Internals ─────────────────────────────────────────────

    private void ensureConversationExists(String id) {
        if (!conversationRepository.existsById(id))
            throw new ResourceNotFoundException("Conversation not found: " + id);
    }

    private void updateConversationLastMessage(Message msg) {
        conversationRepository.findById(msg.getConversationId()).ifPresent(conv -> {
            String preview = switch (msg.getType()) {
                case TEXT  -> msg.getContent();
                case IMAGE -> "📷 Image";
                case VIDEO -> "🎥 Video";
                case AUDIO -> "🎵 Audio";
                case FILE  -> "📎 File";
            };
            conv.setLastMessage(Conversation.LastMessage.builder()
                    .content(preview).senderId(msg.getSenderId())
                    .timestamp(msg.getTimestamp()).type(msg.getType()).build());
            conv.setUpdatedAt(Instant.now());
            conversationRepository.save(conv);
        });
    }

    private static String humanSize(long bytes) {
        if (bytes < 1024)               return bytes + " B";
        if (bytes < 1024 * 1024)        return String.format("%.1f KB", bytes / 1024.0);
        if (bytes < 1024L * 1024 * 1024) return String.format("%.1f MB", bytes / (1024.0 * 1024));
        return String.format("%.1f GB", bytes / (1024.0 * 1024 * 1024));
    }

    // ── Inner exception ───────────────────────────────────────

    public static class DuplicateMessageException extends RuntimeException {
        public final Message existing;
        public DuplicateMessageException(Message e) { super("Duplicate"); this.existing = e; }
    }
}
