package com.backend.notebook.chat;

import com.backend.notebook.ai.dto.AIRequest;
import com.backend.notebook.ai.dto.AIResponse;
import com.backend.notebook.ai.exception.AIProviderException;
import com.backend.notebook.ai.provider.AIProvider;
import com.backend.notebook.chat.entity.Conversation;
import com.backend.notebook.chat.entity.Message;
import com.backend.notebook.chat.entity.MessageRole;
import com.backend.notebook.chat.repository.ConversationRepository;
import com.backend.notebook.chat.service.ConversationHistoryService;
import com.backend.notebook.chat.service.ConversationHistoryService.Checkpoint;
import com.backend.notebook.chat.service.ConversationSummaryService;
import com.backend.notebook.chat.service.TokenEstimator;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class ConversationSummaryServiceTest {

    private static final int RECENT = 20;
    private static final int THRESHOLD = 20;

    private final UUID conversationId = UUID.randomUUID();
    private final Instant t0 = Instant.parse("2026-01-01T00:00:00Z");

    private ConversationRepository conversationRepository;
    private ConversationHistoryService historyService;
    private AIProvider aiProvider;
    private ConversationSummaryService service;
    private Conversation conversation;
    private List<Message> messages;

    @BeforeEach
    void setUp() {
        conversationRepository = mock(ConversationRepository.class);
        historyService = mock(ConversationHistoryService.class);
        aiProvider = mock(AIProvider.class);
        service = new ConversationSummaryService(
                conversationRepository, historyService, aiProvider,
                TestFixtures.properties(RECENT, THRESHOLD, 1500, 12000), new TokenEstimator());

        conversation = Conversation.builder().id(conversationId).build();
        when(conversationRepository.findById(conversationId)).thenAnswer(i -> Optional.of(conversation));
        messages = new ArrayList<>();
    }

    private void seed(int count) {
        for (int i = 0; i < count; i++) {
            MessageRole role = i % 2 == 0 ? MessageRole.USER : MessageRole.ASSISTANT;
            messages.add(TestFixtures.message(role, "message " + i, t0.plusSeconds(i)));
        }
        when(historyService.checkpointOf(any())).thenAnswer(i -> checkpoint());
        when(historyService.countUnsummarized(eq(conversationId), any()))
                .thenAnswer(i -> (long) afterCheckpoint().size());
        when(historyService.unsummarizedOldestFirst(eq(conversationId), any(), anyInt()))
                .thenAnswer(i -> afterCheckpoint().stream().limit((int) i.getArgument(2)).toList());
    }

    private Checkpoint checkpoint() {
        UUID id = conversation.getSummarizedMessageId();
        if (id == null) {
            return Checkpoint.none();
        }
        Message m = messages.stream().filter(x -> x.getId().equals(id)).findFirst().orElseThrow();
        return new Checkpoint(m.getCreatedAt(), m.getId());
    }

    private List<Message> afterCheckpoint() {
        Checkpoint cp = checkpoint();
        return messages.stream().filter(m -> m.getCreatedAt().isAfter(cp.createdAt())).toList();
    }

    private void casLikeDatabase() {
        when(conversationRepository.advanceSummary(eq(conversationId), anyInt(), any(), any(), any()))
                .thenAnswer(i -> {
                    synchronized (conversation) {
                        if (conversation.getSummaryVersion() != (int) i.getArgument(1)) {
                            return 0;
                        }
                        conversation.setSummary(i.getArgument(2));
                        conversation.setSummarizedMessageId(i.getArgument(3));
                        conversation.setSummaryUpdatedAt(i.getArgument(4));
                        conversation.setSummaryVersion(conversation.getSummaryVersion() + 1);
                        return 1;
                    }
                });
    }

    private static AIResponse reply(String text) {
        return new AIResponse(text, "gemini", "m", 1, 1, 2, 5);
    }

    @Test
    void belowThresholdDoesNotCallProvider() {
        seed(RECENT + THRESHOLD - 1);

        assertThat(service.summarize(conversationId)).isFalse();

        verify(aiProvider, never()).generate(any());
    }

    @Test
    void firstSummaryCoversOlderMessagesAndAdvancesCheckpoint() {
        seed(RECENT + THRESHOLD);
        casLikeDatabase();
        when(aiProvider.generate(any())).thenReturn(reply("first summary"));

        assertThat(service.summarize(conversationId)).isTrue();

        assertThat(conversation.getSummary()).isEqualTo("first summary");
        assertThat(conversation.getSummaryVersion()).isEqualTo(1);
        assertThat(conversation.getSummaryUpdatedAt()).isNotNull();
        assertThat(conversation.getSummarizedMessageId()).isEqualTo(messages.get(THRESHOLD - 1).getId());
        assertThat(messages).hasSize(RECENT + THRESHOLD);
    }

    @Test
    void updateUsesPreviousSummaryAndOnlyNewMessages() {
        seed(RECENT + THRESHOLD);
        casLikeDatabase();
        when(aiProvider.generate(any())).thenReturn(reply("first summary"));
        service.summarize(conversationId);

        for (int i = 0; i < THRESHOLD; i++) {
            messages.add(TestFixtures.message(MessageRole.USER, "later " + i, t0.plusSeconds(1000 + i)));
        }
        when(aiProvider.generate(any())).thenReturn(reply("second summary"));

        assertThat(service.summarize(conversationId)).isTrue();

        ArgumentCaptor<AIRequest> captor = ArgumentCaptor.forClass(AIRequest.class);
        verify(aiProvider, times(2)).generate(captor.capture());
        String prompt = captor.getValue().messages().get(0).text();
        assertThat(prompt).contains("first summary").contains("message 20").doesNotContain("message 0\n");
        assertThat(conversation.getSummary()).isEqualTo("second summary");
        assertThat(conversation.getSummaryVersion()).isEqualTo(2);
    }

    @Test
    void doesNotSummarizeSameMessagesTwice() {
        seed(RECENT + THRESHOLD);
        casLikeDatabase();
        when(aiProvider.generate(any())).thenReturn(reply("summary"));

        assertThat(service.summarize(conversationId)).isTrue();
        assertThat(service.summarize(conversationId)).isFalse();

        verify(aiProvider, times(1)).generate(any());
        assertThat(conversation.getSummaryVersion()).isEqualTo(1);
    }

    @Test
    void providerFailureDoesNotAdvanceCheckpoint() {
        seed(RECENT + THRESHOLD);
        casLikeDatabase();
        when(aiProvider.generate(any()))
                .thenThrow(new AIProviderException(AIProviderException.Kind.UNAVAILABLE, "down"));

        assertThatThrownBy(() -> service.summarize(conversationId)).isInstanceOf(AIProviderException.class);

        assertThat(conversation.getSummarizedMessageId()).isNull();
        assertThat(conversation.getSummary()).isNull();
        assertThat(conversation.getSummaryVersion()).isZero();
    }

    @Test
    void asyncEntryPointSwallowsFailuresAndKeepsState() {
        seed(RECENT + THRESHOLD);
        casLikeDatabase();
        when(aiProvider.generate(any()))
                .thenThrow(new AIProviderException(AIProviderException.Kind.RATE_LIMITED, "429"));

        service.summarizeIfNeeded(conversationId);

        assertThat(conversation.getSummaryVersion()).isZero();
        assertThat(conversation.getSummarizedMessageId()).isNull();
    }

    @Test
    void emptyModelOutputNeverOverwritesExistingSummary() {
        conversation.setSummary("keep me");
        conversation.setSummaryVersion(3);
        seed(RECENT + THRESHOLD);
        casLikeDatabase();
        when(aiProvider.generate(any())).thenReturn(reply("   "));

        assertThat(service.summarize(conversationId)).isFalse();

        assertThat(conversation.getSummary()).isEqualTo("keep me");
        assertThat(conversation.getSummaryVersion()).isEqualTo(3);
        verify(conversationRepository, never()).advanceSummary(any(), anyInt(), any(), any(), any());
    }

    @Test
    void concurrentRunsCommitExactlyOnce() throws Exception {
        seed(RECENT + THRESHOLD);
        casLikeDatabase();
        int workers = 8;
        CountDownLatch allInProvider = new CountDownLatch(workers);
        CountDownLatch go = new CountDownLatch(1);
        AtomicInteger calls = new AtomicInteger();
        when(aiProvider.generate(any())).thenAnswer(i -> {
            calls.incrementAndGet();
            allInProvider.countDown();
            go.await(5, TimeUnit.SECONDS);
            return reply("summary from " + Thread.currentThread().getName());
        });

        ExecutorService pool = Executors.newFixedThreadPool(workers);
        List<Future<Boolean>> results = new ArrayList<>();
        for (int i = 0; i < workers; i++) {
            results.add(pool.submit(() -> service.summarize(conversationId)));
        }
        assertThat(allInProvider.await(5, TimeUnit.SECONDS)).isTrue();
        go.countDown();

        int committed = 0;
        for (Future<Boolean> f : results) {
            if (f.get(5, TimeUnit.SECONDS)) {
                committed++;
            }
        }
        pool.shutdownNow();

        assertThat(calls.get()).isEqualTo(workers);
        assertThat(committed).isEqualTo(1);
        assertThat(conversation.getSummaryVersion()).isEqualTo(1);
    }
}
