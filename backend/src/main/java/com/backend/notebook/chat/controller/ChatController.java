package com.backend.notebook.chat.controller;

import com.backend.notebook.chat.dto.ConversationResponse;
import com.backend.notebook.chat.dto.CreateConversationRequest;
import com.backend.notebook.chat.dto.MessagePageResponse;
import com.backend.notebook.chat.dto.MessageResponse;
import com.backend.notebook.chat.dto.RenameConversationRequest;
import com.backend.notebook.chat.dto.SendMessageRequest;
import com.backend.notebook.chat.service.ChatService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/notebook/{notebookId}/conversations")
@RequiredArgsConstructor
public class ChatController {

    private final ChatService chatService;

    @GetMapping
    public List<ConversationResponse> listConversations(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID notebookId
    ) {
        return chatService.listConversations(userId(jwt), notebookId);
    }

    @PostMapping
    public ResponseEntity<ConversationResponse> createConversation(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID notebookId,
            @Valid @RequestBody(required = false) CreateConversationRequest request
    ) {
        ConversationResponse created = chatService.createConversation(userId(jwt), notebookId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PatchMapping("/{conversationId}")
    public ConversationResponse renameConversation(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID notebookId,
            @PathVariable UUID conversationId,
            @Valid @RequestBody RenameConversationRequest request
    ) {
        return chatService.renameConversation(userId(jwt), notebookId, conversationId, request);
    }

    @DeleteMapping("/{conversationId}")
    public ResponseEntity<Void> deleteConversation(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID notebookId,
            @PathVariable UUID conversationId
    ) {
        chatService.deleteConversation(userId(jwt), notebookId, conversationId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{conversationId}/messages")
    public MessagePageResponse listMessages(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID notebookId,
            @PathVariable UUID conversationId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size
    ) {
        return chatService.listMessages(userId(jwt), notebookId, conversationId, page, size);
    }

    @PostMapping("/{conversationId}/messages")
    public ResponseEntity<MessageResponse> sendMessage(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID notebookId,
            @PathVariable UUID conversationId,
            @Valid @RequestBody SendMessageRequest request
    ) {
        MessageResponse saved = chatService.sendMessage(userId(jwt), notebookId, conversationId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @DeleteMapping("/{conversationId}/messages")
    public ResponseEntity<Void> clearMessages(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID notebookId,
            @PathVariable UUID conversationId
    ) {
        chatService.clearMessages(userId(jwt), notebookId, conversationId);
        return ResponseEntity.noContent().build();
    }

    private static UUID userId(Jwt jwt) {
        return UUID.fromString(jwt.getSubject());
    }
}
