package com.backend.notebook.ai.provider.status;

import com.google.genai.errors.ApiException;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

import java.util.OptionalInt;

@Component
@ConditionalOnProperty(prefix = "app.ai", name = "provider", havingValue = "gemini")
public class GeminiStatusExtractor implements ProviderStatusExtractor {

    @Override
    public OptionalInt statusOf(Throwable error) {
        if (error instanceof ApiException api) {
            return OptionalInt.of(api.code());
        }
        return OptionalInt.empty();
    }
}
