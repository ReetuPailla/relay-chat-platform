package com.chatapp.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "file_attachments")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FileAttachment {

    @Id
    private String id;

    private String originalFilename;
    private String storedFilename;
    private String storagePath;
    private String contentType;
    private long sizeBytes;

    @Indexed
    private String uploadedBy;

    @Indexed
    private String conversationId;

    private FileCategory category;

    private int imageWidth;
    private int imageHeight;

    @Builder.Default
    private Instant uploadedAt = Instant.now();

    public enum FileCategory {
        IMAGE, VIDEO, AUDIO, PDF, OTHER
    }

    public static FileCategory categoryFor(String mimeType) {
        if (mimeType == null) return FileCategory.OTHER;
        if (mimeType.startsWith("image/")) return FileCategory.IMAGE;
        if (mimeType.startsWith("video/")) return FileCategory.VIDEO;
        if (mimeType.startsWith("audio/")) return FileCategory.AUDIO;
        if ("application/pdf".equals(mimeType)) return FileCategory.PDF;
        return FileCategory.OTHER;
    }
}