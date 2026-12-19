package com.backend.notebook.chat.service;

import com.backend.notebook.ai.config.AiProperties;
import com.backend.notebook.ai.dto.AIMessage;
import com.backend.notebook.ai.dto.AIRequest;
import com.backend.notebook.ai.dto.AIResponse;
import com.backend.notebook.ai.dto.AIRole;
import com.backend.notebook.ai.provider.AIProvider;
import com.backend.notebook.chat.entity.Conversation;
import com.backend.notebook.chat.entity.Message;
import com.backend.notebook.chat.entity.MessageRole;
import com.backend.notebook.chat.repository.ConversationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@Service
@RequiredArgsConstructor
public class ConversationSummaryService {

    static final String SUMMARY_INSTRUCTIONS = """
            You maintain a rolling summary of a conversation between a user and an assistant. \
            You are given the previous summary (possibly empty) and new messages. \
            Produce one updated summary that keeps the key facts, decisions, user preferences, \
            open questions and any names or numbers likely to matter later. \
            Be concise, write plain prose or short bullet points, and output only the summary.""";

    private static final int MAX_BATCH_MESSAGES = 100;

    private final ConversationRepository conversationRepository;
    private final ConversationHistoryService historyService;
    private final AIProvider aiProvider;
    private final AiProperties properties;
    private final TokenEstimator tokenEstimator;

    private final Set<UUID> inFlight = ConcurrentHashMap.newKeySet();

    @Async("aiTaskExecutor")
    public void summarizeIfNeeded(UUID conversationId) {
        if (!inFlight.add(conversationId)) {
            return;
        }
        try {
            summarize(conversationId);
        } catch (RuntimeException e) {
            log.warn("Summary update failed for conversation {}; checkpoint not advanced", conversationId, e);
        } finally {
            inFlight.remove(conversationId);
        }
    }

    public boolean summarize(UUID conversationId) {
        AiProperties.Conversation limits = properties.conversation();

        Conversation conversation = conversationRepository.findById(conversationId).orElse(null);
        if (conversation == null) {
            return false;
        }
        int expectedVersion = conversation.getSummaryVersion();
        String previousSummary = conversation.getSummary();
        ConversationHistoryService.Checkpoint checkpoint = historyService.checkpointOf(conversation);

        long eligible = historyService.countUnsummarized(conversationId, checkpoint) - limits.recentMessageCount();
        if (eligible < limits.summaryThreshold()) {
            return false;
        }

        List<Message> candidates = historyService.unsummarizedOldestFirst(
                conversationId, checkpoint, (int) Math.min(eligible, MAX_BATCH_MESSAGES));
        List<Message> batch = withinBudget(candidates, previousSummary);
        if (batch.isEmpty()) {
            return false;
        }

        AIResponse response = aiProvider.generate(buildRequest(previousSummary, batch));
        String updated = response == null || response.text() == null ? "" : response.text().trim();
        if (updated.isEmpty()) {
            log.warn("Empty summary returned for conversation {}; keeping previous summary", conversationId);
            return false;
        }
        updated = tokenEstimator.truncateToTokens(updated, limits.maxSummaryTokens());

        UUID newCheckpoint = batch.get(batch.size() - 1).getId();
        int rows = conversationRepository.advanceSummary(
                conversationId, expectedVersion, updated, newCheckpoint, Instant.now());
        if (rows == 0) {
            log.info("Summary for conversation {} was changed concurrently; discarding result", conversationId);
            return false;
        }
        return true;
    }

    private List<Message> withinBudget(List<Message> candidates, String previousSummary) {
        int budget = properties.conversation().maxContextTokens()
                - tokenEstimator.estimate(SUMMARY_INSTRUCTIONS)
                - tokenEstimator.estimate(previousSummary)
                - properties.conversation().maxSummaryTokens();
        List<Message> included = new ArrayList<>();
        for (Message message : candidates) {
            int cost = tokenEstimator.estimate(message.getContent()) + 4;
            if (cost > budget) {
                break;
            }
            budget -= cost;
            included.add(message);
        }
        return included;
    }

    private AIRequest buildRequest(String previousSummary, List<Message> batch) {
        StringBuilder prompt = new StringBuilder();
        prompt.append("Previous summary:\n");
        prompt.append(previousSummary == null || previousSummary.isBlank() ? "(none)" : previousSummary.trim());
        prompt.append("\n\nNew messages:\n");
        for (Message message : batch) {
            prompt.append(message.getRole() == MessageRole.ASSISTANT ? "Assistant: " : "User: ");
            prompt.append(message.getContent()).append("\n");
        }
        prompt.append("\nWrite the updated summary.");
        return new AIRequest(
                SUMMARY_INSTRUCTIONS,
                List.of(new AIMessage(AIRole.USER, prompt.toString())),
                properties.conversation().maxSummaryTokens());
    }
}
