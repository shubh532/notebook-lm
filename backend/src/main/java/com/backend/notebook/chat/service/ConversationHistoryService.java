package com.backend.notebook.chat.service;

import com.backend.notebook.chat.entity.Conversation;
import com.backend.notebook.chat.entity.Message;
import com.backend.notebook.chat.exception.ChatOperationException;
import com.backend.notebook.chat.exception.ConversationNotFoundException;
import com.backend.notebook.chat.repository.ConversationRepository;
import com.backend.notebook.chat.repository.MessageRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataAccessException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class ConversationHistoryService {

    private static final UUID NO_CHECKPOINT_ID = new UUID(0L, 0L);

    private final ConversationRepository conversationRepository;
    private final MessageRepository messageRepository;

    public record Checkpoint(Instant createdAt, UUID messageId) {
        public static Checkpoint none() {
            return new Checkpoint(Instant.EPOCH, NO_CHECKPOINT_ID);
        }
    }

    public Conversation requireOwned(UUID userId, UUID notebookId, UUID conversationId) {
        try {
            return conversationRepository.findOwned(conversationId, notebookId, userId)
                    .orElseThrow(ConversationNotFoundException::new);
        } catch (DataAccessException e) {
            log.error("Failed to load conversation {}", conversationId, e);
            throw new ChatOperationException("Could not load conversation", e);
        }
    }

    public Page<Message> page(UUID conversationId, int page, int size) {
        try {
            return messageRepository.findByConversationId(
                    conversationId,
                    PageRequest.of(page, size, Sort.by(Sort.Order.desc("createdAt"), Sort.Order.desc("id"))));
        } catch (DataAccessException e) {
            log.error("Failed to load messages for conversation {}", conversationId, e);
            throw new ChatOperationException("Could not load messages", e);
        }
    }

    public Checkpoint checkpointOf(Conversation conversation) {
        UUID id = conversation.getSummarizedMessageId();
        if (id == null) {
            return Checkpoint.none();
        }
        try {
            return messageRepository.findById(id)
                    .map(m -> new Checkpoint(m.getCreatedAt(), m.getId()))
                    .orElse(Checkpoint.none());
        } catch (DataAccessException e) {
            log.error("Failed to resolve summary checkpoint for conversation {}", conversation.getId(), e);
            throw new ChatOperationException("Could not load conversation history", e);
        }
    }

    public List<Message> recentMessages(UUID conversationId, Checkpoint checkpoint, Instant before, int limit) {
        try {
            List<Message> newestFirst = new ArrayList<>(messageRepository.findRecentPromptEligibleDesc(
                    conversationId, checkpoint.createdAt(), checkpoint.messageId(), before, PageRequest.of(0, limit)));
            Collections.reverse(newestFirst);
            return newestFirst;
        } catch (DataAccessException e) {
            log.error("Failed to load recent messages for conversation {}", conversationId, e);
            throw new ChatOperationException("Could not load conversation history", e);
        }
    }

    public long countUnsummarized(UUID conversationId, Checkpoint checkpoint) {
        try {
            return messageRepository.countPromptEligibleAfter(
                    conversationId, checkpoint.createdAt(), checkpoint.messageId());
        } catch (DataAccessException e) {
            log.error("Failed to count unsummarized messages for conversation {}", conversationId, e);
            throw new ChatOperationException("Could not load conversation history", e);
        }
    }

    public List<Message> unsummarizedOldestFirst(UUID conversationId, Checkpoint checkpoint, int limit) {
        try {
            return messageRepository.findPromptEligibleAfterAsc(
                    conversationId, checkpoint.createdAt(), checkpoint.messageId(), PageRequest.of(0, limit));
        } catch (DataAccessException e) {
            log.error("Failed to load unsummarized messages for conversation {}", conversationId, e);
            throw new ChatOperationException("Could not load conversation history", e);
        }
    }
}
