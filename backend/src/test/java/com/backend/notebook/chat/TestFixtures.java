package com.backend.notebook.chat;

import com.backend.notebook.ai.config.AiProperties;
import com.backend.notebook.chat.entity.Message;
import com.backend.notebook.chat.entity.MessageRole;

import java.time.Instant;
import java.util.UUID;

public final class TestFixtures {

    private TestFixtures() {
    }

    public static AiProperties properties(int recent, int threshold, int maxSummary, int maxContext) {
        return new AiProperties(
                "gemini",
                "model",
                60,
                new AiProperties.Conversation(recent, threshold, maxSummary, maxContext));
    }

    public static Message message(MessageRole role, String content, Instant createdAt) {
        return Message.builder()
                .id(UUID.randomUUID())
                .role(role)
                .content(content)
                .createdAt(createdAt)
                .build();
    }
}
