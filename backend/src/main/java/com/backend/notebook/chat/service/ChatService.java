package com.backend.notebook.chat.service;

import com.backend.notebook.chat.dto.ConversationResponse;
import com.backend.notebook.chat.dto.CreateConversationRequest;
import com.backend.notebook.chat.dto.MessageResponse;
import com.backend.notebook.chat.dto.RenameConversationRequest;
import com.backend.notebook.chat.dto.SendMessageRequest;
import com.backend.notebook.chat.entity.Conversation;
import com.backend.notebook.chat.entity.Message;
import com.backend.notebook.chat.entity.MessageRole;
import com.backend.notebook.chat.exception.ChatOperationException;
import com.backend.notebook.chat.exception.ConversationNotFoundException;
import com.backend.notebook.chat.repository.ConversationRepository;
import com.backend.notebook.chat.repository.MessageRepository;
import com.backend.notebook.notebook.entity.Notebook;
import com.backend.notebook.notebook.exception.NotebookNotFoundException;
import com.backend.notebook.notebook.repository.NotebookRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataAccessException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class ChatService {

    private static final String DEFAULT_TITLE = "New chat";
    private static final int AUTO_TITLE_MAX = 60;

    private final ConversationRepository conversationRepository;
    private final MessageRepository messageRepository;
    private final NotebookRepository notebookRepository;

    @Transactional(readOnly = true)
    public List<ConversationResponse> listConversations(UUID userId, UUID notebookId) {
        try {
            return conversationRepository.findAllForNotebook(notebookId, userId).stream()
                    .map(ConversationResponse::from)
                    .toList();
        } catch (DataAccessException e) {
            log.error("Failed to list conversations for notebook {}", notebookId, e);
            throw new ChatOperationException("Could not load conversations", e);
        }
    }

    @Transactional
    public ConversationResponse createConversation(UUID userId, UUID notebookId, CreateConversationRequest request) {
        try {
            Notebook notebook = notebookRepository.findByIdAndUserIdAndDeletedAtIsNull(notebookId, userId)
                    .orElseThrow(NotebookNotFoundException::new);

            String title = request == null ? null : request.title();
            Conversation conversation = Conversation.builder()
                    .notebook(notebook)
                    .title(title == null || title.isBlank() ? DEFAULT_TITLE : title.trim())
                    .build();

            return ConversationResponse.from(conversationRepository.saveAndFlush(conversation));
        } catch (DataAccessException e) {
            log.error("Failed to create conversation for notebook {}", notebookId, e);
            throw new ChatOperationException("Could not create conversation", e);
        }
    }

    @Transactional
    public ConversationResponse renameConversation(
            UUID userId, UUID notebookId, UUID conversationId, RenameConversationRequest request) {
        try {
            Conversation conversation = findOwned(userId, notebookId, conversationId);
            conversation.setTitle(request.title().trim());
            return ConversationResponse.from(conversationRepository.saveAndFlush(conversation));
        } catch (DataAccessException e) {
            log.error("Failed to rename conversation {}", conversationId, e);
            throw new ChatOperationException("Could not rename conversation", e);
        }
    }

    @Transactional
    public void deleteConversation(UUID userId, UUID notebookId, UUID conversationId) {
        try {
            Conversation conversation = findOwned(userId, notebookId, conversationId);
            messageRepository.deleteAllByConversationId(conversation.getId());
            conversationRepository.delete(conversation);
            conversationRepository.flush();
        } catch (DataAccessException e) {
            log.error("Failed to delete conversation {}", conversationId, e);
            throw new ChatOperationException("Could not delete conversation", e);
        }
    }

    @Transactional(readOnly = true)
    public List<MessageResponse> listMessages(UUID userId, UUID notebookId, UUID conversationId) {
        try {
            Conversation conversation = findOwned(userId, notebookId, conversationId);
            return messageRepository.findAllByConversationIdOrderByCreatedAtAsc(conversation.getId()).stream()
                    .map(MessageResponse::from)
                    .toList();
        } catch (DataAccessException e) {
            log.error("Failed to load messages for conversation {}", conversationId, e);
            throw new ChatOperationException("Could not load messages", e);
        }
    }

    @Transactional
    public MessageResponse sendMessage(
            UUID userId, UUID notebookId, UUID conversationId, SendMessageRequest request) {
        try {
            Conversation conversation = findOwned(userId, notebookId, conversationId);
            String content = request.content().trim();

            boolean firstMessage = messageRepository.countByConversationId(conversation.getId()) == 0;
            if (firstMessage && DEFAULT_TITLE.equals(conversation.getTitle())) {
                conversation.setTitle(autoTitle(content));
            }
            conversation.setUpdatedAt(Instant.now());
            conversationRepository.save(conversation);

            Message message = Message.builder()
                    .conversation(conversation)
                    .role(MessageRole.USER)
                    .content(content)
                    .build();

            return MessageResponse.from(messageRepository.saveAndFlush(message));
        } catch (DataAccessException e) {
            log.error("Failed to save message for conversation {}", conversationId, e);
            throw new ChatOperationException("Could not send message", e);
        }
    }

    @Transactional
    public void clearMessages(UUID userId, UUID notebookId, UUID conversationId) {
        try {
            Conversation conversation = findOwned(userId, notebookId, conversationId);
            messageRepository.deleteAllByConversationId(conversation.getId());
        } catch (DataAccessException e) {
            log.error("Failed to clear messages for conversation {}", conversationId, e);
            throw new ChatOperationException("Could not clear messages", e);
        }
    }

    private Conversation findOwned(UUID userId, UUID notebookId, UUID conversationId) {
        return conversationRepository.findOwned(conversationId, notebookId, userId)
                .orElseThrow(ConversationNotFoundException::new);
    }

    private static String autoTitle(String content) {
        String singleLine = content.replaceAll("\\s+", " ").trim();
        if (singleLine.length() <= AUTO_TITLE_MAX) {
            return singleLine;
        }
        return singleLine.substring(0, AUTO_TITLE_MAX - 1).trim() + "…";
    }
}
