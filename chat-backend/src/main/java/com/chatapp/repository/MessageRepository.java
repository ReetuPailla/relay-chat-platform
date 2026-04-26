package com.chatapp.repository;

import com.chatapp.model.Message;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;

import java.util.List;

public interface MessageRepository extends MongoRepository<Message, String> {

    // Paginated chat history — newest first; UI reverses for display
    Page<Message> findByConversationIdOrderByTimestampDesc(
            String conversationId, Pageable pageable);

    // All messages in a conversation not yet READ by the given recipient
    List<Message> findByConversationIdAndReceiverIdAndStatusNot(
            String conversationId, String receiverId, Message.MessageStatus status);

    // Count unread messages across all conversations for a user (badge count)
    long countByReceiverIdAndStatus(String receiverId, Message.MessageStatus status);

    // Find by clientTempId for dedup check on reconnect
    @Query("{ 'clientTempId': ?0, 'senderId': ?1 }")
    java.util.Optional<Message> findByClientTempIdAndSenderId(
            String clientTempId, String senderId);
}
