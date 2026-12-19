package com.backend.notebook.chat;

import com.backend.notebook.ai.dto.AIRequest;
import com.backend.notebook.ai.dto.AIResponse;
import com.backend.notebook.ai.exception.AIProviderException;
import com.backend.notebook.ai.provider.AIProvider;
import com.backend.notebook.chat.dto.MessageResponse;
import com.backend.notebook.chat.dto.SendMessageRequest;
import com.backend.notebook.chat.entity.Conversation;
import com.backend.notebook.chat.entity.Message;
import com.backend.notebook.chat.entity.MessageRole;
import com.backend.notebook.chat.exception.ConversationNotFoundException;
import com.backend.notebook.chat.repository.ConversationRepository;
import com.backend.notebook.chat.repository.MessageRepository;
import com.backend.notebook.chat.service.ChatService;
import com.backend.notebook.chat.service.ConversationContextBuilder;
import com.backend.notebook.chat.service.ConversationHistoryService;
import com.backend.notebook.chat.service.ConversationSummaryService;
import com.backend.notebook.chat.service.ConversationTitleService;
import com.backend.notebook.chat.service.TokenEstimator;
import com.backend.notebook.notebook.repository.NotebookRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.mockito.InOrder;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionStatus;
import org.springframework.transaction.support.SimpleTransactionStatus;
import org.springframework.transaction.support.TransactionTemplate;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.atomic.AtomicBoolean;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class ChatServiceTest {

    private final UUID userId = UUID.randomUUID();
    private final UUID notebookId = UUID.randomUUID();
    private final UUID conversationId = UUID.randomUUID();
    private final AtomicBoolean transactionOpen = new AtomicBoolean();

    private ConversationRepository conversationRepository;
    private MessageRepository messageRepository;
    private ConversationHistoryService historyService;
    private ConversationSummaryService summaryService;
    private ConversationTitleService titleService;
    private AIProvider aiProvider;
    private ChatService service;
    private Conversation conversation;

    @BeforeEach
    void setUp() {
        conversationRepository = mock(ConversationRepository.class);
        messageRepository = mock(MessageRepository.class);
        historyService = mock(ConversationHistoryService.class);
        summaryService = mock(ConversationSummaryService.class);
        titleService = mock(ConversationTitleService.class);
        when(titleService.generate(any())).thenReturn(CompletableFuture.completedFuture(null));
        aiProvider = mock(AIProvider.class);
        PlatformTransactionManager transactionManager = mock(PlatformTransactionManager.class);

        when(transactionManager.getTransaction(any())).thenAnswer(i -> {
            transactionOpen.set(true);
            return new SimpleTransactionStatus();
        });
        doAnswer(i -> {
            transactionOpen.set(false);
            return null;
        }).when(transactionManager).commit(any(TransactionStatus.class));

        var properties = TestFixtures.properties(20, 20, 1500, 12000);
        service = new ChatService(
                conversationRepository, messageRepository, mock(NotebookRepository.class),
                historyService,
                new ConversationContextBuilder(properties, new TokenEstimator()),
                summaryService, titleService, aiProvider, properties, new TransactionTemplate(transactionManager));

        conversation = Conversation.builder().id(conversationId).title("New chat").build();
        when(historyService.requireOwned(userId, notebookId, conversationId)).thenReturn(conversation);
        when(conversationRepository.findById(conversationId)).thenReturn(Optional.of(conversation));
        when(historyService.checkpointOf(any())).thenReturn(ConversationHistoryService.Checkpoint.none());
        when(historyService.recentMessages(any(), any(), any(), anyInt())).thenReturn(List.of());
        when(messageRepository.saveAndFlush(any(Message.class))).thenAnswer(i -> {
            Message m = i.getArgument(0);
            return Message.builder()
                    .id(UUID.randomUUID())
                    .conversation(m.getConversation())
                    .role(m.getRole())
                    .content(m.getContent())
                    .createdAt(Instant.now())
                    .build();
        });
    }

    private static AIResponse reply(String text) {
        return new AIResponse(text, "gemini", "m", 3, 4, 7, 12);
    }

    @Test
    void savesUserMessageThenAssistantMessageAndReturnsAssistant() {
        when(aiProvider.generate(any())).thenReturn(reply("The answer."));

        MessageResponse response = service.sendMessage(
                userId, notebookId, conversationId, new SendMessageRequest("  What is it?  "));

        assertThat(response.role()).isEqualTo(MessageRole.ASSISTANT);
        assertThat(response.content()).isEqualTo("The answer.");
        assertThat(response.conversationId()).isEqualTo(conversationId);

        ArgumentCaptor<Message> saved = ArgumentCaptor.forClass(Message.class);
        verify(messageRepository, times(2)).saveAndFlush(saved.capture());
        assertThat(saved.getAllValues()).extracting(Message::getRole)
                .containsExactly(MessageRole.USER, MessageRole.ASSISTANT);
        assertThat(saved.getAllValues().get(0).getContent()).isEqualTo("What is it?");
        Message assistant = saved.getAllValues().get(1);
        assertThat(assistant.getModelProvider()).isEqualTo("gemini");
        assertThat(assistant.getTotalTokens()).isEqualTo(7);
        verify(summaryService).summarizeIfNeeded(conversationId);
    }

    @Test
    void firstMessageSetsAutoTitle() {
        when(aiProvider.generate(any())).thenReturn(reply("ok"));

        service.sendMessage(userId, notebookId, conversationId, new SendMessageRequest("Explain advantages"));

        assertThat(conversation.getTitle()).isEqualTo("Explain advantages");
    }

    @Test
    void noTransactionIsOpenWhileCallingProvider() {
        AtomicBoolean openDuringCall = new AtomicBoolean(true);
        when(aiProvider.generate(any())).thenAnswer(i -> {
            openDuringCall.set(transactionOpen.get());
            return reply("ok");
        });

        service.sendMessage(userId, notebookId, conversationId, new SendMessageRequest("hi"));

        assertThat(openDuringCall.get()).isFalse();
    }

    @Test
    void userMessageIsPersistedBeforeProviderIsCalled() {
        when(aiProvider.generate(any())).thenReturn(reply("ok"));

        service.sendMessage(userId, notebookId, conversationId, new SendMessageRequest("hi"));

        InOrder order = inOrder(messageRepository, aiProvider);
        order.verify(messageRepository).saveAndFlush(any(Message.class));
        order.verify(aiProvider).generate(any());
    }

    @Test
    void providerFailureKeepsUserMessageAndSkipsAssistantAndSummary() {
        when(aiProvider.generate(any()))
                .thenThrow(new AIProviderException(AIProviderException.Kind.RATE_LIMITED, "limited"));

        assertThatThrownBy(() -> service.sendMessage(
                userId, notebookId, conversationId, new SendMessageRequest("hi")))
                .isInstanceOf(AIProviderException.class);

        ArgumentCaptor<Message> saved = ArgumentCaptor.forClass(Message.class);
        verify(messageRepository).saveAndFlush(saved.capture());
        assertThat(saved.getValue().getRole()).isEqualTo(MessageRole.USER);
        verify(summaryService, never()).summarizeIfNeeded(any());
    }

    @Test
    void foreignConversationIsRejectedBeforeAnythingIsSaved() {
        UUID other = UUID.randomUUID();
        when(historyService.requireOwned(other, notebookId, conversationId))
                .thenThrow(new ConversationNotFoundException());

        assertThatThrownBy(() -> service.sendMessage(
                other, notebookId, conversationId, new SendMessageRequest("hi")))
                .isInstanceOf(ConversationNotFoundException.class);

        verify(messageRepository, never()).saveAndFlush(any());
        verify(aiProvider, never()).generate(any());
    }

    @Test
    void currentMessageIsNotDuplicatedInProviderRequest() {
        Message earlier = TestFixtures.message(MessageRole.USER, "earlier", Instant.now().minusSeconds(60));
        when(historyService.recentMessages(any(), any(), any(), eq(39))).thenReturn(List.of(earlier));
        when(aiProvider.generate(any())).thenReturn(reply("ok"));

        service.sendMessage(userId, notebookId, conversationId, new SendMessageRequest("current"));

        ArgumentCaptor<AIRequest> request = ArgumentCaptor.forClass(AIRequest.class);
        verify(aiProvider).generate(request.capture());
        List<com.backend.notebook.ai.dto.AIMessage> sent = request.getValue().messages();
        assertThat(sent.stream().filter(m -> m.text().equals("current"))).hasSize(1);
        assertThat(sent.get(sent.size() - 1).text()).isEqualTo("current");
    }

    @Test
    void contextWindowCoversMessagesNotYetSummarized() {
        when(aiProvider.generate(any())).thenReturn(reply("ok"));

        service.sendMessage(userId, notebookId, conversationId, new SendMessageRequest("hi"));

        verify(historyService).recentMessages(any(), any(), any(), eq(20 + 20 - 1));
    }

    @Test
    void generatedTitleReplacesPlaceholderOnFirstMessage() {
        when(aiProvider.generate(any())).thenReturn(reply("ok"));
        when(titleService.generate("Explain advantages"))
                .thenReturn(CompletableFuture.completedFuture("Advantages Explained"));

        service.sendMessage(userId, notebookId, conversationId, new SendMessageRequest("Explain advantages"));

        verify(conversationRepository).updateTitleIfCurrent(conversationId, "Explain advantages", "Advantages Explained");
    }

    @Test
    void failedTitleGenerationKeepsPlaceholderAndStillReplies() {
        when(aiProvider.generate(any())).thenReturn(reply("ok"));
        when(titleService.generate(any())).thenReturn(CompletableFuture.completedFuture(null));

        MessageResponse response = service.sendMessage(
                userId, notebookId, conversationId, new SendMessageRequest("Explain advantages"));

        assertThat(response.content()).isEqualTo("ok");
        assertThat(conversation.getTitle()).isEqualTo("Explain advantages");
        verify(conversationRepository, never()).updateTitleIfCurrent(any(), any(), any());
    }

    @Test
    void titleFutureFailureDoesNotBreakTheReply() {
        when(aiProvider.generate(any())).thenReturn(reply("ok"));
        when(titleService.generate(any())).thenReturn(CompletableFuture.failedFuture(new IllegalStateException("x")));

        MessageResponse response = service.sendMessage(
                userId, notebookId, conversationId, new SendMessageRequest("Explain advantages"));

        assertThat(response.content()).isEqualTo("ok");
    }

    @Test
    void titleIsNotGeneratedForLaterMessages() {
        conversation.setTitle("Existing title");
        when(aiProvider.generate(any())).thenReturn(reply("ok"));

        service.sendMessage(userId, notebookId, conversationId, new SendMessageRequest("follow up"));

        verify(titleService, never()).generate(any());
    }

    @Test
    void replyContextReusesTheAlreadyLoadedConversation() {
        when(aiProvider.generate(any())).thenReturn(reply("ok"));

        service.sendMessage(userId, notebookId, conversationId, new SendMessageRequest("hi"));

        verify(conversationRepository, times(2)).findById(conversationId);
    }
}
