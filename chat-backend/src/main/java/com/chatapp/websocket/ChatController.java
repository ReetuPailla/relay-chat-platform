package com.chatapp.websocket;

import com.chatapp.dto.request.SendMessageRequest;
import com.chatapp.dto.response.MessageDTO;
import com.chatapp.dto.ws.*;
import com.chatapp.model.Message;
import com.chatapp.service.MessageService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import java.security.Principal;

@Slf4j
@Controller
@RequiredArgsConstructor
public class ChatController {

    private final MessageService        messageService;
    private final SimpMessagingTemplate broker;

    // ═══════════════════════════════════════════════════════
    // SEND MESSAGE
    // Client publishes to: /app/chat.send
    // ═══════════════════════════════════════════════════════

    /**
     * Full lifecycle:
     *   1. Check for duplicate clientTempId (idempotency on reconnect)
     *   2. Persist message in MongoDB (status = SENT)
     *   3. Push MessageDTO to recipient's private queue
     *   4. Push AckPayload back to sender with real server ID
     */
    @MessageMapping("/chat.send")
    public void sendMessage(@Payload SendMessageRequest req, Principal principal) {
        String senderId = principal.getName(); // MongoDB userId, set by JwtChannelInterceptor

        Message saved;
        try {
            saved = messageService.save(req, senderId);
        } catch (MessageService.DuplicateMessageException e) {
            // Client reconnected and resent — just re-ack with the original message
            log.debug("Duplicate clientTempId={}, re-acking", req.getClientTempId());
            broker.convertAndSendToUser(senderId, "/queue/ack",
                    messageService.toAck(e.existing));
            return;
        }

        MessageDTO dto = messageService.toDTO(saved);

        // ── 1. Deliver to recipient ───────────────────────────
        // Destination: /user/{receiverId}/queue/messages
        broker.convertAndSendToUser(req.getReceiverId(), "/queue/messages", dto);

        // ── 2. Ack to sender ──────────────────────────────────
        // Destination: /user/{senderId}/queue/ack
        broker.convertAndSendToUser(senderId, "/queue/ack", messageService.toAck(saved));

        log.debug("Message sent id={} from={} to={}", saved.getId(), senderId, req.getReceiverId());
    }

    // ═══════════════════════════════════════════════════════
    // DELIVERY ACK
    // Client publishes to: /app/chat.delivered
    // Recipient confirms their client received the message
    // ═══════════════════════════════════════════════════════

    @MessageMapping("/chat.delivered")
    public void acknowledgeDelivery(@Payload DeliveryAckRequest req, Principal principal) {
        Message updated = messageService.markDelivered(req.getMessageId());

        // Notify the original sender that their message was delivered
        // Destination: /user/{senderId}/queue/delivered
        broker.convertAndSendToUser(
                updated.getSenderId(),
                "/queue/delivered",
                AckPayload.builder()
                        .serverId(updated.getId())
                        .status(Message.MessageStatus.DELIVERED)
                        .conversationId(updated.getConversationId())
                        .build()
        );
        log.debug("Delivery ack for messageId={}", req.getMessageId());
    }

    // ═══════════════════════════════════════════════════════
    // READ RECEIPT
    // Client publishes to: /app/chat.read
    // User opened the conversation — mark all messages READ
    // ═══════════════════════════════════════════════════════

    @MessageMapping("/chat.read")
    public void markRead(@Payload ReadRequest req, Principal principal) {
        String readerUserId = principal.getName();

        ReadReceiptPayload receipt = messageService.markConversationRead(
                req.getConversationId(),
                readerUserId,
                req.getLastReadMessageId()
        );

        // Resolve the sender (other participant) to notify them
        // We push to /user/{senderId}/queue/receipt
        // The receipt contains readByUserId so sender knows WHO read it
        // We broadcast to the conversation topic so any session of the sender receives it
        broker.convertAndSend(
                "/topic/conversation/" + req.getConversationId() + "/receipt",
                receipt
        );
        log.debug("Read receipt conv={} reader={}", req.getConversationId(), readerUserId);
    }

    // ═══════════════════════════════════════════════════════
    // TYPING INDICATOR
    // Client publishes to: /app/chat.typing
    // Broadcast to the other participant only
    // ═══════════════════════════════════════════════════════

    @MessageMapping("/chat.typing")
    public void typing(@Payload TypingRequest req, Principal principal) {
        TypingPayload payload = TypingPayload.builder()
                .userId(principal.getName())
                .conversationId(req.getConversationId())
                .typing(req.isTyping())
                .build();

        // Broadcast to the conversation's typing topic
        // Destination: /topic/conversation/{id}/typing
        broker.convertAndSend(
                "/topic/conversation/" + req.getConversationId() + "/typing",
                payload
        );
    }
}
