package com.backend.notebook.chat.service;

import com.backend.notebook.ai.dto.AIMessage;
import com.backend.notebook.ai.dto.AIRequest;
import com.backend.notebook.ai.dto.AIResponse;
import com.backend.notebook.ai.dto.AIRole;
import com.backend.notebook.ai.provider.AIProvider;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.concurrent.CompletableFuture;

@Slf4j
@Service
@RequiredArgsConstructor
public class ConversationTitleService {

    public static final String TITLE_INSTRUCTIONS = """
            You write short titles for chat conversations. \
            Given the first message of a conversation, reply with a concise title of at most 6 words \
            that captures its topic. Use the same language as the message. \
            Output only the title: no quotes, no trailing punctuation, no explanation.""";

    public static final int MAX_TITLE_CHARS = 80;

    private final AIProvider aiProvider;

    @Async("aiTaskExecutor")
    public CompletableFuture<String> generate(String firstMessage) {
        try {
            AIResponse response = aiProvider.generate(new AIRequest(
                    TITLE_INSTRUCTIONS,
                    List.of(new AIMessage(AIRole.USER, firstMessage)),
                    null));
            return CompletableFuture.completedFuture(sanitize(response == null ? null : response.text()));
        } catch (RuntimeException e) {
            log.warn("Title generation failed; keeping the placeholder title", e);
            return CompletableFuture.completedFuture(null);
        }
    }

    static String sanitize(String raw) {
        if (raw == null) {
            return null;
        }
        String title = raw.strip().lines().findFirst().orElse("").strip();
        title = title.replaceAll("^[\"'`“”‘’*#\\s]+|[\"'`“”‘’*\\s]+$", "");
        title = title.replaceAll("[.!:;,]+$", "").strip();
        if (title.isEmpty()) {
            return null;
        }
        if (title.length() > MAX_TITLE_CHARS) {
            title = title.substring(0, MAX_TITLE_CHARS - 1).strip() + "…";
        }
        return title;
    }
}
