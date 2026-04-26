package com.chatapp.service;

import com.chatapp.exception.BadRequestException;
import com.chatapp.exception.ResourceNotFoundException;
import com.chatapp.model.FileAttachment;
import com.chatapp.repository.FileAttachmentRepository;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.*;
import java.util.*;

@Slf4j
@Service
@RequiredArgsConstructor
public class FileService {

    private final FileAttachmentRepository attachmentRepository;

    @Value("${app.upload.dir}")
    private String uploadDir;

    @Value("${app.upload.allowed-types}")
    private String allowedTypesRaw;

    private Path storagePath;
    private Set<String> allowedTypes;

    // ── Init ─────────────────────────────────────────────────

    @PostConstruct
    public void init() throws IOException {
        storagePath = Paths.get(uploadDir).toAbsolutePath().normalize();
        Files.createDirectories(storagePath);
        allowedTypes = new HashSet<>(Arrays.asList(allowedTypesRaw.split(",")));
        log.info("File storage initialised at: {}", storagePath);
    }

    // ── Upload ────────────────────────────────────────────────

    /**
     * Validates, stores to disk, persists metadata to MongoDB.
     * Returns the saved FileAttachment (id used by the message sender).
     */
    public FileAttachment store(MultipartFile file,
                                String uploaderId,
                                String conversationId) throws IOException {
        validateFile(file);

        String originalFilename = StringUtils.cleanPath(
                Objects.requireNonNullElse(file.getOriginalFilename(), "upload"));

        // UUID-based stored filename prevents path traversal and collisions
        String ext            = getExtension(originalFilename);
        String storedFilename = UUID.randomUUID() + (ext.isEmpty() ? "" : "." + ext);
        Path   targetPath     = storagePath.resolve(storedFilename);

        Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);
        log.info("Stored file {} → {} ({} bytes)", originalFilename, storedFilename, file.getSize());

        String mime     = Objects.requireNonNullElse(file.getContentType(), "application/octet-stream");
        FileAttachment attachment = FileAttachment.builder()
                .originalFilename(originalFilename)
                .storedFilename(storedFilename)
                .storagePath(targetPath.toString())
                .contentType(mime)
                .sizeBytes(file.getSize())
                .uploadedBy(uploaderId)
                .conversationId(conversationId)
                .category(FileAttachment.categoryFor(mime))
                .build();

        return attachmentRepository.save(attachment);
    }

    // ── Download ──────────────────────────────────────────────

    /**
     * Loads the file as a Spring Resource for streaming.
     * Caller sets Content-Type and Content-Disposition from the FileAttachment metadata.
     */
    public Resource loadAsResource(String attachmentId) {
        FileAttachment attachment = findOrThrow(attachmentId);
        try {
            Path file = storagePath.resolve(attachment.getStoredFilename()).normalize();
            // Security: ensure resolved path is inside upload directory
            if (!file.startsWith(storagePath)) {
                throw new BadRequestException("Invalid file path");
            }
            Resource resource = new UrlResource(file.toUri());
            if (!resource.exists() || !resource.isReadable()) {
                throw new ResourceNotFoundException("File not readable: " + attachmentId);
            }
            return resource;
        } catch (MalformedURLException e) {
            throw new ResourceNotFoundException("File not found: " + attachmentId);
        }
    }

    // ── Metadata ──────────────────────────────────────────────

    public FileAttachment getMetadata(String attachmentId) {
        return findOrThrow(attachmentId);
    }

    public List<FileAttachment> getConversationMedia(String conversationId) {
        return attachmentRepository.findByConversationIdOrderByUploadedAtDesc(conversationId);
    }

    // ── Delete ────────────────────────────────────────────────

    /**
     * Deletes file from disk and removes metadata from MongoDB.
     * Only the uploader or an admin should call this.
     */
    public void delete(String attachmentId, String requesterId) throws IOException {
        FileAttachment attachment = findOrThrow(attachmentId);
        if (!attachment.getUploadedBy().equals(requesterId)) {
            throw new BadRequestException("Cannot delete another user's file");
        }
        Path file = storagePath.resolve(attachment.getStoredFilename()).normalize();
        Files.deleteIfExists(file);
        attachmentRepository.delete(attachment);
        log.info("Deleted file {} ({})", attachmentId, attachment.getStoredFilename());
    }

    // ── Helpers ───────────────────────────────────────────────

    private void validateFile(MultipartFile file) {
        if (file.isEmpty()) {
            throw new BadRequestException("Cannot upload an empty file");
        }
        String contentType = file.getContentType();
        if (contentType == null || !allowedTypes.contains(contentType)) {
            throw new BadRequestException(
                "File type not allowed: " + contentType +
                ". Allowed: " + String.join(", ", allowedTypes));
        }
        // 50 MB hard cap (application.properties enforces multipart limit, this is a second guard)
        if (file.getSize() > 50L * 1024 * 1024) {
            throw new BadRequestException("File exceeds 50 MB limit");
        }
    }

    private String getExtension(String filename) {
        int dot = filename.lastIndexOf('.');
        return (dot >= 0 && dot < filename.length() - 1)
                ? filename.substring(dot + 1).toLowerCase()
                : "";
    }

    private FileAttachment findOrThrow(String id) {
        return attachmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Attachment not found: " + id));
    }
}
