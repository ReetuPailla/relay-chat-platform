package com.chatapp.controller;

import com.chatapp.dto.response.FileAttachmentDTO;
import com.chatapp.model.FileAttachment;
import com.chatapp.service.FileService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.Resource;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@RestController
@RequestMapping("/api/files")
@RequiredArgsConstructor
public class FileController {

    private final FileService fileService;

    /**
     * POST /api/files/upload
     */
    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<FileAttachmentDTO> upload(
            @RequestParam("file")           MultipartFile file,
            @RequestParam("conversationId") String conversationId,
            @AuthenticationPrincipal        UserDetails principal) throws IOException {

        FileAttachment saved = fileService.store(file, principal.getUsername(), conversationId);
        log.info("Upload by {} — {} ({} bytes)",
                principal.getUsername(), saved.getOriginalFilename(), saved.getSizeBytes());
        return ResponseEntity.ok(FileAttachmentDTO.from(saved));
    }

    /**
     * GET /api/files/{id}
     *
     * FIX 1: Uses RFC 5987 encoding for filename* parameter so non-ASCII
     *         filenames (unicode, spaces, etc.) survive the HTTP header correctly.
     * FIX 2: Sets Cache-Control so browsers cache downloaded images/files.
     *
     * ?download=true forces Save dialog even for images/PDFs.
     */
    @GetMapping("/{id}")
    public ResponseEntity<Resource> download(
            @PathVariable String id,
            @RequestParam(defaultValue = "false") boolean download) {

        FileAttachment meta     = fileService.getMetadata(id);
        Resource       resource = fileService.loadAsResource(id);

        // RFC 5987 encoding handles unicode filenames, spaces, and special characters
        String encodedFilename = encodeFilename(meta.getOriginalFilename());
        String dispositionValue = resolveDispositionValue(meta, download, encodedFilename);

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(meta.getContentType()))
                .header(HttpHeaders.CONTENT_DISPOSITION, dispositionValue)
                .header(HttpHeaders.CACHE_CONTROL, "private, max-age=86400")
                .contentLength(meta.getSizeBytes())
                .body(resource);
    }

    /**
     * GET /api/files/{id}/meta
     */
    @GetMapping("/{id}/meta")
    public ResponseEntity<FileAttachmentDTO> getMeta(@PathVariable String id) {
        return ResponseEntity.ok(FileAttachmentDTO.from(fileService.getMetadata(id)));
    }

    /**
     * GET /api/files/conversation/{conversationId}
     */
    @GetMapping("/conversation/{conversationId}")
    public ResponseEntity<List<FileAttachmentDTO>> listByConversation(
            @PathVariable String conversationId) {
        List<FileAttachmentDTO> result = fileService
                .getConversationMedia(conversationId)
                .stream()
                .map(FileAttachmentDTO::from)
                .collect(Collectors.toList());
        return ResponseEntity.ok(result);
    }

    /**
     * DELETE /api/files/{id}
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @PathVariable String id,
            @AuthenticationPrincipal UserDetails principal) throws IOException {
        fileService.delete(id, principal.getUsername());
        return ResponseEntity.noContent().build();
    }

    // ── Helpers ────────────────────────────────────────────

    /**
     * RFC 5987 encodes the filename for use in Content-Disposition.
     * Handles unicode, spaces, accented characters, etc.
     * Produces:  filename*=UTF-8''Hello%20World.pdf
     */
    private String encodeFilename(String filename) {
        if (filename == null) return "download";
        return URLEncoder.encode(filename, StandardCharsets.UTF_8)
                // URLEncoder uses + for spaces; RFC 5987 wants %20
                .replace("+", "%20");
    }

    private String resolveDispositionValue(FileAttachment meta,
                                            boolean forceDownload,
                                            String encodedFilename) {
        boolean inline = !forceDownload && (
                meta.getCategory() == FileAttachment.FileCategory.IMAGE ||
                meta.getCategory() == FileAttachment.FileCategory.VIDEO ||
                meta.getCategory() == FileAttachment.FileCategory.AUDIO ||
                meta.getCategory() == FileAttachment.FileCategory.PDF
        );

        String disposition = inline ? "inline" : "attachment";
        // Use both filename (ASCII fallback) and filename* (RFC 5987 full encoding)
        return String.format(
                "%s; filename=\"%s\"; filename*=UTF-8''%s",
                disposition,
                meta.getOriginalFilename().replaceAll("[^\\x20-\\x7E]", "_"), // ASCII fallback
                encodedFilename
        );
    }
}
