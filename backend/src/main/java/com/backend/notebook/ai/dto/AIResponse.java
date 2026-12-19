package com.backend.notebook.ai.dto;

public record AIResponse(
        String text,
        String provider,
        String model,
        Integer promptTokens,
        Integer completionTokens,
        Integer totalTokens,
        long latencyMs
) {
}
