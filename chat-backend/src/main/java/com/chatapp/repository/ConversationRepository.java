package com.chatapp.repository;

import com.chatapp.model.Conversation;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;

import java.util.List;
import java.util.Optional;

public interface ConversationRepository extends MongoRepository<Conversation, String> {

    // Find 1:1 conversation between exactly two users
    @Query("{ 'participantIds': { '$all': [?0, ?1], '$size': 2 } }")
    Optional<Conversation> findByTwoParticipants(String userIdA, String userIdB);

    // All conversations for a user, most recently active first
    List<Conversation> findByParticipantIdsContainingOrderByUpdatedAtDesc(String userId);
}
