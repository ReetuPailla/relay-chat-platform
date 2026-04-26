package com.chatapp.repository;

import com.chatapp.model.FileAttachment;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface FileAttachmentRepository extends MongoRepository<FileAttachment, String> {

    /** All attachments in a conversation — for building a media gallery */
    List<FileAttachment> findByConversationIdOrderByUploadedAtDesc(String conversationId);

    /** All uploads by a specific user */
    List<FileAttachment> findByUploadedByOrderByUploadedAtDesc(String userId);
}
