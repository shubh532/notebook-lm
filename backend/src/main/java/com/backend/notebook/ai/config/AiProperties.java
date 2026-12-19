package com.backend.notebook.ai.config;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties(prefix = "app.ai")
public record AiProperties(
        @NotBlank String provider,
        @NotBlank String model,
        @Min(1) int timeoutSeconds,
        @Valid @NotNull Conversation conversation
) {

    public record Conversation(
            @Min(1) int recentMessageCount,
            @Min(1) int summaryThreshold,
            @Min(100) int maxSummaryTokens,
            @Min(1000) int maxContextTokens
    ) {

        public int contextMessageWindow() {
            return recentMessageCount + summaryThreshold - 1;
        }
    }
}
