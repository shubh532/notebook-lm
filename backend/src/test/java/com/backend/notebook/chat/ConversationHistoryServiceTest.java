package com.backend.notebook.chat;

import com.backend.notebook.chat.entity.Conversation;
import com.backend.notebook.chat.entity.Message;
import com.backend.notebook.chat.entity.MessageRole;
import com.backend.notebook.chat.exception.ConversationNotFoundException;
import com.backend.notebook.chat.repository.ConversationRepository;
import com.backend.notebook.chat.repository.MessageRepository;
import com.backend.notebook.chat.service.ConversationHistoryService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class ConversationHistoryServiceTest {

    private ConversationRepository conversationRepository;
    private MessageRepository messageRepository;
    private ConversationHistoryService service;

    @BeforeEach
    void setUp() {
        conversationRepository = mock(ConversationRepository.class);
        messageRepository = mock(MessageRepository.class);
        service = new ConversationHistoryService(conversationRepository, messageRepository);
    }

    @Test
    void recentMessagesAreReturnedChronologically() {
        Instant t = Instant.parse("2026-01-01T00:00:00Z");
        Message newest = TestFixtures.message(MessageRole.ASSISTANT, "c", t.plusSeconds(2));
        Message middle = TestFixtures.message(MessageRole.USER, "b", t.plusSeconds(1));
        Message oldest = TestFixtures.message(MessageRole.USER, "a", t);
        when(messageRepository.findRecentPromptEligibleDesc(any(), any(), any(), any(), any()))
                .thenReturn(List.of(newest, middle, oldest));

        List<Message> result = service.recentMessages(
                UUID.randomUUID(), ConversationHistoryService.Checkpoint.none(), t.plusSeconds(10), 20);

        assertThat(result).extracting(Message::getContent).containsExactly("a", "b", "c");
    }

    @Test
    void ownershipFailureThrowsNotFound() {
        when(conversationRepository.findOwned(any(), any(), any())).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.requireOwned(UUID.randomUUID(), UUID.randomUUID(), UUID.randomUUID()))
                .isInstanceOf(ConversationNotFoundException.class);
    }

    @Test
    void missingCheckpointFallsBackToStartOfConversation() {
        Conversation conversation = Conversation.builder()
                .id(UUID.randomUUID())
                .summarizedMessageId(UUID.randomUUID())
                .build();
        when(messageRepository.findById(any())).thenReturn(Optional.empty());

        assertThat(service.checkpointOf(conversation)).isEqualTo(ConversationHistoryService.Checkpoint.none());
    }
}
