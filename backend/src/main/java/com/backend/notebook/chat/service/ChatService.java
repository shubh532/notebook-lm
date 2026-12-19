package com.backend.notebook.chat.service;

import com.backend.notebook.ai.config.AiProperties;
import com.backend.notebook.ai.dto.AIRequest;
import com.backend.notebook.ai.dto.AIResponse;
import com.backend.notebook.ai.provider.AIProvider;
import com.backend.notebook.chat.dto.ConversationResponse;
import com.backend.notebook.chat.dto.CreateConversationRequest;
import com.backend.notebook.chat.dto.MessagePageResponse;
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
import org.springframework.transaction.support.TransactionTemplate;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;

@Slf4j
@Service
@RequiredArgsConstructor
public class ChatService {

    private static final String DEFAULT_TITLE = "New chat";
    private static final int AUTO_TITLE_MAX = 60;
    private static final int MAX_PAGE_SIZE = 100;
    private static final long TITLE_WAIT_SECONDS = 5;

    private record SavedUserMessage(Message message, String placeholderTitle) {
    }

    private final ConversationRepository conversationRepository;
    private final MessageRepository messageRepository;
    private final NotebookRepository notebookRepository;
    private final ConversationHistoryService historyService;
    private final ConversationContextBuilder contextBuilder;
    private final ConversationSummaryService summaryService;
    private final ConversationTitleService titleService;
    private final AIProvider aiProvider;
    private final AiProperties properties;
    private final TransactionTemplate transactionTemplate;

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
            conversationRepository.resetSummary(conversation.getId());
            messageRepository.deleteAllByConversationId(conversation.getId());
            conversationRepository.deleteById(conversation.getId());
            conversationRepository.flush();
        } catch (DataAccessException e) {
            log.error("Failed to delete conversation {}", conversationId, e);
            throw new ChatOperationException("Could not delete conversation", e);
        }
    }

    @Transactional(readOnly = true)
    public MessagePageResponse listMessages(
            UUID userId, UUID notebookId, UUID conversationId, int page, int size) {
        Conversation conversation = findOwned(userId, notebookId, conversationId);
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), MAX_PAGE_SIZE);
        try {
            var result = historyService.page(conversation.getId(), safePage, safeSize);
            List<MessageResponse> chronological = new ArrayList<>(
                    result.getContent().stream().map(MessageResponse::from).toList());
            Collections.reverse(chronological);
            return new MessagePageResponse(
                    chronological,
                    result.getNumber(),
                    result.getSize(),
                    result.getTotalElements(),
                    result.getTotalPages(),
                    result.hasNext());
        } catch (DataAccessException e) {
            log.error("Failed to load messages for conversation {}", conversationId, e);
            throw new ChatOperationException("Could not load messages", e);
        }
    }

    public MessageResponse sendMessage(
            UUID userId, UUID notebookId, UUID conversationId, SendMessageRequest request) {
        Conversation owned = findOwned(userId, notebookId, conversationId);
        String content = request.content().trim();

        SavedUserMessage saved = saveUserMessage(owned.getId(), content);
        CompletableFuture<String> titleFuture = saved.placeholderTitle() == null
                ? null
                : titleService.generate(content);

        AIResponse aiResponse = generateReply(owned, saved.message(), content);

        Message assistantMessage = saveAssistantMessage(owned.getId(), aiResponse);
        applySemanticTitle(owned.getId(), saved.placeholderTitle(), titleFuture);
        summaryService.summarizeIfNeeded(owned.getId());
        return MessageResponse.from(assistantMessage);
    }

    @Transactional
    public void clearMessages(UUID userId, UUID notebookId, UUID conversationId) {
        try {
            Conversation conversation = findOwned(userId, notebookId, conversationId);
            conversationRepository.resetSummary(conversation.getId());
            messageRepository.deleteAllByConversationId(conversation.getId());
        } catch (DataAccessException e) {
            log.error("Failed to clear messages for conversation {}", conversationId, e);
            throw new ChatOperationException("Could not clear messages", e);
        }
    }

    private SavedUserMessage saveUserMessage(UUID conversationId, String content) {
        try {
            return transactionTemplate.execute(status -> {
                Conversation conversation = conversationRepository.findById(conversationId)
                        .orElseThrow(ConversationNotFoundException::new);
                boolean firstMessage = messageRepository.countByConversationId(conversationId) == 0;
                String placeholder = null;
                if (firstMessage && DEFAULT_TITLE.equals(conversation.getTitle())) {
                    placeholder = autoTitle(content);
                    conversation.setTitle(placeholder);
                }
                conversation.setUpdatedAt(Instant.now());
                conversationRepository.save(conversation);

                Message saved = messageRepository.saveAndFlush(Message.builder()
                        .conversation(conversation)
                        .role(MessageRole.USER)
                        .content(content)
                        .build());
                return new SavedUserMessage(saved, placeholder);
            });
        } catch (DataAccessException e) {
            log.error("Failed to save message for conversation {}", conversationId, e);
            throw new ChatOperationException("Could not send message", e);
        }
    }

    private AIResponse generateReply(Conversation conversation, Message userMessage, String content) {
        UUID conversationId = conversation.getId();
        ConversationHistoryService.Checkpoint checkpoint = historyService.checkpointOf(conversation);
        List<Message> recent = historyService.recentMessages(
                conversationId,
                checkpoint,
                userMessage.getCreatedAt(),
                properties.conversation().contextMessageWindow());
        AIRequest aiRequest = contextBuilder.build(conversation.getSummary(), recent, content);
        return aiProvider.generate(aiRequest);
    }

    private Message saveAssistantMessage(UUID conversationId, AIResponse response) {
        try {
            return transactionTemplate.execute(status -> {
                Conversation conversation = conversationRepository.findById(conversationId)
                        .orElseThrow(ConversationNotFoundException::new);
                conversation.setUpdatedAt(Instant.now());
                conversationRepository.save(conversation);

                return messageRepository.saveAndFlush(Message.builder()
                        .conversation(conversation)
                        .role(MessageRole.ASSISTANT)
                        .content(response.text())
                        .modelProvider(response.provider())
                        .modelName(response.model())
                        .promptTokens(response.promptTokens())
                        .completionTokens(response.completionTokens())
                        .totalTokens(response.totalTokens())
                        .latencyMs(response.latencyMs())
                        .build());
            });
        } catch (DataAccessException e) {
            log.error("Failed to save assistant message for conversation {}", conversationId, e);
            throw new ChatOperationException("Could not save the assistant response", e);
        }
    }

    private void applySemanticTitle(UUID conversationId, String placeholder, CompletableFuture<String> titleFuture) {
        if (titleFuture == null) {
            return;
        }
        try {
            String title = titleFuture.get(TITLE_WAIT_SECONDS, TimeUnit.SECONDS);
            if (title != null && !title.isBlank() && !title.equals(placeholder)) {
                conversationRepository.updateTitleIfCurrent(conversationId, placeholder, title);
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        } catch (ExecutionException | TimeoutException | DataAccessException e) {
            log.warn("Could not apply generated title for conversation {}", conversationId, e);
        }
    }

    private Conversation findOwned(UUID userId, UUID notebookId, UUID conversationId) {
        return historyService.requireOwned(userId, notebookId, conversationId);
    }

    private static String autoTitle(String content) {
        String singleLine = content.replaceAll("\\s+", " ").trim();
        if (singleLine.length() <= AUTO_TITLE_MAX) {
            return singleLine;
        }
        return singleLine.substring(0, AUTO_TITLE_MAX - 1).trim() + "…";
    }
}
