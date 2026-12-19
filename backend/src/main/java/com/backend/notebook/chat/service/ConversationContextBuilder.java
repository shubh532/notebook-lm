package com.backend.notebook.chat.service;

import com.backend.notebook.ai.config.AiProperties;
import com.backend.notebook.ai.dto.AIMessage;
import com.backend.notebook.ai.dto.AIRequest;
import com.backend.notebook.ai.dto.AIRole;
import com.backend.notebook.chat.entity.Message;
import com.backend.notebook.chat.entity.MessageRole;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ConversationContextBuilder {

    static final String SYSTEM_INSTRUCTIONS = """
            You are the assistant inside Notebook-LM, a research notebook application. \
            Answer clearly and accurately, and say so when you are unsure. \
            Use the conversation so far to resolve references such as "it" or "the second one". \
            Format answers in Markdown. When a diagram would help, write it as a fenced code block \
            with the language mermaid, using simple syntax and short plain-text labels \
            (for example flowchart, sequenceDiagram or erDiagram).""";

    private static final int RESERVED_OUTPUT_TOKENS = 1024;

    private final AiProperties properties;
    private final TokenEstimator tokenEstimator;

    public AIRequest build(String summary, List<Message> recentMessages, String currentUserMessage) {
        AiProperties.Conversation limits = properties.conversation();

        String system = SYSTEM_INSTRUCTIONS;
        if (summary != null && !summary.isBlank()) {
            String capped = tokenEstimator.truncateToTokens(summary.trim(), limits.maxSummaryTokens());
            system = system + "\n\nSummary of the earlier part of this conversation:\n" + capped;
        }

        int budget = limits.maxContextTokens()
                - tokenEstimator.estimate(system)
                - tokenEstimator.estimate(currentUserMessage)
                - RESERVED_OUTPUT_TOKENS;

        List<AIMessage> history = new ArrayList<>();
        for (int i = recentMessages.size() - 1; i >= 0; i--) {
            Message message = recentMessages.get(i);
            if (message.getRole() == MessageRole.SYSTEM) {
                continue;
            }
            int cost = tokenEstimator.estimate(message.getContent());
            if (cost > budget) {
                break;
            }
            budget -= cost;
            history.add(new AIMessage(toAiRole(message.getRole()), message.getContent()));
        }
        Collections.reverse(history);
        while (!history.isEmpty() && history.get(0).role() == AIRole.MODEL) {
            history.remove(0);
        }

        history.add(new AIMessage(AIRole.USER, currentUserMessage));
        return new AIRequest(system, history, null);
    }

    private static AIRole toAiRole(MessageRole role) {
        return role == MessageRole.ASSISTANT ? AIRole.MODEL : AIRole.USER;
    }
}
