package com.backend.notebook.ai.provider;

import java.net.SocketTimeoutException;
import java.net.http.HttpTimeoutException;
import java.util.ArrayList;
import java.util.List;
import java.util.OptionalInt;

import org.springframework.ai.chat.messages.AssistantMessage;
import org.springframework.ai.chat.messages.Message;
import org.springframework.ai.chat.messages.SystemMessage;
import org.springframework.ai.chat.messages.UserMessage;
import org.springframework.ai.chat.metadata.Usage;
import org.springframework.ai.chat.model.ChatModel;
import org.springframework.ai.chat.model.ChatResponse;
import org.springframework.ai.chat.prompt.ChatOptions;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.stereotype.Component;

import com.backend.notebook.ai.config.AiProperties;
import com.backend.notebook.ai.dto.AIMessage;
import com.backend.notebook.ai.dto.AIRequest;
import com.backend.notebook.ai.dto.AIResponse;
import com.backend.notebook.ai.dto.AIRole;
import com.backend.notebook.ai.exception.AIProviderException;
import com.backend.notebook.ai.exception.AIProviderException.Kind;
import com.backend.notebook.ai.provider.status.ProviderStatusExtractor;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Component
@RequiredArgsConstructor
public class SpringAiProvider implements AIProvider {

    private final ChatModel chatModel;
    private final AiProperties properties;
    private final List<ProviderStatusExtractor> statusExtractors;

    @Override
    public AIResponse generate(AIRequest request) {
        long start = System.nanoTime();
        try {
            ChatResponse response = chatModel.call(new Prompt(toMessages(request), buildOptions(request)));
            String text = response == null || response.getResult() == null
                    || response.getResult().getOutput() == null
                    ? null
                    : response.getResult().getOutput().getText();
            if (text == null || text.isBlank()) {
                log.warn("AI provider returned an empty response");
                throw new AIProviderException(Kind.INVALID_RESPONSE, "The AI provider returned an empty response");
            }

            Usage usage = response.getMetadata() == null ? null : response.getMetadata().getUsage();
            return new AIResponse(
                    text.trim(),
                    properties.provider(),
                    properties.model(),
                    usage == null ? null : usage.getPromptTokens(),
                    usage == null ? null : usage.getCompletionTokens(),
                    usage == null ? null : usage.getTotalTokens(),
                    (System.nanoTime() - start) / 1_000_000
            );
        } catch (AIProviderException e) {
            throw e;
        } catch (RuntimeException e) {
            AIProviderException mapped = map(e);
            log.error("AI provider call failed: kind={}", mapped.getKind(), e);
            throw mapped;
        }
    }

    private ChatOptions buildOptions(AIRequest request) {
        ChatOptions defaults = chatModel.getDefaultOptions();
        ChatOptions.Builder<?> options = defaults != null ? defaults.mutate() : ChatOptions.builder();
        options.model(properties.model());
        if (request.maxOutputTokens() != null) {
            options.maxTokens(request.maxOutputTokens());
        }
        return options.build();
    }

    private static List<Message> toMessages(AIRequest request) {
        List<Message> messages = new ArrayList<>();
        if (request.systemInstruction() != null && !request.systemInstruction().isBlank()) {
            messages.add(new SystemMessage(request.systemInstruction()));
        }
        for (AIMessage message : request.messages()) {
            messages.add(message.role() == AIRole.MODEL
                    ? new AssistantMessage(message.text())
                    : new UserMessage(message.text()));
        }
        return messages;
    }

    private AIProviderException map(RuntimeException e) {
        for (Throwable t = e; t != null; t = t.getCause()) {
            OptionalInt status = statusOf(t);
            if (status.isPresent()) {
                int code = status.getAsInt();
                if (code == 429) {
                    return new AIProviderException(Kind.RATE_LIMITED, "The AI provider is rate limiting requests", e);
                }
                if (code == 408 || code == 504) {
                    return new AIProviderException(Kind.TIMEOUT, "The AI provider timed out", e);
                }
                return new AIProviderException(Kind.UNAVAILABLE, "The AI provider is unavailable", e);
            }
            if (t instanceof SocketTimeoutException || t instanceof HttpTimeoutException) {
                return new AIProviderException(Kind.TIMEOUT, "The AI provider timed out", e);
            }
        }
        return new AIProviderException(Kind.UNAVAILABLE, "The AI provider failed to respond", e);
    }

    private OptionalInt statusOf(Throwable error) {
        for (ProviderStatusExtractor extractor : statusExtractors) {
            OptionalInt status = extractor.statusOf(error);
            if (status.isPresent()) {
                return status;
            }
        }
        return OptionalInt.empty();
    }
}
