package com.chatapp.dto.response;

import com.chatapp.model.FileAttachment;
import lombok.*;

import java.time.Instant;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FileAttachmentDTO {

    private String id;
    private String originalFilename;
    private String contentType;
    private long   sizeBytes;
    private String uploadedBy;
    private String conversationId;
    private FileAttachment.FileCategory category;
    private int    imageWidth;
    private int    imageHeight;
    private Instant uploadedAt;

    /** Pre-built download URL for convenience */
    private String downloadUrl;

    /** Human-readable size string (e.g. "2.4 MB") */
    private String sizeHuman;

    public static FileAttachmentDTO from(FileAttachment a) {
        return FileAttachmentDTO.builder()
                .id(a.getId())
                .originalFilename(a.getOriginalFilename())
                .contentType(a.getContentType())
                .sizeBytes(a.getSizeBytes())
                .uploadedBy(a.getUploadedBy())
                .conversationId(a.getConversationId())
                .category(a.getCategory())
                .imageWidth(a.getImageWidth())
                .imageHeight(a.getImageHeight())
                .uploadedAt(a.getUploadedAt())
                .downloadUrl("/api/files/" + a.getId())
                .sizeHuman(humanSize(a.getSizeBytes()))
                .build();
    }

    private static String humanSize(long bytes) {
        if (bytes < 1024)              return bytes + " B";
        if (bytes < 1024 * 1024)       return String.format("%.1f KB", bytes / 1024.0);
        if (bytes < 1024 * 1024 * 1024) return String.format("%.1f MB", bytes / (1024.0 * 1024));
        return String.format("%.1f GB", bytes / (1024.0 * 1024 * 1024));
    }
}
